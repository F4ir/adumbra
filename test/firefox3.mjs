// Parts of YouTube videos in a real Firefox: the bar, skipping, "Watch anyway" and the button. Runs on Linux, next to ff/firefox and umbra-firefox, like firefox.mjs.
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const sleep = ms => new Promise(r => setTimeout(r, ms)), dir = mkdtempSync('/tmp/umbra-ff-'), port = 9377;
writeFileSync(path.join(dir, 'user.js'), 'user_pref("media.autoplay.default", 0);\n');
const ff = spawn('./ff/firefox/firefox', ['--headless', '--profile', dir, '--remote-debugging-port', port, '--width', 1280, '--height', 850], { stdio: 'ignore', env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' } });
let ws; for (let i = 0; i < 40 && !ws; i++) { await sleep(500); ws = await new Promise(r => { const w = new WebSocket(`ws://127.0.0.1:${port}/session`); w.onopen = () => r(w); w.onerror = () => r(null); }); }
let n = 0; const wait = new Map(), logs = []; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [y, no] = wait.get(m.id); m.type === 'error' ? no(new Error(m.error + ': ' + m.message)) : y(m.result); } else if (m.method === 'log.entryAdded' && m.params.level === 'error') logs.push((m.params.text ?? '').slice(0, 160)); };
const cmd = (method, params = {}) => new Promise((y, no) => { const id = ++n; wait.set(id, [y, no]); ws.send(JSON.stringify({ id, method, params })); });
let ok = 0, bad = 0; const t = (name, v, x) => { v ? ok++ : bad++; console.log((v ? 'ok   ' : 'FAIL ') + name + (v ? '' : ' ' + JSON.stringify(x))); };
try {
  await cmd('session.new', { capabilities: {} }); await cmd('session.subscribe', { events: ['log.entryAdded'] });
  const ext = await cmd('webExtension.install', { extensionData: { type: 'path', path: path.resolve('umbra-firefox') } }); t('installs', ext.extension, ext); await sleep(6000);
  const { context } = await cmd('browsingContext.create', { type: 'tab' });
  const go = (url, w = 'interactive') => cmd('browsingContext.navigate', { context, url, wait: w }).catch(e => e.message);
  const js = async (e, c = context) => { const r = await cmd('script.evaluate', { expression: `(async()=>JSON.stringify(await (${e})))()`, target: { context: c }, awaitPromise: true, userActivation: true }); return r.type === 'success' ? JSON.parse(r.result.value ?? 'null') : 'ERR ' + r.exceptionDetails?.text; };
  const shot = async f => writeFileSync(f, Buffer.from((await cmd('browsingContext.captureScreenshot', { context })).data, 'base64'));
  const V = `document.querySelector('#movie_player video')`, at = s => js(`(()=>{const v=${V};v.muted=true;v.currentTime=${s};v.play().catch(()=>{});return 1})()`), now = () => js(`${V}?.currentTime??-1`), txt = s => js(`document.querySelector('${s}')?.textContent??''`), until = async (f, ms) => { const w = Date.now(); let v; while (Date.now() - w < ms) { v = await f().catch(() => 0); if (v && !String(v).startsWith('ERR')) return v; await sleep(200); } return 0; };
  const A = 61.624, B = 96.922; await cmd('storage.setCookie', { cookie: { name: 'SOCS', value: { type: 'string', value: 'CAI' }, domain: '.youtube.com', path: '/', secure: true } }).catch(() => {}); await go('https://www.youtube.com/watch?v=Y9JZ3DA3IIM'); t('video plays', await until(async () => { await js(`(()=>{const v=${V};v.muted=true;v.play().catch(()=>{});return 1})()`); return (await now()) > 4; }, 30000)); await sleep(1500);
  t('green on the bar', await until(() => js(`getComputedStyle(document.querySelector('.umbra-seg')).backgroundColor==='rgb(0, 212, 0)'`), 8000)); await at(A + 1); await until(async () => (await now()) > B - .2, 5000); let n = await now(); t('skipped', n >= B - .1 && n < B + 2, n); t('says so', /^Sponsor (skipped|overgeslagen)/.test(await txt('.umbra-toast')), await txt('.umbra-toast')); await shot('ff-parts.png');
  await js(`(document.querySelector('.umbra-toast button').click(),1)`); await sleep(1500); n = await now(); t('Watch anyway', n >= A - .2 && n < A + 6, n); t('button', !!(await txt('.umbra-skip')), await txt('.umbra-skip')); await js(`(document.querySelector('.umbra-skip').click(),1)`); await sleep(600); n = await now(); t('the button skips', n >= B - .1, n); t('no errors from Adumbra', !logs.some(x => /umbra|moz-extension/i.test(x)), logs.slice(0, 3));
  console.log(`${ok} ok, ${bad} bad`);
} catch (e) { console.log('STOP', e.message); }
ff.kill(); await sleep(800); rmSync(dir, { recursive: true, force: true }); process.exit(0);
