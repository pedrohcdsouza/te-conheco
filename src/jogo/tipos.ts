export type Tipo = "escolha" | "termometro" | "lorota" | "euvoce" | "cabeca" | "sintonia";
export type Clima = "normal" | "picante" | "luz";
export type Carta = {
  id: string; tipo: Tipo; clima: Clima; p: string; g: string; conta: string;
  opcoes?: [string, string, string, string]; pontas?: [string, string];
};
export type Etapa = "passar" | "segredo" | "palpite" | "abrir" | "resultado" | "prenda" | "fim";
export type Descoberta = { carta: string; assunto: 0 | 1; resposta: string; ponto: boolean };
export type Partida = {
  nomes: [string, string]; cartas: string[]; indice: number; etapa: Etapa;
  /** Quem está com o celular, e para qual etapa ir depois que ele trocar de mãos. */
  comQuem: 0 | 1; destino: Etapa;
  segredo: number | null; palpite: number | null; certeza: boolean; valeu: boolean | null; prenda: number;
  /** Pontos de quem acertou o palpite. "pontos" é o placar do casal: a soma dos dois mais as cartas de combinar. */
  placar: [number, number]; pontos: number; maximo: number; ganhou: number; descobertas: Descoberta[];
};
