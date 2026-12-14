# Lake Names, Eh?

Real Canadian lake, or made up? Canada has lakes with names like Man Drowned Himself Lake, Jump Up And Go Down and Stupid Lake. This game mixes real ones with invented ones and asks you to tell them apart. Real lakes are then pinned on a map of Canada.

**Play:** https://noclasss.github.io/lake-names-eh/

## How it works

- **Daily game.** Everyone gets the same 10 names each day, and a new set starts at local midnight. Each day has 4 or 5 real lakes; the rest are fake.
- **Real or Fake.** Pick one for each name (keys: R, F, Enter for next). A real lake shows its spot on the map; a fake shows "Nowhere. We made this one up."
- **One game counts per day.** Your first game goes on today's leaderboard. After that you can practise with random names, which aren't posted.
- **Sharing.** "Copy score" copies the date, score and a ✓ ✗ pattern, with no names, so it doesn't spoil the day's answers.

## Where the names come from

- **Real lakes** (`lakes.rows`): official names from Natural Resources Canada's [Canadian Geographical Names Database](https://geogratis.gc.ca/services/geoname/en/geonames). Each row is `[id, name, province code, lat, lon, more than one lake shares this name]`. Names were checked against their official records in December 2026.
- **Fakes** (`fakes.txt`): invented. Each one has been checked against the same database and matches no place name in Canada.
- **Map** (`canada.geojson`): province outlines from [click_that_hood](https://github.com/codeforgermany/click_that_hood).

Names were picked to be workplace-friendly.

## Files

| File | What it is |
|---|---|
| `index.html` | The built game. GitHub Pages serves this. |
| `game.html` | The page template that `index.html` is built from. |
| `lakes.rows`, `fakes.txt` | The real and fake names. |
| `check-names.mjs` | Checks every name against the official database. |
| `build.mjs` | Builds `index.html`. |
| `firebase-config.js` | Public Firebase settings for the leaderboard. |
| `firestore.rules` | Leaderboard security rules. |

## Changing the names

1. Edit `lakes.rows` or `fakes.txt`.
2. Run `node check-names.mjs` (needs internet). It confirms every real lake matches its official record and that no fake is a real place.
3. Run `node build.mjs`. It rebuilds `index.html` from `game.html`.
4. Commit and push. Changing the name lists changes which names fall on which day.

## Leaderboard

On GitHub Pages the leaderboard uses Firebase (project `lake-names-eh`, free Spark plan). Players sign in anonymously and type a name after the daily game. The board shows today's scores only. A copy of the game on a Claude artifact page uses Claude's own shared database and Claude account names instead.

**Security**

- `firestore.rules` lets each browser write only its own entry, once per day, with a score from 0 to 10, a name of 1 to 24 characters and today's date. Nobody can edit others' entries or delete entries. Anyone can read the board.
- The API key in `firebase-config.js` is meant to be public, like all Firebase web keys. It is restricted in Google Cloud to `https://noclasss.github.io/*` and localhost, and to Firebase services only. If GitHub warns about it, that's why it's safe.
- Names are shown as plain text, never as HTML.
- To remove a bad entry, delete it in the Firebase console under Firestore → `scores`.
- Limits: someone could clear their browser and post a second score under a new name.

**If the game moves** to a different web address, add the new address under Google Cloud console → APIs & Services → Credentials → "Browser key (auto created by Firebase)" → Website restrictions, or the leaderboard won't load.

**Setting up Firebase from scratch** (for a copy of this game):

1. Create a Firebase project, then add a **Web app** to it.
2. **Build → Authentication → Sign-in method:** turn on **Anonymous**.
3. **Build → Firestore Database → Create database** (production mode), then paste `firestore.rules` into its **Rules** tab and publish.
4. Copy the web app's config into `firebase-config.js` and push.
5. Restrict the browser key to your site, as above.
