import "server-only";

/** beta: sem login, o celular lembra as cartas vistas. release: login opcional com Google, e a conta lembra. */
export const modo = (): "beta" | "release" => (process.env.TE_CONHECO_MODO === "release" ? "release" : "beta");

export function exigir(nome: string) {
  const v = process.env[nome];
  if (!v) throw new Error(`Falta a variável de ambiente ${nome}. Veja o arquivo .env.example.`);
  return v;
}

/** Endereço fixo, para que ninguém desvie o login com um cabeçalho Host falso. */
export const enderecoSite = () => (process.env.SITE_URL || "https://teconheco.pedrohcdsouza.com.br").replace(/\/$/, "");
