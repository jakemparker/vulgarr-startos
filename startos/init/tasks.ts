import { connectApps } from '../actions/connectApps'
import { mediaStorage } from '../actions/mediaStorage'
import { setAdminPassword } from '../actions/setAdminPassword'
import { mediaSource, storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { hasMediaStorage, mediaStorageRequiredReason } from '../utils'

export const tasks = sdk.setupOnInit(async (effects) => {
  const store = await storeJson.read().const(effects)
  if (!store?.adminPasswordHash) {
    await sdk.action.createOwnTask(effects, setAdminPassword, 'critical', {
      reason: i18n('Set the admin password before signing in'),
    })
  }
  const grants = await sdk.getSharedVolumes(effects).const()
  if (hasMediaStorage(store?.mediaSources, grants)) {
    await sdk.action.clearTask(effects, `${sdk.manifest.id}:${mediaStorage.id}`)
  } else {
    await sdk.action.createOwnTask(effects, mediaStorage, 'critical', {
      reason: mediaStorageRequiredReason(),
      when: { condition: 'input-not-matches', once: true },
      input: {
        kind: 'partial',
        accept: mediaSource.options.map((id) => ({ mediaSources: [id] })),
        set: {},
      },
    })
  }
  if (!store?.connectedApps.length) {
    await sdk.action.createOwnTask(effects, connectApps, 'important', {
      reason: i18n(
        'Connect Radarr or Sonarr, where Vulgarr finds your movies and shows',
      ),
    })
  }
})
