/**
 * Tudo o que se troca sem mexer no código está aqui:
 * contactos, textos e os três vídeos do site.
 */

export const contact = {
  // TROCAR: dados reais da 2L Studio
  whatsapp: "+244921923018", // só dígitos, com indicativo do país. O botão "Acção" envia para aqui.
  whatsappLabel: "932 431 920",
  instagram: "https://www.instagram.com/2l_studios1?lqvp=MTAxY3lzZHZ3M24xag==",
  facebook: "https://www.facebook.com/profile.php?id=61597663941519&mibextid=wwXIfr",
  tiktok: "https://www.tiktok.com/@2l.studios?_r=1&_t=ZS-9CDnqDOxBgo",
  linkedin: "https://ao.linkedin.com/in/2l-studios-068926455?utm_source=share&utm_medium=member_mweb&utm_campaign=share_via&utm_content=profile",
  // Imagem de fundo da secção de contacto; podes trocar em /public/images
  bgImage: "/images/contact-bg.jpg",
};

/**
 * Os 3 lugares para vídeo. Basta colocar o ficheiro em /public/videos
 * com o nome indicado em `src`; não é preciso mexer em mais nada.
 * Se o ficheiro não existir, aparece o ecrã "sem sinal".
 */
export const videos = {
  showreel: { n: "01", src: "/videos/showreel.mp4", poster: "", hint: "16:9 · public/videos/showreel.mp4" },
  destaque: { n: "02", src: "/videos/22.mp4", poster: "", hint: "2.39:1 · public/videos/institucional.mp4" },
  social: { n: "03", src: "/videos/reels.mp4", poster: "", hint: "9:16 · public/videos/reels.mp4" },
};
export type VideoKey = keyof typeof videos;

export type AlbumPhoto = {
  id: string;
  n: string;
  title: string;
  category: string;
  src: string;
  hint: string;
};

/**
 * Vídeos publicitários da secção 02 (Showreel): coloca os ficheiros em
 * /public/videos/publicity com o nome indicado em `src` (ou ajusta aqui).
 */
export const album: AlbumPhoto[] = [
  { id: "01", n: "01", title: "Campanha Institucional", category: "Publicidade", src: "/videos/publicity/1.mp4", hint: "public/videos/publicity/1.mp4" },
  { id: "02", n: "02", title: "Spot de Produto", category: "Produto", src: "/videos/publicity/2.mp4", hint: "public/videos/publicity/2.mp4" },
  { id: "03", n: "03", title: "Filme de Marca", category: "Audiovisual", src: "/videos/publicity/3.mp4", hint: "public/videos/publicity/3.mp4" },
  { id: "04", n: "04", title: "Cobertura de Evento", category: "Eventos", src: "/videos/publicity/4.mp4", hint: "public/videos/publicity/4.mp4" },
  { id: "05", n: "05", title: "Direcção Criativa", category: "Publicidade", src: "/videos/publicity/5.mp4", hint: "public/videos/publicity/5.mp4" },
  { id: "06", n: "06", title: "Produção Corporativa", category: "Institucional", src: "/videos/publicity/6.mp4", hint: "public/videos/publicity/6.mp4" },
];

export const about = {
  // Texto institucional da agência
  lead: "Agência de comunicação, marketing e produção audiovisual para empresas, marcas e instituições.",
  body: "Actuamos de forma integrada: a mesma equipa pensa a estratégia, constrói a identidade, produz os conteúdos e põe tudo no ar. Criatividade, estratégia e competência técnica, alinhadas com os objectivos de cada cliente.",
};

export type HeroSlide = {
  id: string;
  tag: string;
  lines: [string, string, string];
  lead: string;
  image: string;
};

/** 2 slides do carrossel autónomo da abertura (Hero). */
export const heroSlides: HeroSlide[] = [
  {
    id: "01",
    tag: "Produção Audiovisual",
    lines: ["Quem não", "é visto,", "não é lembrado."],
    lead: about.lead,
    image: "/images/hero-1.jpg",
  },
  {
    id: "02",
    tag: "Fotografia & Luz",
    lines: ["Cada plano", "constrói", "a tua marca."],
    lead: "Direcção de fotografia, som e ritmo cinematográfico pensados para marcar presença à primeira vista.",
    image: "/images/hero-2.jpg",
  },
];

