/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEMAP_TOKEN?: string;
  readonly VITE_WEMAP_STYLE?: string;
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
