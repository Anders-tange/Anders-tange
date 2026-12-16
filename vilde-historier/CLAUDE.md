# Vilde Historier – produktionsvejledning til Claude

Brugeren laver en fast serie korte, animerede true-story-explainers på dansk (9:16) og poster dem
via Buffer på TikTok, YouTube Shorts og Instagram Reels. "Lav næste video om X" betyder hele
forløbet nedenfor. Svar brugeren på dansk.

## 0. Strategi
Læs `STRATEGI.md`, `IDEER.md`, `EKSPERIMENTER.md` og `data/RAPPORT.md` først. Vælg emne og indstillinger efter testplanen og beslutningsreglerne. Kun short-form. Brand-sikkert (kup, flugter, svindel, mysterier, ingen gore og ingen
nylige ofre). Slut altid med konsekvensen. Skift mellem formaterne A–E (E = overlevelse). Hver video skal have unik grafik
(YouTubes regel mod skabelon-indhold). Sidste replik bør loope tilbage til hooket.

## 1. Manuskript
- Tjek fakta, inden du skriver (årstal, tal, navne). Brug kun det, der er godt dokumenteret.
- 10–12 replikker, i alt 60–90 sek. Replik 1 er en hook (det mest overraskende først).
  Sidste replik er: "Følg for flere vilde historier!"
- Skriv tal, som de skal udtales, når udtalen er tvetydig ("halvanden kilometer", "50 gange 50 centimeter").
  Grafikken må gerne vise "1,5 KM".

## 2. Speak (ElevenLabs-MCP)
- Stemme: **Jonas** `hbLdgbgzfKYPCUr4Rs2V`, model `eleven_v4`, `generations_count: 1`.
- Opret ét flow pr. historie (`creative_create_flow`), og lav én `creative_generate_speech` pr. replik.
  Højst ~5 parallelt, ellers kommer der "busy"-fejl. En fejl koster intet, men prøv ikke igen i samme tur.
- `elevenlabsusercontent.com` er blokeret i containeren. Hent mp3 via **`fallback_download_url`**
  (storage.googleapis.com) til `stories/<slug>/vo/sNN.mp3`.
- Hent alt med `python3 tools/vo_fetch.py stories/<slug> <gemt status.json> <session_id…>` (scene-rækkefølge).
- Ordtider ligger i `media[].words` i status-svaret. Gem som `vo/vo.json`:
  `[{"file":"vo/s01.mp3","prompt":"...","dur":5.28,"words":[{"text","start","end"}]}]`
  (fjern ord, der kun er "–"), og skriv `vo/vo.js` = `window.VO=<json>;`.
- Pris: ca. 40–60 credits pr. replik, ca. 500 pr. video. Sig det, hvis kontoen løber tør.

## 3. Scener
- Kopiér `stories/_template/` til `stories/<slug>/`. Skriv `story.js` (se kommentaren øverst) og `posting.json`.
- `cap` skal have **samme antal ord** som speaken (ordtiderne bliver koblet på efter position).
  Emoji til sidst i en `cap` er ok.
- Tegn originale, flade cartoon-figurer med engine-hjælperne. Ingen fotos, logoer eller kopieret grafik.
- Tjek layoutet: `node tools/preview.js <slug> <scratch_dir> 0.3,0.85`, og se stills af alle scener.

## 4. Byg og lever
- `tools/build.sh <slug>` → `stories/<slug>/out/` (mp4, cover.jpg, subtitles.srt, POSTING.md).
- Tjek frames fra den færdige mp4, commit, push til den udviklingsbranch, sessionen har fået tildelt,
  og send mp4 (og evt. POSTING.md) til brugeren med SendUserFile.
- Opdatér `IDEER.md` (markér emnet som lavet).

## 5. Mål og lær
- Registrér hver ny video i `data/videos.json` med de knapper, den tester (`vars`), og et `match`-ord fra opslagsteksten.
- Tempo: `window.VO_SPEED=1.15;` øverst i `story.js` gør speak, undertekster og animation hurtigere.
- Når brugerens Mac er tilsluttet: læs nye filer i `~/Desktop/vilde-historier/stats/` (Read med `_host`), kopiér dem til
  `data/raw/`, og kør `python3 tools/stats.py ingest tiktok data/raw/*.jsonl` og derefter `report`.
- Skærmbilleder fra TikTok Studio → `python3 tools/stats.py manual <slug> tiktok views likes comments shares gns_sek pct_hele`.
- Skriv hver beslutning i loggen nederst i `EKSPERIMENTER.md`.
