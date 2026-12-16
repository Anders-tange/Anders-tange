"""Build the posting kit for one story.

usage: python3 tools/kit.py <story_dir>

Reads  <story_dir>/posting.json, vo/vo.json, build/sound.json, out/<slug>.mp4
Writes <story_dir>/out/cover.jpg      – cover frame (1080x1920)
       <story_dir>/out/subtitles.srt  – captions file (optional upload, mainly YouTube)
       <story_dir>/out/POSTING.md     – copy-paste text per platform + checklist
"""
import json, os, subprocess, sys

story = os.path.abspath(sys.argv[1])
slug = os.path.basename(story)
out = os.path.join(story, 'out')
post = json.load(open(os.path.join(story, 'posting.json')))
video = os.path.join(out, f'{slug}.mp4')

# ---------- limits (checked so posts never get rejected for length) ----------
LIMITS = {
    'tiktok_caption': 2200,
    'youtube_title': 100,
    'youtube_description': 5000,
    'instagram_caption': 2200,
    'instagram_hashtags': 30,
}
problems = []


def tags(lst):
    return ' '.join('#' + t.lstrip('#') for t in lst)


tiktok = post['tiktok']['caption'].strip() + '\n\n' + tags(post['tiktok']['hashtags'])
yt_title = post['youtube']['title'].strip()
if '#shorts' not in yt_title.lower():
    yt_title = (yt_title + ' #Shorts').strip()
facts = post.get('facts', [])
yt_desc = post['youtube']['description'].strip()
if facts:
    yt_desc += '\n\nFakta:\n' + '\n'.join('• ' + f for f in facts)
yt_desc += '\n\n' + tags(post['youtube']['hashtags'])
insta = post['instagram']['caption'].strip() + '\n.\n' + tags(post['instagram']['hashtags'])

for name, text in [('tiktok_caption', tiktok), ('youtube_title', yt_title),
                   ('youtube_description', yt_desc), ('instagram_caption', insta)]:
    if len(text) > LIMITS[name]:
        problems.append(f'{name} er {len(text)} tegn (max {LIMITS[name]})')
if len(post['instagram']['hashtags']) > LIMITS['instagram_hashtags']:
    problems.append('Instagram: for mange hashtags')

# ---------- cover ----------
dur = 0.0
if os.path.exists(video):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video],
                               capture_output=True, text=True).stdout or 0)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(post.get('cover_time', 1.0)), '-i', video,
                    '-frames:v', '1', '-q:v', '2', os.path.join(out, 'cover.jpg')], check=True)
else:
    problems.append(f'videoen mangler: {video} (kør tools/build.sh {slug})')

# ---------- subtitles.srt from voiceover word timings ----------
vo_path = os.path.join(story, 'vo', 'vo.json')
snd_path = os.path.join(story, 'build', 'sound.json')
if os.path.exists(vo_path) and os.path.exists(snd_path):
    vo = json.load(open(vo_path))
    snd = json.load(open(snd_path))
    off = snd.get('vo_off', 0.12)
    cues = []
    for sc, v in zip(snd['scenes'], vo):
        chunk = []
        for w in v['words']:
            chunk.append(w)
            if len(chunk) >= 5 or w['text'][-1:] in '.,:!?':
                cues.append((sc['start'] + off + chunk[0]['start'], sc['start'] + off + chunk[-1]['end'],
                             ' '.join(c['text'] for c in chunk)))
                chunk = []
        if chunk:
            cues.append((sc['start'] + off + chunk[0]['start'], sc['start'] + off + chunk[-1]['end'],
                         ' '.join(c['text'] for c in chunk)))

    def ts(x):
        ms = int(round(x * 1000))
        return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
    with open(os.path.join(out, 'subtitles.srt'), 'w') as f:
        for i, (a, b, t) in enumerate(cues, 1):
            f.write(f'{i}\n{ts(a)} --> {ts(max(b, a + 0.5))}\n{t}\n\n')

# ---------- POSTING.md ----------
fence = '```'
md = f"""# Posting-kit: {post['title']}

**Video:** `{slug}.mp4` ({dur:.0f} sek., 1080×1920) · **Cover:** `cover.jpg` (billede fra {post.get('cover_time', 1.0)} sek.) · **Undertekster:** `subtitles.srt`

{'⚠️ **Tjek:** ' + '; '.join(problems) if problems else '✅ Alle tekster er inden for platformenes længdegrænser.'}

Upload videoen én gang i Buffer, vælg alle 3 kanaler, og indsæt teksterne nedenfor i hver kanals felt
(Buffer har et felt pr. kanal under **Customize for each network**).

## TikTok
{fence}
{tiktok}
{fence}

## YouTube Shorts
**Titel** ({len(yt_title)}/100 tegn):
{fence}
{yt_title}
{fence}
**Beskrivelse:**
{fence}
{yt_desc}
{fence}

## Instagram Reels
{fence}
{insta}
{fence}

## Tjekliste før du trykker planlæg
- [ ] Se videoen igennem én gang med lyd
- [ ] TikTok: vælg cover fra videoen, slå "AI-genereret indhold" til (speaken er AI-genereret)
- [ ] YouTube: kategori "Underholdning" eller "Uddannelse", ikke "lavet til børn"
- [ ] Instagram: "Del også til feed" slået til, vælg `cover.jpg` som cover
- [ ] Postet / planlagt: dato ________
"""
open(os.path.join(out, 'POSTING.md'), 'w').write(md)
print('posting kit →', out)
for p in problems:
    print('  ⚠', p)
