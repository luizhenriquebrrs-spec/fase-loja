# FASE · Catálogo com pedido via WhatsApp

## Estrutura
```
index.html            → loja (catálogo, sacola, envio pro WhatsApp)
admin.html            → painel (quantidades, tamanhos, cores, preço, fotos, visibilidade)
assets/config.js      → ÚNICO arquivo que você precisa editar
assets/store.js       → camada de dados (Supabase ou modo demo)
assets/style.css
img/                  → logo + fotos do catálogo
supabase-setup.sql    → cria tabelas, permissões, bucket de fotos e o catálogo inicial
```

## Modos
| Modo | Quando | Estoque | Login admin |
|---|---|---|---|
| Demo | `SUPABASE_URL` vazio | salvo só no navegador de quem abre | senha `fase2026` (config.js) |
| Produção | Supabase preenchido | compartilhado com todas as clientes | e-mail + senha (Supabase Auth) |

## Colocar em produção (≈10 min)
1. **Supabase** → New project (região São Paulo, plano Free).
2. **SQL Editor** → cole o conteúdo de `supabase-setup.sql` → Run.
3. **Authentication → Users → Add user** → crie seu e-mail/senha de admin (marque "Auto confirm").
   Em **Authentication → Sign In / Providers**, desative "Allow new users to sign up" (ninguém mais cria conta).
4. **Project Settings → API**: copie `Project URL` e a chave `publishable`/`anon` para `assets/config.js`.
5. **Deploy**: arraste a pasta no Vercel/Netlify (site estático, sem build).
6. Abra `seusite.com/admin.html`, entre e ajuste o número do WhatsApp e o estoque real.

## Observações
- O estoque inicial é **5 por variação** (exemplo). Ajuste no admin.
- O pedido enviado no WhatsApp **não baixa o estoque automaticamente** (a venda só se confirma na conversa). Ao fechar a venda, reduza no admin.
- Variação com quantidade 0 aparece riscada/indisponível na loja; produto com estoque total 0 ganha selo "Esgotado". Até 3 unidades: "Últimas peças".
