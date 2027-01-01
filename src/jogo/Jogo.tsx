"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CARTAS, DESAFIOS, PRENDAS } from "@/dados/cartas";
import { BotaoSom, Brilhos, semMovimento, vibrar } from "./efeitos";
import { inicial } from "./icones";
import { abrir, assuntoDe, avancar, cartaDe, comecar, devePrenda, deVoz, guardarSegredo, julgar, palpitar, porId, preencher, sortear, soDoCasal, sortearPrendas, temAposta, trocar, vencedor, veredito } from "./partida";
import { acordarSom, tocar } from "./som";
import type { Carta, Clima, Partida } from "./tipos";

const TIPO = { escolha: "Escolha", termometro: "Termômetro", lorota: "Verdade ou lorota", euvoce: "Eu ou você", cabeca: "De cabeça", sintonia: "Sintonia" };
const SELO = { normal: "", picante: "Picante", luz: "Luz Apagada" };
const VISTAS = "te-conheco:vistas", PENDENTES = "te-conheco:pendentes", PARTIDA = "te-conheco:partida", PRENDAS_ABERTAS = "te-conheco:prendas", MESA = "te-conheco:mesa";
type MesaSalva = { nomes: [string, string] };

function ler<T>(chave: string, valido: (v: any) => boolean, padrao: T): T {
  try { const v = JSON.parse(localStorage.getItem(chave) ?? "null"); return v !== null && valido(v) ? v : padrao; } catch { return padrao; }
}
const gravar = (chave: string, v: unknown) => { try { v === null ? localStorage.removeItem(chave) : localStorage.setItem(chave, JSON.stringify(v)); } catch {} };
const listaDeCartas = (v: any) => Array.isArray(v) && v.every((id) => porId.has(id));
const partidaValida = (v: any) => listaDeCartas(v.cartas) && v.cartas.length === 10 && Number.isInteger(v.indice) && v.indice < 10 && Array.isArray(v.nomes) && Array.isArray(v.descobertas) && Array.isArray(v.placar) && v.etapa !== "fim";

/** Partidas salvas antes de "Verdade ou lorota" virar carta de voz recomeçam essa carta. */
const ajustar = (p: Partida | null): Partida | null =>
  p && deVoz(cartaDe(p)) && p.etapa !== "resultado" && !(p.etapa === "passar" && p.destino === "segredo") ? { ...p, etapa: "segredo", comQuem: assuntoDe(p), segredo: null, palpite: null } : p;

