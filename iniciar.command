#!/usr/bin/env bash
# StudIA · Administración General — arranque en macOS.
#
# Doble clic en este archivo (o `./iniciar.command` en la Terminal).
# 1. Chequea que haya Node.js >= 22.12 (lo necesita Vite).
#    Si falta: usa Homebrew si está instalado; si no, descarga Node oficial
#    en ~/.studia/node (sin sudo, sin tocar el sistema) y verifica su checksum.
# 2. Instala las dependencias del proyecto (npm ci) si faltan o cambiaron.
# 3. Te deja elegir cómo abrir la app.
#
# Modos (también por argumento: ./iniciar.command servidor|dev|portable):
#   servidor  → compila y sirve en http://localhost:4321 (progreso guardado en disco)
#   dev       → modo desarrollo con recarga en http://localhost:5173
#   portable  → genera dist-portable/index.html para abrir con doble clic, sin nada instalado
set -euo pipefail

cd "$(dirname "$0")/app"

MIN_MAJOR=22
MIN_MINOR=12
NODE_HOME="$HOME/.studia/node"

info() { printf '\033[1;36m▶ %s\033[0m\n' "$*"; }
ok() { printf '\033[1;32m✓ %s\033[0m\n' "$*"; }
fail() { printf '\033[1;31m✗ %s\033[0m\n' "$*"; exit 1; }

node_ok() {
  command -v node >/dev/null 2>&1 || return 1
  local v major minor
  v="$(node -v | sed 's/^v//')"
  major="${v%%.*}"
  minor="$(echo "$v" | cut -d. -f2)"
  [ "$major" -gt "$MIN_MAJOR" ] || { [ "$major" -eq "$MIN_MAJOR" ] && [ "$minor" -ge "$MIN_MINOR" ]; }
}

install_node_local() {
  local arch tarball base sums
  case "$(uname -m)" in
    arm64) arch="arm64" ;;
    x86_64) arch="x64" ;;
    *) fail "Arquitectura no soportada: $(uname -m)" ;;
  esac
  base="https://nodejs.org/dist/latest-v${MIN_MAJOR}.x"
  info "Descargando Node.js ${MIN_MAJOR} LTS oficial para macOS ($arch)…"
  sums="$(curl -fsSL "$base/SHASUMS256.txt")" || fail "No pude conectarme a nodejs.org. ¿Tenés internet?"
  tarball="$(echo "$sums" | awk '{print $2}' | grep "darwin-${arch}.tar.gz$" | head -1)"
  [ -n "$tarball" ] || fail "No encontré el paquete de Node para darwin-$arch."
  local tmp
  tmp="$(mktemp -d)"
  curl -fL --progress-bar "$base/$tarball" -o "$tmp/$tarball"
  info "Verificando checksum…"
  (cd "$tmp" && echo "$sums" | grep " $tarball\$" | shasum -a 256 -c -) >/dev/null || fail "El checksum no coincide: descarga descartada."
  rm -rf "$NODE_HOME"
  mkdir -p "$NODE_HOME"
  tar -xzf "$tmp/$tarball" -C "$NODE_HOME" --strip-components=1
  rm -rf "$tmp"
  ok "Node instalado en $NODE_HOME (solo para tu usuario)."
}

# ── 1. Node.js ──────────────────────────────────────────────────────────
[ -x "$NODE_HOME/bin/node" ] && export PATH="$NODE_HOME/bin:$PATH"
if node_ok; then
  ok "Node $(node -v) disponible."
else
  if command -v node >/dev/null 2>&1; then info "Tu Node ($(node -v)) es viejo: hace falta >= ${MIN_MAJOR}.${MIN_MINOR}."; else info "No encontré Node.js."; fi
  if command -v brew >/dev/null 2>&1; then
    info "Instalando Node con Homebrew…"
    brew install node || brew upgrade node || true
    hash -r
  fi
  if ! node_ok; then
    install_node_local
    export PATH="$NODE_HOME/bin:$PATH"
    hash -r
  fi
  node_ok || fail "No pude dejar Node >= ${MIN_MAJOR}.${MIN_MINOR} listo."
  ok "Node $(node -v) listo."
fi

# ── 2. Dependencias del proyecto ────────────────────────────────────────
STAMP="node_modules/.studia-lock"
if [ ! -d node_modules ] || [ ! -f "$STAMP" ] || ! cmp -s package-lock.json "$STAMP"; then
  info "Instalando dependencias (npm ci)…"
  npm ci --no-audit --no-fund
  cp package-lock.json "$STAMP"
  ok "Dependencias instaladas."
else
  ok "Dependencias al día."
fi

# ── 3. Modo ─────────────────────────────────────────────────────────────
MODE="${1:-}"
if [ -z "$MODE" ]; then
  echo
  echo "¿Cómo querés abrir StudIA?"
  echo "  1) Servidor local (recomendado: guarda el progreso en disco)"
  echo "  2) Modo desarrollo (recarga al editar contenido)"
  echo "  3) Generar versión portable (un index.html para abrir con doble clic)"
  read -r -p "Opción [1]: " choice
  case "${choice:-1}" in
    2) MODE=dev ;;
    3) MODE=portable ;;
    *) MODE=servidor ;;
  esac
fi

case "$MODE" in
  servidor)
    info "Compilando…"
    npm run build
    PORT="${PORT:-4321}"
    info "Abriendo http://localhost:$PORT  (cerrá esta ventana o Ctrl+C para detener)"
    [ -z "${STUDIA_NO_OPEN:-}" ] && (sleep 1.5 && open "http://localhost:$PORT") &
    PORT="$PORT" npm run serve
    ;;
  dev)
    info "Modo desarrollo en http://localhost:5173  (Ctrl+C para detener)"
    npm run dev -- --open
    ;;
  portable)
    info "Generando versión portable…"
    npm run portable
    ok "Listo: $(pwd)/dist-portable/index.html (llevá también la carpeta sonidos)."
    [ -z "${STUDIA_NO_OPEN:-}" ] && open "dist-portable/index.html"
    true
    ;;
  *) fail "Modo desconocido: $MODE (usá servidor, dev o portable)." ;;
esac