export const services = [
  {
    take: "T01",
    name: "Produção audiovisual",
    text: "O nosso ponto forte. Vídeos corporativos e institucionais, spots e documentários de marca, do guião à entrega final.",
    items: ["Vídeos corporativos", "Filmes institucionais", "Spots publicitários", "Cobertura de conferências"],
    image: "/images/cinema-set.jpg",
  },
  {
    take: "T02",
    name: "Comunicação estratégica",
    text: "Antes de filmar ou desenhar, definimos o que a marca tem de dizer, a quem, e porque é que a devem ouvir.",
    items: ["Diagnóstico de comunicação", "Plano estratégico", "Mensagens-chave", "Comunicação institucional"],
    image: "/images/cinema-brand.jpg",
  },
  {
    take: "T03",
    name: "Marketing digital",
    text: "Presença digital que se mede. Conteúdo, anúncios e números lidos todos os meses, com decisões tomadas a partir deles.",
    items: ["Plano de marketing", "Anúncios pagos", "Conteúdos para web", "Relatórios de resultados"],
    image: "/images/cinema-color.jpg",
  },
  {
    take: "T04",
    name: "Branding",
    text: "Identidades fortes, que se reconhecem antes de se ler o nome. Do conceito ao manual de marca.",
    items: ["Naming e conceito", "Identidade visual", "Manual de marca", "Reposicionamento"],
    image: "/images/hero-2.jpg",
  },
  {
    take: "T05",
    name: "Design gráfico",
    text: "A mesma exigência do plano aplicada ao papel e ao pixel. Tudo o que a marca põe na rua.",
    items: ["Cartazes e outdoors", "Editorial e catálogos", "Peças para eventos", "Motion design"],
    image: "/images/hero-3.jpg",
  },
  {
    take: "T06",
    name: "Fotografia",
    text: "Pessoas, espaços e produtos com a luz certa. Imagens próprias, para deixares de usar as de banco.",
    items: ["Corporativa e retrato", "Produto", "Institucional", "Eventos empresariais"],
    image: "/images/cinema-photo.jpg",
  },
  {
    take: "T07",
    name: "Gestão de redes sociais",
    text: "Planeamos, produzimos, publicamos e lemos os números. Tu voltas a pensar no teu negócio.",
    items: ["Calendário editorial", "Reels e conteúdo semanal", "Publicação e comunidade", "Relatório mensal"],
    image: "/images/contact-bg.jpg",
  },
  {
    take: "T08",
    name: "Publicidade",
    text: "Uma ideia, cortada para cada ecrã onde o teu cliente está: televisão, outdoor, YouTube, Instagram.",
    items: ["Conceito criativo", "Campanhas 360°", "Lançamento de produto", "Cortes de 6, 15 e 30 segundos"],
    image: "/images/cinema-set.jpg",
  },
];

export const process = [
  { n: "01", title: "Briefing", text: "Ouvimos primeiro. O que vendes, a quem, e o que está a falhar na forma como és visto.", image: "/images/process-briefing.jpg" },
  { n: "02", title: "Estratégia", text: "Objectivos, mensagem e formato no papel. Só avançamos depois de aprovares.", image: "/images/cinema-brand.jpg" },
  { n: "03", title: "Produção", text: "Câmara, luz, som e design a sério. A equipa entra, trabalha e não pára a tua empresa.", image: "/images/cinema-set.jpg" },
  { n: "04", title: "Edição", text: "Montagem, cor, som e grafismo. É aqui que a peça ganha ritmo.", image: "/images/cinema-color.jpg" },
  { n: "05", title: "Estreia", text: "Entregamos em todos os formatos e pomos o trabalho onde tem de ser visto.", image: "/images/process-estreia.jpg" },
];

export const crew = [
  "Guião", "Realização", "Direcção de fotografia", "Som directo",
  "Montagem", "Correcção de cor", "Motion design", "Locução",
];

/** Peças de exemplo. Para usar uma arte real: guarda em /public/posters e preenche `image`. */
export const posters: { id: string; variant: "tri" | "two" | "grid" | "ell"; line: string; sub: string; image?: string }[] = [
  { id: "a", variant: "tri", line: "Campanha", sub: "Cartaz A1" },
  { id: "b", variant: "two", line: "Abertura", sub: "Outdoor 8×3" },
  { id: "c", variant: "grid", line: "Em breve", sub: "Post 1:1" },
  { id: "d", variant: "ell", line: "Estreia", sub: "Story 9:16" },
];
