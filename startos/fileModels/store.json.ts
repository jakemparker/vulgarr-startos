import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

export const mediaSource = z.enum(['filebrowser', 'nextexplorer'])
export const connectedApp = z.enum(['radarr', 'sonarr', 'bazarr'])

const shape = z.looseObject({
  // Vulgarr's own hash format; the password itself is never stored.
  adminPasswordHash: z.string().nullable().catch(null),
  webhookToken: z.string().nullable().catch(null),
  mediaSources: z.array(mediaSource).catch([]),
  connectedApps: z.array(connectedApp).catch([]),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: '/store.json' },
  shape,
)

export type StoreType = z.infer<typeof shape>
