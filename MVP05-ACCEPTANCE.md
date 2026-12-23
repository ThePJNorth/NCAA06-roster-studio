# MVP Baseball 2005 v0.7.0.4 preview — acceptance tests

Start from your original re-rated MAX, or **Johnson Test 1.psu** (not the generated Test H). Make a backup. If you choose the original, values below labelled "Johnson Test 1" are different before editing.

## Load and navigation
- [ ] Homepage says v0.7.0.4 preview and both NCAA and MVP launch links work.
- [ ] Upload original MVP Baseball 2005 MAX or PSU without errors.
- [ ] Search Derek Jeter: Yankees, SS, jersey number 2 on original MAX or 77 on Johnson Test 1.
- [ ] NY Yankees team filter includes Jeter, Randy Johnson and Mariano Rivera.
- [ ] AAA, AA and A filters each display 30 teams; select a team and compare several names in game (e.g., Columbus Clippers).
- [ ] CSV export contains stable PlayerID and visible rating fields.

## Hitter editing
Find Jeter and set:
- [ ] Jersey 77, Contact LHP 66, Power LHP 88, Contact RHP 55, Power RHP 77.
- [ ] Bunting 40, Speed 73, Arm strength 70, Arm accuracy 75, Fielding 80, Range 55.
- [ ] Apply; navigate away and back, values remain.
- [ ] Stepped ratings offer 0,10,20,30,40,50,55…95,99, without arbitrary increments.
- [ ] Enable preview fields. Set durability 75, stealing aggressiveness 65, baserunning 80 if those fields appear in MVP's Edit Player screen. Verify in-game. Rename test only with an expendable roster backup.

## Pitching (experimental editing OFF)
Select Randy Johnson:
- [ ] On original MAX, verify stamina 96, fastball control 96, velocity 95, slider movement 99, slider control 92, slider velocity 89, splitter movement 60, splitter control 74, velocity 89.
- [ ] All fifteen pitching ratings (stamina, fastball control/velocity, and movement/control/velocity of pitches 2–5) are editable with the experimental checkbox unchecked.
- [ ] Pickoff stays protected when unchecked. Empty pitch slots are not editable. Pitch types and trajectories remain read-only.
- [ ] Johnson Test 1 starts with stamina 60, fastball control 60, velocity 93, slider movement 55, slider control 80, slider velocity 84, splitter movement 60, splitter control 75, velocity 79.
- [ ] Pitch types: fastball, slider, splitter, changeup, two-seam fastball. Slider trajectory 2-to-8, splitter 12-to-6. Verify in-game.
- [ ] Set stamina 72, fastball control 82, velocity 97; slider movement 70, control 67, velocity 88; splitter movement 80, control 59, velocity 86.
- [ ] Original changeup movement 40, control 73, velocity 81; original two-seam fastball movement 60, control 65, velocity 89. Confirm in game before edits.
- [ ] Set changeup movement 55, control 78, velocity 83; two-seam fastball movement 75, control 70, velocity 92. Verify in-game after export and reload.
- [ ] Confirm the actual in-game minimum and maximum velocity for the changeup and two-seam fastball (provisional editor bounds 60–87 and 77–96 mph).
- [ ] Optional separate test: enable experimental fields, verify pickoff displayed 55 for Johnson; only if this matches in-game, set 75 and verify. If it does not match, report rather than continuing.
- [ ] Mariano Rivera starts at stamina 46 (not 36). Set stamina 47. Confirm he changed and Mumba Rivera stayed unchanged.
- [ ] Verify existing pitch types and trajectories did not change.

## CSV / export and reload
- [ ] Export CSV, edit Jeter's Contact RHP to 68 only, save as CSV via Numbers.
- [ ] Import CSV; preview one changed player/field, then apply. Jeter shows 68.
- [ ] Import same CSV again: no changes found. Test duplicate ID and invalid stepped rating with a copy; changes should not apply.
- [ ] Export PSU, load in PCSX2, verify above changes. Check a few unrelated MLB/minor players and their roster memberships.
- [ ] Save in-game, reopen save in Roster Curator; values and memberships remain correct.
- [ ] Export MAX, load on a PS2 or convert/import through MyMC++ as appropriate, confirm game reads it.
- [ ] Play an exhibition game. Start a new dynasty from exported roster, advance a day. This validates roster use, not dynasty editing.
- [ ] Open NCAA Football 06 editor and original roster; archive downloads still work.

Report any unexpected screen value or error. Appearance, equipment, pitch-type and transfer editing are deliberately not included yet.
