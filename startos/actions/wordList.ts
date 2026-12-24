import { T } from '@start9labs/start-sdk'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { dataMounts, setupCommand } from '../utils'

const { InputSpec, Value } = sdk

// The length of the column Vulgarr keeps a term in.
const maxTermLength = 128

async function runSetup(
  effects: T.Effects,
  command: 'words-get' | 'words-set',
  input?: string[],
) {
  return sdk.SubContainer.withTemp(
    effects,
    { imageId: 'vulgarr' },
    dataMounts(),
    'word-list',
    async (sub) => {
      const { stdout } = await sub.execFail(setupCommand(command), {
        env: { STARTOS_INPUT: JSON.stringify(input ?? null) },
      })
      return stdout.toString()
    },
  )
}

const inputSpec = InputSpec.of({
  words: Value.textarea({
    name: i18n('Words and Phrases'),
    description: i18n(
      'One word or phrase per line. Capital letters and punctuation are ignored, a hyphen counts as a space, and simple plurals are included. Other spellings need their own line.',
    ),
    required: true,
    default: null,
    minRows: 10,
    maxRows: 30,
  }),
})

export const wordList = sdk.Action.withInput(
  'word-list',

  async () => ({
    name: i18n('Word List'),
    description: i18n(
      'See and replace the whole list of words and phrases Vulgarr mutes, instead of adding and removing them one at a time in its web interface.',
    ),
    warning: i18n(
      'Anything not in the box is removed from the list. Movies already processed keep their Clean track as it is until you process them again.',
    ),
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  inputSpec,

  async ({ effects }) => {
    const words: string[] = JSON.parse(
      (await runSetup(effects, 'words-get')).trim().split('\n').pop() ?? '[]',
    )
    return { words: words.join('\n') }
  },

  async ({ effects, input }) => {
    const words = [
      ...new Set(
        input.words
          .split('\n')
          .map((w) => w.trim().toLowerCase())
          .filter(Boolean),
      ),
    ]
    if (!words.length)
      throw new Error(i18n('Enter at least one word or phrase'))
    // Vulgarr drops punctuation, and what is left would match unrelated lines.
    const blank = words.find((w) => !/[\p{L}\p{N}]/u.test(w))
    if (blank)
      throw new Error(
        i18n('Needs a letter or number: ${word}', { word: blank }),
      )
    const long = words.find((w) => w.length > maxTermLength)
    if (long) throw new Error(i18n('Too long: ${word}', { word: long }))
    await runSetup(effects, 'words-set', words)
    return {
      version: '1',
      title: i18n('Word List Saved'),
      message: i18n('Vulgarr now mutes these words and phrases.'),
      result: {
        type: 'multiline',
        value: words.join('\n'),
        copyable: true,
        qr: false,
        masked: false,
        filename: null,
      },
    }
  },
)
