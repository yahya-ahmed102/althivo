import {execFile} from 'node:child_process';
import {readFileSync, readdirSync} from 'node:fs';
import {cpus, totalmem, hostname, loadavg, platform, networkInterfaces} from 'node:os';

const run = (bin, args, timeout = 9000) => new Promise(ok => execFile(bin, args, {timeout, encoding: 'utf8'}, (e, out) => ok(e ? '' : out)));
let facts = null;
const about = async () => {
  const o = {name: hostname().replace(/\.local$/, ''), chip: cpus()[0]?.model?.trim() || '', cores: cpus().length, ram: totalmem(), kind: 'Computer', gpu: '', vram: 0};
  if (platform() === 'darwin') { try { const h = JSON.parse(await run('system_profiler', ['SPHardwareDataType', '-json'], 15000)).SPHardwareDataType[0]; o.kind = h.machine_name || 'Mac'; o.chip = h.chip_type || h.cpu_type || o.chip } catch {} o.apple = /^Apple/.test(o.chip); o.fanless = /MacBook Air/.test(o.kind) && o.apple }
  const g = (await run('nvidia-smi', ['--query-gpu=name,memory.total', '--format=csv,noheader,nounits'], 4000)).trim().split('\n')[0]; if (g) { const [n, m] = g.split(', '); o.gpu = n; o.vram = +m * 1048576 }
  const m = o.ram / 2 ** 30, max = /M\d+ (Max|Ultra)/.test(o.chip); o.score = o.apple ? (m >= 60 || (max && m >= 30) ? 5 : m >= 23 ? 4 : m >= 15 ? 4 : 3) : o.vram > 2e10 ? 5 : o.vram > 7e9 ? 4 : o.vram > 5e9 ? 3 : m >= 30 ? 3 : m >= 15 ? 2 : m >= 7 ? 2 : 1; return o;
};
const degrees = async () => {
  const g = parseInt(await run('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader'], 4000)) || 0; let c = 0;
  try { for (const z of readdirSync('/sys/class/thermal').filter(x => x.startsWith('thermal_zone'))) c = Math.max(c, +readFileSync(`/sys/class/thermal/${z}/temp`, 'utf8') / 1000 || 0) } catch {} return {hotCpu: Math.round(c), hotGpu: g};
};
export const machine = async (heat = () => '') => {
  facts ||= about(); const f = await facts, d = platform() === 'darwin' ? {hotCpu: 0, hotGpu: 0} : await degrees(); let battery = null;
  if (platform() === 'darwin') { const p = await run('pmset', ['-g', 'batt'], 4000), m = /(\d+)%/.exec(p); if (m) battery = {level: +m[1], plugged: /AC Power/.test(p)} }
  const top = Math.max(d.hotCpu, d.hotGpu); return {...f, battery, ...d, heat: top ? top >= 90 ? 'critical' : top >= 80 ? 'serious' : top >= 50 ? 'fair' : 'nominal' : heat() || '', load: Math.min(1, loadavg()[0] / f.cores)};
};
export const lanAddress = () => { const l = Object.entries(networkInterfaces()).flatMap(([n, a]) => (a || []).filter(x => x.family === 'IPv4' && !x.internal).map(x => [n, x.address])).filter(([, a]) => /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a)); return (l.find(([n]) => /^(en|wl|eth)/.test(n)) || l[0])?.[1] || '' };
