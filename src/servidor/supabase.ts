import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { exigir } from "./config";

/** Cliente com a sessão do jogador. Serve só para login. */
export async function clienteSessao() {
  const jar = await cookies();
  return createServerClient(exigir("SUPABASE_URL"), exigir("SUPABASE_PUBLISHABLE_KEY"), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (lista) => {
        // Em Server Components os cookies são só leitura; o proxy.ts já renova a sessão.
        try { lista.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {}
      },
    },
  });
}

/** Cliente com acesso total ao banco. Nunca sai do servidor. */
export const clienteServico = () =>
  createClient(exigir("SUPABASE_URL"), exigir("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

export type Jogador = { id: string; nome: string };

export async function jogadorAtual(): Promise<Jogador | null> {
  const { data, error } = await (await clienteSessao()).auth.getUser();
  if (error || !data.user) return null;
  const nome = data.user.user_metadata?.full_name;
  return { id: data.user.id, nome: (typeof nome === "string" && nome.trim()) || data.user.email || "Jogador" };
}
