# Santa's Inbox — Christmas film v2 (59 s, vertical)

**Status:** final cut rendered 25 Dec 2026, waiting for Dhruvin's review. Not posted.
**Story:** 2 billion letters arrive on Dec 24. Santa can't sort them by hand. He asks his AI agent, a modern
device on his desk. The agent plans, then switches on the workshop's own machines (ice-blue = the agent at work),
sorts every letter into 195 country sacks, plans a route that follows midnight west from Kiribati, and Santa
delivers to all 195 countries before sunrise. Payoff: "That's it?" End line: "Even Santa needed an AI agent."
Why v2: v1's brass console read as magic, not AI. An unrelated elf gag confused the logic, and only 4 countries were shown.
The full analysis is in `SANTA_V2.md`.

## Cut list (timeline)
| Time (s) | Picture | Dialogue / screen text | Source |
|---|---|---|---|
| 0.0–3.4 | Shot a01 (see prompts below) | — | Veo clip `clips/a01.mp4` (take t1) |
| 3.4–8.2 | Shot a02 (see prompts below) | "I'll never make it." | Veo clip `clips/a02.mp4` (take t1) |
| 8.2–11.6 | Shot a03 (see prompts below) | "Can you sort these by country?" | Veo clip `clips/a03.mp4` (take t1) |
| 11.6–15.4 | Agent screen insert (designed): Santa's ask, then the plan, typed live | ask: "Sort these by country" → Read 2,000,878,355 letters / Find each sender's country / Sort into 195 sacks | `keys/c02.png` + typed UI |
| 15.4–20.4 | Shot a04 (see prompts below) | — | Veo clip `clips/a04.mp4` (take t2) |
| 20.4–25.4 | Shot a05 (see prompts below) | — | Veo clip `clips/a05.mp4` (take t2) |
| 25.4–31.4 | All 195 country sacks fill (designed). Opens close on United States / UK / Canada, Christian-majority countries first, pulls back to all 195 | counter 0→195 · 2,000,878,355 letters | `data/countries195.json` |
| 31.4–35.4 | Shot a06 (see prompts below) | — | Veo clip `clips/a06.mp4` (take t1) |
| 35.4–37.8 | Shot a07 (see prompts below) | "Where do I start?" | Veo clip `clips/a07.mp4` (take t1) |
| 37.8–40.8 | Agent screen insert (designed): Santa's ask, then the answer | ask: "Where do I start?" → Kiribati. / Midnight hits there first. | `keys/c02.png` + typed UI |
| 40.8–47.3 | Route map (designed): midnight sweeps west from Kiribati, all 195 capitals light up | counter 0→195 · "Midnight now in …" | `data/countries195.json`, `data/land.json` |
| 47.3–52.3 | Sleigh launches off the roof into the aurora (v1 shot s08, reused) | — | Veo clip `clips/s08.mp4` |
| 52.3–54.7 | Shot a09 (see prompts below) | "That's it?" | Veo clip `clips/a09.mp4` (take t2) |
| 54.7–59.0 | End card | Even Santa needed an AI agent. · Ravion Lab · Comment SANTA · We'll show you what an agent would sort in your inbox. | Ledger white |

## Captions
- 0.2 s, 3.1 s: **Dec 24 · 6:00 PM / 2,000,000,000 letters** (Ledger card, top)
- 3.7 s, 4.3 s: **Sorting by hand / 46,317 letters / every second till dawn** (Ledger card, bottom). 2,000,878,355 ÷ 43,200 s = 46,317
- 47.8 s, 4.4 s: **Delivered 195/195 ✓ before sunrise** (Ledger counter card, top)

## Sound
- Dialogue and effects come from the Veo clips (kept). Music ducks to 45% under dialogue shots.
- Music (Lyria 2): `music/chaos.mp3` 0–12 s → `music/agent.mp3` 11.6–41.4 s → `music/finale.mp3` 40.8 s–end, crossfaded.
- SFX: a key click when Santa's ask appears and a soft AI ding when the agent starts answering, on both screen inserts.
- Master at -14 LUFS.

## Data (real)
- Letters = children aged 0–14 per country, World Bank WDI `SP.POP.0014.TO`, latest year. Total across 195 countries: **2,000,878,355**.
- 195 = 193 UN members + 2 observer states. The Holy See has no figure, so it shows "<1K".
- Midnight order uses capital longitude ÷ 15, plus real December offsets for Kiribati (+14) and for Samoa, Tonga and New Zealand (+13).

## Shot prompts (exact, as generated)
Character and set references are in `refs/`. Image 1 is always the character sheet. Veo prompts call him "the white-bearded
man" where a hat kept appearing.