export function Jogo({ conta, voltar }: { conta: boolean; voltar?: () => void }) {
  const [pronto, setPronto] = useState(false);
  const [partida, setPartida] = useState<Partida | null>(null);
  const [salva, setSalva] = useState<Partida | null>(null);
  const [mesa, setMesa] = useState<MesaSalva>({ nomes: ["", ""] });
  const [vistas, setVistas] = useState<string[]>([]);

  // Todo botão faz o mesmo toque, para o som nunca entregar uma resposta.
  useEffect(() => {
    const aoTocar = (e: MouseEvent) => { acordarSom(); const b = (e.target as Element).closest?.("button"); if (b && !b.classList.contains("som") && !b.classList.contains("viva")) tocar("toque"); };
    document.addEventListener("click", aoTocar, true);
    return () => document.removeEventListener("click", aoTocar, true);
  }, []);

  /** Com conta, a lista da conta é a que vale. O que não foi enviado fica guardado para a próxima vez. */
  const enviar = useCallback(async (recomecar = false) => {
    if (!conta) return;
    const cartas = ler<string[]>(PENDENTES, listaDeCartas, []);
    try {
      const r = await fetch("/api/vistas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cartas, recomecar }) });
      if (!r.ok) return;
      const daConta = ((await r.json()).vistas as string[]).filter((id) => porId.has(id));
      const restam = ler<string[]>(PENDENTES, listaDeCartas, []).filter((id) => !cartas.includes(id));
      gravar(PENDENTES, restam);
      const todas = [...new Set([...daConta, ...restam])];
      gravar(VISTAS, todas); setVistas(todas);
    } catch {}
  }, [conta]);

  useEffect(() => {
    setVistas(ler(VISTAS, listaDeCartas, [])); setSalva(ajustar(ler<Partida | null>(PARTIDA, partidaValida, null)));
    setMesa(ler<MesaSalva>(MESA, (v) => Array.isArray(v.nomes) && v.nomes.length === 2, { nomes: ["", ""] }));
    setPronto(true); void enviar();
    // Deixa as cenas prontas, para nenhuma carta abrir sem imagem.
    for (const src of IMAGENS) new Image().src = src;
  }, [enviar]);

  const marcar = (id: string) => {
    const novas = [...new Set([...ler<string[]>(VISTAS, listaDeCartas, []), id])];
    gravar(VISTAS, novas); setVistas(novas);
    gravar(PENDENTES, [...new Set([...ler<string[]>(PENDENTES, listaDeCartas, []), id])]); void enviar();
  };
  const mudar = (p: Partida) => {
    // A carta conta como vista quando a resposta aparece.
    if (p.etapa === "resultado" && partida?.etapa !== "resultado") marcar(p.cartas[p.indice]);
    gravar(PARTIDA, p.etapa === "fim" ? null : p); setPartida(p);
  };
  const iniciar = (nova: MesaSalva) => {
    const { cartas, recomecar } = sortear(new Set(vistas));
    if (recomecar) { gravar(VISTAS, []); gravar(PENDENTES, []); setVistas([]); void enviar(true); }
    gravar(MESA, nova); setMesa(nova); setSalva(null); mudar(comecar(nova.nomes, cartas));
  };

  if (!pronto) return <main className="tela" />;
  if (!partida) return <Preparar mesa={mesa} salva={salva} vistas={vistas.length} iniciar={iniciar} continuar={() => setPartida(salva)} voltar={voltar} />;
  if (partida.etapa === "fim") return <Fim p={partida} deNovo={() => iniciar(mesa)} voltar={voltar} />;
  return <Rodada key={`${partida.indice}-${partida.etapa}-${partida.cartas[partida.indice]}`} p={partida} mudar={mudar} voltar={voltar}
    aoTrocar={() => { const id = partida.cartas[partida.indice]; marcar(id); mudar(trocar(partida, new Set([...vistas, id]))); }} />;
}

function Inicio({ voltar, children }: { voltar?: () => void; children: React.ReactNode }) {
  return voltar ? <button type="button" className="texto" onClick={voltar}>{children}</button> : <Link className="texto" href="/">{children}</Link>;
}

function Preparar({ mesa, salva, vistas, iniciar, continuar, voltar }: { mesa: MesaSalva; salva: Partida | null; vistas: number; iniciar: (m: MesaSalva) => void; continuar: () => void; voltar?: () => void }) {
  const [a, setA] = useState(mesa.nomes[0]), [b, setB] = useState(mesa.nomes[1]);
  const [adultos, setAdultos] = useState(false), [erro, setErro] = useState("");
  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const n: [string, string] = [a.trim(), b.trim()];
    if (!n[0] || !n[1]) return setErro("Escreva os dois nomes.");
    if (n[0].toLocaleLowerCase("pt-BR") === n[1].toLocaleLowerCase("pt-BR")) return setErro("Usem nomes diferentes. Vale apelido.");
    if (!adultos) return setErro("Confirmem que os dois têm 18 anos ou mais.");
    iniciar({ nomes: n });
  };
  return (
    <main className="tela preparar"><Cena /><Brilhos quantos={8} /><BotaoSom />
      <form className="painel" onSubmit={enviar}>
        <h1>Quem vai jogar?</h1>
        {salva && <button type="button" className="contorno" onClick={continuar}>Continuar a partida de {salva.nomes[0]} e {salva.nomes[1]}</button>}
        <label>Quem está com o celular<input value={a} onChange={(e) => setA(e.target.value)} maxLength={14} autoComplete="off" enterKeyHint="next" /></label>
        <label>Quem está do lado<input value={b} onChange={(e) => setB(e.target.value)} maxLength={14} autoComplete="off" enterKeyHint="done" /></label>
        <label className="marca"><input type="checkbox" checked={adultos} onChange={(e) => { setAdultos(e.target.checked); setErro(""); }} /><span>Nós dois temos 18 anos ou mais</span></label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="ouro">{salva ? "Começar outra partida" : "Tirar as cartas"}</button>
        <small className="centro">{vistas} de {CARTAS.length} cartas vistas</small>
        <Inicio voltar={voltar}>Voltar ao início</Inicio>
      </form>
    </main>
  );
}

