"use client";
import { useRef } from "react";

export function ComoSeJoga() {
  const caixa = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="texto" onClick={() => { caixa.current?.showModal(); caixa.current?.scrollTo(0, 0); }}>Como se joga</button>
    <dialog ref={caixa} aria-labelledby="regras">
      <h2 id="regras">Como se joga</h2>
      <p>São 10 cartas e um celular só. Cada um é o assunto de 5 cartas.</p>
      <ol>
        <li>O assunto responde em segredo e passa o celular.</li>
        <li>O outro dá o palpite. Com <b>Certeza</b> vale 2 pontos, mas quem erra escolhe uma de três portas e paga a prenda que estiver atrás dela.</li>
        <li>Juntos, toquem na fechadura para abrir a resposta.</li>
        <li>Depois, a carta puxa conversa com mais uma pergunta ou um desafio rápido. Não vale ponto.</li>
      </ol>
      <h3>Os pontos</h3>
      <p>Quem acerta o palpite marca para si, e quem tiver mais no fim vence. Quem perde paga uma última prenda. O placar do casal soma os pontos dos dois e os das cartas de combinar: Eu ou você e Sintonia.</p>
      <h3>As cartas</h3>
      <dl>
        <dt>Escolha</dt><dd>Quatro opções. Qual é a do assunto?</dd>
        <dt>Termômetro</dt><dd>De 0 a 10. Chegar a um ponto de distância vale 2, a dois pontos vale 1.</dd>
        <dt>Verdade ou lorota</dt><dd>O assunto completa a frase com uma verdade ou uma mentira. O outro diz qual é.</dd>
        <dt>Eu ou você</dt><dd>Os dois respondem em segredo. Combinou, 1 ponto para o casal.</dd>
        <dt>De cabeça</dt><dd>O outro tem 15 segundos para responder em voz alta. Se valer, são 2 pontos.</dd>
        <dt>Sintonia</dt><dd>Falem juntos, no três. Combinou, 1 ponto para o casal.</dd>
      </dl>
      <p>Não gostou de uma carta? É só pular, sem explicar e sem perder ponto. Outra entra no lugar.</p>
      <button type="button" className="ouro" onClick={() => caixa.current?.close()}>Entendi</button>
    </dialog>
  </>;
}
