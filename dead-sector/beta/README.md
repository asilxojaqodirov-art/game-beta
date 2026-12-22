# DEAD SECTOR beta: the radio and the 3D view

Test version, played at https://dead-sector-rouge.vercel.app/beta/. It keeps its own save and never writes to the leaderboard.

- **Radio:** Z lure, X rage, C dance. Kills charge it. Every broadcast brings more infected.
- **2D or 3D:** 3D is first person with vertical aim and headshots (V switches to a camera behind you). Both views run the same game.
- **3D movement:** Space jumps, Shift dodges. You can climb on cars, crates and containers, and the infected climb after you.
- **Buildings:** many can be entered through doors or windows. Supplies wait inside.
- **Bodies:** sculpted at start-up from soft shapes, moved by a skeleton, and thrown by ragdoll physics when they die.
- **City:** a person is 60 units tall, a storey is 100. Maps are walled, with more city behind the wall.
- **Difficulty** sets credits: easy x0.7, normal x1, hard x1.8, nightmare x3.
- **Speed:** the 3D picture lowers its own resolution when the frame rate drops. Settings show which graphics card the browser uses.

`index.html` is `src/` joined together, plus three.js 0.160.1 (MIT) in the same file.
