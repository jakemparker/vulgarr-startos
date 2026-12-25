import { utils } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { hashPassword } from '../password'
import { sdk } from '../sdk'
import { adminUsername } from '../utils'

export const setAdminPassword = sdk.Action.withoutInput(
  'set-admin-password',

  async ({ effects }) => {
    const alreadySet = !!(await storeJson
      .read((s) => s.adminPasswordHash)
      .const(effects))
    return {
      name: alreadySet
        ? i18n('Reset Admin Password')
        : i18n('Set Admin Password'),
      description: i18n(
        'Generate a new random password for signing in to Vulgarr.',
      ),
      warning: alreadySet
        ? i18n(
            'Replaces the current password. The old password stops working, and Vulgarr restarts, which interrupts anything being processed.',
          )
        : null,
      allowedStatuses: 'any',
      group: null,
      visibility: 'enabled',
    }
  },

  async ({ effects }) => {
    const password = utils.getDefaultString({
      charset: 'a-z,A-Z,0-9',
      len: 32,
    })
    await storeJson.merge(effects, {
      adminPasswordHash: hashPassword(password),
    })

    return {
      version: '1',
      title: i18n('Login Credentials'),
      message: i18n(
        'Use these credentials to sign in to Vulgarr. Save the password now: it is not shown again.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: adminUsername,
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
