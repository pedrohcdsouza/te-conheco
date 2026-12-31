import type { Metadata, Viewport } from "next";
import "@fontsource/young-serif/latin.css";
import "@fontsource-variable/outfit/index.css";
import "./estilo.css";

const descricao = "Um responde em segredo. O outro adivinha. Jogo de cartas para casais, no celular.";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://teconheco.pedrohcdsouza.com.br"),
  title: "Te Conheço", description: descricao,
  applicationName: "Te Conheço",
  appleWebApp: { capable: true, title: "Te Conheço", statusBarStyle: "black-translucent" },
  icons: { apple: "/icones/apple-180.png" },
  openGraph: { title: "Te Conheço", description: descricao, images: ["/compartilhar.jpg"], locale: "pt_BR", type: "website" },
};
export const viewport: Viewport = { themeColor: "#1b1a3d", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
