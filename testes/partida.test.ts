import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CARTAS, DESAFIOS, PRENDAS } from "@/dados/cartas";
import { abrir, assuntoDe, avancar, cartaDe, chances, comecar, devePrenda, deVoz, guardarSegredo, julgar, palpitar, pontuar, porId, preencher, sortear, sortearPrendas, trocar } from "@/jogo/partida";
import type { Partida } from "@/jogo/tipos";

function semente(n: number) { return () => { n = (n * 1664525 + 1013904223) % 4294967296; return n / 4294967296; }; }
const N: [string, string] = ["Ana", "Beto"];
const jogarCarta = (id: string) => {
  const p = comecar(N, [id]);
  return deVoz(porId.get(id)!) ? julgar(p, true) : abrir(palpitar(guardarSegredo(p, 1), 1, true));
};

describe("cartas", () => {
  it("são 150, sem id nem pergunta repetida", () => {
    expect(CARTAS).toHaveLength(150); expect(new Set(CARTAS.map((c) => c.id)).size).toBe(150);
    expect(new Set(CARTAS.map((c) => c.p.toLowerCase())).size).toBe(150);
  });
  it("todo desafio é de uma carta que existe", () => { for (const id of DESAFIOS) expect(porId.has(id), id).toBe(true); });
  it("122 normais, 18 picantes e 10 Luz Apagada", () => {
    const n = (k: string) => CARTAS.filter((c) => c.clima === k).length;
    expect([n("normal"), n("picante"), n("luz")]).toEqual([122, 18, 10]);
  });
  it("cabem na tela e não sobra marcador", () => {
    for (const c of CARTAS) for (const t of [c.p, c.g, c.conta, ...(c.opcoes ?? []), ...(c.pontas ?? [])]) {
      expect(t.length, `${c.id}: ${t}`).toBeLessThanOrEqual(100); expect(preencher(t, N, 0)).not.toMatch(/[{}]/);
    }
    for (const t of Object.values(PRENDAS).flat().map((x) => x.t)) { expect(t.length).toBeLessThanOrEqual(88); expect(preencher(t, N, 1)).not.toMatch(/[{}]/); }
  });
});

describe("baralho", () => {
  it("mostra as 150 cartas em 15 partidas, sem repetir", () => {
    for (let s = 1; s <= 60; s++) {
      const sorte = semente(s), vistas = new Set<string>();
      for (let i = 0; i < 15; i++) {
        const r = sortear(vistas, sorte); expect(r.recomecar).toBe(false); expect(r.cartas).toHaveLength(10);
        for (const id of r.cartas) { expect(vistas.has(id)).toBe(false); vistas.add(id); }
        const quentes = r.cartas.filter((id) => porId.get(id)!.clima !== "normal");
        expect(quentes.length).toBeLessThanOrEqual(3);
        if (i < 6) expect(new Set(r.cartas.map((id) => porId.get(id)!.tipo)).size).toBeGreaterThanOrEqual(4);
      }
      expect(vistas.size).toBe(150);
      const fim = sortear(vistas, sorte); expect(fim.recomecar).toBe(true); expect(new Set(fim.cartas).size).toBe(10);
    }
  });
});

describe("surpresa", () => {
  it("nada antes da partida fala das cartas picantes", () => {
    for (const f of ["src/jogo/ComoSeJoga.tsx", "src/app/page.tsx", "src/app/layout.tsx", "src/app/privacidade/page.tsx", "src/app/termos/page.tsx"])
      expect(readFileSync(f, "utf8"), f).not.toMatch(/picante|luz apagada|ousad/i);
  });
});