/** Na revelação, mostra o placar antigo por um instante e só então soma. */
function Placar({ p, somar, campeao = null }: { p: Partida; somar?: boolean; campeao?: 0 | 1 | null }) {
  const [antes, setAntes] = useState(Boolean(somar && p.ganhou && !semMovimento()));
  useEffect(() => { if (!antes) return; const t = setTimeout(() => setAntes(false), 650); return () => clearTimeout(t); }, [antes]);
  const quem = somar && p.ganhou && !soDoCasal(cartaDe(p)) ? 1 - assuntoDe(p) : -1;
  const casa = (nome: string, valor: number, mudou: boolean, classe = "") =>
    <div className={`${classe}${mudou && !antes ? " subiu" : ""}`}><span>{nome}</span><b>{valor - (mudou && antes ? p.ganhou : 0)}</b></div>;
  return <div className="placar" role="group" aria-label="Placar">{casa(p.nomes[0], p.placar[0], quem === 0, campeao === 0 ? "campeao" : "")}{casa("Casal", p.pontos, Boolean(somar && p.ganhou), "casal")}{casa(p.nomes[1], p.placar[1], quem === 1, campeao === 1 ? "campeao" : "")}</div>;
}

// eslint-disable-next-line @next/next/no-img-element
const Chave = () => <img src="/pecas/fechadura.webp" alt="" width={600} height={760} draggable={false} />;
const IMAGENS = ["/cena.webp", "/pecas/fechadura.webp", ...["termometro", "euvoce", "lorota", "cabeca", "sintonia", "picante", "luz"].map((n) => `/cenas/${n}.webp`), ...["lilas", "vinho", "verde", "noite"].map((n) => `/pecas/${n}.webp`)];

const Cena = ({ tom = "" }: { tom?: string }) => <div className={`cena ${tom}`} aria-hidden="true" />;

