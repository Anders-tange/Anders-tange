"""Download ElevenLabs voiceover clips + word timings into a story.

usage: python3 tools/vo_fetch.py <story_dir> <status.json> <session_id> [<session_id> ...]
  status.json = saved output of creative_get_flow_run_status (all sessions)
  session ids in scene order → vo/s01.mp3, s02.mp3 ... + vo/vo.json + vo/vo.js
Uses fallback_download_url (storage.googleapis.com); elevenlabsusercontent.com is blocked here.
"""
import json, os, subprocess, sys
story, status, order = sys.argv[1], sys.argv[2], sys.argv[3:]
d = json.load(open(status))
links = {l['generation_id']: l['fallback_download_url'] for l in d['generation_links']}
media = {m['generation_id']: m for m in d['media']}
os.makedirs(os.path.join(story, 'vo'), exist_ok=True)
out = []
for i, s in enumerate(order, 1):
    gid = next((g for g, u in links.items() if f'/{s}/' in u), None)
    if not gid:
        sys.exit(f'scene {i}: session {s} not finished/missing – poll again')
    m = media[gid]
    rel = f'vo/s{i:02d}.mp3'
    code = subprocess.run(['curl', '-s', '-o', os.path.join(story, rel), '-w', '%{http_code}', links[gid]],
                          capture_output=True, text=True).stdout
    if code != '200':
        sys.exit(f'scene {i}: download failed HTTP {code}')
    words = [{'text': w['text'], 'start': w['start'], 'end': w['end']}
             for w in m['words'] if w.get('type', 'word') == 'word' and w['text'] not in ('–', '-')]
    out.append({'file': rel, 'prompt': m['prompt'], 'dur': m['duration_secs'], 'words': words})
    print(f'{i:2d} {m["duration_secs"]:5.2f}s {len(words):2d} ord | {m["prompt"]}')
json.dump(out, open(os.path.join(story, 'vo', 'vo.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(story, 'vo', 'vo.js'), 'w').write('window.VO=' + json.dumps(out, ensure_ascii=False) + ';')
