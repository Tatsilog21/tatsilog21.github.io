# Blue Hour — a booth for one or two

A browser photo booth. Two, four, six or eight photos, a look, a border, an edit,
then keep it or share it.
The site is a tool with a front door: the front door explains the booth, the
booth takes the pictures, and every screen is a numbered grid rather than a
page of cards.

## Tokens

Everything lives in `src/theme.css`: the palette, the two faces, the label
tracking, the spacing rhythm, and `rounded: 0`, `shadow: none` — this design
has no rounded corner and no drop shadow anywhere. Components use the semantic
classes (`bg-background`, `text-muted-foreground`, `bg-ink`, `text-ink-muted`,
`border-ink-border`, `font-display`, `px-gutter`, `py-section`, `max-w-content`)
and never a literal colour. A tint or a glow is `color-mix` on a token.

**Palette, as roles**

- surface — white (`--background`)
- alternating band — pale blue-grey (`--secondary` / `--muted`, #eef3fb)
- ink — deep navy (`--foreground`, #0b1533)
- muted ink — (#566485), 5.9:1 on white, 5.2:1 on the pale band
- signal — one blue (`--primary`, #1f5eff) for the single action that matters on
each screen, and for one full-bleed band per page
- booth ground — near-black navy (`--ink`, #070d1f) with `--ink-muted` and
  `--ink-border` for text and rules on it; the viewfinder sits on this ground
  so the camera is the strongest thing on the screen
- rules — a hairline (`--border`) on white, ink at hair strength, never a box

One scheme, light, plus the booth's dark ground. No dark mode.

## Type

Inter Tight (display) over Inter (body). Four display steps and two body steps;
hierarchy comes from size, weight and position, never from colour families.
Display tracking −0.035em, leading 0.98. Labels — section numbers, frame
markings, preset IDs — are 11–12px Inter 500, uppercase at 0.08em tracking;
that is the only uppercase on the site and the only place a label is used.

## Grid and rules

Every section is `max-w-content` with `px-gutter`, divided by 1px rules. Text is
flush left, ragged right, never centred. Sections are numbered `01 02 03` in a
narrow left column with the content in the remaining nine.

## Components

- **Button** is a rectangle: `bg-primary` for the one action, a 1px ink outline
  for the second, plain text with an arrow for the third.
- **No cards.** Information sits in grid cells divided by rules.
- **The contact strip** is the signature: four frames in a row on a navy plate,
  each cell carrying its frame number printed in the top margin like film edge
  markings, the ink frame filling as shots are taken. Built in `Strip.tsx`, it
  appears on the home page, on `/booth`, and as each gallery thumbnail.
- **The preset swatch** is the same plate with the look's tone applied through a
  CSS filter, so a look is previewed without a photograph.

## Motion

Subtle, one baseline of 180ms. `Reveal` and `Stagger` on blocks below the first
screen, `CountUp` on the gallery's counts, nothing on the viewfinder, the
preset strip or any control. The countdown is a state change, not an animation.

## Imagery

Type, rules and the product itself drawn in code: the contact strip, the
viewfinder, the preset swatches, the saved-session tiles. No stock photography;
the photographs a visitor sees are the ones they took.

## Looks, borders and the editor

- **Looks** are CSS filter chains in `src/content/business.ts` (`presets`). Add
  one by adding an entry there, adding its id to `PresetId` in `src/lib/booth.ts`
  and a tone for the demo frame in `DemoFrame.tsx`.
- **Borders** are `frameStyles` in the same file: a colour (or a top-to-bottom
  gradient), an ink, a hairline colour and an optional pattern (film, dots,
  hearts, stars). Add one by adding an entry and its id to `FrameStyleId`.
- **Strip size** is `stripSizes` (2, 4, 6, 8). Up to four photos make one tall
  strip; six and eight make two columns (`finalCols` in `src/lib/looks.ts`).
- **The editor** (`/edit/:id`) changes a saved strip: the look, brightness and
  contrast of each photo, emoji and text stickers, the border and the title. It
  saves to this browser as you go. The on-screen strip and the downloaded PNG
  are drawn by the same rules (`Strip.tsx` and `renderStripPng` in `compose.ts`).
