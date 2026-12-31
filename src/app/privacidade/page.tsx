import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Política de Privacidade | Te Conheço" };
export default function Privacidade() {
  return (
    <main className="documento">
      <Link href="/">Te Conheço</Link>
      <h1>Política de Privacidade</h1>
      <p>Válida a partir de 31 de dezembro de 2026.</p>
      <p>O Te Conheço é um jogo de cartas para casais em teconheco.pedrohcdsouza.com.br, mantido por Pedro Souza.</p>
      <h2>Suas respostas ficam no celular</h2>
      <p>Os nomes, as respostas e os palpites não são enviados para nós. Eles ficam no navegador do aparelho. A partida é apagada quando termina, e os nomes ficam guardados para a próxima. O celular também guarda uma cópia do jogo, para funcionar sem internet. Para apagar tudo, limpe os dados do site no navegador.</p>
      <h2>Dados que usamos</h2>
      <ul>
        <li><strong>Sem conta:</strong> só os registros técnicos da hospedagem, como endereço IP, navegador e horário de acesso.</li>
        <li><strong>Com conta do Google, que é opcional:</strong> nome, e-mail, endereço da foto de perfil e identificador da conta, além dos códigos das cartas que você já viu e a data. Não recebemos sua senha. Os códigos mostram quais cartas apareceram, mas nunca o que foi respondido.</li>
      </ul>
      <h2>Para que usamos</h2>
      <p>Para não repetir cartas e proteger o jogo contra abuso. Não vendemos dados, não mostramos anúncios e não usamos seus dados para treinar inteligência artificial.</p>
      <h2>Com quem compartilhamos</h2>
      <p>Só com os serviços que fazem o jogo funcionar: Google (login), Supabase (login e banco de dados) e Vercel (hospedagem). Alguns dados podem ser processados fora do Brasil. O login é o mesmo do jogo Foi Assim, também de Pedro Souza.</p>
      <h2>Cookies</h2>
      <p>Usamos apenas os cookies necessários para manter você conectado.</p>
      <h2>Por quanto tempo guardamos</h2>
      <p>Enquanto sua conta existir. Quando você pede a exclusão, apagamos a conta e a lista de cartas.</p>
      <h2>Seus direitos</h2>
      <p>Pela Lei Geral de Proteção de Dados, você pode pedir acesso, correção ou exclusão dos seus dados. Também pode remover o acesso nas <a href="https://myaccount.google.com/connections">conexões da sua conta do Google</a>.</p>
      <h2>Idade</h2>
      <p>O jogo é para maiores de 18 anos. Se soubermos que uma conta é de alguém mais novo, ela será excluída.</p>
      <h2>Contato</h2>
      <p>Escreva para o e-mail de suporte que aparece na tela de login do Google ao tocar no nome do aplicativo.</p>
      <p><Link href="/termos">Termos de Serviço</Link></p>
    </main>
  );
}
