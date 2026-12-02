# Strategift & Impacked

Single-player 16-bit-style side-scrolling beat-'em-up. Phaser 3 (CDN), plain JavaScript, no build step.

## Run
- Double-click `index.html`, or serve the folder: `python -m http.server 8765` then open http://localhost:8765
- Add `?touch=1` to force the touch overlay on desktop.
- Phaser 3.80.1 (MIT) and the "Press Start 2P" font (SIL OFL, licence in `lib/`) are bundled in `lib/`, so no CDN is needed.

## Controls
| | Keyboard | Touch |
|---|---|---|
| Move (x + depth lanes) | Arrows / WASD | Floating stick (left half) |
| Attack (3-hit combo) | Z / J / C | Red button |
| Jump (attack in air = kick) | Space / X / K | Green button |
| Throw held weapon | V / L / Shift | Blue button |
| Spin attack (hits all round you, costs a little health) | Attack + Jump together | Red + green together |
| Back to title (press twice) | Esc | X chip (top right) |
| Sound on/off | M | Speaker chip (top right) |
| Fullscreen on/off | - | Corners chip (top right). Fullscreen is automatic: any tap goes (back) fullscreen unless you've switched it off. Not available on iPhone: use Add to Home Screen. |

## Title screen
CONTINUE resumes a saved run (the game saves at the start of every level, so a locked phone or a closed tab only loses the current level), NEW GAME starts again, and SCREEN SHAKE turns the camera shake off (remembered). Music: public-domain carols (Jingle Bells, Deck the Halls, We Wish You a Merry Christmas) and an original boss riff, all synthesised in `src/audio/sfx.js`; the mute chip silences everything.

