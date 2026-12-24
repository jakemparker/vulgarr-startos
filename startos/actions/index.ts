import { sdk } from '../sdk'
import { connectApps } from './connectApps'
import { mediaStorage } from './mediaStorage'
import { setAdminPassword } from './setAdminPassword'
import { webhookAddresses } from './webhookAddresses'
import { wordList } from './wordList'

export const actions = sdk.Actions.of()
  .addAction(setAdminPassword)
  .addAction(mediaStorage)
  .addAction(connectApps)
  .addAction(wordList)
  .addAction(webhookAddresses)
