# Lake Names, Eh?

Real Canadian lake or made up? Each game shows 10 names: some are real and oddly named, like Man Drowned Himself Lake or Stupid Lake, and some are invented. Pick Real or Fake. Real lakes are then pinned on a map of Canada.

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

The office leaderboard only works when the game is opened as its shared Claude page. On GitHub Pages it's hidden, and each player's best score is kept on their own device.
