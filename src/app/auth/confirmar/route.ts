import { NextResponse } from "next/server";
import { enderecoSite, modo } from "@/servidor/config";
import { clienteSessao } from "@/servidor/supabase";

/** Volta do Google: troca o código pela sessão do jogador. */
export async function GET(req: Request) {
  const site = enderecoSite();
  const codigo = new URL(req.url).searchParams.get("code");
  if (modo() === "release" && codigo) {
    const { error } = await (await clienteSessao()).auth.exchangeCodeForSession(codigo);
    if (!error) return NextResponse.redirect(`${site}/`);
  }
  return NextResponse.redirect(`${site}/?erro=1`);
}
