import type { Carta, Clima } from "@/jogo/tipos";

// {n} é o assunto da carta e {o} é a outra pessoa. "p" fala com o assunto; "g" fala com quem dá o palpite.
type Base = { clima?: Clima };
const escolha = (id: string, p: string, g: string, opcoes: [string, string, string, string], conta: string, b: Base = {}): Carta => ({ id, tipo: "escolha", clima: b.clima ?? "normal", p, g, opcoes, conta });
const termometro = (id: string, p: string, g: string, pontas: [string, string], conta: string, b: Base = {}): Carta => ({ id, tipo: "termometro", clima: b.clima ?? "normal", p, g, pontas, conta });
const lorota = (id: string, frase: string, b: Base = {}): Carta => ({ id, tipo: "lorota", clima: b.clima ?? "normal", p: frase, g: frase, conta: "Se era lorota, conte a verdade. Se era verdade, conte os detalhes." });
const euvoce = (id: string, p: string, conta: string, b: Base = {}): Carta => ({ id, tipo: "euvoce", clima: b.clima ?? "normal", p, g: p, conta });
const cabeca = (id: string, p: string, conta: string, b: Base = {}): Carta => ({ id, tipo: "cabeca", clima: b.clima ?? "normal", p, g: p, conta });
const sintonia = (id: string, p: string, conta: string): Carta => ({ id, tipo: "sintonia", clima: "normal", p, g: p, conta });
const picante: Base = { clima: "picante" }, luz: Base = { clima: "luz" };

