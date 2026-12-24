import { createRouter, createWebHistory } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'

const AuthLayout = () => import('@/layouts/AuthLayout.vue')
const ConfigView = () => import('@/views/admin/ConfigView.vue')
import type { Papel } from '@/stores/session'
import { configs, secoes } from '@/admin/secoes'
import { definirSeo, paginas } from '@/seo'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    /** Exige login; com `papel`, exige também esse papel (admin inclui editor). */
    requiresAuth?: boolean
    papel?: Exclude<Papel, 'pendente'>
    /** Só para quem não está logado (login, cadastro). */
    guestOnly?: boolean
    /** Chave em `configs` (admin/secoes.ts) para as telas de configuração. */
    config?: string
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (to, _from, saved) => saved ?? (to.hash ? { el: to.hash } : { top: 0 }),
  routes: [
    {
      path: '/',
      component: PublicLayout,
      children: [
        { path: '', name: 'home', component: () => import('@/views/public/HomeView.vue'), meta: { title: 'LATICS — Grupo de Pesquisa em TIC e Saúde' } },
        { path: 'quem-somos', name: 'quem-somos', component: () => import('@/views/public/QuemSomosView.vue'), meta: { title: 'Quem somos — LATICS' } },
        { path: 'textos-autorais/:id', name: 'texto', component: () => import('@/views/public/TextoDetalheView.vue'), meta: { title: 'Texto — LATICS' } },
        { path: 'noticias/:id', name: 'noticia', component: () => import('@/views/public/NoticiaDetalheView.vue'), meta: { title: 'Notícia — LATICS' } },
        { path: 'noticias', name: 'noticias', component: () => import('@/views/public/NoticiasView.vue'), meta: { title: 'Notícias — LATICS' } },
        { path: 'tecnologias/:id', name: 'tecnologia', component: () => import('@/views/public/TecnologiaDetalheView.vue'), meta: { title: 'Tecnologia — LATICS' } },
        { path: 'textos-autorais', name: 'textos', component: () => import('@/views/public/TextosAutoraisView.vue'), meta: { title: 'Divulgação científica — LATICS' } },
        { path: 'tecnologias', name: 'tecnologias', component: () => import('@/views/public/TecnologiasView.vue'), meta: { title: 'Repositório de tecnologias — LATICS' } },
        { path: 'videos', name: 'videos', component: () => import('@/views/public/VideosView.vue'), meta: { title: 'Vídeos de divulgação científica — LATICS' } },
        { path: 'extensao/programas/:id', name: 'programa-extensao', component: () => import('@/views/public/ProgramaExtensaoView.vue'), meta: { title: 'Extensão — LATICS' } },
        { path: 'extensao/:id', name: 'acao-extensao', component: () => import('@/views/public/AcaoExtensaoView.vue'), meta: { title: 'Extensão — LATICS' } },
        { path: 'extensao', name: 'extensao', component: () => import('@/views/public/ExtensaoView.vue'), meta: { title: 'Extensão — LATICS' } },
        { path: 'artigos/:id', name: 'artigo', component: () => import('@/views/public/ArtigoDetalheView.vue'), meta: { title: 'Publicação — LATICS' } },
        { path: 'artigos', name: 'artigos', component: () => import('@/views/public/ArtigosView.vue'), meta: { title: 'Produção científica — LATICS' } },
      ],
    },
    {
      path: '/admin/login',
      component: AuthLayout,
      children: [{ path: '', name: 'login', component: () => import('@/views/admin/LoginView.vue'), meta: { title: 'Entrar — LATICS', guestOnly: true } }],
    },
    {
      path: '/admin/cadastro',
      component: AuthLayout,
      children: [{ path: '', name: 'cadastro', component: () => import('@/views/admin/CadastroView.vue'), meta: { title: 'Criar conta — LATICS', guestOnly: true } }],
    },
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'painel', component: () => import('@/views/admin/PainelView.vue'), meta: { title: 'Painel — LATICS' } },
        { path: 'usuarios', name: 'usuarios', component: () => import('@/views/admin/UsuariosView.vue'), meta: { title: 'Usuários — LATICS', papel: 'admin' } },
        ...Object.keys(configs).map((config) => ({
          path: config,
          name: `config-${config}`,
          component: ConfigView,
          meta: { title: `${configs[config]!.titulo} — LATICS`, papel: 'editor' as const, config },
        })),
        {
          path: `:secao(${Object.keys(secoes).join('|')})`,
          name: 'secao',
          component: () => import('@/views/admin/SecaoListaView.vue'),
          meta: { title: 'Painel — LATICS', papel: 'editor' },
        },
        {
          path: `:secao(${Object.keys(secoes).join('|')})/:id`,
          name: 'secao-form',
          component: () => import('@/views/admin/SecaoFormView.vue'),
          meta: { title: 'Painel — LATICS', papel: 'editor' },
        },
        { path: ':pathMatch(.*)*', redirect: '/admin' },
      ],
    },
    {
      path: '/',
      component: PublicLayout,
      children: [
        { path: ':pathMatch(.*)*', name: 'not-found', component: () => import('@/views/public/NotFoundView.vue'), meta: { title: 'Página não encontrada — LATICS' } },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  // As páginas públicas não dependem de login: o Auth só é carregado ao entrar no painel.
  if (!to.path.startsWith('/admin')) return
  const { useSessionStore } = await import('@/stores/session')
  const session = useSessionStore()
  await session.aguardarPronto()

  if (to.meta.guestOnly && session.user) return { name: 'painel' }
  if (to.matched.some((r) => r.meta.requiresAuth) && !session.user) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  const papel = to.meta.papel
  if (papel === 'admin' && !session.isAdmin) return { name: 'painel' }
  if (papel === 'editor' && !session.isEditor) return { name: 'painel' }
})

router.afterEach((to) => {
  const titulo = to.meta.title ?? 'LATICS — Grupo de Pesquisa'
  if (to.path.startsWith('/admin')) document.title = titulo
  // Páginas de detalhe começam com o genérico e trocam ao carregar o documento.
  else definirSeo(paginas[to.path] ?? { titulo, descricao: paginas['/']!.descricao })
})

export default router