function Rodada({ p, mudar, aoTrocar, voltar }: { p: Partida; mudar: (p: Partida) => void; aoTrocar: () => void; voltar?: () => void }) {
  const c = cartaDe(p), a = assuntoDe(p), outro = (1 - a) as 0 | 1;
  const t = (s: string) => preencher(s, p.nomes, a);
  const [valor, setValor] = useState<number | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
    if (p.etapa === "segredo") { tocar(c.clima === "normal" ? "carta" : c.clima); if (c.clima !== "normal") vibrar([40, 120, 40]); }
    if (p.etapa === "palpite") tocar("carta");
    if (p.etapa === "resultado") {
      const final = () => { tocar(!p.ganhou ? "erro" : soDoCasal(c) ? "casal" : p.ganhou === 2 ? "acertao" : "acerto"); if (p.ganhou) vibrar(30); };
      if (c.tipo !== "termometro" || semMovimento()) return final();
      // O termômetro sobe primeiro; o som do resultado vem quando ele chega.
      tocar("sobe"); const espera = setTimeout(final, 1050);
      return () => clearTimeout(espera);
    }
    // Cada etapa monta a tela de novo, então isto roda uma vez por etapa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [abrindo, setAbrindo] = useState(false);
  useEffect(() => {
    if (!abrindo) return;
    const t = setTimeout(() => mudar(abrir(p)), semMovimento() ? 0 : 950);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abrindo]);
  const H = ({ children }: { children: React.ReactNode }) => <h1 ref={titulo} tabIndex={-1}>{children}</h1>;

  if (p.etapa === "passar") return (
    <main className="tela neutra"><BotaoSom /><Brilhos quantos={9} /><div className="chave"><Chave /></div>
      <h1 ref={titulo} tabIndex={-1}>Celular com {p.nomes[p.comQuem]}</h1>
      <p>{p.destino === "palpite" ? `${p.nomes[1 - p.comQuem]} já respondeu. Agora é o seu palpite.` : c.tipo === "sintonia" ? "A próxima carta é dos dois. Fiquem de frente um para o outro." : deVoz(c) ? "A próxima carta é em voz alta, e você começa." : "A próxima carta é sobre você. Não deixe ninguém ver a tela."}</p>
      <button className="ouro" onClick={() => mudar({ ...p, etapa: p.destino })}>Estou com o celular</button>
      <Inicio voltar={voltar}>Pausar a partida</Inicio>
    </main>
  );

  const quente = c.clima !== "normal", ultima = p.indice + 1 === p.cartas.length;
  if (p.etapa === "prenda") return <Portas quem={outro} nomes={p.nomes} clima={c.clima} pronto={() => mudar(avancar(p))} depois={ultima ? "Ver o que descobrimos" : "Próxima carta"} />;
  const topo = <header className="topo"><span>{TIPO[c.tipo]}{quente && <b className={c.clima}>{SELO[c.clima]}</b>}</span><span>Carta {p.indice + 1} de {p.cartas.length}</span></header>;
  const tela = (conteudo: React.ReactNode, classe = "") => <main className={`tela rodada ${c.clima} ${classe}`}><Cena tom={quente ? c.clima : c.tipo} />{topo}<div className="painel">{conteudo}</div></main>;
  const troca = <button type="button" className="texto" onClick={aoTrocar}>{quente ? "Trocar por outra" : "Pular esta carta"}</button>;

  if (p.etapa === "segredo") {
    if (c.tipo === "sintonia") return tela(<Sintonia pergunta={t(c.p)} nomes={p.nomes} julgar={(v) => mudar(julgar(p, v))} troca={troca} />);
    if (c.tipo === "cabeca") return tela(<>
      <p className="sobre">{p.nomes[a]}, leia em voz alta</p><H>{t(c.p)}</H>
      <Cronometro nome={p.nomes[outro]} julgar={(v) => mudar(julgar(p, v))} troca={troca} /></>);
    if (c.tipo === "lorota") return tela(<>
      <p className="sobre">{p.nomes[a]}, complete em voz alta</p><H>{t(c.p)}</H>
      <ol className="passos"><li>Termine a frase com uma <b>verdade</b> ou uma <b>lorota</b>. Você escolhe, sem avisar.</li><li>{p.nomes[outro]} diz: verdade ou lorota?</li><li>Conte se {p.nomes[outro]} acertou.</li></ol>
      <div className="fim-painel"><div className="dupla"><button className="contorno" onClick={() => mudar(julgar(p, false))}>Enganei {p.nomes[outro]}</button><button className="ouro" onClick={() => mudar(julgar(p, true))}>{p.nomes[outro]} acertou</button></div>{troca}</div></>);
    return tela(<>
      <p className="sobre">Só para {p.nomes[a]}</p><H>{t(c.p)}</H>
      <Resposta c={c} p={p} valor={valor} setValor={setValor} />
      <div className="fim-painel"><button className="ouro" disabled={valor === null} onClick={() => mudar(guardarSegredo(p, valor!))}>Guardar e passar o celular</button>{troca}</div></>);
  }

  if (p.etapa === "palpite") return tela(<>
    <p className="sobre">{c.tipo === "euvoce" ? `${p.nomes[outro]}, sua vez de responder` : "Te conheço?"}</p>
    <H>{t(c.g)}</H>
    <Resposta c={c} p={p} valor={valor} setValor={setValor} />
    <div className="fim-painel">
      {temAposta(c)
        ? <div className="dupla"><button className="contorno" disabled={valor === null} onClick={() => mudar(palpitar(p, valor!, false))}>Acho<small>vale 1 ponto</small></button>
            <button className="ouro" disabled={valor === null} onClick={() => mudar(palpitar(p, valor!, true))}>Certeza<small>vale 2, ou prenda</small></button></div>
        : <button className="ouro" disabled={valor === null} onClick={() => mudar(palpitar(p, valor!))}>{c.tipo === "euvoce" ? "Guardar resposta" : "Dar o palpite"}{quente && <small>{c.tipo === "euvoce" ? "combinou ou prenda" : "acertou ou prenda"}</small>}</button>}
      {quente && troca}
    </div></>);

  if (p.etapa === "abrir") return (
    <main className={`tela neutra${abrindo ? " abrindo" : ""}`}><Brilhos quantos={9} /><h1 ref={titulo} tabIndex={-1}>Agora, olhem juntos</h1><p>Toquem na fechadura para abrir a resposta.</p>
      <button type="button" className="chave viva" aria-label="Abrir a resposta" disabled={abrindo} onClick={() => { tocar("chave"); vibrar([15, 170, 25]); setAbrindo(true); }}><Chave /></button></main>
  );

  const manchete = c.tipo === "sintonia" || c.tipo === "euvoce" ? (p.ganhou ? "Em sintonia." : "Cada um de um jeito.") : c.tipo === "lorota" ? (p.ganhou ? "Te peguei." : "Enganou direitinho!") : p.ganhou ? "Te conheço." : "Ainda não te conheço.";
  return tela(<>
    {p.ganhou > 0 && <Brilhos festa quantos={p.ganhou === 2 ? 22 : 13} />}
    <H>{manchete}</H>
    <p className="ganho">{p.ganhou === 0 ? "Ninguém pontuou" : `+${p.ganhou} ${p.ganhou === 1 ? "ponto" : "pontos"} para ${soDoCasal(c) ? "o casal" : p.nomes[outro]}`}</p>
    <Placar p={p} somar />
    {c.tipo === "sintonia" && <Aneis nomes={p.nomes} estado={p.ganhou ? "juntos" : "longe"}>{p.ganhou ? "=" : "≠"}</Aneis>}
    {(c.tipo === "lorota" || c.tipo === "cabeca") && <div className="fala"><small>{p.nomes[a]} {c.tipo === "lorota" ? "disse" : "perguntou"}</small><p>{t(c.g)}</p>
      <b className={`carimbo${p.ganhou ? "" : " ruim"}`}>{c.tipo === "lorota" ? (p.ganhou ? "Não colou" : "Colou!") : p.ganhou ? "Valeu!" : "Não valeu"}</b></div>}
    {c.tipo !== "lorota" && c.tipo !== "cabeca" && <dl className="placa">
      <div><dt>{c.tipo === "sintonia" ? "A carta pedia" : "A pergunta"}</dt><dd>{t(c.g)}</dd></div>
      {c.tipo === "termometro" && <div><Vidro resposta={p.segredo!} palpite={p.palpite!} de={p.nomes[a]} por={p.nomes[outro]} pontas={c.pontas!} /></div>}
    </dl>}
    {c.tipo === "escolha" && <ul className="marcadas">{c.opcoes!.map((o, i) => <li key={i} className={i === p.segredo ? "certa" : i === p.palpite ? "chute" : ""}><span>{t(o)}</span>
      {i === p.segredo && <em>{p.nomes[a]}</em>}{i === p.palpite && <em>{p.nomes[outro]}</em>}</li>)}</ul>}
    {c.tipo === "euvoce" && <div className="par">{([0, 1] as const).map((q) => { const votos = [p.segredo === q && p.nomes[a], p.palpite === q && p.nomes[outro]].filter(Boolean);
      return <div key={q} className={votos.length ? "votado" : ""}><i aria-hidden="true">{inicial(p.nomes[q])}</i><b>{p.nomes[q]}</b><small>{votos.length === 2 ? "Voto dos dois" : votos.length ? `Voto de ${votos[0]}` : "Nenhum voto"}</small></div>; })}</div>}
    <div className="cartao"><b>{DESAFIOS.has(c.id) ? `Desafio para ${soDoCasal(c) ? "os dois" : p.nomes[a]}` : soDoCasal(c) ? "Conversem sobre isso" : `${p.nomes[a]}, agora é com você`}</b>{t(c.conta)}<small>{!DESAFIOS.has(c.id) ? "Em voz alta e sem valer ponto, só para conversar." : quente ? "Não vale ponto. Só se os dois quiserem." : "Não vale ponto, é só pela graça."}</small></div>
    <div className="fim-painel">{devePrenda(p)
      ? <button className="ouro perigo" onClick={() => mudar({ ...p, etapa: "prenda" })}>{c.tipo === "euvoce" ? "Não combinou" : c.tipo === "lorota" ? `${p.nomes[outro]} caiu na lorota` : `${p.nomes[outro]} errou${temAposta(c) ? " na Certeza" : ""}`}<small>{c.tipo === "euvoce" ? `${p.nomes[outro]} paga a prenda` : "Hora da prenda"}</small></button>
      : <button className="ouro" onClick={() => mudar(avancar(p))}>{ultima ? "Ver o que descobrimos" : "Próxima carta"}</button>}</div>
  </>, `aberta ${p.ganhou ? "acertou" : "errou"}${c.tipo === "termometro" ? " com-vidro" : c.tipo === "lorota" || c.tipo === "cabeca" ? "" : " com-marcas"}`);
}

