// Descrição de cada coleção editável no painel. ResourceTable e ResourceForm montam as telas a partir daqui.
import type { NomeColecao } from '@/services/conteudo'

export type TipoCampo =
  | 'texto'
  | 'textarea'
  | 'markdown'
  | 'url'
  | 'numero'
  | 'data'
  | 'select'
  | 'imagem'
  | 'galeria'
  | 'indicadores'
  /** Lista de textos curtos (ex.: nomes), com adicionar e remover. */
  | 'lista'
  /** Escolha de um documento de outra coleção (guarda o id; vazio = nenhum). */
  | 'referencia'

export interface Campo {
  nome: string
  rotulo: string
  tipo: TipoCampo
  obrigatorio?: boolean
  opcoes?: string[]
  ajuda?: string
  /** Imagens: largura ÷ altura do recorte feito antes do envio. Sem ela, a imagem sobe como veio. */
  proporcao?: number
  /** Imagens: largura máxima do arquivo enviado (padrão 1600 px). */
  larguraMax?: number
  /** Galeria: quantidade máxima de fotos (padrão 20). */
  maxItens?: number
  /** Links: domínios aceitos (o endereço precisa ser de um deles ou de um subdomínio). */
  dominios?: string[]
  /** Texto de exemplo dentro do campo. */
  placeholder?: string
  /** Referência: coleção cujos documentos aparecem como opções (pelo título). */
  colecaoRef?: NomeColecao
  /** Referência: rótulo da opção vazia (padrão "—"). */
  opcaoVazia?: string
  /** Lista: sugere os nomes da equipe durante a digitação (aceita outros nomes). */
  sugerirEquipe?: boolean
}

export interface Secao {
  colecao: NomeColecao
  titulo: string
  /** Nome dos itens no plural, quando não é o próprio título (ex.: "publicações" em Produção científica). */
  plural?: string
  singular: string
  /** Rótulo do botão de criação, com a concordância certa ("Nova área", "Novo texto"). */
  novo: string
  /** Campos exibidos como colunas na tabela (o primeiro é o título da linha). */
  colunas: string[]
  campos: Campo[]
  /** Coleções ordenadas manualmente (campo `ordem`) ganham setas para reordenar. */
  ordenavel: boolean
  /** Coleções grandes: a lista vem do Firestore em páginas e a busca usa o campo `palavras`. */
  paginada?: boolean
}

export const categoriasArtigo = [
  'Artigo original',
  'Revisão',
  'Relato de experiência',
  'Livro',
  'Capítulo de livro',
  'Trabalho em evento',
  'Resumo em evento',
]

/** Páginas públicas que um card pode abrir. */
export const paginasSite = ['/extensao', '/tecnologias', '/textos-autorais', '/noticias', '/videos', '/artigos']

export const icones = ['FlaskConical', 'Cpu', 'HeartHandshake', 'GraduationCap', 'BookOpen', 'Users', 'Stethoscope', 'Microscope', 'Lightbulb', 'Globe']

