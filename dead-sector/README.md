# DEAD SECTOR: ZERO HOUR

Top-down infected survival shooter. Alone, or online with up to three friends.

**Play in the browser:** https://dead-sector-rouge.vercel.app

**Download:** go to the [downloads page](https://github.com/asilxojaqodirov-art/game-beta/tree/downloads). Windows `.exe` (portable, no install), Android `.apk`, Linux `.flatpak`.

- 6 operatives, 12 guns, 4 melee weapons, 9 main enemy types, 4 two-phase bosses, 26 run upgrades
- Online co-op for 4 with room codes, world leaderboard, daily operation, duels, ranked league
- Keyboard and mouse, touch, or controller
- English, Uzbek, Russian, German, French, Spanish, Portuguese, Turkish

## Build

`bash build.sh` joins `src/` into one `index.html` with no dependencies.

| Target | How |
|---|---|
| Windows | copy `index.html` to `desktop/app/`, then `npm i && npx electron-builder --win` in `desktop/` |
| Android | copy `index.html` to `android/app/src/main/assets/`, add your own `release.jks` and `keystore.properties`, then `gradle assembleRelease` in `android/` |
| Linux | copy the unpacked Electron build to `flatpak/app/`, then run `flatpak-builder` on the manifest in `flatpak/` |

Co-op uses Supabase Realtime only to introduce players. The game itself runs peer to peer over WebRTC, with a relay fallback. The host's machine simulates the infected. The key in `src/65net.js` is the public client key; the scores table is reachable only through the functions in `supabase/`.
