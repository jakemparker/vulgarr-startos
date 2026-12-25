import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.8.1:2',
  releaseNotes: {
    en_US:
      'MP4 movies with chapters can be processed, and a Clean track can be made from 8-channel audio layouts the AAC encoder used to reject. The original audio track is still copied unchanged.\n\n[Vulgarr 2.8.1 release notes](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
    es_ES:
      'Se pueden procesar películas MP4 con capítulos, y se puede crear una pista Clean a partir de disposiciones de audio de 8 canales que el codificador AAC rechazaba. La pista de audio original se sigue copiando sin cambios.\n\n[Notas de la versión de Vulgarr 2.8.1](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
    de_DE:
      'MP4-Filme mit Kapiteln können verarbeitet werden, und eine Clean-Spur kann aus 8-Kanal-Audio-Layouts erzeugt werden, die der AAC-Encoder bisher abgelehnt hat. Die Originaltonspur wird weiterhin unverändert kopiert.\n\n[Versionshinweise zu Vulgarr 2.8.1](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
    pl_PL:
      'Można przetwarzać filmy MP4 z rozdziałami i utworzyć ścieżkę Clean z układów dźwięku 8-kanałowego, które koder AAC wcześniej odrzucał. Oryginalna ścieżka dźwiękowa nadal jest kopiowana bez zmian.\n\n[Informacje o wydaniu Vulgarr 2.8.1](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
    fr_FR:
      'Les films MP4 avec chapitres peuvent être traités, et une piste Clean peut être créée à partir de dispositions audio 8 canaux que l’encodeur AAC refusait. La piste audio d’origine est toujours copiée sans modification.\n\n[Notes de version de Vulgarr 2.8.1](https://github.com/dpresti/vulgarr/releases/tag/v2.8.1)',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
