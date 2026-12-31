import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeEach, expect, it } from "vitest";
const ANA = "00000000-0000-0000-0000-00000000000a", BIA = "00000000-0000-0000-0000-00000000000b";
let db: PGlite;
const marcar = async (u: string, c: string[], r = false) => (await db.query<{ r: string[] }>("select public.tc_marcar($1,$2,$3) r", [u, c, r])).rows[0].r;
beforeEach(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated;
    create schema auth; create table auth.users (id uuid primary key); insert into auth.users values ('${ANA}'), ('${BIA}');`);
  await db.exec(readFileSync("supabase/migrations/0001_te_conheco.sql", "utf8"));
  await db.exec("set role service_role");
});
it("soma sem duplicar e separa as contas", async () => {
  expect(await marcar(ANA, ["e01", "t02"])).toEqual(["e01", "t02"]);
  expect(await marcar(ANA, ["e01", "v03"])).toEqual(["e01", "t02", "v03"]);
  expect(await marcar(BIA, [])).toEqual([]);
});
it("recomeçar apaga só a lista da própria conta", async () => {
  await marcar(ANA, ["e01"]); await marcar(BIA, ["e02"]);
  expect(await marcar(ANA, ["e09"], true)).toEqual(["e09"]); expect(await marcar(BIA, [])).toEqual(["e02"]);
});
it("recusa texto estranho", async () => { await expect(marcar(ANA, ["<script>"])).rejects.toThrow(); });
it.each(["anon", "authenticated"])("%s não lê, não grava e não executa", async (papel) => {
  await db.exec(`reset role; set role ${papel}`);
  await expect(db.query("select * from public.tc_vistas")).rejects.toThrow(/permission denied/);
  await expect(db.query("insert into public.tc_vistas values ($1,'e01')", [ANA])).rejects.toThrow(/permission denied/);
  await expect(marcar(ANA, ["e01"])).rejects.toThrow(/permission denied/);
});
