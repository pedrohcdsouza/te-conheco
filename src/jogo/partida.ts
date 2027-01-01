import { CARTAS, PRENDAS, type Prenda } from "@/dados/cartas";
import type { Carta, Clima, Etapa, Partida, Tipo } from "./tipos";

export const POR_PARTIDA = 10;
export const porId = new Map(CARTAS.map((c) => [c.id, c]));
export type Sorteio = () => number;

export function embaralhar<T>(lista: readonly T[], sorte: Sorteio = Math.random): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Escolhe tipos na proporção do que resta, para o fim do baralho não ficar com um tipo só. */
function variar(pool: Carta[], quantas: number, sorte: Sorteio): Carta[] {
  if (quantas <= 0) return [];
  const montes = new Map<Tipo, Carta[]>();
  for (const c of embaralhar(pool, sorte)) montes.set(c.tipo, [...(montes.get(c.tipo) ?? []), c]);
  const cotas = [...montes].map(([tipo, cartas]) => {
    const ideal = (cartas.length / pool.length) * quantas;
    return { tipo, cartas, n: Math.floor(ideal), resto: ideal % 1 + sorte() * 0.3 };
  });
  let faltam = quantas - cotas.reduce((s, c) => s + c.n, 0);
  for (const c of [...cotas].sort((a, b) => b.resto - a.resto)) if (faltam > 0 && c.n < c.cartas.length) { c.n++; faltam--; }
  return cotas.flatMap((c) => c.cartas.slice(0, c.n));
}

export const valorMaximo = (c: Carta) => (soDoCasal(c) ? 1 : 2);
/** Nas cartas de combinar, o ponto é só do casal. */
export const soDoCasal = (c: Carta) => c.tipo === "euvoce" || c.tipo === "sintonia";
const valorIndividual = (c: Carta) => (soDoCasal(c) ? 0 : valorMaximo(c));
/** Quantos pontos cada um pode fazer. Nas cartas pares o assunto é o jogador 0, e quem pontua é o 1. */
export const chances = (cartas: Carta[]): [number, number] =>
  cartas.reduce<[number, number]>((s, c, i) => { s[i % 2 ? 0 : 1] += valorIndividual(c); return s; }, [0, 0]);

/** Dá chances iguais aos dois, evita repetir o tipo em sequência e guarda as quentes para depois da quarta carta. */
function ordenar(cartas: Carta[], sorte: Sorteio): Carta[] {
  let melhor = cartas, nota = Infinity;
  for (let t = 0; t < 600 && nota > 0; t++) {
    const a = embaralhar(cartas, sorte);
    const [x, y] = chances(a), desnivel = Math.abs(x - y) - (x + y) % 4;
    const n = desnivel * 5 + a.reduce((s, c, i) => s + (i > 0 && a[i - 1].tipo === c.tipo ? 1 : 0) + (c.clima !== "normal" && i < 4 ? 3 : 0), 0);
    if (n < nota) { melhor = a; nota = n; }
  }
  return melhor;
}

