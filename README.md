# Roster Curator — The PS2 Sports Roster Studio

v0.6.1 test release. Static GitHub Pages portal with the tested NCAA 06 v0.5.5 editor at `ncaa06.html`. Existing JavaScript modules unchanged. Original 2005 MAX included; PSU generated using existing conversion module and decoded successfully, confirmed in PCSX2. Searchable archive with original 2005 and PJ North 1995 rosters.

## Test locally
From the extracted folder run `python3 -m http.server 8000` and visit http://localhost:8000. The original NCAA 06 roster and bundled archive load even when the page is opened directly. The local HTTP server remains recommended for routine testing. Manual upload works as before. Stop server with Ctrl+C.

## Deploy
Upload all files and the saves directory preserving paths to the existing GitHub Pages repository root. Confirm permission to redistribute the base save before public deployment. Keep the previous release as backup.

## v0.6.1 archive
Catalog: `archive.json`, one project per entry; versions newest first. Set `uploaded` to the actual publication date (YYYY-MM-DD) when deploying; null displays Pending publication. Source URLs are not supplied yet. Both 1995 formats supplied by PJ North decode to identical databases with valid checksums. Original save bytes preserved. Public submissions are manual GitHub issue review; the submission page generates metadata only. No backend or automatic upload. To add games, append catalog entries with `editor` omitted unless a compatible editor exists. Keep prior versions in `versions`. The original base save paths remain for backward compatibility.

## v0.7.0 preview — MVP Baseball 2005 (PS2)

The new portal link opens the baseball roster editor. See [MVP05-PREVIEW.md](MVP05-PREVIEW.md) for features, attribution, limits and local test results and [MVP05-ACCEPTANCE.md](MVP05-ACCEPTANCE.md) for acceptance testing. The previous NCAA 06 editor and archive are unchanged. Do not deploy this preview as stable until in-game validation.

## v0.7.0.1 preview hotfix

The homepage primary action jumps to the game editor selection. The original NCAA 06 2005 MAX is embedded byte-for-byte in the editor, so the original-roster button and direct base/2005 archive links no longer need fetch. The same file-import path and replacement confirmation remain. MVP Baseball 2005 code and archive assets are unchanged.

## v0.7.0.2 preview hotfix

The homepage presents the games immediately, then the Browse saves button in section 02. The archive catalog and bundled NCAA 06 editor save links no longer require fetch, so local file browsing works as well as HTTP. Both roster download formats remain in the saves folder. After adding or editing an archive entry, update archive.json and run `node tools/build-archive-data.cjs` to regenerate the offline assets; deploy them with the rest of the site. The MVP editor is unchanged.

## v0.7.0.3 preview hotfix

Following confirmation of Randy Johnson's original PS2 pitching ratings, stamina, fastball control/velocity, pitch 2–3 movement/control and supported slider/splitter velocities are enabled without the experimental checkbox, for individual edits and CSV import. Pitch 4–5 ratings and pickoff keep the previous experimental gate; additional pitch velocities without confirmed ranges remain read-only. No offsets changed. NCAA and offline archive functionality are unchanged.

## v0.7.0.4 preview hotfix

All existing pitch slots now support rating edits without experimental mode (stamina, fastball control/velocity, and movement/control/velocity of pitches 2–5). For pitch types other than slider and splitter, additional-pitch velocity bounds use the observed min/max values in the original PS2 roster; exact game limits are not yet verified. The UI identifies these provisional ranges. Pickoff remains experimental. Pitch types, trajectories and empty slots remain protected. NCAA and offline archive functionality remain unchanged.
