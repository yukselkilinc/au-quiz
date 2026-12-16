# Australia Quiz

An Australian version of the US State Quiz: a vanilla-JS offline PWA (no build step). Open `index.html` through any static web server.

**Map games** (random order): State (12 places: 6 states, NT, ACT, Jervis Bay, Norfolk, Christmas, Cocos) and City (14 cities).
**Clue quizzes**: Abbreviation, Flag, Capital (11 places that have a flag). Plus Statehood history and Territories pages.

## Credits and caveats
- Boundaries: Natural Earth 1:10m (public domain), re-projected and simplified by `tools/build_geo.py` and `tools/build_data.py`. Lord Howe and Macquarie Islands are not drawn.
- Flags: from the supplied screenshot (NT, QLD, WA, NSW, SA, TAS, VIC), the KDE KGeography set (ACT, recoloured), and the `region-flags` npm package (Norfolk, Christmas, Cocos). The national flag is drawn to the Flags Act 1953 dimensions.
- Licence plates are **illustrations drawn as SVG, not photos**. The Christmas Island, Cocos and Norfolk designs are not confirmed. See `tools/meta.py` (`approx`).
- Rebuild data: `python3 tools/build_geo.py && python3 tools/build_data.py`; images: `python3 tools/build_assets.py`.
- When you change any file, bump `VERSION` in `sw.js`.
