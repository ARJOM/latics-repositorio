// Formato dos documentos do Firestore (docs/plano-migracao-firebase.md, §3).
// Os dados vêm do Firestore (services/conteudo.ts); o conteúdo de exemplo está em scripts/dados-exemplo.ts.

export interface Area {
  id: string
  titulo: string
  texto: string
  icone: string
  imagemUrl?: string
  /** Página do site aberta ao clicar no card da Home (ex.: /extensao). */
  link?: string
}

export interface Tecnologia {
  id: string
  titulo: string
  tag: string
  /** Linha abaixo do título. */
  subtitulo?: string
  autores?: string[]
  orientadores?: string[]
  /** "Sobre a tecnologia"; também aparece nos cartões. */
  texto: string
  eixoTematico?: string
  publicoAlvo?: string
  formato?: string
  /** Ambiente de aplicação. */
  ambiente?: string
  imagemUrl: string
  url: string
  tipo: 'site' | 'video'
}

export interface Membro {
  id: string
  nome: string
  papel: string
  fotoUrl?: string
  /** Currículo Lattes: o cartão inteiro abre este link. */
  lattesUrl?: string
  orcidUrl?: string
}

export interface Texto {
  id: string
  titulo: string
  categoria: 'Ensaio' | 'Relato' | 'Opinião' | 'Educação em saúde' | 'Entrevista' | 'Material educativo'
  autor: string
  data: Date
  resumo: string
  conteudo?: string
  /** Endereço do post original, para textos importados do blog. */
  blogUrl?: string
}

export interface Noticia {
  id: string
  titulo: string
  autor: string
  data: Date
  resumo: string
  /** Markdown. */
  conteudo?: string
  imagemUrl?: string
}

export interface Video {
  id: string
  titulo: string
  duracao: string
  youtubeUrl: string
  descricao?: string
}

export interface Artigo {
  id: string
  titulo: string
  autores: string
  orientadores?: string[]
  /** "Publicado em": periódico, editora do livro ou evento. */
  periodico: string
  ano: number
  link: string
  categoria?: string
  resumo?: string
}

export interface ProgramaExtensao {
  id: string
  titulo: string
  /** Orientadores/coordenadores (um ou mais). */
  coordenadores?: string[]
  /** Markdown. */
  descricao: string
  imagemUrl?: string
  galeria?: string[]
  indicadores?: { valor: string; rotulo: string }[]
}

export interface AcaoExtensao {
  id: string
  titulo: string
  local: string
  data: Date
  /** Programa ao qual a ação pertence; vazio = ação avulsa. */
  programaId?: string
  /** Markdown exibido na página da ação. */
  descricao?: string
  imagemUrl?: string
  galeria?: string[]
}

export interface ConfigSite {
  heroSelo: string
  heroTitulo: string
  heroSubtitulo: string
  quemSomosTitulo: string
  quemSomosTexto: string
  /** Markdown da página /quem-somos; vazio, a Home não mostra o botão "Saiba mais". */
  quemSomosPagina?: string
  /** Imagens opcionais; vazias, a Home usa as imagens fixas do código. */
  heroImagemUrl: string
  quemSomosImagemUrl: string
}

export interface ConfigContato {
  email: string
  endereco: string
  youtube: string
  instagram: string
  tiktok: string
}

export interface ConfigExtensao {
  /** Texto abaixo do título da página Extensão. */
  subtitulo: string
  // Programa único de antes da coleção programasExtensao. Só é exibido enquanto não houver programa
  // publicado; scripts/migrar-programa-extensao.ts copia estes campos para um programa.
  programa?: string
  descricao?: string
  imagemUrl?: string
  galeria?: string[]
  indicadores?: { valor: string; rotulo: string }[]
}
