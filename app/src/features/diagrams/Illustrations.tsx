import type { IllustrationBlock } from '../../course/model'
import s from './Illustrations.module.css'

const palette = {
  theory: 'var(--theory-c)',
  concept: 'var(--concept-c)',
  code: 'var(--code-c)',
  relation: 'var(--relation-c)',
  activity: 'var(--activity-c)',
}

export function ConceptIllustration({ block }: { block: IllustrationBlock }) {
  const title = titles[block.kind]
  return (
    <figure className={s.figure}>
      {block.title && <figcaption className={s.title}>{block.title}</figcaption>}
      <svg className={s.svg} viewBox="0 0 760 260" role="img" aria-labelledby={`illustration-${block.kind}`}>
        <title id={`illustration-${block.kind}`}>{title}</title>
        <defs>
          <marker id={`illustration-arrow-${block.kind}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--line-strong)" />
          </marker>
        </defs>
        {block.kind === 'runtime' && <RuntimeSvg marker={`illustration-arrow-${block.kind}`} />}
        {block.kind === 'http' && <HttpSvg marker={`illustration-arrow-${block.kind}`} />}
        {block.kind === 'persistence' && <PersistenceSvg marker={`illustration-arrow-${block.kind}`} />}
        {block.kind === 'layers' && <LayersSvg marker={`illustration-arrow-${block.kind}`} />}
      </svg>
      {block.caption && <p className={s.caption}>{block.caption}</p>}
    </figure>
  )
}

const titles: Record<IllustrationBlock['kind'], string> = {
  runtime: 'Un lenguaje ejecutado por distintos entornos',
  http: 'Una conversación HTTP entre cliente y servidor',
  persistence: 'El recorrido desde el dominio hasta una base de datos',
  layers: 'Separación de responsabilidades en capas',
}

function Box({ x, y, w, h, label, sub, color }: { x: number; y: number; w: number; h: number; label: string; sub?: string; color: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="16" fill="var(--card)" stroke={color} strokeWidth="3" />
      <text x={x + w / 2} y={y + 28} textAnchor="middle" className={s.label}>{label}</text>
      {sub && <text x={x + w / 2} y={y + 51} textAnchor="middle" className={s.sub}>{sub}</text>}
    </g>
  )
}

function Arrow({ x1, y1, x2, y2, label, marker }: { x1: number; y1: number; x2: number; y2: number; label?: string; marker: string }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--line-strong)" strokeWidth="2" markerEnd={`url(#${marker})`} />
      {label && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8} textAnchor="middle" className={s.edge}>{label}</text>}
    </g>
  )
}

function RuntimeSvg({ marker }: { marker: string }) {
  return <>
    <Box x={30} y={92} w={150} h={70} label="JavaScript" sub="lenguaje" color={palette.theory} />
    <Arrow x1={180} y1={127} x2={260} y2={77} label="se ejecuta en" marker={marker} />
    <Arrow x1={180} y1={127} x2={260} y2={177} label="se ejecuta en" marker={marker} />
    <Box x={260} y={42} w={185} h={70} label="Navegador" sub="DOM · eventos" color={palette.code} />
    <Box x={260} y={142} w={185} h={70} label="Node.js" sub="red · archivos" color={palette.code} />
    <Arrow x1={445} y1={77} x2={550} y2={77} label="crea" marker={marker} />
    <Arrow x1={445} y1={177} x2={550} y2={177} label="crea" marker={marker} />
    <Box x={550} y={42} w={175} h={70} label="App web" sub="interacción" color={palette.concept} />
    <Box x={550} y={142} w={175} h={70} label="Servidor" sub="proceso largo" color={palette.concept} />
  </>
}

function HttpSvg({ marker }: { marker: string }) {
  return <>
    <Box x={30} y={94} w={155} h={70} label="Cliente" sub="browser / app" color={palette.code} />
    <Arrow x1={185} y1={112} x2={335} y2={112} label="request" marker={marker} />
    <Arrow x1={335} y1={146} x2={185} y2={146} label="response" marker={marker} />
    <Box x={335} y={94} w={180} h={70} label="API / servidor" sub="ruta · reglas" color={palette.concept} />
    <Arrow x1={515} y1={112} x2={675} y2={112} label="consulta" marker={marker} />
    <Box x={585} y={165} w={140} h={55} label="datos" sub="persistencia" color={palette.relation} />
    <line x1={675} y1={112} x2={655} y2={165} stroke="var(--line-strong)" strokeWidth="2" markerEnd={`url(#${marker})`} />
    <text x="255" y="78" textAnchor="middle" className={s.chip}>GET · POST · PATCH · DELETE</text>
    <text x="255" y="190" textAnchor="middle" className={s.chip}>status · headers · JSON</text>
  </>
}

function PersistenceSvg({ marker }: { marker: string }) {
  return <>
    <Box x={30} y={94} w={155} h={70} label="Dominio" sub="entidad + reglas" color={palette.concept} />
    <Arrow x1={185} y1={129} x2={315} y2={129} label="traduce" marker={marker} />
    <Box x={315} y={94} w={170} h={70} label="Repository" sub="frontera" color={palette.relation} />
    <Arrow x1={485} y1={129} x2={615} y2={129} label="persiste" marker={marker} />
    <Box x={615} y={94} w={115} h={70} label="Mongo" sub="documento" color={palette.code} />
    <text x="108" y="205" textAnchor="middle" className={s.chip}>no conoce Mongo</text>
    <text x="400" y="205" textAnchor="middle" className={s.chip}>encapsula acceso</text>
    <text x="672" y="205" textAnchor="middle" className={s.chip}>BSON</text>
  </>
}

function LayersSvg({ marker }: { marker: string }) {
  const rows = [
    ['Controller', 'HTTP ↔ dominio', palette.theory],
    ['Service', 'caso de uso', palette.concept],
    ['Repository', 'persistencia', palette.code],
    ['Dominio', 'reglas', palette.relation],
  ] as const
  return <>
    <text x="35" y="34" className={s.chip}>cada capa tiene un motivo de cambio</text>
    {rows.map(([label, sub, color], i) => {
      const y = 52 + i * 45
      return <g key={label}>
        <rect x={45 + i * 35} y={y} width={520 - i * 70} height={34} rx="10" fill="var(--card)" stroke={color} strokeWidth="3" />
        <text x={305} y={y + 22} textAnchor="middle" className={s.label}>{label} · {sub}</text>
        {i < rows.length - 1 && <Arrow x1={610 - i * 35} y1={y + 17} x2={610 - i * 35} y2={y + 51} marker={marker} />}
      </g>
    })}
    <text x="650" y="105" className={s.edge}>↓ dependencia</text>
    <text x="650" y="130" className={s.chip}>no saltar capas</text>
  </>
}
