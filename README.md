# Roster Curator — The PS2 Sports Roster Studio

v0.6.0 test release. Static GitHub Pages portal with the tested NCAA 06 v0.5.5 editor at `ncaa06.html`. Existing JavaScript modules unchanged. Original 2005 MAX included; PSU generated using existing conversion module and decoded successfully, pending game test. Archive preview only; no public submissions or unapproved 1995 saves.

## Test locally
From the extracted folder run `python3 -m http.server 8000` and visit http://localhost:8000. HTTP is needed for built-in roster fetch. Manual upload works as before. Stop server with Ctrl+C.

## Deploy
Upload all files and the saves directory preserving paths to the existing GitHub Pages repository root. Confirm permission to redistribute the base save before public deployment. Keep the previous release as backup.
