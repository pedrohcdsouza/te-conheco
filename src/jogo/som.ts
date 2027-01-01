/** Sons criados na hora pelo navegador, sem arquivos. Curtos, baixos e com eco leve. */
const CHAVE = "te-conheco:som";
let ctx: AudioContext | null = null, saida: GainNode | null = null, ligado: boolean | null = null;

export function somLigado(): boolean {
  if (ligado === null) { try { ligado = localStorage.getItem(CHAVE) !== "nao"; } catch { ligado = true; } }
  return ligado;
}
export function ligarSom(v: boolean) {
  ligado = v; try { localStorage.setItem(CHAVE, v ? "sim" : "nao"); } catch {}
  if (saida && ctx) saida.gain.setTargetAtTime(v ? 0.55 : 0, ctx.currentTime, 0.02);
}
/** O Safari pode calar o áudio quando a página sai da tela, mesmo dizendo que ele está ativo. */
let refazer = false, relogio = { audio: -1, visto: 0 };
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => {
  if (ctx && !document.hidden && /apple/i.test(navigator.vendor ?? "")) refazer = true;
});
function montar() {
  const velho = ctx;
  // No iPhone: toca mesmo no modo silencioso. Quem não quer som usa o botão do jogo.
  const sessao = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (sessao) sessao.type = "playback";
  ctx = new AudioContext(); saida = ctx.createGain(); saida.gain.value = somLigado() ? 0.55 : 0;
  const eco = ctx.createDelay(1), volta = ctx.createGain(), abafa = ctx.createBiquadFilter(), limite = ctx.createDynamicsCompressor();
  eco.delayTime.value = 0.19; volta.gain.value = 0.26; abafa.type = "lowpass"; abafa.frequency.value = 2200;
  saida.connect(limite); saida.connect(eco); eco.connect(abafa); abafa.connect(volta); volta.connect(eco); volta.connect(limite); limite.connect(ctx.destination);
  refazer = false; relogio = { audio: -1, visto: 0 };
  void velho?.close().catch(() => {});
}
/** A cada toque: cria o áudio, retoma ou monta de novo se ele travou. O navegador só libera áudio depois de um toque. */
export function acordarSom() {
  try {
    const agora = performance.now();
    const travou = !!ctx && ctx.state === "running" && relogio.audio === ctx.currentTime && agora - relogio.visto > 700;
    if (!ctx || refazer || travou || ctx.state === "closed") montar();
    const c = ctx!;
    if (c.state !== "running") {
      void c.resume().catch(() => {});
      setTimeout(() => { if (ctx === c && c.state !== "running") refazer = true; }, 400);
    }
    if (relogio.audio !== c.currentTime) relogio = { audio: c.currentTime, visto: agora };
  } catch {}
}

function nota(freq: number, em: number, dura: number, volume: number, forma: OscillatorType = "sine", ate = freq) {
  if (!ctx || !saida) return;
  const t = ctx.currentTime + em, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = forma; o.frequency.setValueAtTime(freq, t); if (ate !== freq) o.frequency.exponentialRampToValueAtTime(ate, t + dura);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.03, dura / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(saida); o.start(t); o.stop(t + dura + 0.05);
}
/** Sopro filtrado: papel, metal ou ar, conforme a frequência. */
function sopro(em: number, dura: number, volume: number, de: number, ate: number, q = 1) {
  if (!ctx || !saida) return;
  const t = ctx.currentTime + em, n = Math.ceil(ctx.sampleRate * dura), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + dura);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + dura * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  s.connect(f).connect(g).connect(saida); s.start(t);
}
/** Sininho: a nota e um harmônico bem fraco. */
const sino = (f: number, em: number, v = 0.16, dura = 1.1) => { nota(f, em, dura, v); nota(f * 2.76, em, dura * 0.4, v * 0.16); };
const batida = (em: number, v: number) => { nota(78, em, 0.2, v, "sine", 46); nota(70, em + 0.24, 0.24, v * 0.75, "sine", 42); };

const SONS = {
  toque: () => nota(430, 0, 0.07, 0.07, "triangle", 330),
  carta: () => sopro(0, 0.24, 0.16, 900, 3200, 0.8),
  chave: () => { sopro(0, 0.04, 0.4, 3000, 1800, 5); nota(180, 0.02, 0.07, 0.16, "triangle", 120); sopro(0.2, 0.05, 0.5, 2400, 1400, 5); nota(130, 0.21, 0.14, 0.24, "triangle", 70); sopro(0.28, 0.6, 0.09, 500, 3600, 0.9); },
  acerto: () => [523.25, 659.25, 783.99].forEach((f, i) => sino(f, i * 0.09)),
  acertao: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sino(f, i * 0.085, 0.16, 1.3)),
  erro: () => { nota(329.63, 0, 0.32, 0.13, "triangle"); nota(261.63, 0.17, 0.5, 0.12, "triangle"); },
  casal: () => { sino(587.33, 0); sino(880, 0.02, 0.11); sino(739.99, 0.2, 0.13); },
  picante: () => { batida(0, 0.6); batida(0.8, 0.5); nota(220, 0.1, 1.5, 0.045, "sine"); nota(277.18, 0.3, 1.4, 0.04, "sine"); },
  luz: () => { sopro(0, 0.03, 0.4, 2600, 1600, 6); batida(0.35, 0.75); batida(1.2, 0.65); nota(110, 0.3, 2, 0.08, "sine"); nota(130.81, 0.5, 1.9, 0.06, "sine"); },
  porta: () => { sopro(0, 0.55, 0.1, 260, 900, 2.5); nota(92, 0, 0.5, 0.08, "triangle", 128); sino(659.25, 0.42, 0.11); sino(987.77, 0.52, 0.1, 1.4); },
  sobe: () => { nota(196, 0, 1, 0.07, "triangle", 523.25); nota(98, 0, 1, 0.06, "sine", 261.63); },
  conta: () => nota(440, 0, 0.12, 0.15, "triangle"),
  ja: () => { sino(880, 0, 0.18, 0.7); nota(440, 0, 0.2, 0.1, "triangle"); },
  final: () => [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sino(f, i * 0.14, 0.15, i === 4 ? 2 : 1)),
};
export type Som = keyof typeof SONS;
export function tocar(som: Som) { if (somLigado() && ctx) try { SONS[som](); } catch {} }
