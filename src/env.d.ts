/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Web3Forms access key for the contact form (public by design). Leave empty to show the email fallback. */
  readonly PUBLIC_WEB3FORMS_ACCESS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
