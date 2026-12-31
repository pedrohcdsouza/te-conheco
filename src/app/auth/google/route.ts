import { NextResponse } from "next/server";
import { enderecoSite, modo } from "@/servidor/config";
import { clienteSessao } from "@/servidor/supabase";

export async function GET() {
  const site = enderecoSite();
  if (modo() !== "release") return NextResponse.redirect(`${site}/`);
  const { data, error } = await (await clienteSessao()).auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${site}/auth/confirmar`, queryParams: { prompt: "select_account" } },
  });
  return NextResponse.redirect(error || !data.url ? `${site}/?erro=1` : data.url);
}
