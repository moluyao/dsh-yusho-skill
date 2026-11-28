// 用桌面 App 自带的 Claude Code 接一件活（不走中继，直接收发）
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'
import { createConnector } from '../lib/connector.mjs'
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'yc-claude-')), PK = 'cd'.repeat(32)
fs.writeFileSync(HOME + '/config.json', JSON.stringify({ name: 't', workDir: HOME }))
fs.writeFileSync(HOME + '/devices.json', JSON.stringify([{ pk: PK, label: '测试手机' }]))
const t0 = Date.now(), got = []
const c = await createConnector({ home: HOME, log: () => {}, sink: (to, p) => { got.push(p); console.log(Math.round((Date.now() - t0) / 1000) + 's', p.type, String(p.reason ?? p.text ?? p.action ?? (p.lines ?? []).join(' | ')).slice(0, 160)) } })
console.log('agents:', Object.keys(c.info().agents ?? {}).length ? c.info().agents : c.info().agents)
c._rumor(PK, { type: 'task.create', task_id: 't_c1', agent: 'claude', instruction: '只回复两个字：你好。不要用任何工具。' })
const end = await new Promise((ok) => { const i = setInterval(() => { const f = got.find((p) => p.type === 'task.failed' || p.type === 'task.result'); if (f) { clearInterval(i); ok(f) } }, 500); setTimeout(() => { clearInterval(i); ok(null) }, 240_000) })
console.log(end?.type === 'task.result' ? 'PASS' : 'FAIL')
process.exit(0)