function Resposta({ c, p, valor, setValor }: { c: Carta; p: Partida; valor: number | null; setValor: (v: number) => void }) {
  const a = assuntoDe(p);
  if (c.tipo === "termometro") return (
    <div className="termometro"><output className={valor === null ? "vazio" : ""}>{valor ?? "Arraste a barra"}</output>
      <input type="range" min={0} max={10} step={1} value={valor ?? 5} style={{ "--v": `${(valor ?? 0) * 10}%` } as React.CSSProperties} aria-label="De 0 a 10" aria-valuetext={valor === null ? "Ainda sem resposta" : `${valor} de 10`}
        onPointerUp={(e) => setValor(Number(e.currentTarget.value))} onChange={(e) => setValor(Number(e.target.value))} />
      <div><span>{c.pontas![0]}</span><span>{c.pontas![1]}</span></div></div>
  );
  const textos = c.tipo === "escolha" ? c.opcoes!.map((o) => preencher(o, p.nomes, a)) : p.nomes;
  if (c.tipo === "euvoce") return <div className="par" role="group" aria-label="Respostas">{textos.map((o, i) => <button key={i} type="button" aria-pressed={valor === i} onClick={() => setValor(i)}><i aria-hidden="true">{inicial(o)}</i><b>{o}</b></button>)}</div>;
  return <div className="opcoes" role="group" aria-label="Respostas">{textos.map((o, i) => <button key={i} type="button" aria-pressed={valor === i} onClick={() => setValor(i)}>{o}</button>)}</div>;
}

