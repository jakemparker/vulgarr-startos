import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'vulgarr',
  title: 'Vulgarr',
  license: 'GPL-3.0',
  packageRepo: 'https://github.com/jakemparker/vulgarr-startos',
  upstreamRepo: 'https://github.com/dpresti/vulgarr',
  marketingUrl: 'https://github.com/dpresti/vulgarr',
  donationUrl: null,
  description: { short, long },
  volumes: ['startos', 'main'],
  sharedVolumes: true,
  images: {
    vulgarr: {
      source: { dockerBuild: {} },
      // Upstream publishes no ARM image.
      arch: ['x86_64'],
    },
  },
})