### a01 (4 s video; reference: room)

**Keyframe (Gemini 3 Pro Image, 9:16):** High-angle shot looking down at the desk: Santa sits at his desk looking up in alarm with his arms half raised, as a towering, leaning wall of thousands of colourful letters and envelopes looms over him, a split second before it topples. The AI agent device sits on the corner of the desk, dark and asleep with a tiny ice-blue dot. Dramatic and funny.

**Video (Veo 3.1 standard, 1080p, audio on):** Continuity: The white-bearded man has bare, soft white hair and wears NO hat at any moment, and NO gloves (bare hands), exactly as in the first frame. The towering pile of letters topples and avalanches onto the white-bearded man, burying him up to his beard in envelopes; letters flutter through the air and settle. High angle with a small camera shake on impact. Sound: a big whoosh and rustle of paper, a muffled surprised 'oof', paper settling. Stylized 3D animated feature film look. No background music (the score is added later). No subtitles, no captions, no on-screen text.

### a02 (6 s video; reference: room)

**Keyframe (Gemini 3 Pro Image, 9:16):** CLOSE-UP framed from mid-chest up (no desk legs, no floor, no wide view of the room): Santa is buried up to his chest in a mountain of colourful letters that fills the bottom of the frame. Glasses crooked, one envelope stuck in his beard, he squints at a single letter held up close to his face in his right hand. Behind him, soft-focus and large in frame, the round wall clock with its hands at six o'clock. Camera close, slightly low, three-quarter angle. Overwhelmed but funny.

**Video (Veo 3.1 standard, 1080p, audio on):** Continuity: Santa has bare, soft white hair and wears NO hat at any moment, and NO gloves (bare hands), exactly as in the first frame. Santa squints at the letter, then looks up at the wall clock; his shoulders drop and he sighs. Santa says in a deep, warm, slightly gravelly older man's voice: "I'll never make it." Slow push-in. Sound: rustling paper, a loud ticking clock. Stylized 3D animated feature film look. No background music (the score is added later). No subtitles, no captions, no on-screen text.

### a03 (6 s video; reference: device)

**Keyframe (Gemini 3 Pro Image, 9:16):** MEDIUM CLOSE SHOT, camera about one metre from Santa, framed from his belt up: Santa sits at his oak desk in his cosy wooden mailroom (warm lamplight, brass pipes and a round clock soft-focus behind him, letters piled on the desk around him) and leans towards the AI agent device, which stands on the desk in the right foreground, turned three-quarters towards camera so its glowing ice-blue orb is visible on its black glass screen. Santa's face and round glasses are lit cool ice-blue on the side facing the screen and warm lamplight on the other side. Hopeful, a little desperate, about to ask it something.

**Video (Veo 3.1 standard, 1080p, audio on):** Continuity: Santa has bare, soft white hair and wears NO hat at any moment, and NO gloves (bare hands), exactly as in the first frame. Santa leans in towards the device and says in a deep, warm, slightly gravelly older man's voice: "Can you sort these by country?" The ice-blue orb on the screen ripples and pulses in time with his words, as if listening, then glows brighter. Sound: a soft rising electronic chime, a gentle hum. Stylized 3D animated feature film look. No background music (the score is added later). No subtitles, no captions, no on-screen text.

### a04 (8 s video; reference: room)

**Keyframe (Gemini 3 Pro Image, 9:16):** Wide shot of the mailroom from a low angle: the AI agent device on the desk glows bright ice-blue, and the old mail machines have switched themselves on: every indicator lamp on the wall of brass pneumatic tubes glows ice-blue, and the wooden conveyor belt is running, carrying a thick river of letters from the piles up into the tube mouths, letters flying up into the tubes. Santa stands beside the desk (not sitting), stepping back in surprise with his arms out. Warm wood and lamplight with cool ice-blue accents.

**Video (Veo 3.1 standard, 1080p, audio on):** Continuity: The white-bearded man has bare, soft white hair and wears NO hat at any moment, and NO gloves (bare hands), exactly as in the first frame. The machines come alive: the tube lamps blink on one after another in ice-blue, the conveyor belt rolls faster and faster, letters stream off the piles onto the belt and get sucked up into the tubes with a whoosh; the white-bearded man turns around, amazed, as letters fly past him. Slow push-in. Sound: machines whirring to life, clicks, pneumatic whooshes, a storm of fluttering paper, a soft electronic hum. Stylized 3D animated feature film look. No background music (the score is added later). No subtitles, no captions, no on-screen text.

### a05 (8 s video; reference: sheet)

