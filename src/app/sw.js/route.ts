import { readdirSync } from "node:fs";
import { join } from "node:path";

export const dynamic = "force-static";

/** Montado na construção: cada publicação tem a sua versão e a lista de imagens da época. */
const versao = process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now());
const listar = (pasta: string): string[] => readdirSync(join(process.cwd(), "public", pasta), { withFileTypes: true })
  .flatMap((a) => (a.isDirectory() ? listar(`${pasta}${a.name}/`) : /\.(webp|png)$/.test(a.name) ? [`/${pasta}${a.name}`] : []));

const codigo = (imagens: string[]) => `
const CACHE = "te-conheco-${versao}";
const PAGINAS = ["/", "/jogar", "/privacidade", "/termos"];
const IMAGENS = ${JSON.stringify(imagens)};
const PARTES = /(?:\\/_next\\/)?static\\/(?:chunks|css|media)\\/[^"'\\\\\\s)?]+\\.(?:js|css|woff2)/g;

// Guarda as páginas sem cookies: a cópia do celular nunca leva o nome da conta.
async function preparar() {
  const cache = await caches.open(CACHE), arquivos = new Set();
  const achar = (texto) => { for (const p of texto.match(PARTES) || []) arquivos.add(p.startsWith("/") ? p : "/_next/" + p); };
  for (const url of PAGINAS) {
    const r = await fetch(url, { credentials: "omit", cache: "no-store" });
    if (!r.ok) throw new Error(url);
    achar(await r.clone().text()); await cache.put(url, r);
  }
  for (const css of [...arquivos].filter((a) => a.endsWith(".css"))) {
    const r = await fetch(css); if (!r.ok) throw new Error(css);
    const texto = await r.clone().text(); await cache.put(css, r);
    for (const m of texto.matchAll(/url\\(["']?([^"')]+\\.woff2)/g)) arquivos.add(new URL(m[1], new URL(css, location.origin)).pathname);
  }
  await cache.addAll([...arquivos].filter((a) => !a.endsWith(".css")).concat(IMAGENS, "/manifest.webmanifest"));
}
self.addEventListener("install", (e) => e.waitUntil(preparar()));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const nome of await caches.keys()) if (nome.startsWith("te-conheco-") && nome !== CACHE) await caches.delete(nome);
  await self.clients.claim();
})()));

const guardado = async (url) => (await caches.open(CACHE)).match(url, { ignoreSearch: true, ignoreVary: true });

// Com internet, a página vem da rede. Sem ela, ou se demorar demais, vem do celular.
async function pagina(req, caminho) {
  const copia = guardado(PAGINAS.includes(caminho) ? caminho : "/");
  const rede = fetch(req);
  rede.catch(() => {});
  const espera = new Promise((ok) => setTimeout(async () => { const c = await copia; if (c) ok(c); }, 4000));
  try { const r = await Promise.race([rede, espera]); return r.status >= 500 ? (await copia) || r : r; }
  catch { return (await copia) || Response.error(); }
}
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || /^\\/(api|auth)\\//.test(url.pathname)) return;
  if (e.request.mode === "navigate") return e.respondWith(pagina(e.request, url.pathname));
  if (url.pathname.startsWith("/_next/static/") || IMAGENS.includes(url.pathname) || url.pathname === "/manifest.webmanifest")
    e.respondWith(guardado(url.pathname).then((c) => c || fetch(e.request)));
});
`;

export function GET() {
  return new Response(codigo(listar("")), { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" } });
}
