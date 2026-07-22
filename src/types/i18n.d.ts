import { translateLiteral } from '../i18n/literals'

declare module 'vue' {
  interface ComponentCustomProperties {
    $tr: typeof translateLiteral
  }
}

export {}
