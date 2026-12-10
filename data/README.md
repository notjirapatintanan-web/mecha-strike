# Mobile Suit Database (`mobile_suits.json`)

The in-game **Gundam Encyclopedia** (📖 on the main menu) reads this file at runtime.
Adding or editing units needs **no change to the game code** (`index.html`).

## Ways to add a mobile suit

1. **Quick (hand edit):** create `data/mobile_suits_extra.json` with `{"units":[ ... ]}` and add unit objects in
   the format below. The game merges it after the main file (units whose `id` already exists are ignored).
2. **Verified (recommended):** add a row to `tools/ms_catalog.py`, then run

   ```
   python3 tools/build_ms_db.py
   ```

   The builder looks the unit up on its own Gundam Wiki page (gundam.fandom.com API), copies the canon
   fields from the page infobox, takes that page's lead image as the reference image (so an image of a
   different model is never used), checks that the image URL resolves, and prints a warning when the
   pilot or series you entered is not confirmed by the wiki.

## Unit format

| Field | Meaning |
|---|---|
| `id` | Unique ID (`ms-0001` …). Never reuse an ID. |
| `canon.name`, `canon.modelNumber` | Mobile suit name and model number (source data) |
| `canon.timeline`, `canon.animeSeries`, `canon.year` | Universe / timeline, debut anime and year |
| `canon.pilots`, `canon.faction`, `canon.unitType` | Pilot list, main faction, unit type |
| `canon.armaments` | Canon weapon names |
| `canon.referenceImage.url` | Lead image of the unit's own wiki page. **Reference only**: shown as a link, never used as game art |
| `canon.sourceUrl` | Page the canon data came from |
| `canon.verified` | What the builder could confirm (page, image, pilot, series) |
| `game.rarity` | N / R / SR / SSR / UR / LR |
| `game.stats` | attack, defense, hp, speed, energy |
| `game.weapons` | Weapon list with designed `type`, `power`, `energy` |
| `game.specialSkills`, `game.ultimate` | Designed skills and ultimate (damage values are balance numbers) |
| `game.art` | Palette / parts used to draw the original in-game card art |
| `evolution` | `line`, `stage`, `variant` (base / upgrade / special), `from`, `to` = Evolution Tree links |

Everything under `canon` is source data. Everything under `game` is original balance/design data for
MECHA STRIKE and is **not** canon. The balance formula (rarity multipliers, role profiles) is stored in
the file's `balance` block.

## Credits

Canon text data: Gundam Wiki (gundam.fandom.com), CC BY-SA. Mobile Suit Gundam and all related names are
© Sotsu・Sunrise / Bandai Namco Filmworks. This is a non-commercial fan project. Reference images remain
the property of their owners and are linked for study only.
