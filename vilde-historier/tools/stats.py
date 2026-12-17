#!/usr/bin/env python3
"""Vilde Historier – måling af videoer.

  python3 tools/stats.py ingest <platform> <fil.json>...   # yt-dlp --dump-json output (én JSON pr. linje)
  python3 tools/stats.py manual <slug> <platform> views likes comments shares [gns_sek_set] [pct_set_hele]
  python3 tools/stats.py report                            # skriver data/RAPPORT.md

Snapshots gemmes i data/snapshots.csv (én række pr. video pr. måling), så vi kan se udviklingen over tid.
Tal fra TikTok Studio (gennemsnitlig visningstid, % der ser hele) kommer ind via 'manual'.
"""
import csv, json, os, sys, statistics as st
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'videos.json')
SNAP = os.path.join(ROOT, 'data', 'snapshots.csv')
OUT = os.path.join(ROOT, 'data', 'RAPPORT.md')
FIELDS = ['fetched_at', 'platform', 'slug', 'video_id', 'posted_at', 'views', 'likes', 'comments', 'shares', 'saves',
          'avg_watch_s', 'full_watch_pct', 'url']

def now(): return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
def reg(): return json.load(open(REG))
def append(rows):
    new = not os.path.exists(SNAP)
    with open(SNAP, 'a', newline='') as f:
        w = csv.DictWriter(f, FIELDS)
        if new: w.writeheader()
        for r in rows: w.writerow({k: r.get(k, '') for k in FIELDS})

def match_slug(text, videos):
    t = (text or '').lower()
    for v in videos:
        if v['match'].lower() in t: return v['slug']
    return ''

