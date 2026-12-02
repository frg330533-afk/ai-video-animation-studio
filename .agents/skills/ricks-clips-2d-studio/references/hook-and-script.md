# Pillar 2: Viral Hook & 6-Beat Story Formula

## The Paradox-First Hook Rule (Seconds 0.0 – 5.5)

Never open with greetings, channel names, or slow throat-clearing (*"Hôm nay mình sẽ kể..."*). Drop the viewer straight into a **concrete, fact-checked paradox** in sentence 1:

- **Template**: `"[Year/Place], [clear baseline fact]… nhưng [impossible-sounding contradiction]."`
- **Example**: *"Năm 1866, một đội quân 80 người ra trận, nhưng lúc về lại thành 81 người."*
- **Visual Hook**: Put the numeric/visual baseline on screen by `t = 2.0s`, then flip/crack it into the contradiction by `t = 4.5–5.5s` with a camera glide + expression change + sound pop/record scratch.

## The 6-Beat Rick's Clips Narrative Arc (35 – 55 seconds)

| Beat | Target Share | Purpose | Lighting & Mood |
|---|---|---|---|
| **1. Hook** | 0–14% (~5–6s) | State the paradox clearly & flip the visual | `golden` daylight → snap push-in |
| **2. Setting** | 14–28% (~5–7s) | Ground who/where/when with a miniature info badge | `day` bright sunny establishing |
| **3. Escalation / Dread** | 28–40% (~4–5s) | Show what everyone *expected* (danger, mockery, disaster) | `storm` violet-grey + dramatic flash |
| **4. Blue Shift (`"Nhưng sự thật là..."`)** | 40–52% (~4–6s) | Sudden tonal break to explain what *actually* happened | `blueshift` deep navy `#132248` + spotlight + deadpan stare |
| **5. Visual Twist / Climax** | 52–76% (~8–11s) | Show the funny reality & escalate to the exact moment of surprise | `day` bright → counting/reveal snap-zoom + Vine boom |
| **6. Payoff & Finale** | 76–100% (~8–10s) | Spotlight the culprit/punchline + crisp historic/scientific closer | `golden` spotlight + rubber stamp / loopable closing line |

## Pacing & Comic Pause Rules

- **Speaking pace**: Vietnamese `rate: "+10%"` to `"+13%"` (~3.4–3.8 syllables/s); English `rate: "+8%"` to `"+12%"` (~3.8–4.2 words/s).
- **Split script into short segments in `story.json`** so every punchline gets an explicit `pause_after`:
  - Standard transition pause: `0.22s – 0.30s`
  - Pre-twist tension pause (before `"tám mốt?!"` or `"Nhưng sự thật là..."`): `0.26s – 0.36s`
  - Post-climax laugh/reaction hold: `0.40s – 0.50s`
  - Outro tail: `0.65s – 0.80s`
- Every fact, year, number, and location must be real and verifiable. Humor comes from deadpan contrast and visual gags, never fabricated facts.
