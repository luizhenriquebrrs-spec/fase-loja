/* ============================================================
   CONFIGURAÇÃO DA LOJA — edite aqui
   ============================================================ */
const LOJA = {
  // Número do WhatsApp com DDI + DDD, só números. Ex.: "5511999998888"
  // Enquanto estiver vazio, o pedido é copiado e o Instagram é aberto.
  whatsapp: "5585987743804",
  instagram: "faseconceito",
  tamanhos: ["P", "M", "G", "GG"],
};

/* ============================================================
   PRODUTOS — para adicionar uma peça, copie um bloco { ... }
   categorias: "fe", "coracoes", "delicadas"
   cores: deixe [] quando a peça tem uma cor só
   ============================================================ */
const PRODUTOS = [
  {
    id: "tres-lacos",
    nome: "T-shirt Três Laços",
    preco: 40,
    img: "img/tres-lacos.jpg",
    desc: "Branca, com três lacinhos vermelhos no peito.",
    categorias: ["delicadas"],
    cores: [],
  },
  {
    id: "o-nome-jesus",
    nome: "T-shirt O Nome Jesus",
    preco: 40,
    img: "img/o-nome-jesus.jpg",
    desc: "Terracota com estampa “O nome Jesus — acima de todos”.",
    categorias: ["fe"],
    cores: [],
  },
  {
    id: "abencoada",
    nome: "T-shirt Abençoada",
    preco: 40,
    img: "img/abencoada.jpg",
    desc: "Vermelha, com “Abençoada” em letra cursiva dourada.",
    categorias: ["fe"],
    cores: [],
  },
  {
    id: "estampa-jesus",
    nome: "T-shirt Estampa Jesus",
    preco: 40,
    img: "img/estampa-jesus.jpg",
    desc: "Telha, com Jesus pequeno na frente e grande nas costas.",
    categorias: ["fe"],
    cores: [],
  },
  {
    id: "poa-coracao",
    nome: "T-shirt Poá de Coração",
    preco: 40,
    img: "img/poa-coracao.jpg",
    desc: "Coraçõezinhos brancos espalhados pela peça.",
    categorias: ["coracoes"],
    cores: [
      { nome: "Telha", hex: "#9E3A22" },
      { nome: "Rosa", hex: "#E77F9B" },
      { nome: "Verde", hex: "#0F5E5A" },
    ],
  },
  {
    id: "coracoes-dourados",
    nome: "T-shirt Corações Dourados",
    preco: 40,
    img: "img/coracoes-dourados.jpg",
    desc: "Preta, com corações desenhados em dourado.",
    categorias: ["coracoes"],
    cores: [],
  },
  {
    id: "coracao-onca",
    nome: "T-shirt Coração e Onça",
    preco: 40,
    img: "img/coracao-onca.jpg",
    desc: "Nude, com corações em animal print e “Love is all around you”.",
    categorias: ["coracoes"],
    cores: [],
  },
  {
    id: "bordado-flores",
    nome: "T-shirt Bordado de Flores",
    preco: 50,
    img: "img/bordado-flores.jpg",
    desc: "Preta, com raminho de flores bordado no peito.",
    categorias: ["delicadas"],
    cores: [],
  },
  {
    id: "baby-look-pingente",
    nome: "Baby Look com Pingente",
    preco: 50,
    img: "img/baby-look-pingente.jpg",
    desc: "Modelagem baby look com pingente de coração dourado.",
    categorias: ["coracoes"],
    cores: [
      { nome: "Marinho", hex: "#1C2440" },
      { nome: "Marrom", hex: "#5A3427" },
      { nome: "Vermelha", hex: "#C3121C" },
      { nome: "Verde", hex: "#1D4A36" },
    ],
  },
  {
    id: "listrada-coracao",
    nome: "T-shirt Listrada Bordado Coração",
    preco: 60,
    img: "img/listrada-coracao.jpg",
    desc: "Listrada, com coração bordado e gola contrastante.",
    categorias: ["coracoes", "delicadas"],
    cores: [
      { nome: "Cinza", hex: "#6F7E8C" },
      { nome: "Terracota", hex: "#B5552E" },
      { nome: "Marinho", hex: "#1E2A4A" },
      { nome: "Rosa", hex: "#E9B3C2" },
    ],
  },
  {
    id: "trico",
    nome: "T-shirt Tricô",
    preco: 60,
    img: "img/trico.jpg",
    desc: "Malha de tricô com etiqueta “Be happy” no peito.",
    categorias: ["delicadas"],
    cores: [],
  },
];
