import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.8.1:1',
  releaseNotes: {
    en_US:
      'Clearer descriptions and instructions, covering movies, TV shows and both of Vulgarr’s filters. Vulgarr itself is unchanged.\n\n[Vulgarr 2.8.1 release notes](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
    es_ES:
      'Descripciones e instrucciones más claras, que cubren películas, series y los dos filtros de Vulgarr. Vulgarr en sí no cambia.\n\n[Notas de la versión de Vulgarr 2.8.1](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
    de_DE:
      'Klarere Beschreibungen und Anleitung für Filme, Serien und beide Filter von Vulgarr. Vulgarr selbst ist unverändert.\n\n[Versionshinweise zu Vulgarr 2.8.1](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
    pl_PL:
      'Jaśniejsze opisy i instrukcja, obejmujące filmy, seriale i oba filtry Vulgarr. Sam Vulgarr pozostaje bez zmian.\n\n[Informacje o wydaniu Vulgarr 2.8.1](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
    fr_FR:
      'Descriptions et instructions plus claires, couvrant les films, les séries et les deux filtres de Vulgarr. Vulgarr lui-même ne change pas.\n\n[Notes de version de Vulgarr 2.8.1](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
