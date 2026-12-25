import { T } from '@start9labs/start-sdk'
import { storeJson, StoreType } from './fileModels/store.json'
import {
  bazarrDescription,
  filebrowserDescription,
  nextexplorerDescription,
  radarrDescription,
  sonarrDescription,
} from './manifest/i18n'
import { sdk } from './sdk'

type Enabled = (options: { effects: T.Effects }) => Promise<boolean>

const connected =
  (id: StoreType['connectedApps'][number]): Enabled =>
  async ({ effects }) =>
    (await storeJson.read((s) => s.connectedApps).const(effects))?.includes(
      id,
    ) ?? false

const selected =
  (id: StoreType['mediaSources'][number]): Enabled =>
  async ({ effects }) =>
    (await storeJson.read((s) => s.mediaSources).const(effects))?.includes(
      id,
    ) ?? false

export const dependencies = sdk.Dependencies.of()
  .addDependency(
    sdk.Dependency.optional('radarr', {
      description: radarrDescription,
      metadata: {
        title: 'Radarr',
        // Local files: start-cli pack fetches remote icons over HTTP and, when a
        // response is not a recognized image, stores it as icon.ico and then
        // fails with "cannot filter out unhashed file icon.ico".
        icon: 'icons/radarr.svg',
      },
      versionRange: '>=6.4.4.10685:6',
      kind: 'running',
      healthChecks: ['primary'],
      enabled: connected('radarr'),
    }),
  )
  .addDependency(
    sdk.Dependency.optional('sonarr', {
      description: sonarrDescription,
      metadata: {
        title: 'Sonarr',
        icon: 'icons/sonarr.svg',
      },
      versionRange: '>=4.0.20.3014:7',
      kind: 'running',
      healthChecks: ['primary'],
      enabled: connected('sonarr'),
    }),
  )
  .addDependency(
    sdk.Dependency.optional('bazarr', {
      description: bazarrDescription,
      metadata: {
        title: 'Bazarr',
        icon: 'icons/bazarr.png',
      },
      versionRange: '>=1.6.2:1',
      kind: 'running',
      healthChecks: ['primary'],
      enabled: connected('bazarr'),
    }),
  )
  .addDependency(
    sdk.Dependency.optional('filebrowser', {
      description: filebrowserDescription,
      metadata: {
        title: 'FileBrowser Quantum',
        icon: 'icons/filebrowser.svg',
      },
      versionRange: '>=#quantum:2.0.2-stable:3',
      kind: 'exists',
      enabled: selected('filebrowser'),
    }),
  )
  .addDependency(
    sdk.Dependency.optional('nextexplorer', {
      description: nextexplorerDescription,
      metadata: {
        title: 'NextExplorer',
        icon: 'icons/nextexplorer.svg',
      },
      versionRange: '>=2.2.7:0',
      kind: 'exists',
      enabled: selected('nextexplorer'),
    }),
  )
