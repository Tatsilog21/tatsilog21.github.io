# Site

Built with Giga. React 19, TypeScript, Tailwind CSS v4 and React Router, with
shadcn-style components on Radix.

```sh
pnpm install
pnpm dev     # http://localhost:5173
pnpm build   # typecheck, then dist/
```

## Layout

| Path                      | What it is                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `src/routes.tsx`          | The route table. Add a page here.                                                              |
| `src/pages/`              | One file per page. Each renders one `<h1>` and a `<Seo>`.                                      |
| `src/components/ui/`      | Lightly styled primitives built on Radix.                                                      |
| `src/components/motion/`  | Ready-made motion (Reveal, Marquee, CountUp…): visible at rest, reduced-motion safe. Place it. |
| `src/components/site/`    | The site kit: `SiteHeader` (folds into a menu on a phone), `MailtoForm`, `Copyright`.          |
| `src/content/business.ts` | The booth's looks, borders, strip sizes, and the business's facts (hours, address, phone).    |
| `src/lib/looks.ts`        | How a photo, a sticker and a border are drawn, shared by the screen and the PNG export.        |
| `src/pages/Edit.tsx`      | The editor: per-photo look, stickers, text, border, download.                                  |
| `src/theme.css`           | Every colour, face, radius and spacing token.                                                  |
| `src/index.css`           | Imports Tailwind and the theme, and sets the base layer.                                       |
| `DESIGN.md`               | The site's art direction, in words.                                                            |

`src/main.tsx`, `src/giga/`, `index.html` and the build configuration are
managed by Giga so the site keeps building and publishing. Everything else under
`src/` and `public/` is yours to edit.

## Pairing (online)

`/pair` connects two browsers with WebRTC through [PeerJS](https://peerjs.com).
One person creates a booth and gets a six-character code; the other opens the
link (or types the code) and joins. Live video and photos go directly between
the two browsers. Only the connection handshake touches PeerJS's free public
broker.

- Needs `pnpm install` (adds `peerjs`).
- The camera only works on **https://** pages or **http://localhost**. Open the
  site that way on both devices, in its own tab (not inside an iframe).
- Some networks (certain mobile carriers, corporate Wi-Fi) can't connect
  directly and rely on a relay (TURN) server. The default list in
  `src/lib/pairing.ts` includes PeerJS's public relay; for dependable results in
  production, run your own PeerServer / TURN and set `PEER_SERVER` and
  `ICE_SERVERS` there.
