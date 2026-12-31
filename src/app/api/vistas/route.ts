import { NextResponse } from "next/server";
import { z } from "zod";
import { porId } from "@/jogo/partida";
import { modo } from "@/servidor/config";
import { clienteServico, jogadorAtual } from "@/servidor/supabase";

const Corpo = z.object({ cartas: z.array(z.string().refine((id) => porId.has(id))).max(200), recomecar: z.boolean().optional() });
const responder = (corpo: object, status = 200) => NextResponse.json(corpo, { status, headers: { "Cache-Control": "no-store" } });

/** Soma as cartas vistas neste celular às da conta e devolve a lista completa. */
export async function POST(req: Request) {
  if (modo() !== "release") return responder({ erro: "Indisponível no beta." }, 404);
  // Só aceita pedidos feitos pelo próprio site.
  const origem = req.headers.get("origin");
  if (!origem || !URL.canParse(origem) || new URL(origem).host !== req.headers.get("host")) return responder({ erro: "Pedido recusado." }, 403);
  const jogador = await jogadorAtual();
  if (!jogador) return responder({ erro: "Entre para guardar." }, 401);
  const corpo = Corpo.safeParse(await req.json().catch(() => null));
  if (!corpo.success) return responder({ erro: "Pedido inválido." }, 400);
  const { data, error } = await clienteServico().rpc("tc_marcar", { p_user: jogador.id, p_cartas: corpo.data.cartas, p_recomecar: corpo.data.recomecar ?? false });
  if (error) { console.error("tc_marcar", error); return responder({ erro: "Não foi possível guardar agora." }, 500); }
  return responder({ vistas: data });
}
