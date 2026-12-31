import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Termos de Serviço | Te Conheço" };
export default function Termos() {
  return (
    <main className="documento">
      <Link href="/">Te Conheço</Link>
      <h1>Termos de Serviço</h1>
      <p>Válidos a partir de 31 de dezembro de 2026. Ao jogar, você concorda com estes termos.</p>
      <h2>O jogo</h2>
      <p>O Te Conheço é um jogo de cartas para casais, gratuito e mantido por Pedro Souza.</p>
      <h2>Conteúdo adulto</h2>
      <p>O jogo é só para maiores de 18 anos. As cartas podem tratar de temas adultos. Qualquer uma pode ser pulada, sem explicação.</p>
      <h2>Só com vontade dos dois</h2>
      <p>Nenhuma carta ou prenda obriga ninguém a nada. Responder, contar ou fazer algo depende sempre da vontade dos dois, e qualquer um pode parar quando quiser.</p>
      <h2>O que não é permitido</h2>
      <ul>
        <li>Tentar acessar dados de outras pessoas ou burlar os limites do jogo.</li>
        <li>Usar programas para sobrecarregar o serviço ou copiar as cartas em massa.</li>
        <li>Republicar ou vender as cartas, as imagens ou a marca sem autorização.</li>
      </ul>
      <h2>Inteligência artificial</h2>
      <p>Textos e imagens do jogo são criados com ajuda de inteligência artificial.</p>
      <h2>Disponibilidade</h2>
      <p>O jogo é oferecido como está e pode mudar, ficar fora do ar ou ser encerrado. Nada aqui limita os direitos que a lei brasileira garante a você.</p>
      <h2>Contato</h2>
      <p>Escreva para o e-mail de suporte que aparece na tela de login do Google ao tocar no nome do aplicativo.</p>
      <p><Link href="/privacidade">Política de Privacidade</Link></p>
    </main>
  );
}
