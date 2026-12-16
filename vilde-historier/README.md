# Vilde Historier 🎬

Animerede explainer-videoer i 9:16 til **TikTok, YouTube Shorts og Instagram Reels**, med dansk speak,
TikTok-agtige undertekster, egen musik og lydeffekter. Videoerne bliver lavet her og postet via **Buffer**.

```
vilde-historier/
├── engine/            fælles animationsmotor (tegnestil, undertekster, effekter)
├── stories/
│   ├── el-chapo/      én mappe pr. video: story.js, posting.json, vo/ (speak), out/ (færdig video + kit)
│   └── _template/     skabelon til nye historier
├── tools/build.sh     bygger video + posting-kit
└── IDEER.md           idéliste til næste videoer
```

## Sådan laver du en ny video

Skriv til Claude i dette repo:

> Lav næste Vilde Historier-video om **[emne]**

Claude researcher historien og skriver manuskriptet. Derefter laver Claude speaken i ElevenLabs
(cirka 500 credits pr. video), tegner scenerne og bygger videoen. Til sidst sender Claude dig:

- `out/<navn>.mp4`: den færdige video
- `out/POSTING.md`: færdige tekster, titel og hashtags til hver platform
- `out/cover.jpg`: coverbillede
- `out/subtitles.srt`: undertekstfil (kan uploades til YouTube)

Bygger du selv (kræver Node + Playwright, ffmpeg, Python med numpy og scipy):

```bash
tools/build.sh el-chapo
```

## Engangsopsætning af Buffer (ca. 15 min.)

Buffers gratisplan giver 3 kanaler, altså præcis TikTok + YouTube Shorts + Instagram.
Du kan have 10 planlagte opslag pr. kanal ad gangen.

1. **Gør dine konti klar**
   - **TikTok** skal være en *virksomhedskonto* (Business). I TikTok-appen: Profil → ☰ → Indstillinger →
     Konto → *Skift til virksomhedskonto*. Det er gratis. Vores musik er selvlavet, så du mister intet
     ved at skifte.
   - **Instagram** skal være en *professionel konto* (Creator eller Business). Indstillinger →
     Kontotype og værktøjer → *Skift til professionel konto*.
   - **YouTube**: du skal have en kanal på din Google-konto (youtube.com → Opret kanal).
2. Opret en gratis konto på **buffer.com**.
3. Vælg **Connect channel** og forbind *TikTok*, *Instagram* og *YouTube* én ad gangen. Log ind og godkend.

## Hver gang du poster (ca. 3 min.)

1. Åbn `out/POSTING.md` for videoen.
2. I Buffer: **Create post** → vælg **alle 3 kanaler** → upload `.mp4`-filen.
3. Slå **Customize for each network** til, og indsæt teksten fra POSTING.md i hver kanal
   (YouTube har både titel og beskrivelse).
4. Gå tjeklisten i bunden af POSTING.md igennem (cover, AI-mærkning på TikTok osv.).
5. Tryk **Schedule** (planlæg) eller **Share now** (del nu).

> **Tip:** Videoerne er 60–90 sek. Det fungerer på alle tre platforme.
> Er du i tvivl, så hold dig under 90 sek.

## Forslag til rytme

- 3 videoer om ugen, fx man/ons/fre, på samme tidspunkt hver gang.
- Lav 3–4 videoer ad gangen og planlæg dem i Buffer, så serien kører, selvom du har travlt.
- Kig på statistikken efter 2 uger: hvilke hooks holder folk længst? Lav flere af den slags.
