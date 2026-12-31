"use client";
import { useEffect, useRef, useState } from "react";

type Convite = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Guarda o jogo no celular e oferece a instalação, quando o navegador permite. */
export function Instalar() {
  const [offline, setOffline] = useState(false), [convite, setConvite] = useState<Convite | null>(null), [apple, setApple] = useState(false);
  const caixa = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const instalado = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    setApple(!instalado && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)));
    const guardar = (e: Event) => { e.preventDefault(); setConvite(e as Convite); };
    const pronto = () => setConvite(null);
    addEventListener("beforeinstallprompt", guardar); addEventListener("appinstalled", pronto);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then(() => setOffline(true)).catch(() => {});
    return () => { removeEventListener("beforeinstallprompt", guardar); removeEventListener("appinstalled", pronto); };
  }, []);
  const instalar = async () => {
    if (!convite) return caixa.current?.showModal();
    await convite.prompt(); await convite.userChoice; setConvite(null);
  };
  return <>
    {(convite || apple) && <button type="button" className="texto" onClick={() => void instalar()}>Instalar no celular</button>}
    {offline && <span className="offline" role="status" style={{ width: "100%" }}>Pronto para jogar sem internet</span>}
    <dialog ref={caixa} aria-labelledby="instalar"><h2 id="instalar">Instalar no iPhone</h2>
      <ol><li>No Safari, toque em <b>Compartilhar</b>, o quadrado com a seta para cima.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra o Te Conheço pelo ícone uma vez, ainda com internet. Depois, ele funciona sem ela.</li></ol>
      <button type="button" className="ouro" onClick={() => caixa.current?.close()}>Entendi</button></dialog>
  </>;
}
