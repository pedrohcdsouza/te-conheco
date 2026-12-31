# Te Conheço: guia do projeto

Segue o padrão do repositório `foi-assim` (trabalho, tecnologia, segurança e publicação). Não altere aquele projeto daqui.

- Conversa em português do Brasil, passo a passo. O Pedro também joga: não mostre as cartas na conversa.
- `src/dados/cartas.ts`: cartas e prendas. `{n}` é o assunto e `{o}` é a outra pessoa. Evite palavras com gênero ao falar do assunto. O código da carta nunca muda, porque o banco guarda por ele.
- `src/jogo/partida.ts`: regras puras, sem tela. Toda regra nova ganha teste em `testes/partida.test.ts`.
- `src/jogo/Jogo.tsx`: telas. A carta conta como vista quando a resposta aparece ou quando é trocada.
- Banco: só `tc_vistas` e `tc_marcar`, no Supabase do `foi-assim`. Tudo novo leva o prefixo `tc_`. Respostas do casal nunca vão ao servidor.
- As cartas não têm imagem própria. Todas usam `public/cena.webp`, e a cor muda por tipo no CSS.
- Identidade: índigo `#1b1a3d`, lilás `#8a78d6`, âmbar `#ffb454`, creme `#fdf1e0`. Young Serif nos títulos e Outfit no texto. O símbolo é a fechadura.
- Arte: `arte/inicio.py` gera a cena em 3D (Blender via `bpy`) e `arte/post.py` dá o acabamento.
- As cartas Picantes e Luz Apagada são surpresa: nada fora da própria carta pode falar delas (início, regras, preparação, divulgação). O aviso de 18 anos fica. Quando aparecem, os dois podem pular. Não têm Acho nem Certeza: é acertar ou pagar prenda.
- Antes de publicar: testes, typecheck, build e navegador em 390x844 e 360x640.
- PWA: `src/app/sw.js/route.ts` monta a cópia para jogar sem internet na construção, com todas as imagens de `public`. A partida nunca pode depender da rede. Teste sempre com o servidor desligado.