**Keyframe (Gemini 3 Pro Image, 9:16):** Epic extreme wide establishing shot from high above: a vast cathedral-like wooden sorting hall beneath Santa's workshop, so big that its far end fades into warm golden haze. Hundreds and hundreds of bulging burlap sacks stand in long, perfectly straight rows that run to the horizon, each sack under its own brass chute, each with a small glowing ice-blue tag. Glowing streams of letters pour down from the chutes into the sacks like rivers of light; conveyor belts with ice-blue indicator lights weave between the rows. Tiny in the centre aisle, Santa in his red coat looks up in awe. Tall arched windows with falling snow. Warm golden light with cool blue accents. Majestic, breathtaking scale.

**Video (Veo 3.1 standard, 1080p, audio on):** Letters pour from hundreds of chutes into hundreds of sacks, which plump up; the conveyor belts run; a slow, majestic crane-down camera move toward the tiny white-bearded figure in the aisle. Sound: a vast echoing hall, an ocean of fluttering paper, a distant machine hum, soft chimes. Stylized 3D animated feature film look. No background music (the score is added later). No subtitles, no captions, no on-screen text.

### a06 (6 s video; reference: hall)

**Keyframe (Gemini 3 Pro Image, 9:16):** Medium-wide shot at eye level inside the same sorting hall: Santa walks towards camera down a long aisle between two rows of bulging burlap sacks that stretch far into the distance. Each sack has a large rectangular tag hanging at its neck, glowing ice-blue with bold white capital letters. The nearest tags read, left row from front to back: JAPAN, KENYA, BRAZIL, NORWAY; right row from front to back: INDIA, PERU, EGYPT, CANADA. Tags further away blur into the distance. Letters drop from brass chutes into the sacks. Santa laughs in disbelief, one hand patting the JAPAN sack.

**Video (Veo 3.1 standard, 1080p, audio on):** Continuity: The white-bearded man has bare, soft white hair and wears NO hat at any moment, and NO gloves (bare hands), exactly as in the first frame. The white-bearded man walks slowly down the aisle, patting the bulging sacks and laughing in disbelief as letters keep dropping into them; slow tracking shot backwards. Keep every tag word exactly as it is. Sound: fluttering paper, a soft echo, a warm hearty chuckle. Stylized 3D animated feature film look. No background music (the score is added later). No subtitles, no captions, no on-screen text.

### a07 (4 s video; reference: room)

**Keyframe (Gemini 3 Pro Image, 9:16):** Close-up of Santa back at his desk, now clear of letters: his face lit by the cool ice-blue glow of the AI agent device's screen on one side and by warm lamplight on the other, the blue light reflected in his round glasses, eyebrows raised, curious and hopeful. The edge of the device's silver frame in the soft-focus foreground.

**Video (Veo 3.1 standard, 1080p, audio on):** Continuity: Santa has bare, soft white hair and wears NO hat at any moment, and NO gloves (bare hands), exactly as in the first frame. Santa leans closer to the screen and says in a deep, warm, slightly gravelly older man's voice: "Where do I start?" The blue light flickers gently across his face. Slight push-in. Sound: a soft electronic hum. Stylized 3D animated feature film look. No background music (the score is added later). No subtitles, no captions, no on-screen text.

### a09 (6 s video; reference: room)

**Keyframe (Gemini 3 Pro Image, 9:16):** Cosy wide shot: the same mailroom, now empty and tidy, at dawn, one lamp on. Santa sits happily slumped in a red armchair by a small fire holding a mug of cocoa; a sleepy reindeer is curled up on the rug at his feet. On the desk behind him the AI agent device glows a calm, soft ice-blue. The round window shows soft dawn light and snow. Peaceful relief.

**Video (Veo 3.1 standard, 1080p, audio on):** Continuity: Santa has bare, soft white hair and wears NO hat at any moment, and NO gloves (bare hands), exactly as in the first frame. Santa lowers his mug of cocoa, looks around the empty, tidy room in amused disbelief, then says slowly and clearly in a deep, warm, slightly gravelly older man's voice, with a smile: "That's it?" He chuckles softly. The reindeer keeps sleeping peacefully. Slow pull-back. Sound: a crackling fire, the soft chuckle. Stylized 3D animated feature film look. No background music (the score is added later). No subtitles, no captions, no on-screen text.

### c02 (still only; reference: room)

**Keyframe (Gemini 3 Pro Image, 9:16):** Extreme close-up, perfectly front-on, of the AI agent device's screen: the glossy black glass screen fills the middle of the frame, centred and straight, framed by its thin brushed-silver aluminium bezel, with the thin glowing ice-blue light strip along its bottom edge. The screen itself is completely blank, a deep black-navy glass with a faint soft reflection of warm lamplight. Behind it, soft-focus, the warm wooden mailroom.


