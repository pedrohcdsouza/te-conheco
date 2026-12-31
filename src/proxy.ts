import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** No release, renova a sessão a cada visita. No beta não faz nada. */
export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });
  const url = process.env.SUPABASE_URL, chave = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (process.env.TE_CONHECO_MODO !== "release" || !url || !chave) return resposta;
  const supabase = createServerClient(url, chave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista, cabecalhos) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
        Object.entries(cabecalhos ?? {}).forEach(([k, v]) => resposta.headers.set(k, v));
      },
    },
  });
  await supabase.auth.getClaims();
  return resposta;
}
export const config = { matcher: ["/((?!_next/|sw\\.js|.*\\.(?:webp|png|svg|ico|webmanifest)$).*)"] };
