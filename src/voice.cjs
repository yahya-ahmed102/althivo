const {join} = require('node:path'), s = require('sherpa-onnx-node'), dir = process.argv[2], T = f => join(dir, 'speak', f), fs = require('node:fs'), BIG = fs.existsSync(join(dir, 'hear2', 'ok')), W = f => join(dir, BIG ? 'hear2' : 'hear', (BIG ? 'turbo-' : 'base-') + f);
let tts, ears = {};
const mouth = () => tts ||= new s.OfflineTts({model: {supertonic: {durationPredictor: T('duration_predictor.int8.onnx'), textEncoder: T('text_encoder.int8.onnx'), vectorEstimator: T('vector_estimator.int8.onnx'), vocoder: T('vocoder.int8.onnx'), ttsJson: T('tts.json'), unicodeIndexer: T('unicode_indexer.bin'), voiceStyle: T('althivo-voice.bin')}, numThreads: 4, debug: false, provider: 'cpu'}});
const ear = l => { if (BIG && !ears[l]) ears = {}; return ears[l] ||= new s.OfflineRecognizer({featConfig: {sampleRate: 16000, featureDim: 80}, modelConfig: {whisper: {encoder: W('encoder.int8.onnx'), decoder: W('decoder.int8.onnx'), language: l, task: 'transcribe', tailPaddings: -1}, tokens: W('tokens.txt'), numThreads: 4, provider: 'cpu', debug: 0}}) };
const split = a => {
  const max = 27 * 16000, o = []; let at = 0;
  while (a.length - at > max) { let cut = at + max, low = Infinity; for (let i = at + 18 * 16000; i < at + max - 3200; i += 1600) { let e = 0; for (let j = i; j < i + 3200; j += 4) e += a[j] * a[j]; if (e < low) { low = e; cut = i + 1600 } } o.push(a.slice(at, cut)); at = cut }
  o.push(a.slice(at)); return o;
};
const tame = x => x.replace(/(.)\1{7,}/gsu, '$1').replace(/(\S{1,24}\s+)\1{4,}/gu, '$1').trim();
process.on('message', m => {
  try {
    if (m.do === 'say') { const a = mouth().generate({text: m.text, sid: m.voice, speed: 1.05, enableExternalBuffer: false, generationConfig: {sid: m.voice, speed: 1.05, numSteps: 8, extra: {lang: m.lang}}}); process.send({id: m.id, rate: a.sampleRate, samples: a.samples}) }
    else { const o = []; for (const part of split(m.samples)) { const st = ear(m.lang).createStream(); st.acceptWaveform({sampleRate: 16000, samples: part}); ear(m.lang).decode(st); o.push(tame(ear(m.lang).getResult(st).text)) } process.send({id: m.id, text: o.filter(Boolean).join(' ')}) }
  } catch (e) { process.send({id: m.id, error: e.message}) }
});
process.on('disconnect', () => process.exit());