export const secoes: Record<string, Secao> = {
  areas: {
    colecao: 'areas',
    titulo: 'Áreas de atuação',
    singular: 'área',
    novo: 'Nova área',
    colunas: ['titulo'],
    ordenavel: true,
    campos: [
      { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
      { nome: 'texto', rotulo: 'Texto', tipo: 'textarea', obrigatorio: true },
      { nome: 'icone', rotulo: 'Ícone', tipo: 'select', opcoes: icones, ajuda: 'Usado quando não há imagem.' },
      { nome: 'imagemUrl', rotulo: 'Imagem', tipo: 'imagem', proporcao: 16 / 9 },
      { nome: 'link', rotulo: 'Página de destino', tipo: 'select', opcoes: paginasSite, ajuda: 'O card da Home leva a esta página. Com "—", o card não é clicável.' },
    ],
  },
  tecnologias: {
    colecao: 'tecnologias',
    titulo: 'Repositório de tecnologias',
    plural: 'tecnologias',
    singular: 'tecnologia',
    novo: 'Nova tecnologia',
    colunas: ['titulo', 'tag'],
    ordenavel: true,
    campos: [
      { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
      { nome: 'tag', rotulo: 'Tag', tipo: 'texto', obrigatorio: true, ajuda: 'Ex.: Web, Sistema, Aplicativo, Infográfico interativo.' },
      { nome: 'subtitulo', rotulo: 'Subtítulo', tipo: 'texto', ajuda: 'Opcional. Linha abaixo do título, ex.: Tecnologias cuidativo-educacionais em saúde.' },
      { nome: 'autores', rotulo: 'Autores', tipo: 'lista', placeholder: 'Nome completo', ajuda: 'Um nome por linha, só o nome.' },
      {
        nome: 'orientadores',
        rotulo: 'Orientação',
        tipo: 'lista',
        placeholder: 'Nome completo',
        sugerirEquipe: true,
        ajuda: 'Só o nome, sem escrever "Orientador:". Os nomes da equipe aparecem como sugestão.',
      },
      {
        nome: 'texto',
        rotulo: 'Sobre a tecnologia',
        tipo: 'textarea',
        obrigatorio: true,
        ajuda: 'Aparece também nos cartões. Deixe uma linha em branco entre os parágrafos. Autores e orientação têm campos próprios.',
      },
      { nome: 'eixoTematico', rotulo: 'Eixo temático', tipo: 'texto', ajuda: 'Opcional. Ex.: Saúde das pessoas trans.' },
      { nome: 'publicoAlvo', rotulo: 'Público-alvo', tipo: 'texto', ajuda: 'Opcional. Ex.: Profissionais de saúde.' },
      { nome: 'formato', rotulo: 'Formato', tipo: 'texto', ajuda: 'Opcional. Ex.: Tecnologia digital interativa.' },
      { nome: 'ambiente', rotulo: 'Ambiente de aplicação', tipo: 'texto', ajuda: 'Opcional. Ex.: Atenção hospitalar.' },
      { nome: 'url', rotulo: 'Link da tecnologia', tipo: 'url' },
      { nome: 'tipo', rotulo: 'Tipo de link', tipo: 'select', opcoes: ['site', 'video'], obrigatorio: true },
      { nome: 'imagemUrl', rotulo: 'Imagem', tipo: 'imagem', obrigatorio: true, proporcao: 16 / 9 },
    ],
  },
  equipe: {
    colecao: 'equipe',
    titulo: 'Equipe',
    singular: 'membro',
    novo: 'Novo membro',
    colunas: ['nome', 'papel'],
    ordenavel: true,
    campos: [
      { nome: 'nome', rotulo: 'Nome', tipo: 'texto', obrigatorio: true },
      { nome: 'papel', rotulo: 'Papel no grupo', tipo: 'textarea', obrigatorio: true },
      { nome: 'fotoUrl', rotulo: 'Foto', tipo: 'imagem', ajuda: 'Sem foto, o site mostra as iniciais.', proporcao: 1, larguraMax: 400 },
      {
        nome: 'lattesUrl',
        rotulo: 'Currículo Lattes',
        tipo: 'url',
        dominios: ['lattes.cnpq.br', 'buscatextual.cnpq.br'],
        placeholder: 'http://lattes.cnpq.br/0000000000000000',
        ajuda: 'Opcional. No site, clicar no cartão do membro abre este link.',
      },
      {
        nome: 'orcidUrl',
        rotulo: 'ORCID',
        tipo: 'url',
        dominios: ['orcid.org'],
        placeholder: 'https://orcid.org/0000-0000-0000-0000',
        ajuda: 'Opcional. Aparece como um botão "iD" no cartão. Pode colar só o número (0000-0000-0000-0000).',
      },
    ],
  },
  textos: {
    colecao: 'textos',
    titulo: 'Divulgação científica: textos',
    plural: 'textos',
    singular: 'texto',
    novo: 'Novo texto',
    colunas: ['titulo', 'autor', 'data'],
    ordenavel: false,
    paginada: true,
    campos: [
      { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
      { nome: 'categoria', rotulo: 'Categoria', tipo: 'select', opcoes: ['Educação em saúde', 'Ensaio', 'Relato', 'Opinião', 'Entrevista', 'Material educativo'], obrigatorio: true },
      { nome: 'autor', rotulo: 'Autor', tipo: 'texto', obrigatorio: true },
      { nome: 'data', rotulo: 'Data', tipo: 'data', obrigatorio: true },
      { nome: 'resumo', rotulo: 'Resumo', tipo: 'textarea', obrigatorio: true },
      { nome: 'conteudo', rotulo: 'Conteúdo', tipo: 'markdown', ajuda: 'Aceita Markdown: **negrito**, *itálico*, ## títulos, listas e [links](https://…).' },
    ],
  },
  noticias: {
    colecao: 'noticias',
    titulo: 'Notícias',
    singular: 'notícia',
    novo: 'Nova notícia',
    colunas: ['titulo', 'autor', 'data'],
    ordenavel: false,
    paginada: true,
    campos: [
      { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
      { nome: 'data', rotulo: 'Data', tipo: 'data', obrigatorio: true },
      { nome: 'autor', rotulo: 'Autor', tipo: 'texto', obrigatorio: true, ajuda: 'Pessoa ou equipe, ex.: Equipe LATICS.' },
      { nome: 'resumo', rotulo: 'Resumo', tipo: 'textarea', obrigatorio: true, ajuda: 'Aparece no cartão da lista e no topo da notícia.' },
      { nome: 'imagemUrl', rotulo: 'Imagem de capa', tipo: 'imagem', proporcao: 16 / 9 },
      { nome: 'conteudo', rotulo: 'Conteúdo', tipo: 'markdown', ajuda: 'Aceita Markdown: **negrito**, *itálico*, ## títulos, listas, [links](https://…) e imagens.' },
    ],
  },
  videos: {
    colecao: 'videos',
    titulo: 'Divulgação científica: vídeos',
    plural: 'vídeos',
    singular: 'vídeo',
    novo: 'Novo vídeo',
    colunas: ['titulo', 'duracao'],
    ordenavel: true,
    campos: [
      { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
      { nome: 'youtubeUrl', rotulo: 'Link do YouTube', tipo: 'url', obrigatorio: true },
      { nome: 'duracao', rotulo: 'Duração', tipo: 'texto', ajuda: 'Ex.: 5:10' },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea', ajuda: 'Aparece abaixo do player.' },
    ],
  },
  programasExtensao: {
    colecao: 'programasExtensao',
    titulo: 'Programas de extensão',
    singular: 'programa',
    novo: 'Novo programa',
    colunas: ['titulo'],
    ordenavel: true,
    campos: [
      { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
      {
        nome: 'coordenadores',
        rotulo: 'Orientadores/coordenadores',
        tipo: 'lista',
        placeholder: 'Nome completo',
        ajuda: 'Um nome por linha; adicione quantos forem necessários.',
      },
      { nome: 'imagemUrl', rotulo: 'Imagem', tipo: 'imagem', proporcao: 3 / 2, ajuda: 'Aparece no cartão do programa e no topo da página dele.' },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'markdown', obrigatorio: true, ajuda: 'Aceita Markdown: **negrito**, *itálico*, ## títulos, listas e [links](https://…). O cartão mostra o começo.' },
      { nome: 'indicadores', rotulo: 'Indicadores', tipo: 'indicadores', ajuda: 'Números de destaque do programa, como "+40 ações".' },
      { nome: 'galeria', rotulo: 'Galeria de fotos', tipo: 'galeria', ajuda: 'Fotos exibidas na página do programa. Use as setas para mudar a ordem.' },
    ],
  },
  acoesExtensao: {
    colecao: 'acoesExtensao',
    titulo: 'Ações de extensão',
    singular: 'ação',
    novo: 'Nova ação',
    colunas: ['titulo', 'local', 'data'],
    ordenavel: false,
    campos: [
      { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
      { nome: 'local', rotulo: 'Local', tipo: 'texto', obrigatorio: true },
      { nome: 'data', rotulo: 'Data', tipo: 'data', obrigatorio: true },
      {
        nome: 'programaId',
        rotulo: 'Programa',
        tipo: 'referencia',
        colecaoRef: 'programasExtensao',
        opcaoVazia: 'Nenhum (ação avulsa)',
        ajuda: 'A ação aparece também na página do programa escolhido.',
      },
      { nome: 'imagemUrl', rotulo: 'Imagem de capa', tipo: 'imagem', proporcao: 3 / 2, ajuda: 'Aparece na lista de ações e no topo da página da ação.' },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'markdown', ajuda: 'Texto da página da ação. Aceita Markdown: **negrito**, *itálico*, ## títulos, listas e [links](https://…).' },
      { nome: 'galeria', rotulo: 'Galeria de fotos', tipo: 'galeria', ajuda: 'Fotos exibidas na página da ação. Use as setas para mudar a ordem.' },
    ],
  },
  artigos: {
    colecao: 'artigos',
    titulo: 'Produção científica',
    plural: 'publicações',
    singular: 'publicação',
    novo: 'Nova publicação',
    colunas: ['titulo', 'periodico', 'ano'],
    ordenavel: false,
    campos: [
      { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
      { nome: 'autores', rotulo: 'Autores', tipo: 'texto', obrigatorio: true },
      {
        nome: 'orientadores',
        rotulo: 'Orientação',
        tipo: 'lista',
        placeholder: 'Nome completo',
        sugerirEquipe: true,
        ajuda: 'Opcional. Só o nome, sem escrever "Orientador:". Use o nome completo, de preferência o sugerido: o site filtra as publicações por ele.',
      },
      { nome: 'periodico', rotulo: 'Publicado em', tipo: 'texto', obrigatorio: true, ajuda: 'Periódico, editora do livro ou nome do evento.' },
      { nome: 'ano', rotulo: 'Ano', tipo: 'numero', obrigatorio: true },
      { nome: 'categoria', rotulo: 'Tipo', tipo: 'select', opcoes: categoriasArtigo, ajuda: 'Opcional. Aparece como etiqueta no cartão.' },
      { nome: 'resumo', rotulo: 'Resumo', tipo: 'textarea', ajuda: 'Opcional. O cartão mostra o começo; a página da publicação mostra tudo.' },
      { nome: 'link', rotulo: 'Link (DOI ou PDF)', tipo: 'url', ajuda: 'Ex.: https://doi.org/10.1590/… ou o endereço do PDF.' },
    ],
  },
}

export interface SecaoConfig {
  doc: 'site' | 'contato' | 'extensao'
  titulo: string
  descricao: string
  campos: Campo[]
}

export const configs: Record<string, SecaoConfig> = {
  home: {
    doc: 'site',
    titulo: 'Conteúdo da Home',
    descricao: 'Textos e imagens do topo, da seção "Quem somos" e da página que ela abre.',
    campos: [
      { nome: 'heroSelo', rotulo: 'Selo acima do título', tipo: 'texto' },
      { nome: 'heroTitulo', rotulo: 'Título (antes de "LATICS")', tipo: 'texto', obrigatorio: true },
      { nome: 'heroSubtitulo', rotulo: 'Subtítulo', tipo: 'textarea' },
      { nome: 'quemSomosTitulo', rotulo: 'Título de "Quem somos"', tipo: 'texto', obrigatorio: true },
      { nome: 'quemSomosTexto', rotulo: 'Texto de "Quem somos"', tipo: 'textarea', obrigatorio: true, ajuda: 'Deixe uma linha em branco entre os parágrafos.' },
      {
        nome: 'quemSomosPagina',
        rotulo: 'Texto da página "Quem somos"',
        tipo: 'markdown',
        ajuda: 'Opcional. Preenchido, a Home ganha o botão "Saiba mais", que abre uma página com este texto. Aceita Markdown: **negrito**, *itálico*, ## títulos, listas e [links](https://…).',
      },
      {
        nome: 'heroImagemUrl',
        rotulo: 'Imagem de fundo do topo',
        tipo: 'imagem',
        proporcao: 2,
        larguraMax: 1920,
        ajuda: 'Opcional. Vazia, o site usa a imagem atual. O texto fica sobre o lado esquerdo: use uma imagem clara desse lado, porque no computador ela aparece sem degradê.',
      },
      { nome: 'quemSomosImagemUrl', rotulo: 'Imagem de "Quem somos"', tipo: 'imagem', proporcao: 1, larguraMax: 1024, ajuda: 'Opcional. Vazia, o site usa a ilustração atual.' },
    ],
  },
  contato: {
    doc: 'contato',
    titulo: 'Informações de contato',
    descricao: 'Exibidas no rodapé de todas as páginas. Redes sem link não aparecem.',
    campos: [
      { nome: 'email', rotulo: 'E-mail', tipo: 'texto', obrigatorio: true },
      { nome: 'endereco', rotulo: 'Endereço', tipo: 'textarea', obrigatorio: true },
      { nome: 'youtube', rotulo: 'YouTube', tipo: 'url' },
      { nome: 'instagram', rotulo: 'Instagram', tipo: 'url' },
      { nome: 'tiktok', rotulo: 'TikTok', tipo: 'url' },
    ],
  },
  extensao: {
    doc: 'extensao',
    titulo: 'Página de extensão',
    descricao: 'Texto do topo da página Extensão. Programas e ações ficam em "Programas de extensão" e "Ações de extensão".',
    campos: [
      { nome: 'subtitulo', rotulo: 'Subtítulo da página', tipo: 'textarea', ajuda: 'Texto abaixo de "A universidade junto à comunidade".' },
    ],
  },
}

/** Proporção configurada para um campo de imagem de uma seção ou configuração (16:9 se não houver). */
export function proporcaoImagem(nome: string, campo = 'imagemUrl') {
  const campos = (secoes[nome] ?? configs[nome])?.campos ?? []
  return campos.find((c) => c.nome === campo)?.proporcao ?? 16 / 9
}

/** Valor de um campo ainda não preenchido: listas começam vazias, o resto como null (gravado como ''). */
export const valorVazio = (campo: Campo) => (['galeria', 'indicadores', 'lista'].includes(campo.tipo) ? [] : null)
