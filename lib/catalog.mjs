const ENV = globalThis.process?.env || {}, UA = globalThis.process?.versions ? {'User-Agent': 'ALTHIVO'} : {};
const HF = ENV.ALTHIVO_HF || 'https://huggingface.co';
const web = async (u, kind = 'json', ms = 15000) => { const r = await fetch(u, {signal: AbortSignal.timeout(ms), headers: UA}); if (!r.ok) throw Error('No answer'); return kind === 'json' ? r.json() : (await r.text()).slice(0, 600000) };
const OLIB = ENV.ALTHIVO_OLIB || 'https://ollama.com', MS = ENV.ALTHIVO_MS || 'https://modelscope.cn', GH = ENV.ALTHIVO_GH || 'https://api.github.com';
const junk = /embed|rerank|mmproj|whisper|tts|bge-|minilm/i;
const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const many = t => { const m = /([\d.]+)\s*([KMB]?)/i.exec(t || ''); return m ? Math.round(m[1] * ({K: 1e3, M: 1e6, B: 1e9}[m[2].toUpperCase()] || 1)) : 0 };
const fromHF = m => ({src: 'hf', id: m.id, params: m.gguf?.total || 0, ctx: m.gguf?.context_length || 0, pull: 'hf.co/' + m.id});
const listHF = async q => { const get = async s => (await web(`${HF}/api/models?${s}&filter=gguf&filter=conversational&expand[]=gguf`, 'json', 20000)).filter(m => m.gguf?.total > 5e8 && !junk.test(m.id)).map(fromHF);
  if (q) return get(`search=${encodeURIComponent(q)}&sort=downloads&limit=50`);
  const sets = (await Promise.allSettled(['unsloth', 'lmstudio-community', 'ggml-org', 'bartowski'].map(a => get(`author=${a}&sort=trendingScore&limit=25`)))).filter(x => x.status === 'fulfilled').map(x => x.value); if (!sets.length) throw Error('No answer'); return weave(sets) };
