# Design Brief — City of Choices

## Design promise
**A day that remembers.** The player does not take five isolated quizzes. They make connected workplace decisions, experience consequences, then see a personal account of the professional habits their choices revealed.

## Story arc
The player joins Northstar Studio as a new professional on a day when a client presentation is due. Maya Chen, the team lead, is trying to deliver a reliable presentation without burning out the team. Thabo Mokoena owns the data; Lebo Dlamini owns the design; Amara Patel represents the client.

The work problem evolves across the day:
- Morning: decide what matters and who owns it.
- Late morning: the data source changes and the dashboard breaks.
- Midday: the data and design teammates disagree about the handoff.
- Afternoon: the client challenges a chart and needs a trustworthy answer.
- Late afternoon: the manager offers feedback on how the player worked under pressure.
- Sunset: the player reaches the rooftop and reviews the evidence from their own decisions.

## Mission connections
| Mission | Primary skill | Connected skills | Story consequence |
|---|---|---|---|
| Monday Morning Crunch | Time Management | Teamwork, Communication, Problem-Solving | Priority and workload flags shape pressure in the data incident |
| Missing Numbers | Problem-Solving | Communication, Emotional Intelligence, Teamwork | Validation and blame flags change client context and teammate relationships |
| Handoff Standoff | Teamwork | Communication, Emotional Intelligence, Time Management | Team agreement/prototype flags represent how the conflict was resolved |
| Difficult Conversation | Communication | Emotional Intelligence, Problem-Solving | Client trust and honesty shape the relationship record |
| Feedback That Stings | Emotional Intelligence | Communication, Accountability, Time Management | Feedback acceptance becomes a concrete next-day action |

## Characters
- **Player / New Professional:** the point of view character. They are not defined by a single mistake; they can recover and improve.
- **Maya Chen / Team Lead:** calm, direct and invested in helping the player succeed.
- **Thabo Mokoena / Data Analyst:** technically strong, under pressure when data changes unexpectedly.
- **Lebo Dlamini / Designer:** creative and protective of presentation quality.
- **Amara Patel / Client Operations Manager:** precise and accountable to her own stakeholders.

## Progress model
Initial skill scores are 35/100 to represent an untested baseline. Choices change several scores at once, usually in the range of -9 to +12. The system clamps scores to 0–100. XP rewards are separate from skill evidence: XP recognises forward movement through the story, while skill scores reflect the behaviour chosen. Relationship values and story flags affect later dialogue. The final report is based on the current playthrough's saved-in-memory decision objects, not a random reflection.

## Rooftop experience
The visual mood shifts from a cool blue-green city to a warm sunset. The report is deliberately quiet and spacious after the interactive workday. It contains:
1. A summary of the day and the count of constructive choices.
2. Behaviour themes assembled from actual skill scores.
3. The player's exact decision trail and consequences.
4. Highest-scoring skill and lowest-scoring growth area.
5. A practical recommendation for the next day.
6. Badges earned by meeting skill thresholds.

## Visual direction
- **Palette:** midnight navy, deep teal, warm coral, pale cream and sunset gold.
- **Typography:** Space Grotesk for display headings; DM Sans for body copy.
- **Visual language:** editorial dashboard, soft-glow markers, city blocks, subtle grid, clean skill meters and a warm rooftop epilogue.
- **Accessibility:** keyboard navigation is central; buttons have visible hover states, text remains readable, and responsive layouts support smaller screens.

## Suggested next improvements
1. Save and restore progress using `localStorage`.
2. Replace abstract canvas buildings with a Tiled map and licensed sprite assets.
3. Add a real ambient soundtrack with a mute toggle.
4. Add an optional “why did this change?” skill-score breakdown.
5. Add facilitator mode to review the decision trail and team presentation evidence.