/** Termômetro de vidro da revelação: o líquido é a resposta, e a marca à direita é o palpite. */
function Vidro({ resposta, palpite, de, por, pontas }: { resposta: number; palpite: number; de: string; por: string; pontas: [string, string] }) {
  const d = Math.abs(resposta - palpite);
  const pos = (v: number) => ({ "--p": v / 10 }) as React.CSSProperties;
  return <div className="vidro" role="img" aria-label={`Resposta de ${de}: ${resposta} de 10. Palpite de ${por}: ${palpite} de 10.`}>
    <p>{pontas[1]}</p>
    <div className="tubo"><i className="liquido" style={pos(resposta)} />{Array.from({ length: 11 }, (_, i) => <i key={i} className="risco" style={pos(i)} />)}
      <span className="lado resposta" style={pos(resposta)}>{de}<b>{resposta}</b></span><span className="lado palpite" style={pos(palpite)}><b>{palpite}</b>{por}</span></div>
    <i className="bulbo" /><p>{pontas[0]}</p>
    <strong>{d === 0 ? "Na mosca!" : d === 1 ? "Só 1 de diferença: vale 2 pontos" : d === 2 ? "2 de diferença: vale 1 ponto" : `${d} de diferença`}</strong>
  </div>;
}

/** Dois anéis: longe quando não combina, um sobre o outro quando combina. */
function Aneis({ nomes, estado, children }: { nomes: [string, string]; estado: "perto" | "juntos" | "longe"; children?: React.ReactNode }) {
  return <div className={`aneis ${estado}`}><i><span>{nomes[0]}</span></i><i><span>{nomes[1]}</span></i><b key={String(children)}>{children}</b></div>;
}