const listOllama = async q => { const h = await web(`${OLIB}/search?q=${encodeURIComponent(q)}${q ? '' : '&o=popular'}`, 'text'), out = [];
  for (const part of h.split(/(?=<a[^>]+href="\/library\/)/).slice(1)) { const id = /href="\/library\/([\w.-]+)"/.exec(part)?.[1], t = part.split('</a>')[0]; if (!id || junk.test(id) || out.some(x => x.id === id)) continue;
    const sizes = [...new Set([...t.matchAll(/>\s*(\d+(?:\.\d+)?[bm])\s*</gi)].map(m => m[1].toLowerCase()))];
    out.push({src: 'ollama', id, about: plain(/<p[^>]*>([\s\S]*?)<\/p>/.exec(t)?.[1] || ''), sizes, params: sizes.length ? many(sizes[0]) : 0, downloads: many(plain(/x-test-pull-count[^>]*>([\s\S]*?)</.exec(t)?.[1] || '')), pull: id + (sizes.length ? ':' + sizes[0] : '')}) } return out };
const listMS = async q => { const j = await web(`${MS}/openapi/v1/models?search=${encodeURIComponent((q + ' gguf').trim())}&page_size=30&sort=downloads`); return (j.data?.models || []).filter(m => /gguf/i.test(m.id) && !junk.test(m.id) && !m.private && !m.gated).map(m => ({src: 'ms', id: m.id, params: m.params > 5e8 ? m.params : 0, downloads: m.downloads, pull: 'modelscope.cn/' + m.id})) };
const nameKey = i => i.split('/').pop().toLowerCase().replace(/^[a-z]+_/, '').replace(/[-_.]?gguf/, '');
function weave(sets) { const seen = new Set(), all = []; for (let i = 0; i < 60; i++) for (const s of sets) { const m = s[i]; if (!m || seen.has(nameKey(m.id))) continue; seen.add(nameKey(m.id)); all.push(m) } return all }
async function findModels(q) { const all = globalThis.process?.versions ? [['hf', listHF], ['ollama', listOllama], ['ms', listMS]] : [['hf', listHF]], names = all.map(x => x[0]), r = await Promise.allSettled(all.map(x => x[1](q)));
  const down = names.filter((_, i) => r[i].status === 'rejected'); if (down.length === names.length) throw Error('offline'); return {models: weave(r.filter(x => x.status === 'fulfilled').map(x => x.value)), down} }
const body = t => t.replace(/^\uFEFF?---\n[\s\S]*?\n---\n/, '');
const bio = t => { for (const p of body(t).split(/\n\s*\n/)) { const x = p.trim(); if (/^(#|<|\||!|\[!|[-*] |>|```|\d+\.)/.test(x)) continue; const y = x.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim(); if (y.length > 70) return y.slice(0, 420) } return '' };
const ghLink = t => { for (const m of t.matchAll(/github\.com\/([\w.-]+)\/([\w.-]+)/g)) { const r = m[2].replace(/\.git$|\.$/, ''); if (!/^(ggml-org|ggerganov|unslothai|huggingface|vllm-project|sgl-project|ollama|lmstudio-ai|abetlen|ml-explore|features|orgs|sponsors)$/i.test(m[1]) && r) return `${m[1]}/${r}` } return '' };
const ok = p => p.then(x => x, () => null);
async function modelInfo(src, id) {
  if (!/^[\w.-]+(\/[\w.-]+)?$/.test(id) || id.includes('..')) throw Error('Unknown model');
  const o = {src, id, links: [], files: []}; let readme = '';
  if (src === 'ollama') { const h = await web(`${OLIB}/library/${id}`, 'text'); o.url = `${OLIB}/library/${id}`; o.about = plain(/<meta name="description" content="([^"]*)"/.exec(h)?.[1] || ''); readme = /<textarea[^>]*>([\s\S]*?)<\/textarea>/.exec(h)?.[1] || ''; readme = readme && plain(readme.replace(/\n/g, '\u0001')).replace(/ ?\u0001 ?/g, '\n');
    const g = ghLink(readme) || ghLink([...h.matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g)].map(m => m[1]).filter(x => !/github\.com\/ollama/.test(x)).join(' ')); if (g) o.gh = g;
    const seen = new Set(); for (const m of h.matchAll(new RegExp(`href="/library/(${id.replace(/\./g, '\\.')}:[\\w.-]+)"([\\s\\S]{0,900}?)(\\d+(?:\\.\\d+)?)\\s?GB`, 'g'))) if (!seen.has(m[1])) { seen.add(m[1]); o.files.push({pull: m[1], name: m[1].split(':')[1], size: m[3] * 1e9}) } }
  else if (src === 'ms') { const j = await ok(web(`${MS}/openapi/v1/models/${id}`)), d = j?.data || {}; o.url = `${MS}/models/${id}`; Object.assign(o, {license: d.license, downloads: d.downloads, likes: d.likes, updated: d.last_modified, params: d.params}); readme = await ok(web(`${MS}/models/${id}/resolve/master/README.md`, 'text')) || '' }
  else { const j = await web(`${HF}/api/models/${id}?blobs=true`); o.url = `https://huggingface.co/${id}`; const base = [j.cardData?.base_model].flat().filter(Boolean)[0];
    Object.assign(o, {license: j.cardData?.license_name || j.cardData?.license, downloads: j.downloads, likes: j.likes, updated: j.lastModified, params: j.gguf?.total || j.safetensors?.total, ctx: j.gguf?.context_length, arch: j.gguf?.architecture, langs: [j.cardData?.language].flat().filter(Boolean).slice(0, 12), base});
    const seen = new Set(); for (const f of j.siblings || []) { const q = /[-_.]((?:UD-)?(?:IQ|Q)\d\w*|BF16|F16)\.gguf$/i.exec(f.rfilename); if (q && !/mmproj|mtp|\//i.test(f.rfilename) && !seen.has(q[1])) { seen.add(q[1]); o.files.push({pull: `hf.co/${id}:${q[1]}`, name: q[1], size: f.size || 0}) } }
    const [r1, r2] = await Promise.all([ok(web(`${HF}/${id}/raw/main/README.md`, 'text')), base && /^[\w.-]+\/[\w.-]+$/.test(base) ? ok(web(`${HF}/${base}/raw/main/README.md`, 'text')) : null]); readme = r2 && r2.length > 500 ? r2 : r1 || ''; if (base) o.links.push({name: base, url: `https://huggingface.co/${base}`}) }
  readme = body(readme); o.about ||= bio(readme); o.gh ||= ghLink(readme); o.files.sort((a, b) => a.size - b.size);
  if (o.gh) { const g = await ok(web(`${GH}/repos/${o.gh}`, 'json', 8000)); o.github = {name: o.gh, url: 'https://github.com/' + o.gh, about: g?.description || '', stars: g?.stargazers_count, lang: g?.language || '', issues: g?.open_issues_count, updated: g?.pushed_at} } delete o.gh;
  o.readme = readme.slice(0, 40000); return o;
}

export {findModels, modelInfo, web};
