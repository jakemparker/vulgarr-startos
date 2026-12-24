# Vulgarr

## Documentation

- [Vulgarr README](https://github.com/dpresti/vulgarr#readme) — how the audio pipeline works, every settings section, and known trade-offs
- [Jellyfin: Users](https://jellyfin.org/docs/general/server/users/) — managing the profiles whose audio language you will set

## What you get on StartOS

- The Vulgarr web interface, behind a sign-in that is set up for you.
- Radarr and Sonarr on this server connected for you, with their addresses and API keys kept up to date.
- A second audio track, named **Clean**, added to each movie you process, with only the words on your list muted. The original audio track is left as it is and stays the default.
- The Clean track labelled with its own language, Volapük, so that one Jellyfin profile can play it automatically while every other profile keeps the original.
- Vulgarr's settings, word list and history in StartOS backups. Your movies are backed up with the storage that holds them.

## Before you start

**Vulgarr changes your movie files.** It replaces each movie you process with a copy that has one more audio track, about 170 MB larger for a two-hour movie. Try it on one movie first.

Each movie needs:

- Subtitles in the language spoken, such as an `.srt` file next to the movie. Vulgarr finds the words by reading them.
- Free space for one more copy of the movie on the drive that holds it, while it is being processed.
- Free space for another copy on the drive StartOS keeps Vulgarr on, where the original is moved before the new file takes its place.

## Getting set up

1. Set up Radarr, with your movies on a shared volume or in FileBrowser Quantum or NextExplorer.
2. Run **Set Admin Password** and save the username and password it shows. The password is shown only once.
3. If your movies are on a shared volume, open **System → Shared Volumes** in StartOS and give Vulgarr **Read/write** access to it. If they are in FileBrowser Quantum or NextExplorer, run **Media Storage** and choose the same one Radarr uses.
4. Run **Connect Apps** and choose Radarr. Sonarr (for TV shows) and Bazarr (to fetch missing subtitles) are optional.
5. Run **Word List** and set the words and phrases to mute. See [Choosing the words](#choosing-the-words).
6. Start Vulgarr, open the Web UI, and sign in.
7. In Vulgarr, open **Settings** and choose how much is muted and how long originals are kept, **before** the first sync. See [Muting as little as possible](#muting-as-little-as-possible) and [Originals and disk space](#originals-and-disk-space). Select **Save settings**.
8. Still in **Settings**, select **Sync from Sonarr/Radarr**. Your movies appear under **Movies**. Syncing changes no files.
9. Open one movie and select **Audio** to process it. **Activity** shows its progress.
10. Set up the Jellyfin profile. See [Playing the Clean track in Jellyfin](#playing-the-clean-track-in-jellyfin).

## Choosing the words

Vulgarr starts with a list of about 75 words. The **Word List** action shows the whole list in one box, one word or phrase per line, and replaces it with what you leave there. You can run it before or after starting Vulgarr.

Vulgarr mutes exact spellings, so list each one you want. To mute only "god damn", replace the whole list with these lines:

```
god damn
goddamn
god dammit
goddammit
god damnit
goddamnit
goddamned
god damned
```

The starting list has only `goddamn` and `goddammit` from these, and catches "god damn" only through the word `damn`, which also mutes every other "damn". With the list above, "damn" on its own is not muted.

After changing the list, movies you have already processed keep their old Clean track until you select **Audio** on them again.

## Muting as little as possible

Under **Settings → Audio Processing**, **Default mute precision for new titles** decides how much sound goes with each match:

- **Whole line** (the starting choice) mutes the whole subtitle line, often several seconds.
- **Precise (word-position estimate)** guesses where the word falls in the line and mutes a short stretch around it. It is fast, but can miss when the line is spoken unevenly.
- **Precise (Whisper forced alignment)** listens to the line to find the word, and mutes the least. It is slower and downloads a speech model the first time.

The setting applies only to movies added after you save it, so choose before the first sync. For movies already in Vulgarr, change it on each movie's own page.

**Speech check**, in the same section, is on to begin with. It listens to the whole movie for words the subtitles left out, which takes roughly half an hour per movie the first time and downloads another model of about 500 MB. Turn it off if the subtitles are reliable and you want processing to take minutes.

## Originals and disk space

Vulgarr keeps the original of every movie it processes for 7 days, inside its own storage. Processing many movies at once can fill your server's drive. Under **Settings → Backups**:

- Lower **Delete backups older than (days)** to keep them for less time. `0` keeps them forever.
- Untick **Keep backups** to delete each original as soon as its new file is in place. Vulgarr then has no other copy of the unmodified file. The original audio track is still in the new file.

These originals are left out of StartOS backups.

## Playing the Clean track in Jellyfin

First have Jellyfin pick up the new track: scan the library, or wait for its next scheduled scan. Then set up the profile that should hear the Clean track. Sign in to Jellyfin's web page **as that profile**, open **Settings → Playback**, and:

1. Set **Preferred audio language** to **Volapük**. It is an invented language that movies almost never use, so it only ever matches the Clean track.
2. Untick **Play default audio track regardless of language**. While this is ticked, Jellyfin always plays the original track.
3. Untick **Set audio track based on previous item**, so a choice made in one movie doesn't carry over to the next.

Then open **Settings → Subtitles**. If **Subtitle mode** is **Smart**, choose another mode, or subtitles will turn on by themselves for the Clean track.

The Jellyfin apps for Roku and Google TV follow these settings when signed in as that profile. Restart the app after changing them. Leave other profiles as they are and they keep hearing the original.

Check with one processed movie before relying on it: the audio menu should show the Clean track selected. **A movie you have not processed has no Clean track, so Jellyfin plays its original audio without warning.**

## Processing new movies automatically

Run **Show Webhook Addresses** and follow the steps it shows to have Radarr tell Vulgarr about each new movie. Vulgarr then waits up to 15 minutes for subtitles to arrive and processes the movie. If none arrive in time, process it yourself later.

To stop automatic processing, delete the webhook in Radarr, or untick **Sonarr/Radarr import** in Vulgarr's settings.

## Using Vulgarr

- **Reset Admin Password** generates a new password. The old one stops working.
- **Media Storage** and **Connect Apps** can be run again whenever you add or drop storage or an app.
- To use Bazarr, choose it in **Connect Apps**, then copy its API key from Bazarr's **Settings → General** into Vulgarr's **Settings → Integrations**.
- Any action that restarts Vulgarr, and stopping or backing it up, interrupts a movie being processed. Wait until **Activity** is empty.
- Sign-in, the Radarr and Sonarr connections and the webhook token are managed by StartOS: changing them in Vulgarr's settings is undone on the next restart. If you turn the login off there, Vulgarr is open to anyone who can reach it until then.
- If the **Shared Volumes** health check fails, it names the volume that is missing or read-only. Vulgarr cannot process movies on it until that is fixed.
- After renaming a shared volume, select **Sync from Sonarr/Radarr** again once Radarr shows the new paths.
- The **Video** and **Both** buttons are a separate feature that finds and blurs scenes. They write a second, full-size copy of the movie. Use **Audio** for muting words.
