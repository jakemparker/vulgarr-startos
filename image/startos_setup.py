"""StartOS's side door into Vulgarr's database, using Vulgarr's own code.

Run through the image's entrypoint, so files it creates belong to Vulgarr's user:

  apply      write the settings StartOS manages (JSON in STARTOS_INPUT)
  words-get  print the enabled word list as a JSON array
  words-set  replace the word list with a JSON array (in STARTOS_INPUT)
"""

import asyncio
import json
import os
import sys

from sqlalchemy import select

from app.db.models import WordListEntry
from app.db.session import bump_wordlist_version, get_session, get_setting, init_db, set_setting
from app.domain import Severity

# Which app connections StartOS wrote last time, so that disconnecting an app
# clears its address without touching one the user typed in by hand. Without an
# address Vulgarr leaves the app alone, so its key can stay: Bazarr's is typed in
# by the user, and an app is also missing here while it is being reinstalled.
MANAGED_APPS_KEY = "startos_managed_apps"


async def apply(data: dict) -> None:
    async with get_session() as session:
        for key, value in data["settings"].items():
            await set_setting(session, key, value)

        # An SSO setup is the user's own; anything else must ask for the password.
        if await get_setting(session, "auth_mode") != "sso":
            await set_setting(session, "auth_mode", "password")

        apps: dict[str, dict[str, str]] = data["apps"]
        for app in await get_setting(session, MANAGED_APPS_KEY) or []:
            if app not in apps:
                await set_setting(session, f"{app}_url", "")
        for app, values in apps.items():
            for name, value in values.items():
                await set_setting(session, f"{app}_{name}", value)
        await set_setting(session, MANAGED_APPS_KEY, sorted(apps))


async def words_get() -> None:
    async with get_session() as session:
        rows = await session.execute(
            select(WordListEntry.term).where(WordListEntry.enabled.is_(True)).order_by(WordListEntry.term)
        )
        print(json.dumps(list(rows.scalars())))


async def words_set(terms: list[str]) -> None:
    wanted = set(terms)
    if not wanted:
        raise SystemExit("The word list cannot be empty")
    async with get_session() as session:
        changed = False
        for entry in (await session.execute(select(WordListEntry))).scalars():
            if entry.term not in wanted:
                await session.delete(entry)
                changed = True
                continue
            wanted.discard(entry.term)
            if not entry.enabled:
                entry.enabled = True
                changed = True
        for term in sorted(wanted):
            # "teen" is muted at both of Vulgarr's filter levels.
            session.add(WordListEntry(term=term, severity=Severity.teen))
            changed = True
        if changed:
            await session.commit()
            await bump_wordlist_version(session)


async def main() -> None:
    command = sys.argv[1]
    await init_db()
    if command == "words-get":
        await words_get()
        return
    data = json.loads(os.environ["STARTOS_INPUT"])
    if command == "apply":
        await apply(data)
    elif command == "words-set":
        await words_set(data)
    else:
        raise SystemExit(f"Unknown command: {command}")


asyncio.run(main())
