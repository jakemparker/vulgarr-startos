import { T } from '@start9labs/start-sdk'
import {
  uiHostId as bazarrHostId,
  uiPort as bazarrPort,
} from 'bazarr-startos/startos/utils'
import {
  uiHostId as radarrHostId,
  uiPort as radarrPort,
} from 'radarr-startos/startos/utils'
import {
  uiHostId as sonarrHostId,
  uiPort as sonarrPort,
} from 'sonarr-startos/startos/utils'
import type { StoreType } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'

export const uiPort = 8000
export const uiHostId = 'ui-multi'
export const adminUsername = 'admin'
// Shared media paths must match Radarr, Sonarr, Bazarr and Jellyfin.
export const filebrowserMountpoint = '/mnt/filebrowser'
export const nextexplorerMountpoint = '/mnt/nextexplorer'
// Every granted shared volume is mounted here under its name, the path Radarr
// and Sonarr mount it at and report their files by.
export const sharedVolumePath = (name: string) => `/mnt/volumes/${name}`

export const apps = {
  radarr: { title: 'Radarr', hostId: radarrHostId, port: radarrPort },
  sonarr: { title: 'Sonarr', hostId: sonarrHostId, port: sonarrPort },
  bazarr: { title: 'Bazarr', hostId: bazarrHostId, port: bazarrPort },
} as const

export type AppId = keyof typeof apps
// The apps that publish their API key on a `public` volume. Bazarr does not.
export type ArrId = 'radarr' | 'sonarr'

export const publicMountpoint = (id: ArrId) => `/mnt/${id}`

// A grant counts even when its volume is unavailable.
export const hasMediaStorage = (
  mediaSources: StoreType['mediaSources'] | undefined,
  grants: readonly T.GrantedSharedVolume[],
) => Boolean(mediaSources?.length || grants.length)

export const mediaStorageRequiredReason = () =>
  i18n(
    'Choose the storage that holds your movies and shows, or give Vulgarr read/write access to the shared volume they are on',
  )

export const dataMounts = () =>
  sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.main,
    subpath: null,
    mountpoint: '/data',
    readonly: false,
  })

// image/startos_setup.py, run through the entrypoint so that the database it
// touches stays owned by Vulgarr's user.
export const setupCommand = (
  command: 'apply' | 'words-get' | 'words-set',
): [string, ...string[]] => [
  '/entrypoint.sh',
  'python',
  'startos_setup.py',
  command,
]
