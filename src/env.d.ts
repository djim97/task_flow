/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de base de l'API json-server, définie dans .env.local. */
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
