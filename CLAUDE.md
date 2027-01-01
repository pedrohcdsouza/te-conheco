# Te Conheço: guia do projeto

Segue o padrão do repositório `foi-assim` (trabalho, tecnologia, segurança e publicação). Não altere aquele projeto daqui.

- Conversa em português do Brasil, passo a passo. O Pedro também joga: não mostre as cartas na conversa.
- `src/dados/cartas.ts`: cartas e prendas. `{n}` é o assunto e `{o}` é a outra pessoa. Evite palavras com gênero ao falar do assunto. O código da carta nunca muda, porque o banco guarda por ele.
- `src/jogo/partida.ts`: regras puras, sem tela. Toda regra nova ganha teste em `testes/partida.test.ts`.
- `src/jogo/Jogo.tsx`: telas. A carta conta como vista quando a resposta aparece ou quando é trocada.
- Banco: só `tc_vistas` e `tc_marcar`, no Supabase do `foi-assim`. Tudo novo leva o prefixo `tc_`. Respostas do casal nunca vão ao servidor.
- As cartas não têm imagem própria: a cena é da dinâmica. Escolha usa `public/cena.webp`; as outras, `public/cenas/`. Picante e Luz Apagada têm cena própria, qualquer que seja o tipo. Carta nova é só texto.
- Identidade: índigo `#1b1a3d`, lilás `#8a78d6`, âmbar `#ffb454`, creme `#fdf1e0`. Young Serif nos títulos e Outfit no texto. O símbolo é a fechadura.
- Arte em 3D com Blender (`pip install bpy scikit-image opencv-python-headless`), rodada de dentro de `arte/`:
  - `inicio.py` faz a abertura e `cenas.py` faz a cena de cada dinâmica. As duas passam por `post.py`.
  - `pecas.py` faz a fechadura e as portas, com fundo transparente. Já sai pronto.
  - Teste em 40% do tamanho antes da versão final, que leva alguns minutos por cena.
- As cartas Picantes e Luz Apagada são surpresa: nada fora da própria carta pode falar delas (início, regras, preparação, divulgação). O aviso de 18 anos fica. Quando aparecem, dá para trocar por outra do mesmo clima, nunca por uma mais leve. Não têm Acho nem Certeza: é acertar ou pagar prenda.
- Prendas: três climas em `cartas.ts`, com metade de fazer e metade de dizer (`d: true`). As três portas sempre misturam os dois tipos, e as já abertas não voltam até a lista acabar. Na normal, só errar na Certeza da Escolha custa prenda; nas quentes, todo erro custa.
- Publicação: projeto `te-conheco` na Vercel. Um envio para `main` publica em https://teconheco.pedrohcdsouza.com.br. O DNS fica na Hostinger.
- Mantenha o repositório privado: as cartas e as surpresas estão no código.
- Antes de publicar: testes, typecheck, build e navegador em 390x844 e 360x640.
- PWA: `src/app/sw.js/route.ts` monta a cópia para jogar sem internet na construção, com todas as imagens de `public`. A partida nunca pode depender da rede. Teste sempre com o servidor desligado.
- Som no Safari: o áudio só liga com um toque e pode ficar mudo quando a página sai da tela. Por isso `acordarSom()` em `src/jogo/som.ts` monta tudo de novo no primeiro toque depois da volta. Toca mesmo no modo silencioso do iPhone. Não tire isso.
