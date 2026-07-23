# Dashboard Detective

**Case 001: The Vanishing Revenue**

A text-based data analysis detective game. You are a newly hired investigator at the Dashboard Detective Agency. Northstar Outfitters reported a sudden 32% profit drop—executives blame collapsing sales, but the data tells a different story. Read reports, inspect tables, collect evidence, interview a warehouse employee, connect clues on the evidence board, and submit a final deduction.

Inspired by the atmosphere of classic 1990s computer detective games (case files, terminals, typed briefings, and deduction)—with an original cast, company, and story.

## How to run

1. Download or clone this repository.
2. Open `index.html` in a modern web browser (Chrome, Firefox, Safari, or Edge).
3. No install, build step, server, or packages required.

Optional local server (useful for some browser security policies):

```bash
# Python 3
python3 -m http.server 8080

# Then visit http://localhost:8080
```

## File structure

```
├── index.html    # Game structure and screens
├── styles.css    # Retro terminal styling (mobile-first)
├── script.js     # Game logic, state, and save system
└── README.md     # This file
```

## How progress is saved

The game uses `localStorage` under the key `dashboardDetective_case001` to store:

- Current screen and investigation section
- Collected evidence
- Interview questions asked
- Theory connections on the Evidence Board
- Detective notes (auto-saved while typing)
- Case completion and last outcome
- Best score
- Sound preference
- Whether the intro has been seen

Choose **Continue Investigation** on the title screen to resume an in-progress case.

## How to reset progress

- On the title screen, tap **Reset Progress** and confirm. This clears saved investigation data for Case 001 (including best score).
- **Replay Case** after an ending starts a fresh investigation but keeps sound preference and best score.

## Sound

Button and evidence sounds use the Web Audio API. Toggle sound from the title screen or the Investigation Desk toolbar. Preference is saved automatically.

## Publishing with GitHub Pages

1. Push this project to a GitHub repository.
2. Open the repository on GitHub → **Settings** → **Pages**.
3. Under **Build and deployment**, set Source to **Deploy from a branch**.
4. Choose the branch that contains these files (often `main`) and the folder `/` (root).
5. Save. After a minute or two, GitHub will publish the site at:

   `https://<your-username>.github.io/<repository-name>/`

6. Open that URL on a phone or desktop to play.

If the repository is named `<username>.github.io`, the site is available at `https://<username>.github.io/`.

## Accessibility & mobile

- Mobile-first layout down to ~320px width
- Touch targets at least 44px
- Keyboard-usable controls on desktop
- Custom confirmation dialogs (no browser `alert()`)
- `prefers-reduced-motion` support for reduced animation

## License

Original game content created for this project. Not affiliated with any commercial detective game franchise.
