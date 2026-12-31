import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Te Conheço", short_name: "Te Conheço", description: "Um responde em segredo. O outro adivinha. Jogo de cartas para casais.",
    lang: "pt-BR", start_url: "/", scope: "/", display: "standalone", orientation: "portrait",
    background_color: "#1b1a3d", theme_color: "#1b1a3d", categories: ["games", "entertainment"],
    icons: [
      { src: "/icones/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icones/mascara-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
