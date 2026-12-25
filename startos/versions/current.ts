import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.8.1:0',
  releaseNotes: {
    en_US:
      'First release of Vulgarr for StartOS. Requires StartOS 0.4.3 or later.',
    es_ES:
      'Primera versión de Vulgarr para StartOS. Requiere StartOS 0.4.3 o posterior.',
    de_DE:
      'Erste Version von Vulgarr für StartOS. Erfordert StartOS 0.4.3 oder neuer.',
    pl_PL:
      'Pierwsze wydanie Vulgarr dla StartOS. Wymaga StartOS 0.4.3 lub nowszego.',
    fr_FR:
      'Première version de Vulgarr pour StartOS. Nécessite StartOS 0.4.3 ou ultérieur.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
