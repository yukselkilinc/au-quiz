# Australia Quiz

An Australian version of the US State Quiz: a vanilla-JS offline PWA (no build step). Open `index.html` through any static web server.

**Map games** (random order): State (12 places: 6 states, NT, ACT, Jervis Bay, Norfolk, Christmas, Cocos) and City (14 cities).
**Clue quizzes**: Abbreviation, Flag, Capital (11 places that have a flag). Plus Statehood history and Territories pages.

## Credits and caveats
- Boundaries: Natural Earth 1:10m (public domain), re-projected and simplified by `tools/build_geo.py` and `tools/build_data.py`. Lord Howe and Macquarie Islands are not drawn.
- Flags: from the supplied screenshot (NT, QLD, WA, NSW, SA, TAS, VIC), the KDE KGeography set (ACT, recoloured), and the `region-flags` npm package (Norfolk, Christmas, Cocos). The national flag is drawn to the Flags Act 1953 dimensions.
- Licence plates are real photos from Wikimedia Commons (NSW, VIC, QLD, SA, WA, TAS, NT, ACT), resized and cropped. The Jervis Bay plate is a drawing based on the ACT design. The external territories have no plate in the app.
- Rebuild data: `python3 tools/build_geo.py && python3 tools/build_data.py`; images: `python3 tools/build_assets.py`.
- When you change any file, bump `VERSION` in `sw.js`.

## Version 2 notes
- Three map games: State (6 states, NT, ACT, Jervis Bay), City (18 cities, with close-ups for the Sydney area and south-east Queensland) and Ext. Territory (Norfolk, Christmas, Cocos, Lord Howe, Heard and McDonald, Ashmore and Cartier, Coral Sea Islands, Australian Antarctic Territory). External territories are drawn enlarged in boxes. Quizzes: Nickname, Flag, Capital.
- State, territory and Norfolk/Christmas flags are vectors from the npm package `@johnmorrisdotca/hata` (MIT code; flags from Wikimedia Commons, public domain or CC). The Cocos flag is from `region-flags`. The national flag is drawn to the Flags Act 1953 dimensions.
- City flags (`cityflags/`) are only included where an open copy could be obtained: Melbourne (Abyssmanx, CC BY-SA 4.0), Brisbane (Lexicon, public domain), Adelaide (Villacastrojimeno, CC BY-SA 4.0), Perth (Villacastrojimeno, CC BY-SA 4.0; via vexyl-flags). To add another, put the image in `cityflags/`, set `CFLAG` in `tools/meta.py`, rebuild data and add it to `sw.js`.
- Populations: states are ABS estimates at 30 Jun 2025; the small territories use the 2021 census; cities are ABS Significant Urban Area estimates for 2024 (2025 for Alice Springs and Port Hedland, council area for Maitland), shown rounded. The measures differ between places.
- Lord Howe Island is part of New South Wales, not a territory; it is in the Ext. Territory game at the owner's request.

## v3 notes
- Ext. Territory game: the mainland is drawn small and each territory sits in its true direction from it, joined by a dotted line labelled with the approximate distance to the nearest state coast (fact-checked figures: Ashmore & Cartier 320, Christmas 1,550, Cocos 2,100, Heard & McDonald 3,850, Antarctic Territory 2,550, Norfolk 1,400, Lord Howe 570, Coral Sea 180).
- Lord Howe Island is Natural Earth's outline, smoothed. The Coral Sea Islands are drawn as 14 reefs and cays at their approximate true positions, enlarged to be visible. The reef positions are from memory and Natural Earth minor islands, so treat them as approximate.
- City flags (Sydney, Melbourne, Brisbane, Adelaide, Hobart, Cairns, Perth, Canberra) and the population show before the answer; the description appears only after.
- Ext. Territory game, Show flags: each territory's flag fills its dashed box, with the island drawn on top.
- Ashmore and Cartier Islands are hand-drawn (Natural Earth only has a 4-point box for Cartier and nothing for Ashmore): Ashmore Reef as an oval reef flat with a lagoon and three islets, and Cartier as a small reef, at approximate positions and slightly enlarged. Treat their outlines as approximate.
