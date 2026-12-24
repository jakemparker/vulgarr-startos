import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { apps, uiHostId, uiPort } from '../utils'

export const webhookAddresses = sdk.Action.withoutInput(
  'webhook-addresses',

  async () => ({
    name: i18n('Show Webhook Addresses'),
    description: i18n(
      'Show the addresses to paste into Radarr and Sonarr if you want Vulgarr to process new downloads on its own.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  async ({ effects }) => {
    const token = await storeJson.read((s) => s.webhookToken).once()
    const address = await sdk.host
      .getBridgeAddress(effects, {
        hostId: uiHostId,
        internalPort: uiPort,
        ssl: false,
      })
      .once()
    if (!token || !address)
      throw new Error(i18n('Vulgarr has no address yet. Try again shortly.'))

    return {
      version: '1',
      title: i18n('Webhook Addresses'),
      message: i18n(
        'In Radarr or Sonarr, go to Settings > Connect, add a Webhook, paste its address as the URL, keep the method POST, and tick only On File Import and On File Upgrade. Vulgarr then changes every newly imported file. Treat these addresses like passwords.',
      ),
      result: {
        type: 'group',
        value: (['radarr', 'sonarr'] as const).map((id) => ({
          type: 'single' as const,
          name: apps[id].title,
          description: null,
          value: `http://${address}/webhooks/${id}?token=${token}`,
          masked: true,
          copyable: true,
          qr: false,
          launchable: false,
        })),
      },
    }
  },
)
