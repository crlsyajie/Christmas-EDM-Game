# Holiday Hunt (Tuncarp Christmas mini-game)

A ~20-second, single-file, 2D pixel game for Tuncarp's clients. It runs on phone and desktop, and all its art and music are generated in code (no asset files).

**Story:** You start at the snow machine, where Dex tells his fake-snow joke and sends you to the front of the office. There Rio explains: Someone typed "wrap the thank-you gifts for {client}" into Workroom. It made five presents, and the presents grew legs. Walk into them around town (no stopping to talk) and bring them to the plaza tree before midnight. The townsfolk still have optional lines if you talk to them. Each present is a thank-you: trust, patience, feedback, support, big ideas. The game ends on a personal letter from Tuncarp.

## Links per company (no typing needed)
**Live:** https://tuncarp-mighty-holiday-action.netlify.app (Netlify, free plan, auto-deploys every push to `main`; `netlify.toml` publishes only the game, `_redirects` and the email images). Example: https://tuncarp-holiday-greeting.netlify.app/aldar

Each company gets its own link, and the home screen shows their name as a banner. There is no text box any more.
Send `https://<your-domain>/<link>`:

| Company | Link |
|---|---|
| Aldar | `/aldar` |
| Wasl | `/wasl` |
| Publicis PH | `/publicis-ph` |
| Publicis Japan | `/publicis-japan` |
| Valtech SG | `/valtech-sg` |
| Valtech UAE | `/valtech-uae` |
| Moonjar | `/moonjar` |
| Tribal Experience | `/tribal-experience` |
| Roosterpunk | `/roosterpunk` |
| Metropolis | `/metropolis` |
| Mission+ | `/mission-plus` |
| This is Definition | `/this-is-definition` |
| Omnicom | `/omnicom` |
| Battenhall | `/battenhall` |
| BoniPrime | `/boniprime` |
| Loft Spaces | `/loft-spaces` |
| A&R Biz | `/ar-biz` |
| Waystone | `/waystone` |
| Yumami PH | `/yumami-ph` |
| Fore Management | `/fore-management` |
| Hyrewise | `/hyrewise` |
| We are Boutique | `/we-are-boutique` |
| SJ (Surbana Jurong) | `/sj` |
| Engine Service Design | `/engine-service-design` |
| Imerza | `/imerza` |

- Capitals and spacing don't matter (`/Aldar`, `/aldar`, `/publicisjapan` all work). A name that isn't on the list still works: `/koi-bank` shows "Koi Bank".
- The bare address `/` plays a generic version with no company name.
- **Hosting:** host the game at the root of a domain or subdomain (e.g. `holidays.tuncarp.com/aldar`). Netlify reads `_redirects` and Vercel reads `vercel.json`, so company links work there with no extra setup. On a host without rewrites (S3, GitHub Pages), use `/?for=aldar` or `/#aldar` instead, which work anywhere.
- Locally: `node serve.cjs`, then open http://localhost:8765/aldar.

## Email (EDM)
Email apps (Gmail, Outlook, Yahoo, Apple Mail) block scripts, so the game can't run inside the email. The email is the invitation: a looping GIF of the HAPPY HOLIDAYS greeting and a **Play your holiday gift** button, both linking to the client's own route.

