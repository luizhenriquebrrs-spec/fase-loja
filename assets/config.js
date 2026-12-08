// ============================================================
// CONFIGURAÇÃO DA LOJA FASE
// ------------------------------------------------------------
// Deixe SUPABASE_URL vazio para rodar em MODO DEMO
// (dados salvos só no navegador de quem abre — bom para testar).
// Preencha com os dados do seu projeto Supabase para MODO PRODUÇÃO
// (estoque compartilhado entre todos os clientes + login seguro no admin).
// ============================================================
window.FASE_CONFIG = {
  SUPABASE_URL: "https://xfiapizzvgrfdvqhkyil.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_Xg2xtbIZU98PUFpgDCE24Q_BdE9ODp7", // chave pública (pode ficar no site)
  STORAGE_BUCKET: "produtos",

  // Usado só no modo demo (no modo produção o login é pelo Supabase Auth)
  DEMO_ADMIN_PASSWORD: "fase2026",

  // Valores padrão (podem ser alterados no painel admin)
  DEFAULT_WHATSAPP: "5585999999999",
  INSTAGRAM: "faseconceito",
};