const TEMPO = 15;
/** De cabeça: a outra pessoa tem 15 segundos para responder. */
function Cronometro({ nome, julgar, troca }: { nome: string; julgar: (v: boolean) => void; troca: React.ReactNode }) {
  const [resta, setResta] = useState<number | null>(null);
  useEffect(() => {
    if (!resta) return;
    const t = setTimeout(() => { setResta(resta - 1); if (resta === 1) { tocar("ja"); vibrar(60); } else if (resta <= 4) tocar("conta"); }, 1000);
    return () => clearTimeout(t);
  }, [resta]);
  if (resta === null) return <><p>{nome} tem {TEMPO} segundos para responder em voz alta. Você decide se valeu.</p>
    <div className="fim-painel"><button className="ouro" onClick={() => setResta(TEMPO)}>Valendo!</button>{troca}</div></>;
  return <><div className="disco" role="timer" style={{ "--f": resta / TEMPO } as React.CSSProperties}><b>{resta || "Tempo!"}</b></div>
    <div className="fim-painel"><p className="centro">{nome} acertou?</p><div className="dupla"><button className="contorno" onClick={() => julgar(false)}>Não valeu</button><button className="ouro" onClick={() => julgar(true)}>Valeu!</button></div></div></>;
}

function Sintonia({ pergunta, nomes, julgar, troca }: { pergunta: string; nomes: [string, string]; julgar: (v: boolean) => void; troca: React.ReactNode }) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    if (n !== null) tocar(n ? "conta" : "ja");
    if (n === null || n === 0) return;
    const t = setTimeout(() => setN(n - 1), 900);
    return () => clearTimeout(t);
  }, [n]);
  return <>
    <p className="sobre">Os dois olham a tela</p><h1>{pergunta}</h1>
    {n === null && <><p>Pensem em silêncio. Quando a contagem acabar, falem ao mesmo tempo.</p><Aneis nomes={nomes} estado="perto" /><div className="fim-painel"><button className="ouro" onClick={() => setN(3)}>Começar a contagem</button>{troca}</div></>}
    {n !== null && <div role="status"><Aneis nomes={nomes} estado="perto">{n || "Já!"}</Aneis></div>}
    {n === 0 && <div className="fim-painel"><p className="centro">Vocês falaram a mesma coisa?</p><div className="dupla"><button className="contorno" onClick={() => julgar(false)}>Não</button><button className="ouro" onClick={() => julgar(true)}>Combinou!</button></div></div>}
  </>;
}