## Bosses
Retail: the Rogue Christmas Tree. Marketing: the finish-line photographer. Research: the Chief Scientist (fight her, then answer at the ethics committee). Health: the Chief Consultant (beat them, or finish the strategy first; while they're standing their red pen sends a pinned section back every so often). Technology: the Executive Group. The chiefs are armoured (only every third hit staggers them) and throw question marks / red pens you jump. Enemies flash red just before they swing.

## Doors and side rooms
Each level (except the finale) has two doors. Stand at one against the back wall and hold UP for a moment to fade into a small side room (new look, a title, presents for points, a weapon and a mince pie). Hold UP at the EXIT door to return exactly where you left. The street is paused while you're inside, and doors don't work during a fight. Doors are listed per level in `doors: [...]` in `src/levels/*.js`; `src/entities/rooms.js` does the rest.

## Input robustness
The on-screen stick and buttons only count as held while their finger is genuinely still down (checked every frame), and everything is released if the window loses focus or the pointer leaves the screen, so a missed touch-end can no longer leave you walking in one direction.

## Publishing on GitHub Pages (so anyone can play on their phone)
1. Create a new **public** repository on GitHub (Pages is free for public repos), e.g. `strategift-impacked`, with no README.
2. Push this folder to it (`docs/` is git-ignored, so the internal design notes stay private).
3. Repo **Settings > Pages > Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`. Save.
4. After about a minute the game is live at `https://<your-username>.github.io/<repo-name>/`. Send people that link. It's https, so the offline cache switches on by itself.
5. To update the live game later: commit and push; Pages republishes in about a minute. (People's phones pick up the new version on their next online visit.)

## Sound, offline and putting it on a phone
- **Mute:** tap the speaker chip (top right) or press `M`. It's remembered.
- **Offline:** when the game is served over **https** (e.g. Netlify, GitHub Pages, any static host), the first visit stores the game, Phaser and the pixel font on the phone, so it then works with no signal. Open it once at home on Wi-Fi first. (On your own laptop, `?sw=1` turns this on at localhost for testing.)
- **Install:** in the phone browser choose "Add to Home Screen". It then opens fullscreen in landscape with the Christmas icon.
- **Just a laptop in the room:** run `python -m http.server 8765` in this folder and open `http://localhost:8765`.

## Dev shortcuts (for now)
- **Skip a level:** press `N` twice, or tap the yellow `>>` button (top right, next to X) twice. You get that level's clue so the clue count stays sensible. Switch it off for the party with `DEV_SKIP: false` in `src/config.js`.
- **Start at a level:** add `?level=4` (1-8) to the URL, then pick a hero as normal.

## Weapons
Walk over one to pick it up (hands must be free). Attack uses it until it breaks: Spreadsheet, Strategy Scroll, Megaphone (big knockback), Laser Pointer (beam down your lane). Throw it (T / V) for extra damage; it lands on the floor with its remaining uses so you can grab it again.

## Clues
Each level has a clue item (glowing, labelled) you collect to finish it. The seven (listed here in the original order; play order is in Story below): **Retail** a magic wand (solves all our challenges; the car park barrier needs its magic), **Marketing** the wealthy philanthropist's phone number (dropped when you beat the finish-line photographer), **Research** the cure for heart disease (earned by solving the confidence-interval puzzle), **Health** the final strategy, **People** holiday approved, **Technology** a working laptop (dropped by the Executive Group), **Finance** sign-off on the high-level plan (inside the budget cabinet). In the boardroom finale each one is an agenda item, taken in play order.

## Level 3 puzzle
Read the three lab notes (formula, mean, standard error: numbers change every run), work out mean +/- 2 x SE, and stand on the matching answer pad at the ethics committee. Wrong answers get explained (and summon more scientists).

## Level 2 (the marathon)
A full 26.2 miles, with a marker for every mile (HUD shows the mile and the total raised). The crowd chips in £100 a mile and £400 at the line. One sponsor card lies on the road before each of the three sponsor points (if you miss it, a supporter hands it to you). Stand on that sponsor's donor-type mat (Individual / Company / Local Group) and press attack; you can't pass a sponsor point until its card is in. Cross the line, beat the photographer, collect the philanthropist's number. Total: £8,000.

## Story
Level order: **1 People (Pod), 2 Technology, 3 Finance/Risk/Legal, 4 Marketing & Fundraising, 5 Retail, 6 Health, 7 Research, 8 the Executive Group**. That's enablers (people, kit, money), then income, then the mission, then sign-off. You're going round every directorate collecting their section of the strategy, and your Christmas leave starts the minute the Exec signs it off.
A prologue card (with the controls) opens the run. Before each later level a message from the Chief Exec arrives (the running gag: can it be a one-pager?), paid off on the final screen. Each level's intro card has Keith's text, a green THEIR SECTION line (where that directorate is with its bit of the strategy) and a one-line goal. Each LEVEL CLEAR screen has an in-joke debrief, then the strategy's contents page with the sections done so far. The HUD shows STRATEGY n/7. Each level has its own game-over line. All in `PROLOGUE`, `EXEC_PINGS`, `SECTION_NOTES`, `SECTION_TITLES` and `LEVEL_STORY` in `src/data/game-data.js`. Saves remember the level order, so a save from an older order is ignored.
Easter eggs (not part of the story; `src/art/eggs.js`): a Workday advert in the Pod office, the AI strategy bot's screen in Technology, and an MRI scanner in Research (count the feet). Also: crowd placards on the marathon route, a SOFA SO GOOD shop and a VINTED MADE ME MINTED billboard on the high street. The Pod's foes are portal pop-ups (YOUR PASSWORD HAS EXPIRED!) rather than people, so the game doesn't open with a punch-up with colleagues.

## Levels 4-6
- **Health:** poster says WHY, then WHAT, then HOW. Collect the three draft sections and place each in its slot on the whiteboard; a wrong slot summons a red-pen consultant. Consultants rewrite the vision boards as they fight.
- **People (Pod):** sticky notes give the portal's click order (reset password, log in, Time Away, pick dates, submit). A wrong click resets the form. The dashboard mini-boss is immune until the password has been reset; a colleague hints if you're stuck (30s / 60s / 90s).
- **Technology:** four stations, each with an intel board; pick the sender, subject, reason and link for the training phishing lure. Wrong picks are FLAGGED AS SPAM (two filters attack, and the execs get 1 HP tougher each). Boss: the Executive Group, eight execs (four women, four men) in two waves of four, sharing one health bar. Three attack styles: slides to jump (Chair, CMO, CHRO), a report-button bash (CFO, CEO, GC), and a hover blast to step out of (COO, CTO).

## Level 7 (Finance, Risk and Legal)
A dim basement archive. Collect four ledger entries (you can carry all four) and place each on its budget line at the reconciliation desk (A Stationery, B Travel, C Training, D Software); each match logs that entry's figure. The cabinet's code is the figures in line order A, B, C, D; pick the right one of three candidate codes to open it (wrong ones summon a risk register). Figures and entries change every run. Risk registers multiply when you stand close; drifting legal clauses (fine print) slow you until you void them.

## Level 8 (the Executive Group Meeting, the finale)
One boardroom screen with a long table, the execs, and an agenda board. The agenda has seven items, one per directorate: each is the clue you earned there (Magic Wand, Philanthropist's Number, Cure for Heart Disease, Final Strategy, Holiday Approved, A Working Laptop, High-Level Plan Sign-Off). The Chair calls them in order; an exec raises an objection for each ("What does the wand do?"). Stand on the right answer pad and press attack: the item is stamped APPROVED. The answers are clue-led and often echo earlier levels (e.g. the strategy's shape is Why, What, then How). A wrong answer is an objection: it adds an agenda item and an "Any Other Business" attacker. AOB items keep interrupting (while one is next to you, the attack button really attacks instead of answering), and the agenda also creeps up over time; at 20 items the meeting overruns and you retry. Defeating AOB items defers them. Approve all seven to win.

## Layout
- `src/config.js` - constants, palette, title text (rename here)
- `src/art/` - procedural pixel art (hero poses, parallax layers, props)
- `src/entities/` - `player.js` (state machine + combo), `dummy.js` (training snowman)
- `src/input/controls.js` - keyboard + touch
- `src/scenes/` - boot, title, level (test level; copy as the template for directorate levels)