describe("partida", () => {
  const jogar = (p: Partida, acertar: boolean) => {
    const telas: string[] = []; let guarda = 0;
    while (p.etapa !== "fim" && guarda++ < 200) {
      telas.push(p.etapa); const c = cartaDe(p), a = assuntoDe(p);
      if (p.etapa === "passar") p = { ...p, etapa: p.destino };
      else if (p.etapa === "segredo") { expect(p.comQuem).toBe(a); p = deVoz(c) ? julgar(p, acertar) : guardarSegredo(p, 0); }
      else if (p.etapa === "palpite") { expect(p.comQuem).toBe(1 - a); p = palpitar(p, acertar ? 0 : c.tipo === "termometro" ? 9 : 1, true); }
      else if (p.etapa === "abrir") p = abrir(p);
      else p = avancar(p);
    }
    return { p, telas };
  };
  it("quem acerta tudo chega ao máximo, e quem erra tudo fica em zero", () => {
    for (let s = 1; s < 30; s++) {
      const { cartas } = sortear(new Set(), semente(s));
      const bom = jogar(comecar(N, cartas), true).p, ruim = jogar(comecar(N, cartas), false).p;
      expect(bom.etapa).toBe("fim"); expect(bom.pontos).toBe(bom.maximo); expect(ruim.placar).toEqual([0, 0]); expect(ruim.pontos).toBe(0);
      expect(bom.descobertas.filter((d) => d.assunto === 0)).toHaveLength(5);
    }
  });
  it("cada acerto é de quem deu o palpite, e combinar é só do casal", () => {
    const um = (id: string) => jogarCarta(id);
    expect(um("e01")).toMatchObject({ placar: [0, 2], pontos: 2 }); expect(um("c01")).toMatchObject({ placar: [0, 2], pontos: 2 });
    expect(um("v01")).toMatchObject({ placar: [0, 0], pontos: 1 }); expect(um("s01")).toMatchObject({ placar: [0, 0], pontos: 1 });
  });
  it("os dois têm as mesmas chances em todo o baralho", () => {
    for (let s = 1; s <= 40; s++) { const vistas = new Set<string>(), sorte = semente(s);
      for (let i = 0; i < 15; i++) { const r = sortear(vistas, sorte).cartas; r.forEach((id) => vistas.add(id));
        const [a, b] = chances(r.map((id) => porId.get(id)!)); expect(Math.abs(a - b)).toBe(0); }
      const f = chances(sortear(vistas, sorte).cartas.map((id) => porId.get(id)!)); expect(f[0]).toBe(f[1]); }
  });
  it("são 140 prendas, sem repetir, metade de fazer e metade de dizer", () => {
    expect(Object.values(PRENDAS).map((l) => [l.length, l.filter((x) => x.d).length])).toEqual([[60, 30], [40, 20], [40, 20]]);
    expect(new Set(Object.values(PRENDAS).flat().map((x) => x.t)).size).toBe(140);
  });
  it("as portas misturam fazer e dizer, e só repetem prenda quando a lista acaba", () => {
    for (const clima of ["normal", "picante", "luz"] as const) for (let s = 1; s < 20; s++) {
      const sorte = semente(s), abertas = new Set<string>(); let r = sortearPrendas(clima, abertas, sorte);
      while (!r.recomecar) {
        expect(new Set(r.trio.map((x) => x.t)).size).toBe(3); expect(r.trio.filter((x) => x.d).length % 3).not.toBe(0);
        for (const x of r.trio) { expect(PRENDAS[clima]).toContain(x); expect(abertas.has(x.t)).toBe(false); }
        abertas.add(r.trio[0].t); r = sortearPrendas(clima, abertas, sorte);
      }
      expect(abertas.size).toBeGreaterThanOrEqual(PRENDAS[clima].length / 2); expect(r.trio).toHaveLength(3);
    }
  });
  it("nas quentes não há aposta: acertar vale o máximo, e ficar sem ponto sempre dá prenda", () => {
    for (const c of CARTAS.filter((x) => x.clima !== "normal")) {
      const p = comecar(N, [c.id, "e02"]), voz = deVoz(c);
      const bom = voz ? julgar(p, true) : abrir(palpitar(guardarSegredo(p, 1), 1)), ruim = voz ? julgar(p, false) : abrir(palpitar(guardarSegredo(p, 0), c.tipo === "termometro" ? 9 : 1));
      expect([bom.ganhou, devePrenda(bom)], c.id).toEqual([bom.maximo - 2, false]);
      expect([ruim.ganhou, devePrenda(ruim)], c.id).toEqual([0, true]);
    }
  });
  it("só errar na Certeza dá prenda, e depois dela o jogo segue", () => {
    const errar = (id: string, certeza: boolean) => abrir(palpitar(guardarSegredo(comecar(N, [id, "e02"]), 1), 3, certeza));
    expect([devePrenda(errar("e01", true)), devePrenda(errar("e01", false)), devePrenda(errar("t01", true))]).toEqual([true, false, false]);
    expect([devePrenda(errar("e40", false)), devePrenda({ ...errar("t14", false), ganhou: 0 }), devePrenda(errar("e35", false))]).toEqual([true, true, true]);
    expect(avancar({ ...errar("e01", true), etapa: "prenda" })).toMatchObject({ indice: 1, etapa: "segredo", ganhou: 0 });
  });
  it("o celular troca de mãos uma vez por carta", () => {
    const { cartas } = sortear(new Set(), semente(3));
    expect(jogar(comecar(N, cartas), true).telas.filter((t) => t === "passar").length).toBeLessThanOrEqual(11);
  });
  it("pontos do termômetro e da aposta", () => {
    const t = porId.get("t01")!, e = porId.get("e01")!;
    expect([pontuar(t, 5, 5, false), pontuar(t, 5, 6, false), pontuar(t, 5, 7, false), pontuar(t, 5, 8, false)]).toEqual([2, 2, 1, 0]);
    expect([pontuar(e, 1, 1, false), pontuar(e, 1, 1, true), pontuar(e, 1, 2, true)]).toEqual([1, 2, 0]);
  });
  it("trocar uma carta quente traz outra do mesmo clima, e só vira normal quando elas acabam", () => {
    const quentes = new Set(CARTAS.filter((c) => c.clima !== "normal").map((c) => c.id));
    let p: Partida = { ...guardarSegredo({ ...comecar(N, ["e40", ...sortear(quentes, semente(2)).cartas.slice(1)]), etapa: "segredo" }, 2), etapa: "palpite" };
    const vistas = new Set<string>();
    for (let i = 0; i < 9; i++) {
      vistas.add(p.cartas[0]); p = trocar(p, vistas, semente(5 + i));
      expect(cartaDe(p).clima).toBe("luz"); expect(vistas.has(p.cartas[0])).toBe(false); expect(p.segredo).toBeNull(); expect(p.comQuem).toBe(0); expect(new Set(p.cartas).size).toBe(10);
    }
    vistas.add(p.cartas[0]); expect(cartaDe(trocar(p, vistas, semente(3))).clima).toBe("normal");
  });
  it("tocar duas vezes não soma pontos nem pula carta", () => {
    let p = comecar(N, ["e01", "e02"]); p = abrir(palpitar(guardarSegredo(p, 1), 1, true));
    expect(abrir(p).pontos).toBe(2); expect(avancar(avancar(p)).indice).toBe(1);
  });
});