const PORTAS = [0, 1, 2];
const duracao = (s: number) => (s < 60 ? `${s} segundos` : s === 60 ? "1 minuto" : `${s / 60} minutos`);
/** Quem deve a prenda escolhe uma de três portas. A prenda está atrás dela. */
function Portas({ quem, nomes, clima, pronto, depois }: { quem: 0 | 1; nomes: [string, string]; clima: Clima; pronto: () => void; depois: string }) {
  // As prendas já abertas ficam lembradas no celular, para não voltarem antes de a lista acabar.
  const tirar = () => {
    const abertas = ler<string[]>(PRENDAS_ABERTAS, Array.isArray, []), r = sortearPrendas(clima, new Set(abertas));
    if (r.recomecar) gravar(PRENDAS_ABERTAS, abertas.filter((t) => !PRENDAS[clima].some((x) => x.t === t)));
    return r.trio;
  };
  const [trio, setTrio] = useState(tirar), [rodada, setRodada] = useState(0), [porta, setPorta] = useState<number | null>(null), [resta, setResta] = useState<number | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const quente = clima !== "normal", prenda = trio[porta ?? 0], texto = preencher(prenda.t, nomes, (1 - quem) as 0 | 1);
  useEffect(() => { titulo.current?.focus({ preventScroll: true }); tocar(clima === "normal" ? "carta" : clima); }, [clima]);
  useEffect(() => {
    if (!resta) return;
    const t = setTimeout(() => { setResta(resta - 1); if (resta === 1) { tocar("ja"); vibrar(60); } else if (resta <= 4) tocar("conta"); }, 1000);
    return () => clearTimeout(t);
  }, [resta]);
  const escolher = (i: number) => { setPorta(i); gravar(PRENDAS_ABERTAS, [...ler<string[]>(PRENDAS_ABERTAS, Array.isArray, []), trio[i].t]); tocar("chave"); vibrar([15, 170, 25]); setTimeout(() => tocar("porta"), semMovimento() ? 0 : 480); };
  return <main className={`tela portas ${clima}`}><Brilhos quantos={10} />
    <h1 ref={titulo} tabIndex={-1}>{porta === null ? `${nomes[quem]}, escolha uma porta` : `A prenda de ${nomes[quem]}`}</h1>
    {porta === null
      ? <><p>{clima === "luz" ? "Aqui a prenda é para valer. Coragem." : clima === "picante" ? "Atrás de cada uma há uma prenda quente." : "Atrás de cada uma há uma prenda."}</p>
          <div className="trio" key={rodada}>{PORTAS.map((i) => <button key={i} type="button" className={`porta p${i}`} aria-label={`Porta ${i + 1}`} onClick={() => escolher(i)} />)}</div></>
      : <><div className={`batente p${porta}`}><div className="dentro" role="status"><p className={texto.length > 62 ? "longo" : ""}>{texto}</p>
            {prenda.s && (resta === null ? <button type="button" className="relogio" onClick={() => setResta(prenda.s!)}>Começar {duracao(prenda.s)}</button> : <b className="relogio" key={resta > 59 ? "longo" : resta}>{!resta ? "Pago!" : resta < 60 ? resta : `${Math.floor(resta / 60)}:${String(resta % 60).padStart(2, "0")}`}</b>)}</div>
            <div className={`porta folha p${porta}`} aria-hidden="true" /></div>
          {quente && <small className="centro">Só se os dois quiserem.</small>}
          <div className="acoes-prenda"><button className="ouro" onClick={pronto}>{depois}</button>
            <button type="button" className="texto" onClick={() => { setPorta(null); setResta(null); setTrio(tirar()); setRodada(rodada + 1); }}>Trocar por outra</button></div></>}
  </main>;
}

function Fim({ p, deNovo, voltar }: { p: Partida; deNovo: () => void; voltar?: () => void }) {
  const v = vencedor(p);
  const [portas, setPortas] = useState(false), [paga, setPaga] = useState(false);
  useEffect(() => tocar("final"), []);
  if (portas && v !== null) return <Portas quem={(1 - v) as 0 | 1} nomes={p.nomes} clima="normal" depois="Voltar ao resultado" pronto={() => { setPaga(true); setPortas(false); scrollTo(0, 0); }} />;
  return (
    <main className="tela final"><Cena /><Brilhos festa quantos={26} /><Brilhos quantos={10} /><BotaoSom />
      <div className="painel"><h1>{v === null ? "Empate!" : `${p.nomes[v]} venceu!`}</h1>
        <Placar p={p} campeao={v} />
        <p><b>{veredito(p)}</b> O casal fez {p.pontos} de {p.maximo} pontos.</p>
        {v === null ? <p>Ninguém perdeu, ninguém paga prenda.</p> : !paga && <button className="ouro perigo" onClick={() => { setPortas(true); scrollTo(0, 0); }}>{p.nomes[1 - v]} perdeu<small>Escolher a porta da última prenda</small></button>}
        {([0, 1] as const).map((quem) => {
          const itens = p.descobertas.filter((d) => d.assunto === quem && d.resposta && porId.get(d.carta)!.tipo !== "euvoce");
          return itens.length > 0 && <section key={quem}><h2>Sobre {p.nomes[quem]}</h2><ul>{itens.map((d) => <li key={d.carta} className={d.ponto ? "ponto" : ""}>
            <span>{preencher(porId.get(d.carta)!.g, p.nomes, quem)}</span><b>{d.resposta}</b></li>)}</ul></section>;
        })}
        <small className="centro">Este resumo some quando vocês saírem desta tela.</small>
        <button className="ouro" onClick={deNovo}>Jogar mais 10</button><Inicio voltar={voltar}>Voltar ao início</Inicio>
      </div>
    </main>
  );
}
