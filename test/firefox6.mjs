// Fake virus screens in a real Firefox: do you get away from them, and does a normal page keep its full screen? Needs ./ff/firefox and ./umbra-firefox. node test/firefox6.mjs
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'; import http from 'node:http'; import path from 'node:path';
setTimeout(() => { console.log('STOP'); process.exit(1); }, 80000).unref();
const sleep = ms => new Promise(r => setTimeout(r, ms)), dir = mkdtempSync('/tmp/umbra-ff-'), port = 9378;
writeFileSync(path.join(dir, 'user.js'), 'user_pref("network.dns.localDomains", "eng.nl,goed.nl");\nuser_pref("dom.security.https_first", false);\n');
const T = 'Windows Defender Security Center. Access to this PC has been blocked for security reasons. Call Windows Support: +1-888-555-0142 (Toll Free). Do not close this window or restart your computer.', big = `<h1>${T}</h1>`, full = "document.documentElement.requestFullscreen().then(()=>{document.documentElement.dataset.vol=1})";
const P = { vol: big + `<script>addEventListener('click',()=>${full})</script>`, lus: `<script>setTimeout(()=>{while(true)alert(${JSON.stringify(T)})},200)</script>`, vraag: big + `<script>setInterval(()=>confirm('Security'),300)</script>`, blijf: big + `<script>addEventListener('beforeunload',e=>{e.preventDefault();e.returnValue='x'});addEventListener('click',()=>${full})</script>`, film: `<h1>Film</h1><script>addEventListener('click',()=>${full})</script>` };
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end('<!doctype html><title>x</title><body style="min-height:100vh">' + (P[q.url.slice(1)] ?? 'rustig')); }).listen(0), at = srv.address().port;
const ff = spawn('./ff/firefox/firefox', ['--headless', '--profile', dir, '--remote-debugging-port', port, '--width', 1280, '--height', 850], { stdio: 'ignore', env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' } });
let ws; for (let i = 0; i < 40 && !ws; i++) { await sleep(500); ws = await new Promise(r => { const w = new WebSocket(`ws://127.0.0.1:${port}/session`); w.onopen = () => r(w); w.onerror = () => r(null); }); }
let n = 0, boxes = 0; const wait = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [y, no] = wait.get(m.id); m.type === 'error' ? no(new Error(m.error + ': ' + m.message)) : y(m.result); } else if (m.method === 'browsingContext.userPromptOpened') { boxes++; cmd('browsingContext.handleUserPrompt', { context: m.params.context, accept: true }).catch(() => {}); } };
const cmd = (method, params = {}) => new Promise((y, no) => { const id = ++n; wait.set(id, [y, no]); ws.send(JSON.stringify({ id, method, params })); });
let ok = 0, bad = 0; const t = (name, v, x) => { v ? ok++ : bad++; console.log((v ? 'ok   ' : 'FAIL ') + name + (v ? '' : ' ' + JSON.stringify(x))); };
try {
  await cmd('session.new', { capabilities: { alwaysMatch: { unhandledPromptBehavior: { default: 'ignore' } } } }); await cmd('session.subscribe', { events: ['browsingContext.userPromptOpened'] });
  const ext = await cmd('webExtension.install', { extensionData: { type: 'path', path: path.resolve('umbra-firefox') } }); t('installs', ext.extension, ext); await sleep(6000);
  const urls = async () => (await cmd('browsingContext.getTree', { maxDepth: 0 })).contexts;
  for (const [host, k] of [['eng.nl', 'vol'], ['eng.nl', 'lus'], ['eng.nl', 'vraag'], ['eng.nl', 'blijf'], ['goed.nl', 'film']]) {
    const { context } = await cmd('browsingContext.create', { type: 'tab' }); boxes = 0; cmd('browsingContext.navigate', { context, url: `http://${host}:${at}/${k}`, wait: 'none' }).catch(() => {}); await sleep(1500);
    if (['vol', 'blijf', 'film'].includes(k)) await Promise.race([cmd('input.performActions', { context, actions: [{ type: 'pointer', id: 'm', actions: [{ type: 'pointerMove', x: 400, y: 400 }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }] }] }).catch(() => {}), sleep(1500)]);
    let warn = false; for (let i = 0; i < 60 && !warn; i++) { await sleep(100); warn = (await urls()).some(x => /blocked\.html\?scare#/.test(x.url)); if (k === 'film' && i > 20) break; }
    if (k === 'film') { const r = await cmd('script.evaluate', { expression: 'document.documentElement.dataset.vol', target: { context }, awaitPromise: false }); t('normal page keeps its full screen', !warn && r.result.value === '1', r); } else t(`fake screen, ${k}: warns, no message box`, warn && !boxes, [boxes, (await urls()).map(x => x.url)]);
    for (const x of await urls()) if (/scare#|eng\.nl|goed\.nl/.test(x.url)) await cmd('browsingContext.close', { context: x.context }).catch(() => {});
  }
} catch (e) { t('no trouble', false, String(e)); }
console.log(ok + ' ok, ' + bad + ' bad'); ff.kill(); srv.close(); await sleep(800); rmSync(dir, { recursive: true, force: true }); process.exit(bad ? 1 : 0);