export const CARTAS: Carta[] = [
  // Escolha: leves
  escolha("e01", "Um dia inteiro livre, sem ninguém pedindo nada. O que você faz primeiro?", "{n} tem um dia inteiro livre, sem ninguém pedindo nada. O que faz primeiro?", ["Dorme até perder a hora", "Sai de casa sem plano", "Resolve o que estava parado", "Some no sofá com uma série"], "Como foi seu último dia assim?"),
  escolha("e02", "Chegou um prato errado no restaurante. O que você faz?", "O prato de {n} veio errado no restaurante. E agora?", ["Come e não fala nada", "Pede a troca com educação", "Pede para a outra pessoa falar", "Come reclamando baixinho"], "Qual foi a pior comida que você já aceitou por vergonha?"),
  escolha("e03", "Que superpoder pequeno e inútil você escolheria?", "Que superpoder pequeno e inútil {n} escolheria?", ["Nunca mais pegar fila", "Achar qualquer coisa perdida", "Dormir em dez segundos", "Saber o fim de toda fofoca"], "Em que dia desta semana esse poder teria salvado você?"),
  escolha("e04", "Qual destes sons mais irrita você?", "Qual destes sons mais irrita {n}?", ["Gente mastigando", "Áudio de cinco minutos", "Despertador dos outros", "Alguém batucando na mesa"], "Quem você conhece que mais faz esse barulho?"),
  escolha("e05", "Você ganhou uma viagem para amanhã. Como arruma a mala?", "{n} ganhou uma viagem para amanhã. Como arruma a mala?", ["Com lista e tudo dobrado", "Joga tudo dentro à noite", "Leva roupa para um mês", "Esquece o mais importante"], "O que você já esqueceu em uma viagem e fez muita falta?"),
  escolha("e06", "No karaokê, qual é o seu papel?", "No karaokê, qual é o papel de {n}?", ["Abre a noite cantando", "Só vai se for em grupo", "Filma os outros", "Vai ao banheiro na sua vez"], "Que música faria você subir no palco?"),
  escolha("e07", "Qual destas coisas você compra sem precisar?", "Qual destas coisas {n} compra sem precisar?", ["Comida diferente", "Roupa", "Coisas para a casa", "Aparelhos e acessórios"], "Qual foi a sua compra mais inútil?"),
  escolha("e08", "Se a sua vida virasse um filme, qual seria o gênero?", "Se a vida de {n} virasse um filme, qual seria o gênero?", ["Comédia de erros", "Drama com trilha linda", "Aventura sem roteiro", "Suspense: ninguém sabe o que vem"], "Qual cena da sua vida não poderia faltar nesse filme?"),
  escolha("e09", "Um inseto enorme entrou no quarto. O que você faz?", "Um inseto enorme entrou no quarto. O que {n} faz?", ["Resolve com o chinelo", "Leva para fora com cuidado", "Sai e fecha a porta", "Grita e delega"], "Conte o seu pior encontro com um bicho."),
  escolha("e10", "Que tipo de presente mais agrada você?", "Que tipo de presente mais agrada {n}?", ["Algo útil que eu queria", "Algo feito à mão", "Uma experiência a dois", "Uma surpresa sem data"], "Qual presente você guarda até hoje?"),
  escolha("e11", "Em um grupo de mensagens da família, quem é você?", "No grupo da família, quem é {n}?", ["Quem responde tudo", "Quem só lê", "Quem manda figurinha", "Quem silenciou para sempre"], "Qual foi a última confusão do grupo?"),
  escolha("e12", "Qual destas manias é mais a sua cara?", "Qual destas manias é mais a cara de {n}?", ["Conferir a porta duas vezes", "Falar sem ninguém por perto", "Deixar a louça para depois", "Abrir a geladeira sem fome"], "Que outra mania você tem e quase ninguém sabe?"),
  escolha("e13", "Você pode jantar com alguém do seu passado. Quem escolhe?", "{n} pode jantar com alguém do passado. Quem escolhe?", ["Um amigo que se afastou", "Um professor", "Alguém da família que se foi", "A criança que eu fui"], "O que você diria assim que sentasse à mesa?"),
  escolha("e14", "Qual é a sua reação quando o plano muda de última hora?", "O plano mudou de última hora. Como {n} reage?", ["Adora, o improviso é melhor", "Aceita, de cara fechada", "Já tinha um plano B", "Agradece: queria ficar em casa"], "Qual mudança de plano acabou sendo ótima?"),
  // Escolha: para se conhecer mais fundo
  escolha("e15", "O que mais pesa quando você precisa tomar uma decisão grande?", "O que mais pesa quando {n} precisa tomar uma decisão grande?", ["O que eu sinto na hora", "Os números e os fatos", "O efeito nas outras pessoas", "O medo de me arrepender"], "Qual decisão mudou a sua vida?"),
  escolha("e16", "Quando algo machuca você, o que costuma fazer primeiro?", "Quando algo machuca {n}, o que costuma fazer primeiro?", ["Fala na hora", "Fica em silêncio", "Faz piada", "Finge que não foi nada"], "Como {o} pode perceber que você está mal?"),
  escolha("e17", "O que faz você sentir amor de verdade no dia a dia?", "O que faz {n} sentir amor de verdade no dia a dia?", ["Ouvir palavras bonitas", "Receber ajuda sem pedir", "Ter tempo só para nós", "Abraço e carinho"], "Qual foi a última vez que você sentiu esse amor?"),
  escolha("e18", "Do que você tem mais orgulho em você?", "Do que {n} mais se orgulha em si?", ["De ter aguentado fases difíceis", "De como trato as pessoas", "Do que construí", "De não ter mudado minha essência"], "Conte um momento em que você sentiu esse orgulho."),
  escolha("e19", "Para qual fase da vida você voltaria por um dia?", "Para qual fase {n} voltaria por um dia?", ["Infância", "Adolescência", "Começo da vida adulta", "Nenhuma, estou bem aqui"], "O que você faria nesse dia de volta ao passado?"),
  escolha("e20", "O que você mais admira em alguém?", "O que {n} mais admira em alguém?", ["Coragem", "Bom humor", "Calma", "Sinceridade"], "Quem na sua vida tem mais essa qualidade?"),
  escolha("e21", "Quando você precisa pedir ajuda, o que acontece?", "Quando {n} precisa pedir ajuda, o que acontece?", ["Pede sem problema", "Pede só no limite", "Dá indiretas", "Resolve sem ajuda, custe o que custar"], "Com o que você gostaria de ter ajuda agora?"),
  escolha("e22", "Qual destes medos fala mais com você?", "Qual destes medos fala mais com {n}?", ["Decepcionar quem eu amo", "Ficar só", "Ver o tempo passar sem viver", "Perder o controle das coisas"], "O que deixa esse medo menor?"),
  escolha("e23", "O que faz uma casa parecer lar para você?", "O que faz uma casa parecer lar para {n}?", ["Cheiro de comida", "Gente entrando e saindo", "Silêncio e ordem", "Um canto só meu"], "Qual lugar já foi o seu lar?"),
  escolha("e24", "Se dinheiro não fosse problema, o que mudaria primeiro?", "Se dinheiro não fosse problema, o que {n} mudaria primeiro?", ["O trabalho", "A cidade", "A vida da minha família", "Quase nada, só a pressa"], "Com dinheiro sobrando, como seria uma terça-feira sua?"),
  escolha("e25", "Qual parte de você as pessoas demoram a ver?", "Qual parte de {n} as pessoas demoram a ver?", ["A sensível", "A engraçada", "A insegura", "A teimosa"], "Quem foi a primeira pessoa a perceber esse seu lado?"),
  escolha("e26", "Depois de uma discussão, do que você precisa?", "Depois de uma discussão, do que {n} precisa?", ["Resolver no mesmo dia", "Um tempo antes de conversar", "Um abraço, mesmo sem conversa", "Ouvir um pedido de desculpa"], "O que ajuda você a baixar a guarda?"),
  // Escolha: sobre vocês
  escolha("e27", "Qual encontro você aceitaria agora mesmo?", "Qual encontro {n} aceitaria agora mesmo?", ["Lanche na rua e conversa", "Jantar com roupa bonita", "Filme em casa e cobertor", "Estrada, sem destino"], "Qual detalhe deixaria esse encontro perfeito?"),
  escolha("e28", "O que chamou a sua atenção em {o} primeiro?", "O que em você chamou primeiro a atenção de {n}?", ["O sorriso", "O jeito de falar", "O olhar", "O senso de humor"], "Onde vocês estavam quando você reparou nisso em {o}?"),
  escolha("e29", "Você tem uma hora para agradar {o}. O que faz?", "{n} tem uma hora para agradar você. O que faz?", ["Cozinha alguma coisa", "Escreve uma mensagem longa", "Planeja um passeio", "Oferece uma massagem"], "Qual foi o agrado de que você mais gostou de fazer?"),
  escolha("e30", "Que hábito de {o} você já pegou, ou acha que vai pegar?", "Que hábito seu {n} já pegou, ou acha que vai pegar?", ["Uma palavra ou expressão", "Um gosto musical", "Uma comida", "Um jeito de rir ou reclamar"], "Imite {o} com esse hábito."),
  escolha("e31", "Viagem a dois: qual é a sua função?", "Viagem a dois: qual é a função de {n}?", ["Monta o roteiro", "Cuida do dinheiro", "Escolhe a comida", "Só aparece com a mala"], "Qual viagem vocês precisam fazer?"),
  escolha("e32", "O que mais faz falta quando {o} não está por perto?", "O que mais faz falta para {n} quando você não está por perto?", ["Contar como foi o dia", "O abraço", "As risadas", "O silêncio a dois"], "O que você faz para matar a saudade?"),
  escolha("e33", "Qual promessa pequena você faria hoje para {o}?", "Qual promessa pequena {n} faria hoje para você?", ["Largar o celular na mesa", "Dizer mais o que sinto", "Planejar mais encontros", "Reclamar menos"], "Quando essa promessa começa?"),
  escolha("e34", "Um casal amigo pergunta qual é o segredo de vocês. O que responde?", "Um casal amigo pergunta qual é o segredo de vocês. O que {n} responde?", ["Rir de tudo", "Conversar até resolver", "Dar espaço", "Ainda estamos descobrindo"], "Conte um momento de vocês que mostra esse segredo."),
  // Escolha: picantes
  escolha("e35", "Qual destes detalhes mais mexe com você?", "Qual destes detalhes mais mexe com {n}?", ["Um cheiro no pescoço", "Voz baixa no ouvido", "Mão na cintura", "Um beijo que demora"], "Mostre na prática: faça em {o} o que você respondeu.", picante),
  escolha("e36", "Vocês têm o elevador só para vocês até o vigésimo andar. O que você faz?", "O elevador é só de vocês até o vigésimo andar. O que {n} faz?", ["Beija antes de a porta fechar", "Provoca e para no décimo", "Só olha, com aquele sorriso", "Procura a câmera primeiro"], "Em que lugar improvável você já quis um beijo?", picante),
  escolha("e37", "Qual convite funciona melhor com você?", "Qual convite funciona melhor com {n}?", ["Direto, sem rodeio", "Uma mensagem no meio do dia", "Um clima que vai crescendo", "Uma massagem sem pressa"], "Qual foi o melhor convite que você já recebeu de {o}?", picante),
  escolha("e38", "Que cenário mais combina com uma noite sem hora para acabar?", "Para {n}, que cenário combina com uma noite sem hora para acabar?", ["Hotel com vista", "Cabana e lareira", "A própria casa, celular desligado", "Praia vazia"], "Que música estaria tocando nessa noite?", picante),
  escolha("e39", "Onde você mais gosta de receber um beijo, fora a boca?", "Fora a boca, onde {n} mais gosta de receber um beijo?", ["Pescoço", "Costas", "Barriga", "Parte de dentro da coxa"], "Peça para {o} dar esse beijo agora.", picante),
  // Escolha: Luz Apagada
  escolha("e40", "Na cama, o que mais deixa você sem defesa?", "Na cama, o que mais deixa {n} sem defesa?", ["Ouvir o que o outro quer fazer", "Mãos firmes", "Ir devagar até pedir mais", "Provocação, e ter que esperar"], "Diga para {o} como prefere, com todas as letras.", luz),
  escolha("e41", "Qual fantasia você toparia primeiro?", "Qual fantasia {n} toparia primeiro?", ["Olhos vendados", "Fingir que não nos conhecemos", "Mãos presas com um lenço", "Um lugar com risco de sermos vistos"], "O que faria essa fantasia ser boa para você, e qual seria o limite?", luz),
  escolha("e42", "Hoje à noite, quem manda e como?", "Se dependesse de {n}, quem mandaria hoje à noite, e como?", ["{n} manda, e avisa cada passo", "{o} manda, {n} obedece", "Cada hora é de um", "Ninguém manda: luz acesa e sem pressa"], "Qual seria a primeira ordem da noite?", luz),

  // Termômetro
  termometro("t01", "Quanto ciúme você sente?", "Quanto ciúme {n} sente?", ["Nenhum", "Conferi quem curtiu"], "O que costuma acender esse ciúme?"),
  termometro("t02", "Quanto você gosta de surpresas?", "Quanto {n} gosta de surpresas?", ["Me avise antes", "Me sequestre"], "Qual surpresa marcou você, para o bem ou para o mal?"),
  termometro("t03", "Quanto você acredita em destino?", "Quanto {n} acredita em destino?", ["É tudo acaso", "Estava escrito"], "Qual coincidência da sua vida pareceu destino?"),
  termometro("t04", "Quanto você se acha uma pessoa romântica?", "Quanto {n} se acha uma pessoa romântica?", ["Pedra", "Serenata"], "Qual foi a coisa mais romântica que você já fez?"),
  termometro("t05", "Quanto você é capaz de dançar em público, sem beber nada?", "Quanto {n} é capaz de dançar em público, sem beber nada?", ["Estátua", "Abro a pista"], "Mostre um passo de dança. Só um."),
  termometro("t06", "Quanto você chora em filmes?", "Quanto {n} chora em filmes?", ["Olho seco", "Até em propaganda"], "Qual filme derrubou você?"),
  termometro("t07", "Quanto você consegue guardar um segredo?", "Quanto {n} consegue guardar um segredo?", ["Já contei", "Cofre"], "Qual segredo já pode ser contado?"),
  termometro("t08", "Quanto você gosta de discutir quando sabe que tem razão?", "Quanto {n} gosta de discutir quando sabe que tem razão?", ["Deixo para lá", "Vou até o fim"], "Conte uma discussão em que você descobriu no meio que não tinha razão."),
  termometro("t09", "Quanto a opinião dos outros pesa para você?", "Quanto a opinião dos outros pesa para {n}?", ["Nada", "Tira meu sono"], "De quem é a opinião que mais importa?"),
  termometro("t10", "Quanto você está em paz com a fase que vive hoje?", "Quanto {n} está em paz com a fase que vive hoje?", ["Em guerra", "Em paz"], "O que deixaria você um pouco mais em paz hoje?"),
  termometro("t11", "Quanto você gosta de carinho em público?", "Quanto {n} gosta de carinho em público?", ["Só em casa", "O mundo que aguente"], "Qual carinho em público já é demais para você?"),
  termometro("t12", "Quanto você gosta de receber mensagens provocantes durante o dia?", "Quanto {n} gosta de receber mensagens provocantes durante o dia?", ["Estou no trabalho", "Mande agora"], "Qual mensagem faria você sorrir para a tela?", picante),
  termometro("t13", "Com que frequência você pensa em {o} de um jeito nada inocente?", "Com que frequência {n} pensa em você de um jeito nada inocente?", ["Quase nunca", "Agora mesmo"], "Em que momento do dia esse pensamento costuma vir?", picante),
  termometro("t14", "Quanto você gosta de falar, e ouvir, durante o sexo?", "Quanto {n} gosta de falar, e ouvir, durante o sexo?", ["Silêncio total", "Quero narração"], "Qual frase funciona com você?", luz),

  // Verdade ou lorota
  lorota("l01", "Uma vez, quase me dei muito mal quando…"),
  lorota("l02", "O maior mico da minha adolescência foi…"),
  lorota("l03", "Quase ninguém sabe, mas eu consigo…"),
  lorota("l04", "A pessoa mais famosa que eu já vi de perto foi…"),
  lorota("l05", "Quando eu era criança, menti que…"),
  lorota("l06", "A coisa mais estranha que eu já comi foi…"),
  lorota("l07", "Na escola, já levei bronca porque…"),
  lorota("l08", "A coincidência mais absurda da minha vida foi…"),
  lorota("l09", "O trabalho mais estranho que eu já fiz foi…"),
  lorota("l10", "Eu quebrei e nunca confessei…"),
  lorota("l11", "Um medo bobo que eu tenho, ou já tive, é de…"),
  lorota("l12", "A situação mais atrevida em que eu já me meti foi…", picante),

  // Eu ou você
  euvoce("v01", "Quem de nós sobreviveria mais tempo em uma ilha deserta?", "O que cada um faria no primeiro dia na ilha?"),
  euvoce("v02", "Quem de nós dormiria primeiro no meio do filme?", "Qual filme um de vocês nunca terminou?"),
  euvoce("v03", "Quem de nós gastaria mais rápido um prêmio de loteria?", "Qual seria a primeira compra de cada um com o prêmio?"),
  euvoce("v04", "Quem de nós riria em um momento sério?", "Quando um de vocês riu na hora errada?"),
  euvoce("v05", "Quem de nós faria amizade com desconhecidos em uma fila?", "Qual foi a última conversa com um desconhecido?"),
  euvoce("v06", "Quem de nós demora mais para se arrumar?", "Qual foi o maior atraso de vocês?"),
  euvoce("v07", "Quem de nós fala mais do que ouve?", "O que cada um queria que o outro ouvisse melhor?"),
  euvoce("v08", "Quem de nós percebe primeiro quando algo está errado?", "Qual sinal mostra que o outro não está bem?"),
  euvoce("v09", "Quem de nós largaria tudo para recomeçar em outro lugar?", "Para onde cada um iria?"),
  euvoce("v10", "Quem de nós tem mais teimosia?", "Qual foi a teimosia mais boba de cada um?"),
  euvoce("v11", "Quem de nós se apaixonou primeiro?", "Em que momento cada um percebeu que estava gostando?"),
  euvoce("v12", "Quem de nós mostra mais o que sente?", "Como cada um demonstra o que sente?"),
  euvoce("v13", "Quem de nós dois tem a imaginação mais ousada?", "Cada um conta uma ideia ousada, bem baixinho.", picante),
  euvoce("v14", "Quem de nós tira a roupa do outro primeiro?", "Mostrem na prática quem estava certo.", luz),

  // De cabeça
  cabeca("c01", "Qual comida eu pediria todos os dias, sem enjoar?", "Quando você provou essa comida pela primeira vez?"),
  cabeca("c02", "O que eu queria ser quando era criança?", "O que sobrou desse sonho de criança?"),
  cabeca("c03", "Que música eu coloco quando quero me animar?", "Coloque essa música para tocar agora."),
  cabeca("c04", "Qual assunto me faz falar por uma hora sem parar?", "Fale desse assunto por 30 segundos, sem parar. {o} marca o tempo."),
  cabeca("c05", "Que palavra ou frase eu repito o tempo todo?", "De quem você pegou esse jeito de falar?"),
  cabeca("c06", "Qual lugar do mundo eu mais quero conhecer?", "O que você faria na primeira manhã nesse lugar?"),
  cabeca("c07", "Qual pessoa mais me influenciou na vida?", "O que você aprendeu com essa pessoa?"),
  cabeca("c08", "O que mais me tira do sério?", "O que acalma você quando algo tira você do sério?"),
  cabeca("c09", "Qual foi um dos dias mais felizes da minha vida?", "Conte um detalhe desse dia que ninguém sabe."),
  cabeca("c10", "Qual parte do seu corpo mais prende o meu olhar?", "Conte quando {o} prendeu o seu olhar pela primeira vez.", picante),

  // Sintonia
  sintonia("s01", "Uma comida para uma noite de chuva", "Cada um explica por que pensou nessa comida."),
  sintonia("s02", "Um lugar para fugir no fim de semana", "O que vocês fariam nesse lugar?"),
  sintonia("s03", "Um animal que combina com nós dois juntos", "Cada um explica por que escolheu esse animal."),
  sintonia("s04", "Uma palavra para o nosso primeiro encontro", "Do que cada um lembra melhor nesse encontro?"),
  sintonia("s05", "O sabor de sorvete que pediríamos para dividir", "Quem comeria mais sorvete?"),
  sintonia("s06", "Um filme ou série que é a nossa cara", "Quem de vocês é quem nessa história?"),
  sintonia("s07", "O eletrodoméstico mais importante da casa", "Cada um defende o eletrodoméstico que escolheu."),
  sintonia("s08", "Uma cor para o dia de hoje", "O que aconteceu hoje para ser essa cor?"),
];