def ingest(platform, files):
    import re
    videos = reg()['videoer']; rows = []
    for fn in files:
        m = re.search(r'(\d{8}T\d{6}Z)', os.path.basename(fn))
        ts = datetime.strptime(m.group(1), '%Y%m%dT%H%M%SZ').strftime('%Y-%m-%dT%H:%M:%SZ') if m else now()
        for line in open(fn):
            line = line.strip()
            if not line.startswith('{'): continue
            d = json.loads(line)
            text = ' '.join(str(d.get(k) or '') for k in ('description', 'title', 'fulltitle'))
            up = d.get('timestamp')
            rows.append({'fetched_at': ts, 'platform': platform, 'slug': match_slug(text, videos), 'video_id': d.get('id'),
                         'posted_at': datetime.fromtimestamp(up, timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ') if up else '',
                         'views': d.get('view_count') or 0, 'likes': d.get('like_count') or 0,
                         'comments': d.get('comment_count') or 0, 'shares': d.get('repost_count') or 0, 'saves': d.get('save_count') or 0,
                         'url': d.get('webpage_url') or ''})
    append(rows); print(f'{len(rows)} målinger gemt ({sum(1 for r in rows if not r["slug"])} uden match)')

def manual(a):
    slug, platform, views, likes, comments, shares, *rest = a
    old = [s for s in csv.DictReader(open(SNAP)) if s['slug'] == slug and s['platform'] == platform and s['posted_at']] if os.path.exists(SNAP) else []
    append([{'fetched_at': now(), 'platform': platform, 'slug': slug, 'posted_at': old[-1]['posted_at'] if old else '',
             'video_id': old[-1]['video_id'] if old else '', 'url': old[-1]['url'] if old else '',
             'views': views, 'likes': likes, 'comments': comments,
             'shares': shares, 'avg_watch_s': rest[0] if rest else '', 'full_watch_pct': rest[1] if len(rest) > 1 else ''}])
    print('gemt')

def num(x):
    try: return float(x)
    except (TypeError, ValueError): return None

def hours(a, b):
    fa = datetime.strptime(a, '%Y-%m-%dT%H:%M:%SZ'); fb = datetime.strptime(b, '%Y-%m-%dT%H:%M:%SZ')
    return (fa - fb).total_seconds() / 3600

def views_at(snaps, h):
    """Estimate views h hours after posting by linear interpolation between snapshots."""
    pts = sorted((hours(s['fetched_at'], s['posted_at']), num(s['views'])) for s in snaps if s['posted_at'] and num(s['views']) is not None)
    if not pts or pts[-1][0] < h * 0.8: return None
    prev = (0.0, 0.0)
    for x, y in pts:
        if x >= h:
            k = (h - prev[0]) / max(1e-9, x - prev[0]); return round(prev[1] + k * (y - prev[1]))
        prev = (x, y)
    return round(pts[-1][1])

def report():
    R = reg(); videos = {v['slug']: v for v in R['videoer']}
    snaps = list(csv.DictReader(open(SNAP))) if os.path.exists(SNAP) else []
    by = {}
    for s in snaps:
        if s['slug']: by.setdefault((s['slug'], s['platform']), []).append(s)
    rows = []
    for (slug, plat), ss in sorted(by.items()):
        ss.sort(key=lambda s: s['fetched_at']); last = ss[-1]
        v = num(last['views']) or 0
        rate = lambda k: (num(last[k]) or 0) / v * 100 if v else 0
        age = hours(last['fetched_at'], last['posted_at']) if last['posted_at'] else None
        watch = next((s for s in reversed(ss) if s['avg_watch_s']), None)
        L = videos.get(slug, {}).get('vars', {}).get('laengde_s')
        rows.append(dict(slug=slug, plat=plat, views=int(v), age=age, v24=views_at(ss, 24), v72=views_at(ss, 72),
                         like=rate('likes'), cmt=rate('comments'), share=rate('shares'),
                         watch=num(watch['avg_watch_s']) if watch else None, full=num(watch['full_watch_pct']) if watch else None,
                         retention=(num(watch['avg_watch_s']) / L * 100) if watch and L else None))
    f = lambda x, d=1: '–' if x is None else (f'{x:,.{d}f}'.replace(',', '.') if d else f'{int(x):,}'.replace(',', '.'))
    L = [f'# Rapport – Vilde Historier\n\n*Opdateret {now()} · {len(snaps)} målinger i alt*\n',
         '## Pr. video\n', '| Video | Platform | Visninger | Alder (t) | Efter 24 t | Efter 72 t | Like % | Kommentar % | Del % | Gns. set (s) | Fastholdelse % | Ser hele % |',
         '|---|---|---|---|---|---|---|---|---|---|---|---|']
    for r in sorted(rows, key=lambda r: -r['views']):
        L.append(f"| {r['slug']} | {r['plat']} | {f(r['views'],0)} | {f(r['age'],0)} | {f(r['v24'],0)} | {f(r['v72'],0)} | {f(r['like'])} | {f(r['cmt'],2)} | {f(r['share'],2)} | {f(r['watch'])} | {f(r['retention'],0)} | {f(r['full'],0)} |")
    # compare test variables (TikTok, views after 24h is the fair comparison across ages)
    L.append('\n## Knapper vi tester (TikTok, median visninger efter 24 t)\n')
    tk = [r for r in rows if r['plat'] == 'tiktok']
    keys = sorted({k for v in videos.values() for k in v['vars']})
    for k in keys:
        groups = {}
        for r in tk:
            val = videos.get(r['slug'], {}).get('vars', {}).get(k)
            if val is None or r['v24'] is None: continue
            if isinstance(val, (int, float)) and k in ('laengde_s', 'ord_pr_min'):
                val = {'laengde_s': lambda x: '<60 s' if x < 60 else ('60–75 s' if x <= 75 else '>75 s'),
                       'ord_pr_min': lambda x: '<140' if x < 140 else ('140–160' if x <= 160 else '>160')}[k](val)
            groups.setdefault(str(val), []).append(r['v24'])
        if len(groups) < 2: continue
        L.append(f"- **{k}**: " + ' · '.join(f"{g}: {f(st.median(xs),0)} (n={len(xs)})" for g, xs in sorted(groups.items())))
    L.append('\n*Regel: en knap er først "afgjort", når hver variant har mindst 3 videoer, og forskellen er over 50 %.*')
    open(OUT, 'w').write('\n'.join(L) + '\n'); print(open(OUT).read())

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'report'
    if cmd == 'ingest': ingest(sys.argv[2], sys.argv[3:])
    elif cmd == 'manual': manual(sys.argv[2:])
    else: report()