/** Tira 10 cartas inéditas. Quando não há 10, completa com antigas e avisa para recomeçar a lista de vistas. */
export function sortear(vistas: ReadonlySet<string>, sorte: Sorteio = Math.random): { cartas: string[]; recomecar: boolean } {
  const novas = CARTAS.filter((c) => !vistas.has(c.id));
  if (novas.length < POR_PARTIDA) {
    const velhas = CARTAS.filter((c) => vistas.has(c.id) && c.clima === "normal");
    let antigas: Carta[] = [], t = 0;
    do antigas = embaralhar(velhas, sorte).slice(0, POR_PARTIDA - novas.length);
    while ([...novas, ...antigas].filter(soDoCasal).length % 2 && t++ < 50);
    return { cartas: ordenar([...novas, ...antigas], sorte).map((c) => c.id), recomecar: true };
  }
  const partidas = Math.ceil(novas.length / POR_PARTIDA);
  const de = (clima: string) => embaralhar(novas.filter((c) => c.clima === clima), sorte);
  const picantes = de("picante"), luzes = de("luz"), normais = de("normal");
  const mao = [...picantes.slice(0, Math.min(2, Math.ceil(picantes.length / partidas))),
    ...(sorte() < luzes.length / partidas ? luzes.slice(0, 1) : [])];
  // Um número par de cartas só do casal deixa um número par de cartas em disputa: metade para cada um.
  const casal = normais.filter(soDoCasal), disputa = normais.filter((c) => !soDoCasal(c)), vagas = POR_PARTIDA - mao.length;
  const jaTem = mao.filter(soDoCasal).length, media = novas.filter(soDoCasal).length / partidas;
  let n = Math.max(0, 2 * Math.round(media / 2) - jaTem);
  if ((n + jaTem) % 2) n++;
  while (n > Math.min(casal.length, vagas)) n -= 2;
  while (vagas - n > disputa.length && n + 2 <= casal.length) n += 2;
  n = Math.max(0, n);
  mao.push(...variar(casal, n, sorte), ...variar(disputa, Math.min(disputa.length, vagas - n), sorte));
  const sobra = embaralhar(novas.filter((c) => !mao.includes(c)), sorte);
  while (mao.length < POR_PARTIDA) mao.push(sobra.pop()!);
  return { cartas: ordenar(mao, sorte).map((c) => c.id), recomecar: false };
}

/** Só as normais têm Acho ou Certeza. Nas quentes é acertar ou pagar prenda. */
export const temAposta = (c: Carta) => c.tipo === "escolha" && c.clima === "normal";
/** Cartas de voz: ninguém digita a resposta, e quem está com o celular diz se valeu. */
export const deVoz = (c: Carta) => c.tipo === "cabeca" || c.tipo === "sintonia" || c.tipo === "lorota";
export const assuntoDe = (p: Partida) => (p.indice % 2) as 0 | 1;
export const cartaDe = (p: Partida) => porId.get(p.cartas[p.indice])!;

const LIMPO = { segredo: null, palpite: null, certeza: false, valeu: null, ganhou: 0 };
/** Se o celular está com a outra pessoa, passa por uma tela neutra antes. */
const irPara = (p: Partida, quem: 0 | 1, etapa: Etapa): Partida =>
  p.comQuem === quem ? { ...p, etapa } : { ...p, etapa: "passar", comQuem: quem, destino: etapa };

export function comecar(nomes: [string, string], cartas: string[]): Partida {
  return { nomes, cartas, indice: 0, etapa: "passar", destino: "segredo", comQuem: 0, ...LIMPO,
    placar: [0, 0], pontos: 0, maximo: cartas.reduce((s, id) => s + valorMaximo(porId.get(id)!), 0), descobertas: [] };
}

export function guardarSegredo(p: Partida, valor: number): Partida {
  return irPara({ ...p, segredo: valor }, (1 - assuntoDe(p)) as 0 | 1, "palpite");
}
export const palpitar = (p: Partida, valor: number, certeza = false): Partida => ({ ...p, palpite: valor, certeza, etapa: "abrir" });

export function pontuar(c: Carta, segredo: number, palpite: number, certeza: boolean): number {
  if (c.tipo === "termometro") { const d = Math.abs(segredo - palpite); return d <= 1 ? 2 : d === 2 ? 1 : 0; }
  if (segredo !== palpite) return 0;
  return temAposta(c) && !certeza ? 1 : valorMaximo(c);
}

export function textoResposta(c: Carta, valor: number, nomes: [string, string], assunto: 0 | 1): string {
  if (c.tipo === "escolha") return preencher(c.opcoes![valor], nomes, assunto);
  if (c.tipo === "termometro") return `${valor} de 10`;
  return nomes[valor];
}

