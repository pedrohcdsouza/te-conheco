# Te Conheço

Jogo de cartas para casais, no celular. Um responde em segredo, o outro adivinha. Para maiores de 18 anos.

No ar em https://teconheco.pedrohcdsouza.com.br

São 150 cartas de seis tipos, em partidas de 10. Nenhuma se repete até o baralho acabar.

## Rodar

```bash
npm install
npm run dev
```

Sem nenhuma configuração, o jogo abre no modo beta.

| | Beta | Release |
|---|---|---|
| Cartas vistas | neste navegador | na conta, se a pessoa entrar com Google |
| Login | não | opcional |

Nomes, respostas e palpites ficam só no celular nos dois modos.

## Ligar o release

Usa o projeto Supabase `foi-assim`. A migração de `supabase/migrations` já está aplicada nele.

1. No Supabase, em Authentication > URL Configuration, acrescente `https://teconheco.pedrohcdsouza.com.br/auth/confirmar` aos endereços de retorno. Não troque o Site URL.
2. Na Vercel, preencha `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`.
3. Mude `TE_CONHECO_MODO` para `release` e publique de novo.

## Sem internet

O jogo é um PWA: pode ser instalado e, depois da primeira visita, abre e joga sem internet. Cada publicação atualiza a cópia do celular quando o jogo é fechado e aberto de novo.

## Onde está cada coisa

| Pasta | Conteúdo |
|---|---|
| `src/dados` | cartas e prendas |
| `src/jogo` | regras, telas, sons e efeitos |
| `src/servidor`, `src/app` | páginas, login e cópia para jogar sem internet |
| `supabase/migrations` | banco |
| `arte` | cenas, fechadura e portas em 3D |
| `testes` | regras e banco |

## Testes

```bash
npm test
npm run typecheck
npm run build
```
