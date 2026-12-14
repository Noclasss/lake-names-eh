# Lake Names, Eh?

Real Canadian lake or made up? Each day everyone gets the same 10 names (4 or 5 real), and a new set starts at local midnight. Some are real and oddly named, like Man Drowned Himself Lake or Stupid Lake, and some are invented. Pick Real or Fake. Real lakes are then pinned on a map of Canada.

Play: open `index.html`, or the GitHub Pages site for this repo.

## Where the names come from

- Real lakes (`lakes.rows`): official names from Natural Resources Canada's [Canadian Geographical Names Database](https://geogratis.gc.ca/services/geoname/en/geonames). Each row is `[id, name, province code, lat, lon, more than one lake shares this name]`.
- Fakes (`fakes.txt`): invented. Each one has been checked against the same database and matches no place name in Canada.
- Map (`canada.geojson`): province outlines from [click_that_hood](https://github.com/codeforgermany/click_that_hood).

## Changing the names

1. Edit `lakes.rows` or `fakes.txt`.
2. Run `node check-names.mjs` (needs internet). It confirms every real lake matches its official record and that no fake is a real place.
3. Run `node build.mjs`. It rebuilds `index.html` from `game.html`.

## Leaderboard

On the shared Claude page, the leaderboard uses Claude accounts. On GitHub Pages it uses Firebase (below); until Firebase is set up, the leaderboard is hidden there.

## Firebase leaderboard (GitHub Pages)

The GitHub Pages copy can show a public leaderboard using Firebase:

1. Create a Firebase project, then add a **Web app** to it.
2. **Build > Authentication > Get started > Sign-in method:** turn on **Anonymous**.
3. **Build > Firestore Database > Create database** (production mode), then paste `firestore.rules` into its **Rules** tab and publish.
4. Copy the web app's config into `firebase-config.js` and push.

The board shows today only. Players type a name after the daily game to post it; practice games are not posted. Each browser has one entry, which only that browser can update, once per day. The rules allow only scores from 0 to 10, names up to 24 characters and a date close to today, and block deleting entries. To remove an entry, delete it in the Firebase console. Anyone with the link can see the board, and a determined player could still post a fake score from a new browser.
