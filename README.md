# Roster Curator — The PS2 Sports Roster Studio

v0.6.1 test release. Static GitHub Pages portal with the tested NCAA 06 v0.5.5 editor at `ncaa06.html`. Existing JavaScript modules unchanged. Original 2005 MAX included; PSU generated using existing conversion module and decoded successfully, confirmed in PCSX2. Searchable archive with original 2005 and PJ North 1995 rosters.

## Test locally
From the extracted folder run `python3 -m http.server 8000` and visit http://localhost:8000. HTTP is needed for built-in roster fetch. Manual upload works as before. Stop server with Ctrl+C.

## Deploy
Upload all files and the saves directory preserving paths to the existing GitHub Pages repository root. Confirm permission to redistribute the base save before public deployment. Keep the previous release as backup.

## v0.6.1 archive
Catalog: `archive.json`, one project per entry; versions newest first. Set `uploaded` to the actual publication date (YYYY-MM-DD) when deploying; null displays Pending publication. Source URLs are not supplied yet. Both 1995 formats supplied by PJ North decode to identical databases with valid checksums. Original save bytes preserved. Public submissions are manual GitHub issue review; the submission page generates metadata only. No backend or automatic upload. To add games, append catalog entries with `editor` omitted unless a compatible editor exists. Keep prior versions in `versions`. The original base save paths remain for backward compatibility.
