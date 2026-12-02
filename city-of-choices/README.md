# City of Choices — A Day in the Life of a Young Professional

A playable, browser-based 2D workplace-life-skills game built with HTML, CSS and JavaScript. The game uses a custom canvas-drawn city map, keyboard movement, NPC interactions, branching choices, cross-skill consequences, XP, a mission log and a personalised rooftop reflection.

## Storyline: one day, five connected missions

You are a new professional at Northstar Studio. A client presentation is due at 2 PM. The day begins with competing priorities, a broken dashboard, a team disagreement, a difficult client conversation and end-of-day feedback from your team lead, Maya Chen.

1. **The Monday Morning Crunch — Time Management**  
   Plan competing work, agree priorities and assign owners. Your plan affects how much pressure the team faces later.
2. **The Missing Numbers — Problem-Solving**  
   Thabo discovers that a source file changed. You can diagnose and test the fix, pair with him, patch without validation, or blame him. This affects trust and the client conversation.
3. **The Handoff Standoff — Teamwork**  
   Thabo and Lebo disagree about accuracy versus visual quality. You can listen and align the team, choose a side, escalate early, or test a prototype.
4. **A Difficult Conversation — Communication**  
   Client operations manager Amara questions a chart. Earlier data decisions affect what you can honestly say. Your response influences client trust and emotional regulation.
5. **Feedback That Stings — Emotional Intelligence**  
   Maya gives a private debrief. Your response determines whether feedback becomes a practical growth action or a missed opportunity.

The rooftop report reads the actual decisions and live skill scores from the current playthrough. It includes the decision trail, strongest skill, growth edge, actionable recommendation and earned badges. The reflection is generated locally in the browser; no account or server is needed.

## Requirements

- Windows, macOS or Linux
- Visual Studio Code (recommended)
- Node.js 18+ (recommended for Vite's local server)

## Run the game

### Option A — VS Code + Live Server (quick preview)

1. Extract the ZIP.
2. Open the extracted `city-of-choices` folder in VS Code.
3. If you do not have it already, install the **Live Server** extension.
4. Right-click `index.html` and select **Open with Live Server**.

### Option B — Vite (recommended)

1. Install Node.js from https://nodejs.org if it is not installed.
2. Open the `city-of-choices` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local URL Vite prints, usually `http://localhost:5173`.

> Do not double-click `index.html` for the recommended workflow. A local server avoids browser restrictions and more closely matches how the project will run when hosted.

## How to play

- Select **Start your day**.
- Move with **WASD** or the **arrow keys**.
- Walk up to a character marked with a pulsing circle and press **E**.
- Choose one of the responses. Read the consequence and skill impacts, then choose **Continue**.
- Finish all five missions to reach the sunset rooftop reflection.
- Use **Export reflection** to save a text report of the actual decisions and scores.
- Select **Play another day** to reset and try different choices.

## Project structure

```text
city-of-choices/
├── index.html          # App shell, title screen, dashboard and reflection UI
├── package.json        # Vite scripts and project metadata
├── vite.config.js      # Local development server configuration
├── README.md           # Setup and gameplay instructions
├── DESIGN.md           # Storyline, mission design and progress-system notes
└── src/
    ├── main.js         # State, choices, scoring, UI, and reflection generation
    ├── story.js        # Five connected missions and branching choices
    ├── world.js        # Canvas-rendered city, player movement and NPC markers
    └── styles.css      # Visual design and responsive layout
```

## Progress system: how the game remembers

The central `state` object in `src/main.js` is the single source of truth for the current playthrough. It tracks:

- `decisions`: mission ID, selected choice, consequence, skill deltas and XP
- `skills`: a score for each of the five skills
- `relationships`: how the player’s behaviour affects Maya, Thabo, Lebo and Amara
- `flags`: story facts such as whether the data was validated, whether the team agreed on a plan, and whether feedback was accepted
- `xp`, `missionIndex` and event `log`

Each choice updates more than one skill. For example, collaborating on the dashboard improves problem-solving, teamwork and communication at once. Later mission dialogue reads story flags and relationship scores, so earlier choices alter later context. The rooftop reflection calculates the strongest and lowest-scoring skills from the final scores and inserts the exact decision trail into the report.

This prototype keeps state in memory for one playthrough; restarting deliberately begins a fresh day. To preserve progress across browser refreshes in a later iteration, serialize `state` to `localStorage` and restore it at startup.

## Testing checklist

- [ ] Start screen launches the city.
- [ ] WASD and arrow keys move the player.
- [ ] Walking near a pulsing NPC shows the interaction prompt.
- [ ] Pressing E opens that NPC's mission.
- [ ] A selected choice shows feedback and skill deltas.
- [ ] Choices update XP, skill bars and the mission log.
- [ ] Later dialogue reflects earlier decisions.
- [ ] All five missions lead to the rooftop report.
- [ ] Different choices produce different skill scores and recommendations.
- [ ] Export reflection creates a `.txt` report.
- [ ] Play another day resets mission completion and scores.

## Known prototype boundaries

- The city and character art are drawn with Canvas primitives, so the game works without external image downloads or asset licences. A later visual pass can replace these with original sprites and a Tiled map.
- The “ambience” control is a visual UI toggle only; it does not play audio.
- This is a single-player prototype. It does not use a backend, login, or cloud saves.
- Skill values are educational feedback, not a clinical or psychometric assessment.