- `edm/template.html`: the email (600px, table layout, Outlook-safe VML button, phone layout, dark design, Alegreya Sans with a Trebuchet fallback where web fonts are blocked). Placeholders: `{{CLIENT_NAME}}`, `{{PLAY_URL}}`, `{{ASSET_BASE}}`.
- `edm/hero.gif`: 600×338, about 3 seconds, 833 KB. The first frame is the full greeting, so Outlook on Windows (which shows only the first frame) still gets a finished image.
- `edm/tuncarp-logo.png`: the logo as a PNG (email apps don't show SVG).
- **Build the 19 emails:** `python3 edm/build.py --base https://<where-the-game-is-hosted>`. It writes `edm/out/<slug>.html` (one email per client) and `edm/out/links.csv` (client, link, subject, preview text) for mail-merge tools. `edm/out/` is not committed; rebuild it after choosing the host.
- The GIF and logo load from `<host>/edm/`, so publish the `edm` folder with the game.
- Before sending, send a test to yourself in Gmail and Outlook (or use Litmus / Email on Acid).

## One site for all clients (old: typed name)
Every client gets the same link. The title screen asks for the company name, and the game won't start without one. That name goes into Rio's lines and into the letter ("Dear Koi Bank,"). The browser remembers it for replays.

- **Client list (optional):** fill `const CLIENTS=[]` near the top of the script with the 17 names, spelled the way they should appear. Names typed with different capitals or spacing are corrected to that spelling, and the list shows as suggestions. Names not on the list still work.
  Note: the suggestions let every visitor see all 17 client names. Leave the list empty if that's a problem.
- **Pre-filled name (optional):** `?for=Koi%20Bank` fills the field in advance. The client still presses Start.

## Run locally
`node serve.cjs` → http://localhost:8765 (Python is not installed on this Mac).

## Hosting
Any static host works (Netlify, Vercel, S3, Tuncarp's own site). Upload `index.html` (the whole game), `_redirects` / `vercel.json` (company links) and the `edm` folder (the email's GIF and logo). Fonts load from Google Fonts with system fallbacks.

## Map
- Plaza + big tree (centre), Tuncarp office (north), where Rio gives the brief
- Gift 1 TRUST: Tita Ning's bibingka stall (west market)
- Gift 2 PATIENCE: on Mang Oscar's fishing line (east pond)
- Gift 3 FEEDBACK: under Biscuit the dog (south houses)
- Gift 4 SUPPORT: Ben's pillow at the jeep stop (south-east). "Clearly, I'm very supportive."
- Gift 5 BIG IDEAS: at the videoke with Lola Pining (north-west)
- Start: in front of Dex at the snow machine (east). Dex sends you to the office front; reaching it triggers Rio's brief
- Flavour: the office cat

## Co-branded sign
These clients get a **TUNCARP × [their logo]** office sign when their name is typed (any capitals):

| Typed name contains | Sign |
|---|---|
| wasl | WASL, glowing white |
| aldar | ALDAR mark, glowing white (outer frame dropped) |
| publicis japan / publicis groupe japan / PGJ | Publicis Groupe Japan, gold lion + white text |
| jimenez / PJB | Publicis Jimenez Basic, red wordmark + white lion |
| coachhub / coach hub | CoachHub, indigo |

Just "Publicis" matches neither Publicis office. Each logo becomes neon like the Tuncarp letters: black and grey parts glow white, coloured parts glow in their own brand colour. Spacing on the sign is the same for every logo. The logos are embedded in index.html (originals in assets/). To add a client, add an entry to PARTNERS in the script.

## Pace, text and sound (2026-11-12)
- **About 20 seconds.** A direct run takes ~19 s from Start to the tree, reading every line (timed on a simulated 60 fps clock). Walk speed is 140, gifts catch within 20 px (Oscar's dangling gift within 36 px).
- **Large text for big screens.** Dialogue scales up to 36 px, the HUD, toast, title screen and letter scale with the window, and floating gift labels draw at 2x.
- **Voices:** cute babble, one sung vowel per letter group, pitched per character (`sfx.babble`). Synthesised in code.
- **Music:** "Deck the Halls" (traditional carol, public domain) arranged in code as a music box with sleigh bells, 120 BPM, 32-second loop.

## Voice acting (ElevenLabs)
Every spoken line can be voiced. Until clips are added, characters babble instead.

1. Copy `vo/.env.example` to `vo/.env` and paste the ElevenLabs API key after `ELEVENLABS_API_KEY=`. The key stays on this Mac and is never put in the game.
2. Optional: `node vo/generate.mjs --voices` lists the account's voices and who gets which. Change casting in `vo/cast.json` (a `voice_id` forces a voice, for example a Filipino one from the Voice Library).
3. `node vo/generate.mjs` records the missing lines and embeds them in `index.html` (about 1 MB). It only re-records lines that changed. `--redo dex` re-records one character.

- 30 lines, about 1,700 characters. The dog and cat keep their sound effects.
- Lines with the client's name or a count on screen are recorded without it (the `vo` text in `L(who, text, vo)`), so one recording works for every client.
- While someone speaks, the carol ducks and the typewriter follows the voice. `node vo/embed.mjs --clear` removes all clips.
- Client-facing use needs a paid ElevenLabs plan; the free plan doesn't include a commercial licence.

## Cast, portraits and voices (2026-11-12)
- **Chris** is the hero: short dark hair, full beard, navy tee. In dialogue his portrait wears a Christmas elf hat. He has no spoken lines; Rio gives the closing thank-you.
- **Gift-get moment:** Chris raises both arms with the gift overhead in a glowing bubble, with light rays and sparkles, for about a second.
- **Townsfolk** (no longer Filipino-coded): Nora (cocoa stand), Gus (fisherman), Milo and Biscuit, Ben (night-jeep driver), Grandma Pearl (karaoke). Signs read COCOA, KARAOKE and JEEP STOP.
- **Dialogue:** a large pixel-art portrait of each speaker stands beside the box, with a name plate and a short title ("Head of Snow", "Karaoke Legend"). Every character has one, including the gifts, Biscuit and the cat.
- **Voices:** 31 lines recorded on ElevenLabs v3. Each line has one delivery cue (an inline audio tag), and no ellipsis pauses. Each character's brief and every directed line are in `vo/cast.json`; edit a line there and re-run `node vo/generate.mjs`.
- **Direction:** `vo/VO_DIRECTION.md` is the voice-over script. It covers who each character is, and each line's situation, intent and the performed take sent to ElevenLabs. Clips are not time-stretched; only dead pauses longer than 0.25 s are trimmed.
  | Character | Voice |
  |---|---|
  | Crystal | Irene (friendly, expressive) |
  | Dex | Asher |
  | Nora | Hazel |
  | Gus | Grandpa Spuds Oxley |
  | Milo | Mina |
  | Ben | Hugo |
  | Grandma Pearl | Grandma Sela Tanda |
  | The gifts | Bea |
- **Sound effects:** 8 ElevenLabs effects (`vo/sfx.json`, `node vo/sfx.mjs`).
- **Light-bulb sign:** at the finale the lights spell each gift's word, then THANK YOU!, then MERRY CHRISTMAS.
- **Length:** about 45 s on a direct route, listening to every voiced line (it was ~23 s before voices and gift-get poses).

## Latest additions
- **Crystal** replaces Rio as Chris's coworker (long auburn hair with side-swept bangs, orange Tuncarp hoodie). Her character id in code is still `rio`.
- **Niko**, Chris's rust-brown doberman, trots right behind him (the gifts line up behind Niko). Every 6–13 s while you play he gives a deep woof with a little "ARF!" over his head (`nico` effect in `vo/sfx.json`).
- **Beach:** the south edge of the map is now sand with palms and a bangka (outrigger boat), then the sea, with foam rolling in along the shore.
- **Numbers** (clock, gift counts, 2027 in the letter) use the VT323 font, which has clearer digits than Pixelify Sans.
- **Footsteps:** about 4 per second, quieter and shorter.

## Voice (latest)
- **Recorded voice-over removed.** Characters speak in a cute "meep" babble synthesised in code: a soft tone opens from a muffled "m" into a bright "ee" with a small pitch bounce. Each character keeps their own register, and the letters pick pentatonic notes, so each line always chatters the same tune. The ElevenLabs scripts in vo/ are kept; run node vo/generate.mjs to bring voices back. Biscuit, the cat and Niko still use their sound effects.
- **Crystal** and **Chris** show their names only in the dialogue name plate (no job title, no "& Niko").

## Opening (frontloaded thank-you)
The game opens on the town square, ringed by 18 Tuncarp employees around the big tree (~7 s):
1. A **3 · 2 · 1** countdown in the light-bulb sign, with a chime on each number.
2. At zero (12:00 AM) the tree and string lights switch on, fireworks go up, the crowd cheers with arms raised, and the sign spells **HAPPY HOLIDAYS**. A panel completes the sentence: "…and thank you for everything this year, [client]!"
3. The message fades and Chris is free to roam. A hint mentions the five runaway gifts, and the hunt and tree finale are still there for anyone who keeps playing.

The employees stay in the square; talk to them for a holiday one-liner. The old opening (Dex sending you to Crystal for a brief) is replaced. Crystal still stands by the office door. The clock ticks one minute per gift (12:01 to 12:05 AM).

## Latest (opening and roaming)
- **Start:** the game opens at the office front. Crystal says "Chris, quick! Countdown is starting. Let's celebrate with [client]!", then she and Chris step into the front row of the crowd and the camera pans down to the tree for the countdown. It's about 7 s from her line to free roam.
- **No gift hunt.** The gifts, the gift slots in the top bar, the guiding arrow and the gift-delivery finale are switched off (setting `HUNT` to `true` in the script turns them back on). After the countdown, players roam and chat: Crystal, Dex, Nora, Gus, Milo and Biscuit, Ben, Grandma Pearl and the Tuncarp team each have a short holiday line.
- **Smooth camera:** once the camera reaches Chris it locks to his whole-pixel position, so walking no longer shimmers by a pixel. It still glides for pans.