function concluir(p: Partida, ganhou: number, resposta: string): Partida {
  const placar: [number, number] = [...p.placar];
  if (!soDoCasal(cartaDe(p))) placar[1 - assuntoDe(p)] += ganhou;
  return { ...p, etapa: "resultado", ganhou, placar, pontos: p.pontos + ganhou,
    descobertas: [...p.descobertas, { carta: p.cartas[p.indice], assunto: assuntoDe(p), resposta, ponto: ganhou > 0 }] };
}
export function abrir(p: Partida): Partida {
  if (p.etapa !== "abrir") return p;
  const c = cartaDe(p);
  return concluir(p, pontuar(c, p.segredo!, p.palpite!, p.certeza), textoResposta(c, p.segredo!, p.nomes, assuntoDe(p)));
}
/** Cartas de voz: quem está jogando diz se valeu. */
export const julgar = (p: Partida, valeu: boolean): Partida =>
  p.etapa === "resultado" || p.etapa === "prenda" ? p : concluir({ ...p, valeu }, valeu ? valorMaximo(cartaDe(p)) : 0, "");

/** Errar na Certeza custa uma prenda. Nas cartas quentes, ficar sem ponto sempre custa. */
export const devePrenda = (p: Partida) => p.ganhou === 0 && (cartaDe(p).clima !== "normal" || (temAposta(cartaDe(p)) && p.certeza));

/** Três prendas inéditas do mesmo clima, com pelo menos uma de fazer e uma de dizer. Quando acabam, a lista recomeça. */
export function sortearPrendas(clima: Clima, vistas: ReadonlySet<string>, sorte: Sorteio = Math.random): { trio: Prenda[]; recomecar: boolean } {
  const tirar = (l: Prenda[]) => { const a = embaralhar(l, sorte), f = a.find((x) => !x.d), d = a.find((x) => x.d); return f && d && a.length > 2 ? embaralhar([f, d, a.find((x) => x !== f && x !== d)!], sorte) : null; };
  const novo = tirar(PRENDAS[clima].filter((x) => !vistas.has(x.t)));
  return novo ? { trio: novo, recomecar: false } : { trio: tirar(PRENDAS[clima])!, recomecar: true };
}

export function avancar(p: Partida): Partida {
  if (p.etapa !== "resultado" && p.etapa !== "prenda") return p;
  if (p.indice + 1 >= p.cartas.length) return { ...p, etapa: "fim" };
  const q = { ...p, ...LIMPO, indice: p.indice + 1 };
  return irPara(q, assuntoDe(q), "segredo");
}

/** Troca a carta por outra inédita do mesmo clima, sem perder ponto. Quando o clima acaba, entra uma normal. */
export function trocar(p: Partida, vistas: ReadonlySet<string>, sorte: Sorteio = Math.random): Partida {
  const atual = cartaDe(p), fora = CARTAS.filter((c) => !p.cartas.includes(c.id)), ineditas = fora.filter((c) => !vistas.has(c.id));
  const mesmo = ineditas.filter((c) => c.clima === atual.clima), normais = ineditas.filter((c) => c.clima === "normal");
  // De preferência com o mesmo valor, para não desequilibrar a disputa.
  const iguais = (l: Carta[]) => l.filter((c) => valorIndividual(c) === valorIndividual(atual));
  const opcoes = [iguais(mesmo), mesmo, iguais(normais), normais, fora.filter((c) => c.clima === "normal")].find((l) => l.length)!;
  const nova = embaralhar(opcoes, sorte)[0];
  const cartas = p.cartas.map((id, i) => (i === p.indice ? nova.id : id));
  const q = { ...p, ...LIMPO, cartas, maximo: p.maximo - valorMaximo(cartaDe(p)) + valorMaximo(nova) };
  return irPara(q, assuntoDe(q), "segredo");
}

export const preencher = (t: string, nomes: [string, string], assunto: 0 | 1) =>
  t.replaceAll("{n}", nomes[assunto]).replaceAll("{o}", nomes[1 - assunto]);

export const vencedor = (p: Partida): 0 | 1 | null => (p.placar[0] === p.placar[1] ? null : p.placar[0] > p.placar[1] ? 0 : 1);

export function veredito(p: Partida): string {
  const r = p.maximo ? p.pontos / p.maximo : 0;
  return r >= 0.75 ? "Te conheço de cor." : r >= 0.5 ? "Te conheço bem." : r >= 0.25 ? "Estou te conhecendo." : "Prazer em te conhecer.";
}
