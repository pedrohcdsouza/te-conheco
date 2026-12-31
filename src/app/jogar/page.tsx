import { Jogo } from "@/jogo/Jogo";
import { modo } from "@/servidor/config";
import { jogadorAtual } from "@/servidor/supabase";

export const dynamic = "force-dynamic";
export default async function Jogar() {
  const conta = modo() === "release" && (await jogadorAtual()) !== null;
  return <Jogo conta={conta} />;
}
