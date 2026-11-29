// Testa storage.rules (e a escrita em config/ do firestore.rules) nos emuladores, sem tocar produção.
// Uso: npm run test:regras  (precisa do firebase-tools instalado e de Java)
import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, signOut } from 'firebase/auth'
import { connectFirestoreEmulator, doc, getFirestore, setDoc } from 'firebase/firestore'
import { connectStorageEmulator, getStorage, ref, uploadBytes } from 'firebase/storage'
import { initializeApp as initAdmin } from 'firebase-admin/app'
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore'

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('Rode pelos emuladores: npm run test:regras')
  process.exit(1)
}

const projectId = 'demo-latics'
const adb = getAdminFirestore(initAdmin({ projectId }))
const app = initializeApp({ apiKey: 'demo', projectId, storageBucket: `${projectId}.appspot.com` })
const auth = getAuth(app)
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
const db = getFirestore(app)
connectFirestoreEmulator(db, '127.0.0.1', 8080)
const storage = getStorage(app)
connectStorageEmulator(storage, '127.0.0.1', 9199)

type Perfil = { role: string; active: boolean } | null
interface Caso {
  nome: string
  perfil: Perfil
  esperado: boolean
  caminho?: string
  tamanho?: number
  tipo?: string
}

const MB = 1024 * 1024
const casos: Caso[] = [
  { nome: 'admin envia imagem', perfil: { role: 'admin', active: true }, esperado: true },
  { nome: 'editor envia imagem', perfil: { role: 'editor', active: true }, esperado: true },
  { nome: 'admin envia 4,9 MB', perfil: { role: 'admin', active: true }, esperado: true, tamanho: 4.9 * MB },
  { nome: 'editor em imagens/noticias', perfil: { role: 'editor', active: true }, esperado: true, caminho: 'imagens/noticias/a.webp' },
  { nome: 'pendente', perfil: { role: 'pendente', active: true }, esperado: false },
  { nome: 'admin desativado', perfil: { role: 'admin', active: false }, esperado: false },
  { nome: 'sem perfil em users/', perfil: null, esperado: false },
  { nome: 'admin envia 6 MB', perfil: { role: 'admin', active: true }, esperado: false, tamanho: 6 * MB },
  { nome: 'admin envia PDF', perfil: { role: 'admin', active: true }, esperado: false, tipo: 'application/pdf' },
]

let n = 0
async function executar(c: Caso) {
  const { user } = await createUserWithEmailAndPassword(auth, `u${n++}@teste.dev`, 'senha123')
  if (c.perfil) await adb.doc(`users/${user.uid}`).set(c.perfil)

  let upload = true
  try {
    const caminho = c.caminho ?? `imagens/config-extensao/${n}.webp`
    await uploadBytes(ref(storage, caminho), new Uint8Array(Math.round(c.tamanho ?? 1000)), { contentType: c.tipo ?? 'image/webp' })
  } catch {
    upload = false
  }
  // Mesma conta no Firestore: quem pode enviar imagem também pode salvar o formulário.
  let firestore = true
  try {
    await setDoc(doc(db, 'config', 'extensao'), { imagemUrl: '' }, { merge: true })
  } catch {
    firestore = false
  }
  await signOut(auth)

  const ok = upload === c.esperado
  console.log(`${ok ? '✔' : '✘'} ${c.nome.padEnd(28)} upload: ${upload ? 'permitido' : 'negado'}  config/: ${firestore ? 'permitido' : 'negado'}`)
  return ok
}

const resultados = []
for (const c of casos) resultados.push(await executar(c))
const falhas = resultados.filter((r) => !r).length
console.log(falhas ? `\n${falhas} caso(s) falharam.` : '\nTodas as regras se comportaram como esperado.')
process.exit(falhas ? 1 : 0)
