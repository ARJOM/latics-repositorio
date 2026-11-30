// Copia o programa único de config/extensao para a coleção programasExtensao (uma vez).
// Uso: npm run migrar-programa                 (só mostra o que seria criado)
//      npm run migrar-programa -- --executar   (cria o programa)
// Não apaga nada de config/extensao. Se já existir algum programa, não faz nada.
import { FieldValue } from 'firebase-admin/firestore'
import { db, projectId } from './admin'

const executar = process.argv.includes('--executar')

async function main() {
  console.log(`Projeto: ${projectId}${executar ? '' : ' (simulação; use --executar para gravar)'}`)

  const existentes = await db.collection('programasExtensao').limit(1).get()
  if (!existentes.empty) {
    console.log('Já existe programa em programasExtensao; nada a fazer.')
    return
  }

  const config = (await db.doc('config/extensao').get()).data() ?? {}
  if (!config.programa && !config.descricao) {
    console.log('config/extensao não tem programa para migrar.')
    return
  }

  const programa = {
    titulo: String(config.programa || 'Programa de extensão'),
    coordenadores: [] as string[],
    descricao: String(config.descricao ?? ''),
    imagemUrl: String(config.imagemUrl ?? ''),
    galeria: Array.isArray(config.galeria) ? config.galeria : [],
    indicadores: Array.isArray(config.indicadores) ? config.indicadores : [],
  }
  console.log('Programa:', JSON.stringify(programa, null, 2))

  if (!executar) return
  const ref = await db.collection('programasExtensao').add({
    ...programa,
    ordem: 0,
    active: true,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  })
  console.log(`Criado programasExtensao/${ref.id}. Preencha os coordenadores pelo painel.`)
}

main().catch((e) => {
  console.error(e.message ?? e)
  process.exit(1)
})
