"use server";
import { redirect } from "next/navigation";
import { modo } from "@/servidor/config";
import { clienteSessao } from "@/servidor/supabase";

export async function sair() {
  if (modo() === "release") await (await clienteSessao()).auth.signOut();
  redirect("/");
}
