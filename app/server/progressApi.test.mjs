// @vitest-environment node
import { createServer } from 'node:http'
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const dir = mkdtempSync(join(tmpdir(), 'studia-progreso-'))
process.env.STUDIA_DATA = dir
let server
let base

beforeAll(async () => {
  const { progressApi } = await import('./progressApi.mjs')
  server = createServer((req, res) => progressApi(req, res, () => { res.statusCode = 404; res.end() }))
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  base = `http://127.0.0.1:${server.address().port}/api`
})
afterAll(() => server.close())

const estado = (n) => ({ version: 2, lessonsSeen: { [`l${n}`]: 'x' }, lessonsDone: {}, exercises: {}, written: {}, modules: {}, exams: {}, examSessions: {}, planDone: {}, activity: {}, dailyGoal: 15 })

describe('API de progreso', () => {
  it('sin datos responde 204', async () => {
    expect((await fetch(`${base}/progreso`)).status).toBe(204)
  })
  it('guarda y devuelve el estado', async () => {
    const r = await fetch(`${base}/progreso`, { method: 'POST', body: JSON.stringify(estado(1)) })
    expect(r.status).toBe(204)
    expect(await (await fetch(`${base}/progreso`)).json()).toEqual(estado(1))
  })
  it('soporta muchos guardados simultáneos sin errores', async () => {
    const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => fetch(`${base}/progreso`, { method: 'POST', body: JSON.stringify(estado(i)) })))
    expect(rs.map((r) => r.status)).toEqual(Array(20).fill(204))
    expect(JSON.parse(readFileSync(join(dir, 'progreso.json'), 'utf8')).version).toBe(2)
    expect(readdirSync(dir).filter((f) => f.endsWith('.tmp'))).toEqual([])
  })
  it('rechaza estados inválidos', async () => {
    expect((await fetch(`${base}/progreso`, { method: 'POST', body: '{"version":1}' })).status).toBe(400)
    expect((await fetch(`${base}/progreso`, { method: 'POST', body: 'no es json' })).status).toBe(400)
  })
  it('registra hitos en un log append-only', async () => {
    await Promise.all([1, 2, 3].map((n) => fetch(`${base}/eventos`, { method: 'POST', body: JSON.stringify({ type: 'leccion-estudiada', id: `l${n}`, at: 'x' }) })))
    const evs = await (await fetch(`${base}/eventos`)).json()
    expect(evs).toHaveLength(3)
    expect(readFileSync(join(dir, 'eventos.jsonl'), 'utf8').trim().split('\n')).toHaveLength(3)
  })
})

describe('scopes independientes por studentId', () => {
  it('no mezcla estados ni eventos entre Sofía y Agus', async () => {
    await fetch(`${base}/progreso?studentId=sofia`, { method: 'POST', body: JSON.stringify(estado(21)) })
    await fetch(`${base}/progreso?studentId=agus`, { method: 'POST', body: JSON.stringify(estado(22)) })
    expect((await (await fetch(`${base}/progreso?studentId=sofia`)).json()).lessonsSeen).toEqual({ l21: 'x' })
    expect((await (await fetch(`${base}/progreso?studentId=agus`)).json()).lessonsSeen).toEqual({ l22: 'x' })
    await fetch(`${base}/eventos?studentId=agus`, { method: 'POST', body: JSON.stringify({ type: 'diagnostico', id: 'agus', at: 'x' }) })
    expect(await (await fetch(`${base}/eventos?studentId=sofia`)).json()).toEqual([])
    expect((await (await fetch(`${base}/eventos?studentId=agus`)).json()).map((x) => x.id)).toEqual(['agus'])
  })
})

describe('marcar módulo completado a mano', () => {
  it('PUT marca, DELETE desmarca y queda registrado', async () => {
    const put = await fetch(`${base}/modulos/m03/completado`, { method: 'PUT' })
    expect(put.status).toBe(200)
    expect((await put.json()).completedAt).toBeTruthy()
    expect((await (await fetch(`${base}/progreso`)).json()).modules.m03.completedAt).toBeTruthy()
    const del = await fetch(`${base}/modulos/m03/completado`, { method: 'DELETE' })
    expect((await del.json()).completedAt).toBeUndefined()
    const evs = await (await fetch(`${base}/eventos`)).json()
    expect(evs.slice(-2).map((e) => e.type)).toEqual(['modulo-completado', 'modulo-desmarcado'])
  })
  it('un guardado con estado viejo no borra la marca hecha vía API', async () => {
    await fetch(`${base}/modulos/m05/completado`, { method: 'PUT' })
    await fetch(`${base}/progreso`, { method: 'POST', body: JSON.stringify(estado(9)) })
    expect((await (await fetch(`${base}/progreso`)).json()).modules.m05.completedAt).toBeTruthy()
  })
  it('rechaza ids inválidos', async () => {
    expect((await fetch(`${base}/modulos/..%2Fx/completado`, { method: 'PUT' })).status).toBe(404)
  })
})
