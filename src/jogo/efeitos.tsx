"use client";
import { useEffect, useState } from "react";
import { ligarSom, somLigado, tocar } from "./som";

/** Pontos de luz que sobem devagar. As posições são fixas para o servidor e o navegador desenharem igual. */
export const Brilhos = ({ quantos = 14, festa = false }: { quantos?: number; festa?: boolean }) => (
  <div className={`brilhos${festa ? " festa" : ""}`} aria-hidden="true">
    {Array.from({ length: quantos }, (_, i) => <i key={i} style={{ left: `${(i * 61 + 9) % 97}%`, "--t": `${3 + ((i * 7) % 11) / 3}px`, "--d": `${festa ? 1.5 + ((i * 5) % 9) / 8 : 9 + ((i * 5) % 9)}s`, "--a": `${festa ? ((i * 3) % 7) / 14 : -((i * 37) % 17)}s`, "--x": `${((i * 29) % 60) - 30}px` } as React.CSSProperties} />)}
  </div>
);

export function BotaoSom() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(somLigado()), []);
  return <button type="button" className="som" aria-pressed={on} aria-label="Som" onClick={() => { ligarSom(!on); setOn(!on); if (!on) tocar("acerto"); }}>
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />{on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}</svg>
  </button>;
}

export const semMovimento = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const vibrar = (padrao: number | number[]) => { try { if (somLigado()) navigator.vibrate?.(padrao); } catch {} };
