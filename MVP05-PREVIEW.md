# Roster Curator v0.7.0.4 — MVP Baseball 2005 PS2 preview

This is a separate test build of Roster Curator. The NCAA editor and offline archive fixes from v0.7.0.2 are preserved. Do not deploy this preview as a stable release until PCSX2 validation passes.

## Launch on a Mac

Unzip the archive, open Terminal, cd into the extracted folder (the one containing index.html), then run:

    python3 -m http.server 8000

Open http://localhost:8000 in a browser. Choose **MVP Baseball 2005 → Launch editor**. Upload a US PS2 MVP 2005 roster in MAX or PSU format. Keep your original save separately.

## Implemented

- Independent game-level EA checksum calculation, verified against original and controlled-save samples; archive validation and exact readback.
- Dynamic location of the 3,250 player table records, plus actual 3,250 player-key entries and 1,800-slot pitcher table. On the supplied baseline, 3,230 nonblank named records and 1,572 populated pitcher key entries display. Counts vary by save.
- 120 regular clubs (30 MLB and 30 each AAA, AA, A), plus the two all-star roster memberships. The two membership lists are checked against one another; regular-club keys cannot repeat across teams. The other four special teams are not mapped; unassigned does not necessarily mean a free agent.
- Search/filter by name, player key, league, team and position. Positions and assignments are read-only.
- Jersey number, contact/power vs both hands, speed, bunt, throwing strength/accuracy, fielding and range. Stepped ratings use 0,10,20,30,40,50,55,60,65,70,75,80,85,90,95,99.
- Standard pitching edits: stamina, fastball control and velocity, movement/control/velocity of every existing additional pitch (slots 2–5). PJ confirmed the nine original decoded ratings for Randy Johnson’s first three pitches. New pitch 4–5 edits and additional pitch velocity ranges still need in-game validation.
- Optional preview edits: first and last name (11 and 15 characters maximum for new names), durability, stealing aggressiveness, baserunning, and candidate pickoff. Pitch slots 2–5 show type and trajectory; pitch types, other velocities and trajectories are read-only.
- CSV export and transactional PlayerID import preview. Duplicate IDs, unknown IDs, invalid header/value changes and disabled-field changes reject the entire import. Team and position columns informational. Names/ratings that do not change are left alone.
- PSU and MAX export, including conversions. Source archives are not overwritten. Import requires this game's US roster layout and valid checksums; other regions/dynasty/owner-mode are rejected.
- Pitching stamina rating and current stamina are kept consistent. Source material notes excessive current stamina can cause a crash.

## Important correction to prior Test H

Do not use the prior Test H save as your continuing roster. Its Johnson rating edits were correctly located, but its supposed Mariano Rivera stamina change used the next pitch record, which belongs to Mumba Rivera. The new key-based engine locates Mariano Rivera at actual PS2 pitcher row 1143: original stamina 46, not 36. Johnson is key 4294246885 and pitcher row 677; Mariano is key 4294246893. Start testing with the original re-rated MAX or Johnson Test 1 PSU instead.

## Source research and attribution

- Collin Erickson, https://github.com/CollinErickson/MVP2005 — PS2 roster creation via emulator input automation. Useful for ratings and roster data methodology, not a binary file schema.
- spy-jam, MVP05-Plus, https://github.com/spy-jam/MVP05-Plus — documentation and save-format research, including work credited to Mad Dog's MVP Roster Toolkit. See tools/saves/rosters05.py, tools/saves/editor05.py, tools/saves/mvp05/FORMAT_NOTES.md (sections 3.1–3.3 and fielding/pitching notes). The project describes its additions as MIT licensed. The editor independently implements the documented format facts, cross-checked against PJ North's PS2 sample files, and does not bundle its implementation, game discs or assets.
- Existing Roster Curator outer MAX/PSU archive codec is reused. MVP-specific payload writes never run the NCAA database checksum logic.

The published reference describes a different platform's editor; direct PS2 validation is required for fields not already tested. Appearance, equipment, player transfer, pitch-type/trajectory edits, special-team membership and dynasty editing remain future work. Neither source provided a complete named PS2 appearance/equipment schema.

## Local automated validation

- Original MAX and PSU, Jeter E PSU, Johnson Test 1 PSU: successfully parsed and payload checksum verified.
- Jeter E and Johnson Test 1: matches previous controlled field changes, including fastball control 60 and slider movement 55.
- On original MAX and Johnson Test 1 PSU, automated edits, no-op, corrupt checksum rejection, duplicate-ID rejection, unchanged unrelated records and teams, PSU and MAX re-export/readback verified.
- JS syntax verified. A local browser cannot be launched in the execution environment because the Chromium binary is absent; live UI and game testing are left to acceptance testing.

Optional: `node tests/mvp05.test.cjs /path/to/roster.psu` for a local structural regression.

### v0.7.0.3 pitching unlock regression
Both the original re-rated MAX and Johnson Test 1 PSU pass the new `tests/mvp05-pitch-unlock.test.cjs` test. All nine Johnson edits work with experimental mode off, and the test checks unchanged pitch types, trajectories, other players, team assignments, and every byte outside Johnson's pitching record and the checksum. Pickoff and later pitch slots remain gated. Mariano Rivera's correct ID is tested separately. Both export formats round-trip. Archive and NCAA base load regression tests also pass. PCSX2 acceptance remains pending.


### v0.7.0.4 all-pitch ratings
The original PS2 roster includes all 14 recognized additional pitch types, allowing conservative provisional velocity bounds to be derived from observed values. Slider 79–99 and splitter 78–91 retain their previously confirmed ranges. These bounds are not asserted as the exact game limits. Existing values outside an allowed edit range are preserved when left unchanged. The same protection/validation applies to CSV updates.

| Additional pitch | Velocity editing range (mph) |
|---|---:|
| Changeup | 60–87 (provisional) |
| Curveball | 55–89 (provisional) |
| Knuckleball | 47–74 (provisional) |
| Screwball | 77–82 (provisional) |
| Sinker | 80–93 (provisional) |
| Slider | 79–99 (confirmed) |
| Splitter | 78–91 (confirmed) |
| Two-seam fastball | 77–96 (provisional) |
| Cutter | 77–94 (provisional) |
| Circle change | 66–86 (provisional) |
| Forkball | 75–86 (provisional) |
| Knuckle curve | 68–89 (provisional) |
| Palmball | 66–87 (provisional) |
| Slurve | 69–91 (provisional) |

Verify actual game limits before expanding the provisional ranges.

The updated automated test passed on both the original MAX and Johnson Test 1 PSU. It verifies all fifteen Johnson rating edits without experimental mode, one velocity edit for each of all fourteen recognized additional-pitch types, valid ranges, empty-slot protection, unchanged player/roster membership, preserved types/trajectories, correct Rivera ID, and byte-for-byte PSU/MAX round trips. NCAA base loading and offline archive tests also pass. New pitch rating edits still require in-game acceptance.
