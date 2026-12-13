# StudIA · cómo abrirlo en una Mac

## Opción A · Sin instalar nada (versión portable)
1. Generá el portable una vez (opción B, modo 3) o pedile a quien armó el StudIA la carpeta `dist-portable`.
2. Abrí `index.html` con doble clic (Chrome o Safari).
3. Dejá la carpeta `sonidos` al lado de `index.html`.

No necesita internet ni tener nada instalado. El progreso se guarda en ese navegador.

## Opción B · Con el script (instala lo que falte)
1. Doble clic en `iniciar.command`. Si macOS lo bloquea: clic derecho → Abrir → Abrir.
   O desde la Terminal: `./iniciar.command`
2. El script:
   - chequea Node.js ≥ 22.12; si falta, lo instala con Homebrew, o descarga Node oficial en `~/.studia/node` (sin contraseña de administrador, con verificación de checksum);
   - instala las dependencias del proyecto (`npm ci`) si faltan o cambiaron;
   - te pregunta el modo:
     1. **Servidor** (recomendado): http://localhost:4321, guarda el progreso en disco.
     2. **Desarrollo**: http://localhost:5173, recarga al editar contenido.
     3. **Portable**: genera `app/dist-portable/index.html` (la opción A).

También se puede pasar el modo directo: `./iniciar.command servidor|dev|portable`.

## Armar una materia nueva
Leé [PROTOCOLOS.md](PROTOCOLOS.md) y `app/docs/curso/GUIA-AUTORES.md`. Las preferencias de cada materia van en `app/src/course/preferences.ts`.
