import Link from "next/link";
import { ComoSeJoga } from "@/jogo/ComoSeJoga";
import { Brilhos } from "@/jogo/efeitos";
import { Instalar } from "@/jogo/Instalar";
import { Google } from "@/jogo/icones";
import { modo } from "@/servidor/config";
import { jogadorAtual } from "@/servidor/supabase";
import { sair } from "./entrar/acoes";

export const dynamic = "force-dynamic";

export default async function Inicio({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const release = modo() === "release";
  const jogador = release ? await jogadorAtual() : null;
  const { erro } = await searchParams;
  return (
    <main className="tela inicio">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/inicio.webp" alt="Por uma fechadura enorme, um casal de mãos dadas olha a cidade acesa de uma varanda" fetchPriority="high" />
      <Brilhos />
      <div className="titulo"><h1>Te Conheço</h1><p>Um responde. O outro adivinha.</p></div>
      <div className="acoes">
        {erro && <p className="erro" role="status">O login não foi concluído. Tente de novo.</p>}
        <Link className="ouro" href="/jogar">Começar</Link>
        {jogador
          ? <form action={sair} className="conta"><span>Cartas guardadas na conta de <b>{jogador.nome}</b></span><button className="texto">Sair</button></form>
          : release && <a className="google" href="/auth/google"><Google />Guardar as cartas vistas com Google</a>}
        <div className="lado-a-lado"><ComoSeJoga /><Instalar /></div>
        <small>{release ? "" : "Versão beta. "}Para casais maiores de 18 anos.</small>
        <nav className="rodape"><Link href="/privacidade">Privacidade</Link><Link href="/termos">Termos</Link></nav>
      </div>
    </main>
  );
}
