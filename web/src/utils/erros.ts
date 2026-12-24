import { FirebaseError } from 'firebase/app'

const mensagens: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/user-disabled': 'Esta conta foi desativada.',
  'auth/email-already-in-use': 'Já existe uma conta com este e-mail.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
  'auth/network-request-failed': 'Sem conexão. Verifique sua internet.',
  'auth/operation-not-allowed': 'Login por e-mail e senha não está ativado no Firebase.',
  // Storage: tipo e tamanho são checados antes do envio, então uma recusa aqui é quase sempre de permissão.
  'storage/unauthorized':
    'Sem permissão para enviar imagens. Sua conta precisa estar ativa como editor ou administrador; se já estiver, avise o administrador do site.',
  'storage/unauthenticated': 'Sua sessão expirou. Entre novamente para enviar imagens.',
  'storage/quota-exceeded': 'O espaço de armazenamento do site acabou. Avise o administrador.',
  'storage/retry-limit-exceeded': 'O envio demorou demais. Verifique sua conexão e tente de novo.',
  'storage/canceled': 'Envio cancelado.',
  'permission-denied': 'Sem permissão para salvar. Sua conta precisa estar ativa como editor ou administrador.',
  unavailable: 'Sem conexão com o servidor. Verifique sua internet.',
}

export function mensagemErro(e: unknown): string {
  if (e instanceof FirebaseError) return mensagens[e.code] ?? `Erro inesperado (${e.code}).`
  return 'Erro inesperado. Tente novamente.'
}
