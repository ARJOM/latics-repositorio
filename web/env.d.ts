/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string
  readonly VITE_FIREBASE_AUTH_DOMAIN: string
  readonly VITE_FIREBASE_PROJECT_ID: string
  readonly VITE_FIREBASE_STORAGE_BUCKET: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string
  readonly VITE_FIREBASE_APP_ID: string
  /** 'true' liga a contagem de visualizações (services/estatisticas.ts). */
  readonly VITE_ESTATISTICAS?: string
  /** 'true' conecta Auth, Firestore e Storage aos emuladores locais (npm run emuladores). */
  readonly VITE_EMULADORES?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
