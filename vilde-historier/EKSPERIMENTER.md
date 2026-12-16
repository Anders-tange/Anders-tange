# Eksperimenter – sådan finder vi ud af, hvad der virker

Claude styrer testene og bestemmer de næste videoer ud fra tallene. Brugeren poster og sender en gang imellem et
skærmbillede fra TikTok Studio.

## Loopet
1. **Post** videoen (registreret i `data/videos.json` med de knapper, den tester).
2. **Mål automatisk**: `tools/collect.sh` kører på brugerens Mac 2 gange i døgnet og henter offentlige tal
   (visninger, likes, kommentarer, delinger) for alle videoer på profilen → `~/vilde-historier/stats/`.
3. **Mål manuelt** (1 gang om ugen): skærmbillede af *TikTok Studio → video → Analyse* (fastholdelseskurve,
   gns. visningstid, % der ser hele, nye følgere). Claude læser billedet og indtaster med `stats.py manual`.
4. **Analysér**: `python3 tools/stats.py ingest tiktok <filer>` og `python3 tools/stats.py report` → `data/RAPPORT.md`.
5. **Beslut**: Claude vælger næste emne og indstilling ud fra reglerne nedenfor og noterer beslutningen i loggen.

## Knapper vi kan dreje på
| Knap | Hvor | Varianter |
|---|---|---|
| Emne/format | `IDEER.md` | A kup/flugt · B svindel · C mysterie · D nyhed · E overlevelse · dansk vs. udenlandsk |
| Hook | replik 1 | absurd detalje ("…med en møbellift") · tal ("60 millioner på 9 minutter") · direkte spørgsmål · "du" ("Du har 4 minutter…") |
| Tempo | `window.VO_SPEED` i `story.js` | 1.0 · 1.1 · 1.2 (speak, undertekster og animation følger med) |
| Længde | antal replikker | 45–60 s · 60–75 s · 75–90 s |
| CTA | sidste replik(ker) | "følg" · spørgsmål til kommentarerne · cliffhanger "del 2" |
| Posting-tid | Buffer | 12 · 17 · 20 |

**Én knap ad gangen.** Hver ny video ændrer højst én knap i forhold til den bedste indtil nu, ellers kan vi ikke se,
hvad der gjorde forskellen.

## Beslutningsregler
Sammenlign altid **visninger efter 24 timer** (ikke totalen, fordi ældre videoer har haft længere tid).

| Signal | Betyder | Handling |
|---|---|---|
| Over 50 % er væk efter 3 sek. (kurve i Studio) | hooket virker ikke | nyt hook-type næste gang, stærkere første billede |
| Gns. visningstid under 40 % af længden | for langsom/lang | VO_SPEED +0,1 eller 2 replikker kortere |
| Kurven falder brat midt i | en kedelig scene | stram den scene op (se tidspunktet i kurven) |
| Del % over 1 eller kommentar % over 1 | emnet rammer | lav flere i samme emne/format, evt. "del 2" |
| En video får over 5× median | algoritmen har fundet et publikum | lav en opfølger inden for 48 timer |
| En knap-variant vinder med over 50 % (n ≥ 3 pr. variant) | afgjort | gør den til standard, test næste knap |

## Testrækkefølge (første 12 videoer)
1. Video 1–3 (El Chapo, Brøndby, Louvre): **baseline**. Alle har absurd-detalje-hook og tempo 1.0.
2. Video 4–5: **tempo 1.15** (hulereddningen + én til) → er hurtigere bedre?
3. Video 6–7: **hook-type "tal"** i stedet for absurd detalje.
4. Video 8–9: **længde under 60 s**.
5. Video 10–12: **emne**: overlevelse vs. dansk vs. svindel (den bedste opsætning indtil nu).

## Log over beslutninger
| Dato | Data | Beslutning |
|---|---|---|
| 16.12.2026 | Ingen endnu (første video lige postet) | Baseline: El Chapo, Brøndby og Louvre. Næste: hulereddningen med VO_SPEED 1.15 |
| 16.12.2026 | El Chapo 4 visn., Brøndby 1 (første timer – ingen konklusion) | Hulereddningen lavet med VO_SPEED 1.15 (172 ord/min mod 134–151). NB: også kortere (62 s) og første E-format, så tempo-effekten kræver én video mere med 1.15 i A-format. |
