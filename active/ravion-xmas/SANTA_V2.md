# Santa's Inbox — v2 (25 Dec 2026)

## What was wrong with v1 (Dhruvin's notes, analysed)

| Problem | Why it broke the story | v2 fix |
|---|---|---|
| The agent was a wood-and-brass CRT console firing amber beams | Read as a steampunk magic box, not as an AI agent. Viewers couldn't map it to anything they'd use. | A modern AI device (black glass, silver frame, ice-blue light), visibly out of place in the old wooden room. It shows its plan step by step, like a real agent. |
| The agent "did magic" | Agents don't do magic. They use tools. | The agent switches on the workshop's own machines (conveyors, pneumatic tubes, chutes). **Ice-blue = the agent at work**, so every machine it controls lights up blue. |
| Elf tangled in the map strings | Had nothing to do with the agent and confused the logic. | Cut. The overwhelm is Santa's alone, plus the maths: 2 billion letters ÷ 12 hours = 46,296 letters every second. |
| Only 4 countries (chips) + 5 sacks | Felt small. The whole point is scale. | All 195 countries, three times over: a hall of endless sacks, a full on-screen sort of every country with real numbers, and a midnight route through every country. |

## Story logic (problem → delegate → agent uses tools → scale → plan → result)

| # | Beat | Shot | Notes |
|---|---|---|---|
| 1 | 6 PM, Dec 24: the letter avalanche | a01 (Veo) | hook card "Dec 24 · 6:00 PM / 2,000,000,000 letters" |
| 2 | Manual: Santa squints at one letter. "I'll never make it." | a02 (Veo) | maths card: 46,296 letters every second |
| 3 | He asks the agent: "Can you sort these by country?" | a03 (Veo) | orb ripples as it listens |
| 4 | The agent plans | screen insert (c02 + UI) | ✓ Read 2,000,878,355 letters / ✓ Find each country / ⟳ Sort into 195 sacks / ○ Plan the route |
| 5 | The agent acts through the machines | a04 (Veo) | tube lamps turn blue, conveyor runs, letters sucked into tubes |
| 6 | Scale: the sorting hall | a05 (Veo) | hundreds of sacks to the horizon |
| 7 | Every country, by name | grid (Remotion) | 195 sacks fill, real World Bank 0–14 counts, 195/195 ✓ |
| 8 | Santa walks the aisle | a06 (Veo) | tags JAPAN, KENYA, BRAZIL, INDIA ... |
| 9 | "Where do I start?" | a07 (Veo) | |
| 10 | "Kiribati. Midnight hits there first." | screen insert | |
| 11 | Route: midnight sweeps west through all 195 | map (Remotion) | real capital coordinates; dots light in midnight order |
| 12 | Sleigh launches | s08 (v1, reused) | counter Delivered 195/195 |
| 13 | "Ha, that's it!" by the fire, agent glowing calm | a09 (Veo) | |
| 14 | End card: "Even Santa needed an AI agent." | Remotion | Comment SANTA |

Target length: about 60–65 s.

## Data (real, proof-backed)
- `santa/v2/data/countries195.json`: the 193 UN members plus 2 observer states (Holy See, Palestine).
- Children aged 0–14 come from World Bank WDI `SP.POP.0014.TO`, latest year. Total: **2,000,878,355**. The Holy See has no figure, so it shows "<1K".
- Midnight order uses each capital's longitude ÷ 15, with true December offsets for Kiribati (+14) and for Samoa, Tonga and New Zealand (+13). It's a stylised route, ordered by capitals.
