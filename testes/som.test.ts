import { afterEach, beforeEach, expect, test, vi } from "vitest";

const criados: { state: string; currentTime: number }[] = [];
const ouvintes: Record<string, (() => void)[]> = {};
const sessao = { type: "auto" };
beforeEach(() => {
  vi.resetModules(); criados.length = 0; for (const k in ouvintes) delete ouvintes[k]; sessao.type = "auto";
  const no = (): unknown => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === "getChannelData" ? () => new Float32Array(8) : no(), set: () => true, apply: () => no() });
  class Falso { state = "running"; currentTime = criados.length; sampleRate = 8000; destination = no();
    constructor() { criados.push(this); return new Proxy(this, { get: (o, k) => k in o ? (o as never)[k] : no(), set: (o, k, v) => { (o as never as Record<PropertyKey, unknown>)[k] = v; return true; } }); }
    resume() { return Promise.resolve(); } close() { this.state = "closed"; return Promise.resolve(); } }
  vi.stubGlobal("AudioContext", Falso); vi.stubGlobal("window", { AudioContext: Falso });
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });
  vi.stubGlobal("navigator", { vendor: "Apple Computer, Inc.", audioSession: sessao });
  vi.stubGlobal("document", { hidden: false, addEventListener: (t: string, f: () => void) => (ouvintes[t] ??= []).push(f) });
});
afterEach(() => vi.unstubAllGlobals());

test("no Safari, o primeiro toque depois de voltar à página monta o áudio de novo", async () => {
  const { acordarSom } = await import("../src/jogo/som");
  acordarSom(); acordarSom();
  expect(criados).toHaveLength(1);
  expect(sessao.type).toBe("playback");
  ouvintes.visibilitychange!.forEach((f) => f());
  expect(criados).toHaveLength(1);
  acordarSom();
  expect(criados).toHaveLength(2);
  expect(criados[0]!.state).toBe("closed");
});
