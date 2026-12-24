import { FileHelper } from '@start9labs/start-sdk'
import { manifest as filebrowserManifest } from 'filebrowser-quantum-startos/startos/manifest'
import { manifest as nextexplorerManifest } from 'nextexplorer-startos/startos/manifest'
import { manifest as radarrManifest } from 'radarr-startos/startos/manifest'
import { manifest as sonarrManifest } from 'sonarr-startos/startos/manifest'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  adminUsername,
  AppId,
  apps,
  ArrId,
  dataMounts,
  filebrowserMountpoint,
  nextexplorerMountpoint,
  publicMountpoint,
  setupCommand,
  sharedVolumePath,
  uiPort,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Vulgarr!'))

  const store = await storeJson.read().const(effects)
  if (!store) throw new Error('store.json is missing')

  // The address is null while the app is uninstalled, when its volume can't be mounted.
  const bridgeAddress = async (id: AppId) =>
    store.connectedApps.includes(id)
      ? sdk.host
          .getBridgeAddress(effects, {
            packageId: id,
            hostId: apps[id].hostId,
            internalPort: apps[id].port,
            ssl: false,
          })
          .const()
      : null
  const addresses = {
    radarr: await bridgeAddress('radarr'),
    sonarr: await bridgeAddress('sonarr'),
    bazarr: await bridgeAddress('bazarr'),
  }

  let mounts = dataMounts()
  const installed = (id: 'filebrowser' | 'nextexplorer') =>
    sdk.getServiceManifest(effects, id, (m) => m !== null).const()
  if (
    store.mediaSources.includes('filebrowser') &&
    (await installed('filebrowser'))
  )
    mounts = mounts.mountDependency<typeof filebrowserManifest>({
      dependencyId: 'filebrowser',
      volumeId: 'data',
      subpath: null,
      mountpoint: filebrowserMountpoint,
      readonly: false,
    })
  if (
    store.mediaSources.includes('nextexplorer') &&
    (await installed('nextexplorer'))
  )
    mounts = mounts.mountDependency<typeof nextexplorerManifest>({
      dependencyId: 'nextexplorer',
      volumeId: 'data',
      subpath: null,
      mountpoint: nextexplorerMountpoint,
      readonly: false,
    })
  if (addresses.radarr)
    mounts = mounts.mountDependency<typeof radarrManifest>({
      dependencyId: 'radarr',
      volumeId: 'public',
      subpath: null,
      mountpoint: publicMountpoint('radarr'),
      readonly: true,
    })
  if (addresses.sonarr)
    mounts = mounts.mountDependency<typeof sonarrManifest>({
      dependencyId: 'sonarr',
      volumeId: 'public',
      subpath: null,
      mountpoint: publicMountpoint('sonarr'),
      readonly: true,
    })

  const subcontainer = sdk.SubContainer.of(
    effects,
    { imageId: 'vulgarr' },
    mounts,
    'vulgarr-sub',
  )

  // Every granted shared volume is mounted under its name. Granting, revoking,
  // renaming or changing one re-runs main.
  const granted = await sdk.getSharedVolumes(effects).const()
  const unavailable: string[] = []
  for (const { id, name, readonly } of granted) {
    const outcome = await subcontainer.tryMountSharedVolume({
      id,
      mountpoint: sharedVolumePath(name),
      readonly,
    })
    if (outcome.kind === 'unavailable') unavailable.push(name)
  }
  const readonlyNames = granted.filter((v) => v.readonly).map((v) => v.name)

  const arrConnection = async (id: ArrId) => {
    const address = addresses[id]
    if (!address) return null
    const apiKey = (
      await FileHelper.string(
        await subcontainer.subpath(`${publicMountpoint(id)}/api-key`),
      )
        .read()
        .const(effects)
    )?.trim()
    return apiKey ? { url: `http://${address}`, api_key: apiKey } : null
  }
  const radarr = await arrConnection('radarr')
  const sonarr = await arrConnection('sonarr')

  const env = { PUID: '1000', PGID: '1000', TZ: 'Etc/UTC' }

  return sdk.Daemons.of(effects)
    .addOneshot('configure', {
      subcontainer,
      exec: {
        command: setupCommand('apply'),
        env: {
          ...env,
          STARTOS_INPUT: JSON.stringify({
            settings: {
              auth_username: adminUsername,
              // Empty matches no password, so the UI stays locked.
              auth_password_hash: store.adminPasswordHash ?? '',
              // The wizard asks for what StartOS sets up here.
              setup_wizard_completed: true,
              ...(store.webhookToken && { webhook_token: store.webhookToken }),
            },
            apps: {
              ...(radarr && { radarr }),
              ...(sonarr && { sonarr }),
              // Bazarr doesn't publish its API key; the user enters that one.
              ...(addresses.bazarr && {
                bazarr: { url: `http://${addresses.bazarr}` },
              }),
            },
          }),
        },
      },
      requires: [],
    })
    .addDaemon('primary', {
      subcontainer,
      exec: {
        command: sdk.useEntrypoint(),
        env,
      },
      ready: {
        display: i18n('Web Interface'),
        gracePeriod: 60_000,
        fn: () =>
          sdk.healthCheck.checkWebUrl(
            effects,
            // Served without signing in.
            `http://127.0.0.1:${uiPort}/static/favicon.svg`,
            {
              accept: (r) => r.ok,
              successMessage: i18n('The web interface is ready'),
              errorMessage: i18n('The web interface is not ready'),
            },
          ),
      },
      requires: ['configure'],
    })
    .addHealthCheck('shared-volumes', () =>
      granted.length
        ? {
            ready: {
              display: i18n('Shared Volumes'),
              gracePeriod: 0,
              trigger: sdk.trigger.onceTrigger,
              fn: () => {
                if (unavailable.length)
                  return {
                    result: 'failure' as const,
                    message: i18n('Not available: ${names}', {
                      names: unavailable.join(', '),
                    }),
                  }
                if (readonlyNames.length)
                  return {
                    result: 'failure' as const,
                    message: i18n(
                      'Vulgarr needs read/write access, but has read-only access to: ${names}',
                      { names: readonlyNames.join(', ') },
                    ),
                  }
                return {
                  result: 'success' as const,
                  message: i18n('Available under /mnt/volumes: ${names}', {
                    names: granted.map((v) => v.name).join(', '),
                  }),
                }
              },
            },
            requires: [],
          }
        : null,
    )
})
