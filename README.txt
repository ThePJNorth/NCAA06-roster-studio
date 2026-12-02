v0.5.0 UI preview: default descending OVR, sortable player columns, read-only TEAM.TMPR prestige (N/A for roster saves without TEAM), simplified historical import instructions. Recruiting not included yet.

NCAA 06 Roster Studio v0.2.7 UI PREVIEW
Upload index.html and engine.js to the GitHub Pages repository root. The engine is byte-identical to v0.2.6. UI changes only; four appearance fields remain disabled. MAX export was console-tested in v0.2.6; retest this interface before replacing the stable release. PSU/raw export experimental; dynasty export disabled. Overall read-only. See in-app help.

v0.3.0 Historical Builder preview
Open a standalone PS2 roster, then select a historical CSV in Historical Roster Builder. Required headers: Team, Position, FirstName, LastName, Overall. Optional player info and ratings use the existing template. Team names match case-insensitively; positions use PS2 abbreviations. Source IDs, appearance, equipment and stored Overall are ignored. Ties use source row order and target PlayerID order. Names are sanitized/truncated to fit the save; review the assignment report. Ratings are snapped to the closest supported value (ties down). Download reports before applying. Unmatched slots remain unchanged. Raw PS3 headers are not supported. Test locally before publishing. Upload index.html, historical.js and README.txt; engine.js is unchanged.

v0.4.0 preview: Open a dynasty MAX, select a team in Dynasty Team Leaders, choose offensive/defensive impact players, additional impact player and captains, apply, then export PS2 MAX Save. Fourth impact slot is preserved. Dynasty PSU/raw save export and historical builder for dynasties are disabled. Keep original backups. New browser UI and dynasty player edits require console regression testing.

 v0.4.1 Skin Tone preview: SkinTone editable via player editor and regular template CSV. Changing tone resets Face and FaceShape to 1; unchanged tone preserves existing face. Face remains independently locked. Console verification pending. Historical Builder still preserves appearance.

v0.4.1 Coaching & Appearance preview
Open index.html with all bundled JS files alongside it. Dynasty Coaching Editor supports names, playbooks, offensive and defensive schemes, pass percentages and aggressiveness. Prestige is protected. Export coaching CSV from the active dynasty; TeamID and CoachID must remain unchanged. Blank editable cells preserve existing values. Preview validates all rows before applying. Names are ASCII, first name max 9, last name max 12 characters. The scheme mapping follows the physical-console test results. Browser UI and new CSV workflow require user testing. Historical builder remains roster-only. No automatic OVR or FB/TE adjustment added in this release.

CSV compatibility: accepts an optional Numbers table-name row before recognized headers in player, coaching and historical imports.

0.4.2 experimental: POCI weights from NCAA XDBE March 2026 Resources/RCAT-POCI/POCI.csv. Estimates use rounded formula then ceiling to supported rating, empirically selected against stock roster; not exact console formula. Explicit preview/apply only; CSV import and individual edits preserve stored overall. Team/position filter scope. Keep backups.

v0.4.2 release candidate: Auto-Recalculate Overall is enabled by default. Individual rating edits and player CSV imports recalculate changed ratings; historical imports recalculate assigned players. Disable the toggle to preserve stored overalls. Manual bulk recalculation remains available. POCI estimates matched 30/34 console tests; errors of 2–4 points occurred. No historical attribute calibration. Browser regression and console export testing remain pending for this integration.

 v0.4.3 preview: Historical Roster Builder now accepts dynasty MAX saves. Existing player IDs, appearance, equipment, depth charts and non-player tables are preserved. Historical replacements inherit statistics and awards associated with their slots; recommend fresh preseason dynasty. Full 1995 import tested programmatically on original roster and dynasty; browser and physical console tests pending. Upload all seven application files together after approval.

 v0.4.4 redshirt preview: 0 = No RS, 2 = RS. Blank CSV values preserve status; unknown existing values are preserved unless explicitly changed to 0 or 2. Historical imports accept RedshirtRaw. Rating calibration remains a separate CSV; dynasty rating modifiers are not changed.

In-season recruiting discovery preview: read-only MRCT records, raw IDs and CSV export. No recruiting edits or imports yet.

v0.5.1 Offseason preview
Open the Week3os PSU, click Recruiting, select a recruit, apply changes, then Export PS2 PSU Save. Recruiting CSV supports ID-based updates; blank fields preserve values and Overall is ignored. Stars and rank are manual, not automatically reranked. Position and recruiting progress are protected. City choices come from the supplied XDBE RCHT/RCST resources; selecting a city synchronizes STID. Equipment and potential are protected. Existing in-season browsing remains available for saves without active RCPT. MAX offseason export is experimental and not tested here. Existing coaching and team-leader panels still require MAX. Keep backups. Local Node tests: 2570 recruits, no-op CSV, single recruit edit and PSU roundtrip, unchanged bytes outside target record and RCPT checksum. Browser and emulator acceptance testing pending.

v0.5.2 preview: Historical roster source auto-detects raw PS3 PLAY CSV or normalized/custom historical CSV. Select options before choosing the CSV. Mapped appearance is on by default. 1995 calibration is opt-in and uses the prior player-specific adjustments; it is not a universal rating algorithm. Raw PRSD and PHCL are not independently converted. Unknown PGHE or blank hair attributes preserve existing values. Optional neckpads affect assigned FB/LB only. Review assignment/cut/missing reports before applying. Console validation pending.

Final v0.5.2 regression candidate: raw PS3 FB/TE recalibration is automatic for all seasons, with attribute-based OVR ceilings of 90/94 for assigned players. Optional 1995 profile retains prior historical adjustments. Normalized CSVs bypass raw calibration. Raw imports recalculate assigned OVR even if the general auto-OVR toggle is off. Repeated import and same-team duplicate-name warnings require confirmation; unmatched rows are checked byte-for-byte. Same-name players at different positions are flagged, not automatically deleted. In-game retest required.

v0.5.2 unified import UI: choose a single roster CSV. Auto detects raw PS3, historical CSV with blank/absent IDs, and player updates with populated IDs. Explicit import mode resolves ambiguity. Changing historical options rebuilds preview without reselecting the file. Existing conversion engines unchanged. Local detection and syntax tests passed; browser acceptance pending. Upload all 14 bundled files together.