/** Cartas em que a segunda parte é para fazer, e não para falar. */
export const DESAFIOS: ReadonlySet<string> = new Set(["e30", "e35", "e39", "t05", "c03", "c04", "v14"]);

/** Quem paga lê a prenda. {n} é a outra pessoa. "s" liga o cronômetro, em segundos. */
export type Prenda = { t: string; s?: number };
/** Três degraus, alternando uma prenda de fazer e uma de dizer, para as três portas sempre misturarem. Quem não quiser a prenda de um degrau pode descer para o anterior. */
export const PRENDAS: Record<Clima, Prenda[]> = {
  normal: [
    { t: "Mande um áudio cantando para um amigo. {n} escolhe a música." },
    { t: "Diga três coisas que você admira em {n}, olhando nos olhos." },
    { t: "Leia em voz alta a primeira mensagem que você mandou para {n}." },
    { t: "Conte a {n} qual foi a sua primeira impressão, sem enfeitar." },
    { t: "{n} manda em você por 3 minutos. Valendo!", s: 180 },
    { t: "Admita uma discussão em que {n} tinha razão." },
    { t: "Mostre a {n} a foto mais vergonhosa do seu celular." },
    { t: "Diga uma mania de {n} que você adora e uma que irrita." },
    { t: "Dance no meio da sala por 30 segundos, enquanto {n} filma.", s: 30 },
    { t: "Conte o maior mico que você já passou por causa de paixão." },
    { t: "Confesse uma coisa que {n} ainda não sabe." },
    { t: "Confesse uma mentira pequena que você já contou para {n}." },
    { t: "Fique de estátua por um minuto, enquanto {n} tenta fazer você rir.", s: 60 },
    { t: "Diga de quem você já teve ciúme, e por quê." },
    { t: "Deixe {n} escolher a sua foto de perfil até amanhã." },
    { t: "Declare o seu amor a {n} como em uma novela, por 20 segundos.", s: 20 },
    { t: "Prove de olhos fechados o que {n} trouxer da cozinha." },
    { t: "Conte qual foi a última coisa que fez você chorar." },
    { t: "Imite {n} com raiva por 20 segundos. Capriche.", s: 20 },
    { t: "Conte o que passou pela sua cabeça no primeiro beijo de vocês." },
    { t: "Responda a três perguntas de {n}, só com a verdade." },
    { t: "Peça desculpa por algo que você ainda deve a {n}." },
    { t: "A louça de hoje é sua. Sem reclamar." },
    { t: "Diga algo que você nunca teve coragem de pedir a {n}." },
    { t: "Faça 15 agachamentos, com {n} contando em voz alta." },
    { t: "Conte um sonho estranho que você já teve com {n}." },
    { t: "Ligue para alguém da família agora e cante um trecho de uma música." },
    { t: "Conte um segredo que a sua família não sabe." },
    { t: "Deixe {n} fazer um penteado em você. Fica até o fim do jogo." },
    { t: "Explique por 30 segundos por que {n} tem sorte de ter você.", s: 30 },
    { t: "Faça {n} rir em 30 segundos. Se não conseguir, abra outra porta.", s: 30 },
    { t: "Faça um brinde a {n}, em voz alta, como em um casamento." },
  ],
  picante: [
    { t: "Tire uma peça de roupa. {n} escolhe qual." },
    { t: "Conte a primeira vez que você olhou para {n} com outras intenções." },
    { t: "Dê um beijo de 30 segundos em {n}, com as mãos para trás.", s: 30 },
    { t: "Diga qual roupa de {n} você mais gosta de tirar." },
    { t: "Sente no colo de {n} e fique pelas próximas duas cartas." },
    { t: "Descreva o melhor beijo que {n} já deu em você." },
    { t: "Dance para {n} por 30 segundos, sem desviar o olhar.", s: 30 },
    { t: "Diga em que lugar da casa vocês ainda precisam se beijar." },
    { t: "{n} aponta três lugares. Beije os três, sem pressa." },
    { t: "Conte um pensamento que você já teve com {n} na hora errada." },
    { t: "Deixe {n} beijar o seu pescoço por 20 segundos, sem se mexer.", s: 20 },
    { t: "Faça três elogios ao corpo de {n}, bem baixinho no ouvido." },
    { t: "Diga no ouvido de {n} o que você quer fazer hoje à noite." },
    { t: "Diga o que {n} faz sem perceber e deixa você com vontade." },
    { t: "Faça uma massagem em {n} por um minuto, por baixo da blusa.", s: 60 },
    { t: "Mande agora uma mensagem provocante, para {n} ler em voz alta." },
  ],
  luz: [
    { t: "Faça um striptease para {n} por um minuto.", s: 60 },
    { t: "Conte a {n} uma fantasia que você nunca contou." },
    { t: "Olhos vendados: {n} faz o que quiser com você por 2 minutos.", s: 120 },
    { t: "Descreva, passo a passo, como você quer que esta noite termine." },
    { t: "Desça com a boca da nuca de {n} até onde mandar parar." },
    { t: "Diga no ouvido de {n}, sem filtro, o que você quer agora." },
    { t: "Tire tudo, menos uma peça. {n} escolhe qual fica." },
    { t: "Conte qual foi a melhor noite de vocês, com detalhes." },
    { t: "Mãos presas para trás: {n} provoca você por um minuto.", s: 60 },
    { t: "Diga algo que {n} faz na cama e que você quer mais." },
    { t: "Guie a mão de {n} pelo seu corpo por um minuto, sem dizer nada.", s: 60 },
    { t: "Confesse o que você imagina quando sente saudade de {n}." },
    { t: "Obedeça a três ordens de {n}. Sem perguntar o porquê." },
    { t: "Peça a {n}, com todas as letras, uma coisa para hoje à noite." },
    { t: "Pausem o jogo por 5 minutos. No escuro, {n} manda.", s: 300 },
    { t: "Narre no ouvido de {n}, por um minuto, o que faria com as mãos.", s: 60 },
  ],
};
