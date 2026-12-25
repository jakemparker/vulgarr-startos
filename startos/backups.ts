import { sdk } from './sdk'

// Left out: full copies of original movies, models Vulgarr downloads again when
// it needs them, and working files. The database and transcripts are kept; a
// transcript takes about half an hour per movie to redo.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('startos', 'main').setOptions({
    exclude: [
      '/backups',
      '/whisper_models',
      '/torch_cache',
      '/scan_work',
      '/blur_work',
      '/scrub_proxy',
    ],
  }),
)
