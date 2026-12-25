# Vulgarr

## Documentation

- [Vulgarr README](https://github.com/dpresti/vulgarr/blob/main/README.md) — how the audio and video filters work, every settings section, and known trade-offs

## What you get on StartOS

- The Vulgarr web interface, behind a sign-in that is set up for you.
- Radarr and Sonarr on this server connected for you, with their addresses and API keys kept up to date.
- An audio filter that adds a second audio track, named **Clean**, with the lines or words that match your word list muted. The original audio track is left as it is and stays the default.
- A video filter that finds nudity and explicit scenes and writes a separate **Vulgarr Edit** copy with them blurred.
- Vulgarr's settings, word list and history in StartOS backups. Your movies and shows are backed up with the storage that holds them.

## Before you start

**The audio filter changes your media files.** It replaces each file you process with a copy that has one more audio track, about 170 MB larger for a two-hour movie. Try it on one title first.

For the audio filter, each movie or episode needs:

- Text subtitles in the language spoken, as an `.srt` file next to the video or inside the video file. Vulgarr finds the words by reading them. Picture-based subtitles, such as those copied from a disc, don't work.
- Free space for one more copy of the file on the drive that holds it, while it is being processed.
- Free space for another copy on the drive StartOS keeps Vulgarr on, where the original is moved before the new file takes its place.

The video filter needs no subtitles and never changes the original file. Its **Vulgarr Edit** is a second, full-size copy that stays next to the original. While it is being made, it also needs about as much temporary space on the drive StartOS keeps Vulgarr on.

## Getting set up

1. Set up Radarr for movies, Sonarr for TV shows, or both, with their libraries on a shared volume or in FileBrowser Quantum or NextExplorer.
2. Run **Set Admin Password** and save the username and password it shows. The password is shown only once.
3. If your library is on a shared volume, open **System → Shared Volumes** in StartOS and give Vulgarr **Read/write** access to it. If it is in FileBrowser Quantum or NextExplorer, run **Media Storage** and choose the same one Radarr and Sonarr use.
4. Run **Connect Apps** and choose Radarr, Sonarr, or both. Bazarr, which fetches missing subtitles, is optional.
5. Start Vulgarr, open the Web UI, and sign in.
6. Open **Word list** and review the words Vulgarr starts with. See [The word list](#the-word-list).
7. Open **Settings** and choose how much is muted, whether you review scenes before they are blurred, and how long originals are kept, **before** the first sync. See [How much is muted](#how-much-is-muted), [Blurring scenes](#blurring-scenes) and [Originals and disk space](#originals-and-disk-space). Select **Save settings**.
8. Still in **Settings**, select **Sync from Sonarr/Radarr**. Your library appears under **Movies** and **TV shows**. Syncing changes no files.
9. Open one title and select **Process Audio**, **Process Video** or **Process Both**. **Activity** shows its progress.
10. Scan your library in your media player, or wait for its next scheduled scan, so it picks up the result.

## Using Vulgarr

### The word list

Vulgarr starts with a list of common profanity that you can change to suit your household. There are two ways to edit it:

- **Word list** in the web interface adds, removes or turns off words one at a time, and marks each one **child** or **teen**.
- The **Word List** action in StartOS shows the whole list in one box, one word or phrase per line, and replaces it with what you leave there. Words you add this way are marked **teen**.

Under **Tracks to generate** on a title's page, or **Severity** for a whole show or season, choose what the Clean track mutes: **child** mutes the whole list, and **teen** mutes only the words marked teen. New titles start on child. With both ticked, an `.mkv` file gets one Clean track for each.

Capital letters and punctuation are ignored and simple plurals are included. List any other spelling separately. A single word is also muted wherever it appears inside a longer phrase, so to mute only the phrase, list the phrase and remove the word.

After you change the list, titles you have already processed keep their old Clean track until you process them again.

### How much is muted

Under **Settings → Audio Processing**, **Default mute precision for new titles** decides how much sound goes with each match:

- **Whole line** (the starting choice) mutes the whole subtitle line, often several seconds.
- **Precise (word-position estimate)** guesses where the word falls in the line and mutes a short stretch around it. It is fast, but can miss when the line is spoken unevenly.
- **Precise (Whisper forced alignment)** listens to the line to find the word, and mutes the least. It is slower and downloads a speech model the first time.

The setting applies only to titles added after you save it, so choose before the first sync. For titles already in Vulgarr, change it on the title's, season's or show's own page.

**Speech check**, in the same section, is on to begin with. It listens to the whole title for words the subtitles left out, which takes roughly half an hour per movie the first time and downloads another model of about 500 MB. Turn it off if your subtitles are reliable and you want processing to take minutes.

### Blurring scenes

**Process Video** scans a title, lists the scenes it found on that title's page, and blurs them all in a new **Vulgarr Edit** without asking first. The scan prefers to flag too much rather than miss something, so some scenes may be blurred that need not be. Select **Reject** on those, adjust the start and end of others if needed, then apply again to rebuild the copy. If you reject every scene, delete the copy instead.

To review scenes before anything is blurred, untick **Auto-approve and auto-process** under **Settings → Video Processing**. You then select **Approve** or **Reject** on each scene and apply the approved ones yourself.

Scanning and blurring both take a lot of processor time.

### Playing the results

In Plex, Jellyfin or another player, choose **Clean** from the audio track menu. A **Vulgarr Edit** appears as a separate file or version of the title.

**To have a Jellyfin profile play the Clean track automatically**, use the track's language. Vulgarr labels it Volapük, a constructed language that movies and shows almost never use, so choosing that language only ever matches the Clean track. Sign in to Jellyfin's web page as that profile, open **Settings → Playback**, and:

1. Set **Preferred audio language** to **Volapük**.
2. Untick **Play default audio track regardless of language**.
3. Untick **Set audio track based on previous item**.

If **Subtitle mode** under **Settings → Subtitles** is **Smart**, choose another mode, or subtitles turn on by themselves for the Clean track. Other profiles keep hearing the original.

**A title you have not processed has no Clean track, so the player uses its original audio without warning.**

To label the Clean track with a different language, open **Settings** in Vulgarr, select **Show advanced settings**, and change **Clean track language tag**. It applies to titles you process from then on.

### Processing new downloads automatically

Run **Show Webhook Addresses** and follow the steps it shows to have Radarr and Sonarr tell Vulgarr about each new file. Vulgarr then waits up to 15 minutes for subtitles to arrive and adds the Clean track. If none arrive in time, process the title yourself later.

To stop automatic processing, delete the webhook in Radarr or Sonarr, or untick **Sonarr/Radarr import** in Vulgarr's settings.

### Originals and disk space

Vulgarr keeps the original of every file the audio filter processes for 7 days, inside its own storage. Processing many titles at once can fill your server's drive. Under **Settings → Backups**:

- Lower **Delete backups older than (days)** to keep them for less time. `0` keeps them forever.
- Untick **Keep backups** to delete each original as soon as its new file is in place. Vulgarr then has no other copy of the unmodified file. The original audio track is still in the new file.

These originals are left out of StartOS backups.

### Actions and connections

- **Reset Admin Password** generates a new password. The old one stops working.
- **Media Storage** and **Connect Apps** can be run again whenever you add or drop storage or an app.
- To use Bazarr, choose it in **Connect Apps**, then copy its API key from Bazarr's **Settings → General** into Vulgarr's **Settings → Integrations**.
- Any action that restarts Vulgarr, and stopping or backing it up, interrupts a title being processed. Wait until **Activity** is empty.
- Sign-in, the Radarr and Sonarr connections and the webhook token are managed by StartOS: changing them in Vulgarr's settings is undone on the next restart. If you turn the login off there, Vulgarr is open to anyone who can reach it until then.
- If the **Shared Volumes** health check fails, it names the volume that is missing or read-only. Vulgarr cannot process titles on it until that is fixed.
- After renaming a shared volume, select **Sync from Sonarr/Radarr** again once Radarr and Sonarr show the new paths.
