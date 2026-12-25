export const DEFAULT_LANG = 'en_US'

const dict = {
  'Web UI': 0,
  'The Vulgarr web interface': 1,
  'Starting Vulgarr!': 2,
  'Web Interface': 3,
  'The web interface is ready': 4,
  'The web interface is not ready': 5,
  'Shared Volumes': 6,
  'Not available: ${names}': 7,
  'Vulgarr needs read/write access, but has read-only access to: ${names}': 8,
  'Available under /mnt/volumes: ${names}': 9,
  'Choose the storage that holds your movies and shows, or give Vulgarr read/write access to the shared volume they are on': 10,
  Apps: 11,
  '- Radarr: where Vulgarr finds your movies\n- Sonarr: where it finds your TV episodes\n- Bazarr: optional, fetches missing subtitles. Copy its API key into Vulgarr’s settings yourself.': 12,
  'Connect Apps': 13,
  'Choose which apps on this server Vulgarr works with. Radarr’s and Sonarr’s addresses and API keys are filled in and kept up to date for you. Changing the selection restarts Vulgarr, which interrupts anything being processed.': 14,
  'Media Storage': 15,
  '- FileBrowser Quantum: mounted at /mnt/filebrowser\n- NextExplorer: mounted at /mnt/nextexplorer\nSelect the same storage Radarr and Sonarr use.': 16,
  'FileBrowser Quantum': 17,
  NextExplorer: 18,
  'Choose which file managers hold the movies and shows Vulgarr works on. Each one is mounted read-write at the same path Radarr and Sonarr use, and changing the selection restarts Vulgarr. Shared volumes are not chosen here: give Vulgarr read/write access to one in StartOS and it is mounted at /mnt/volumes/<volume name>.': 19,
  'Reset Admin Password': 20,
  'Set Admin Password': 21,
  'Generate a new random password for signing in to Vulgarr.': 22,
  'Replaces the current password. The old password stops working, and Vulgarr restarts, which interrupts anything being processed.': 23,
  'Login Credentials': 24,
  'Use these credentials to sign in to Vulgarr. Save the password now: it is not shown again.': 25,
  Username: 26,
  Password: 27,
  'Show Webhook Addresses': 28,
  'Show the addresses to paste into Radarr and Sonarr if you want Vulgarr to process new downloads on its own.': 29,
  'Vulgarr has no address yet. Try again shortly.': 30,
  'Webhook Addresses': 31,
  'In Radarr or Sonarr, go to Settings > Connect, add a Webhook, paste its address as the URL, keep the method POST, and tick only On File Import and On File Upgrade. Vulgarr then changes every newly imported file. Treat these addresses like passwords.': 32,
  'Words and Phrases': 33,
  'One word or phrase per line. Capital letters and punctuation are ignored, a hyphen counts as a space, and simple plurals are included. Other spellings need their own line.': 34,
  'Word List': 35,
  'See and replace the whole list of words and phrases Vulgarr mutes, instead of adding and removing them one at a time in its web interface.': 36,
  'Anything not in the box is removed from the list. Titles already processed keep their Clean track as it is until you process them again.': 37,
  'Enter at least one word or phrase': 38,
  'Too long: ${word}': 39,
  'Word List Saved': 40,
  'Vulgarr now mutes these words and phrases.': 41,
  'Set the admin password before signing in': 42,
  'Connect Radarr or Sonarr, where Vulgarr finds your movies and shows': 43,
  'Needs a letter or number: ${word}': 44,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
