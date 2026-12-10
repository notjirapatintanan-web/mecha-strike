#!/usr/bin/env python3
"""Build data/mobile_suits.json for the MECHA STRIKE encyclopedia.

Canon fields come from each unit's own page on the Gundam Wiki (gundam.fandom.com) via the MediaWiki API,
so the reference image is that page's lead image (never another unit's).  Game fields (stats, rarity,
skill damage, art palette) are balance/design values generated here and kept in a separate `game` block.

Usage:  python3 tools/build_ms_db.py            (needs network access to gundam.fandom.com)
To add units: append rows to tools/ms_catalog.py and re-run, or edit data/mobile_suits.json directly
(the game reads the JSON at runtime; no game code change is needed).
"""
import unicodedata, json, re, sys, hashlib, time, urllib.parse, urllib.request, datetime, os
sys.path.insert(0, os.path.dirname(__file__))
from ms_catalog import CATALOG

API = 'https://gundam.fandom.com/api.php'
WIKI = 'https://gundam.fandom.com/wiki/'
UA = {'User-Agent': 'MechaStrikeEncyclopedia/1.0 (non-commercial fan project)'}

def api(params):
    q = urllib.parse.urlencode(dict(params, format='json', formatversion=2))
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(API + '?' + q, headers=UA), timeout=40))
        except Exception as e:
            time.sleep(2 * (i + 1)); err = e
    raise err

def head_ok(url):
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, headers=UA, method='HEAD'), timeout=30)
        return r.status == 200 and r.headers.get('Content-Type', '').startswith('image/')
    except Exception:
        return False

# ---------- wikitext helpers ----------
def parse_infobox(wt):
    i = wt.find('{{Infobox')
    if i < 0: return {}
    out, key = {}, None
    for line in wt[i:].split('\n')[1:]:
        if line.strip() == '}}': break
        m = re.match(r'\s*\|\s*([^=|]+?)\s*=(.*)$', line)
        if m: key = m.group(1).strip(); out[key] = m.group(2).strip()
        elif key: out[key] += '\n' + line.strip()
    return out

def clean(v):
    v = re.sub(r'<ref[^>]*/>', '', v); v = re.sub(r'<ref.*?</ref>', '', v, flags=re.S)
    v = re.sub(r'<br\s*/?>', ', ', v); v = re.sub(r'<[^>]+>', '', v)
    v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    v = re.sub(r'\[\[[^|\]]*\|([^\]]*)\]\]', r'\1', v)
    v = re.sub(r'\[\[([^\]#]*)(?:#[^\]]*)?\]\]', r'\1', v)
    v = re.sub(r'#[^,\n]*', '', v)
    v = re.sub(r"'{2,}", '', v)
    return v.strip()

def items(v, n=99):
    out = []
    for part in re.split(r',|;|\n', clean(v)):
        part = re.sub(r'~.*$', '', part)            # wiki annotations after "~"
        tag = re.findall(r'\[([^\]]+)\]', part)
        part = re.sub(r'\[[^\]]*\]', '', part).strip(' ;:-/')
        if part and part.lower() not in ('none', 'n/a', 'unknown'):
            out.append((part, tag[0] if tag else ''))
    return out[:n]

# ---------- game design (balance) ----------
RARITY_MULT = {'N': 1.0, 'R': 1.25, 'SR': 1.55, 'SSR': 1.9, 'UR': 2.3, 'LR': 2.8}
ROLE = {  # atk, def, hp, spd, en
 'all': (1.0, 1.0, 1.0, 1.0, 1.0), 'melee': (1.25, .95, 1.0, 1.1, .8), 'ranged': (1.2, .9, .95, .95, 1.15),
 'tank': (.95, 1.3, 1.3, .75, 1.0), 'speed': (1.05, .85, .9, 1.35, 1.0), 'psycho': (1.15, .9, .95, 1.05, 1.3)}
BASE = (100, 100, 1000, 100, 100)
WTYPES = [  # keyword -> (type, base power)
 (r'satellite|twin buster|buster rifle|mega particle|hyper mega|high-mega|beam magnum|smashbuster|positron|gn sword iv|gn launcher|cannon', 'mega', 220),
 (r'funnel|bit|fang|dragoon|drone|gunvolva|escutcheon|incom|fin ', 'remote', 110),
 (r'saber|sword|blade|axe|tomahawk|scythe|heat|naginata|knife|whip|claw|lance|mace|katana|tonfa|glaive|finger|fist|halberd|javelin|hammer', 'melee', 150),
 (r'rail ?gun|railcannon|bazooka|missile|rocket|grenade|launcher|mortar|torpedo', 'heavy', 160),
 (r'vulcan|machine gun|machinegun|ciws|gatling|smg|shotgun|head gun|gun', 'gun', 45),
 (r'rifle|beam|cannon|blaster|pistol|shooter|rail', 'beam', 120)]

def h(s, k): return int(hashlib.md5((s + k).encode()).hexdigest()[:6], 16) / 0xffffff

SKILL_TH = {
 'TRANS-AM': ('ทรานส์แอม', 'ความเร็ว x1.5 และพลังโจมตี +30% เป็นเวลา 8 วินาที', {'type': 'buff', 'spd': .5, 'atk': .3, 'dur': 8}),
 'NT-D': ('NT-D', 'ปลดล็อกโหมดเดสทรอย: โจมตี +40% · ความเร็ว +30% 10 วินาที', {'type': 'buff', 'atk': .4, 'spd': .3, 'dur': 10}),
 'SEED Mode': ('โหมด SEED', 'คริติคอล +25% และหลบกระสุนอัตโนมัติ 6 วินาที', {'type': 'buff', 'crit': .25, 'dur': 6}),
 'ZERO System': ('ระบบ ZERO', 'คาดการณ์กระสุน: หลบหลีก +35% 8 วินาที', {'type': 'buff', 'evade': .35, 'dur': 8}),
 'Hyper Mode': ('ไฮเปอร์โหมด', 'โจมตีระยะประชิด +60% 6 วินาที', {'type': 'buff', 'melee': .6, 'dur': 6}),
 'Satellite System': ('ระบบดาวเทียม', 'ชาร์จพลังงานเต็มทันทีเมื่อพลังงาน < 30%', {'type': 'energy', 'refill': 1.0}),
 'Alaya-Vijnana System': ('ระบบอารายะ-วิชญาณ', 'ความเร็วตอบสนอง +25% · เมื่อ HP < 30% โจมตี +50%', {'type': 'passive', 'spd': .25, 'lowhp_atk': .5}),
 'GUND-Format': ('GUND-Format', 'เพอร์เม็ทสกอร์ขึ้นสูงสุด: บิทเพิ่ม 2 ชุด 8 วินาที', {'type': 'summon', 'bits': 2, 'dur': 8}),
 'Moonlight Butterfly': ('มูนไลท์บัตเตอร์ฟลาย', 'คลื่นนาโนแมชีนกวาดล้างศัตรูรอบตัว', {'type': 'aoe', 'power': 2.0}),
 'Newtype Flash': ('นิวไทป์แฟลช', 'มองเห็นกระสุนล่วงหน้า หลบหลีก +20%', {'type': 'passive', 'evade': .2}),
 'Psycho-Frame Resonance': ('ไซโคเฟรมเรโซแนนซ์', 'สร้างสนามไซโคฟิลด์ลดดาเมจ 50% 5 วินาที', {'type': 'shield', 'reduce': .5, 'dur': 5}),
 'Balanced Frame': ('เฟรมสมดุล', 'ทุกค่าสเตตัส +5%', {'type': 'passive', 'all': .05}),
 'Close Combat Mastery': ('ปรมาจารย์ประชิดตัว', 'ดาเมจอาวุธระยะประชิด +25%', {'type': 'passive', 'melee': .25}),
 'Lock-On Barrage': ('ล็อกเป้ายิงรัว', 'อาวุธยิงไกลแม่นยำขึ้น ดาเมจ +20%', {'type': 'passive', 'ranged': .2}),
 'Heavy Armor': ('เกราะหนัก', 'ลดดาเมจที่ได้รับ 20%', {'type': 'passive', 'reduce': .2}),
 'High Mobility Thrusters': ('ทรัสเตอร์ความคล่องตัวสูง', 'ความเร็ว +20% · พุ่งหลบได้ทุก 4 วินาที', {'type': 'passive', 'spd': .2}),
 'Phase Shift Armor': ('เฟสชิฟต์อาร์เมอร์', 'ภูมิคุ้มกันอาวุธกายภาพ (กระสุน/ระเบิด) 50%', {'type': 'passive', 'physReduce': .5}),
 'Nanolaminate Armor': ('นาโนลามิเนตอาร์เมอร์', 'ลดดาเมจจากลำแสง 60%', {'type': 'passive', 'beamReduce': .6}),
}

ULT_BY_LINE = {
 'rx78': 'Last Shooting', 'nu': 'Fin Funnel Barrier & Barrage', 'sazabi': 'Funnel Storm', 'zeta': 'Wave Rider Ram',
 'zz': 'High-Mega Cannon Full Power', 'unicorn': 'NT-D Psycho Field', 'banshee': 'Armed Armor Destroy',
 'wing': 'Twin Buster Rifle: Rolling Fire', 'gx': 'Twin Satellite Cannon', 'shining': 'Sekiha Tenkyoken',
 'master': 'Choukyuu Haou Denei Dan', 'turna': 'Moonlight Butterfly', 'turnx': 'Shining Finger Sword',
 'freedom': 'HiMAT Full Burst', 'justice': 'Fatum Assault', 'impulse': 'Palma Fiocina Barrage', 'exia': 'Quantum Burst',
 'barbatos': 'Mace Smash Finisher', 'aerial': 'Gundvolva Storm', 'deathscythe': 'Hell Reaper Slash',
 'gp01': 'Atomic Burst Charge', 'gp02': 'Atomic Bazooka', 'xi': 'Missile & Beam Barrage', 'victory': 'V-Formation Assault',
 'age': 'AGE System Overdrive', 'buildstrike': 'Build Knuckle Burst', 'akatsuki': 'Yata-no-Kagami Reflect',
 'providence': 'DRAGOON Omni-Barrage', 'legend': 'DRAGOON Javelin Rain', 'dynames': 'GN Sniper Rifle Burst',
 'kyrios': 'GN Claw Strike', 'virtue': 'GN Bazooka Burst Mode', 'qubeley': 'Funnel Crossfire', 'tallgeese': 'Beam Sword Duel',
}
ROLE_ULT = {'all': 'Full Arsenal Barrage', 'melee': 'Blade Rush', 'ranged': 'Long-Range Annihilation', 'tank': 'Fortress Bombardment',
            'speed': 'Hit & Away Blitz', 'psycho': 'Psycommu Storm'}

def special_skills(title, series, pilot, role, arms):
    s = []; t = title.lower(); se = series.lower(); a = ' '.join(arms).lower()
    if re.match(r'gn[t-]', t) or 'gundam 00' in se or 'susanowo' in t: s.append('TRANS-AM')
    if 'unicorn' in t or 'banshee' in t: s.append('NT-D')
    if 'seed' in se and pilot in ('Kira Yamato', 'Athrun Zala', 'Shinn Asuka'): s.append('SEED Mode')
    if 'seed' in se and re.match(r'(gat|zgmf|mbf|orb|stts)', t): s.append('Nanolaminate Armor' if 'akatsuki' in t else 'Phase Shift Armor')
    if 'wing gundam zero' in t or 'epyon' in t: s.append('ZERO System')
    if 'g gundam' in se: s.append('Hyper Mode')
    if 'gundam x' in se and 'gx-99' in t: s.append('Satellite System')
    if 'iron-blooded' in se and t.startswith('asw-g'): s.append('Alaya-Vijnana System')
    if 'witch from mercury' in se: s.append('GUND-Format')
    if 'turn a' in se: s.append('Moonlight Butterfly')
    if role == 'psycho' and ('universal' in se or 'char' in se or 'unicorn' in se or 'zeta' in se or se.startswith('mobile suit gundam')) and 'Newtype Flash' not in s and len(s) < 2:
        s.append('Psycho-Frame Resonance' if re.search(r'unicorn|sazabi|ν|sinanju|kshatriya|narrative|banshee', t) else 'Newtype Flash')
    default = {'all': 'Balanced Frame', 'melee': 'Close Combat Mastery', 'ranged': 'Lock-On Barrage', 'tank': 'Heavy Armor',
               'speed': 'High Mobility Thrusters', 'psycho': 'Psycho-Frame Resonance'}[role]
    if default not in s: s.append(default)
    return s[:3]

PAL = {
 'fed':    dict(main='#eef2f8', body='#2457d6', trim='#d8262f', fin='#ffd21f', eye='#3dff8b', dark='#4a5468', flame='#4cc3ff', beam='#ff6ad5'),
 'grunt':  dict(main='#c9d3c0', body='#d8262f', trim='#e8e8e8', fin='#9aa3b0', eye='#7aff9a', dark='#4a5468', flame='#4cc3ff', beam='#ff6ad5'),
 'zeon':   dict(main='#6f9a55', body='#3f6a37', trim='#2d3b2a', fin='#93b874', eye='#ff3a3a', dark='#28331f', flame='#ff9a3a', beam='#ff6a5a'),
 'char':   dict(main='#e04848', body='#8a1c22', trim='#ffd75a', fin='#ff9aa0', eye='#ffef6a', dark='#3a1418', flame='#ff9a3a', beam='#ff6a8a'),
 'titans': dict(main='#2d3c70', body='#1a2347', trim='#ffd75a', fin='#7a8ac8', eye='#ff4a4a', dark='#121833', flame='#ffb04a', beam='#ffd75a'),
 'black':  dict(main='#2a2d38', body='#15171e', trim='#ffd75a', fin='#6a6f80', eye='#ff3a5a', dark='#0b0c10', flame='#ff4a6a', beam='#ff3a5a'),
 'gold':   dict(main='#ffd75a', body='#c98a00', trim='#ffffff', fin='#fff1a8', eye='#5affea', dark='#5a3f00', flame='#ffd75a', beam='#ffe08a'),
 'purple': dict(main='#f0e8ff', body='#7a3ad8', trim='#ff6ad5', fin='#d0a8ff', eye='#ff5aea', dark='#2c1a4a', flame='#c07aff', beam='#d08aff'),
 'white':  dict(main='#f6f8ff', body='#c9d4ec', trim='#ffd75a', fin='#ffffff', eye='#5ae0ff', dark='#6a7590', flame='#a8e8ff', beam='#bff4ff'),
 'blue':   dict(main='#f0f4ff', body='#1e6ad6', trim='#1a2a5a', fin='#ffd21f', eye='#5affea', dark='#2a3a5a', flame='#5ae0ff', beam='#5ae0ff'),
 'red':    dict(main='#f4f4f8', body='#d42a3a', trim='#1a1a2a', fin='#ffd21f', eye='#5affb0', dark='#3a2030', flame='#ff7a4a', beam='#ff5a7a'),
 'green':  dict(main='#e8f4e8', body='#2a8a5a', trim='#ffd75a', fin='#a8ff9a', eye='#ff5a5a', dark='#1a3a2a', flame='#7affb0', beam='#7aff9a'),
}
PAL_BY = [  # regex on title -> palette
 (r'zaku ii fz|^ms-06f |^ms-07|^ms-09|^msm-|z\'gok|gelgoog(?! commander)', 'zeon'), (r'commander type|zeong|sazabi|sinanju|^msn-02|rising freedom', 'char'),
 (r'^rgm|jegan|guncannon|guntank|ground type|ez8', 'grunt'), (r'the-o|asshimar|psycho gundam|gabthley|^pmx', 'titans'),
 (r'banshee|deathscythe|blitz|providence|legend|bael|schwarzette|master gundam|turn x|barbatos lupus rex', 'black'),
 (r'hyaku shiki|akatsuki|gold', 'gold'), (r'qubeley|kshatriya|elmeth|lfrith|pharact|vigna ghina', 'purple'),
 (r'epyon|justice|aegis|sandrock|shenlong|altron|kyrios|arios|exia|00 diver|susanowo|astray', 'red'),
 (r'unicorn|turn a|∀|calibarn|wing gundam zero ew|tallgeese|seravee|virtue|g-self', 'white'),
 (r'dynames|cherudim|kimaris|gusion', 'green'),
]
def art_for(title, role, rarity, line):
    t = title.lower()
    pal = 'fed'
    for rx, p in PAL_BY:
        if re.search(rx, t): pal = p; break
    if re.search(r'zeon|zaku|gouf|dom|z\'gok|gelgoog|zeong|sazabi|sinanju|kshatriya|elmeth|qubeley|the-o|asshimar|psycho gundam|vigna', t): head = 'mono'
    elif re.search(r'unicorn|banshee', t): head = 'unihorn'
    elif re.search(r'^rgm|jegan|guncannon|guntank|penelope', t): head = 'visor'
    elif re.search(r'∀|turn a', t): head = 'moon'
    elif re.search(r'master gundam|turn x|epyon', t): head = 'demon'
    elif re.search(r'susanowo|astray red|shenlong|altron', t): head = 'samurai'
    elif re.search(r'god gundam|shining|bael', t): head = 'crown'
    elif re.search(r'barbatos|kimaris|gusion', t): head = 'horn'
    else: head = 'v'
    if re.search(r'wing gundam zero|wing gundam$', t): wings = 'feather'
    elif re.search(r'deathscythe|epyon', t): wings = 'bat'
    elif re.search(r'∀|turn a|turn x', t): wings = 'butterfly'
    elif re.search(r'freedom|providence|legend', t): wings = 'dragoon'
    elif re.search(r'^gn|susanowo|00 diver', t): wings = 'gn'
    elif re.search(r'aerial|calibarn|pharact|lfrith|schwarzette', t): wings = 'bitshield'
    elif re.search(r'ν|sazabi|qubeley|kshatriya|elmeth|zeong|unicorn|banshee|narrative', t): wings = 'psycho'
    elif re.search(r'destiny|strike gundam|impulse|ξ|penelope|ex-s|dendrobium', t): wings = 'spike'
    elif role == 'tank': wings = 'rough'
    elif role == 'speed': wings = 'binder'
    else: wings = 'fins'
    frame = {'tank': 'heavy', 'speed': 'slim', 'melee': 'slim'}.get(role, 'knight' if rarity in ('UR', 'LR') else 'std')
    aura = {'LR': 'galaxy', 'UR': 'glow'}.get(rarity)
    return {'palette': pal, 'colors': PAL[pal], 'head': head, 'wings': wings, 'frame': frame, 'aura': aura}

def build():
    titles = [c[0] for c in CATALOG]
    pages = {}
    for i in range(0, len(titles), 25):
        chunk = titles[i:i + 25]
        d = api({'action': 'query', 'titles': '|'.join(chunk), 'redirects': 1, 'prop': 'pageimages|revisions|info',
                 'piprop': 'original', 'rvprop': 'content', 'rvslots': 'main', 'rvsection': 0, 'inprop': 'url'})['query']
        rmap = {r['from']: r['to'] for k in ('normalized', 'redirects') for r in d.get(k, [])}
        byt = {p['title']: p for p in d['pages']}
        for t in chunk:
            x = t
            for _ in range(3): x = rmap.get(x, x)
            pages[t] = byt.get(x)
        time.sleep(0.5)
    units, warn, lines = [], [], {}
    for idx, (title, series, year, pilot, line, variant, rarity, role) in enumerate(CATALOG, 1):
        p = pages.get(title)
        if not p or p.get('missing'):
            warn.append(f'MISSING page: {title}'); continue
        wt = p['revisions'][0]['slots']['main']['content'] if p.get('revisions') else ''
        ib = parse_infobox(wt)
        img = (p.get('original') or {}).get('source')
        if img and not head_ok(img): warn.append(f'image not reachable: {title}'); img = None
        if not img: warn.append(f'no lead image: {title}')
        pit = items(ib.get('pilot', ''), 40)
        pil = [x for x, tg in pit if not tg] + [x for x, tg in pit if tg]
        untagged = [x for x, tg in pit if not tg]
        fold = lambda z: unicodedata.normalize('NFKD', z).encode('ascii', 'ignore').decode().lower()
        pilots = []; pv = None
        if pilot:
            pv = any(fold(pilot) in fold(q) for q in pil)
            if pv: pilots.append(pilot)
            else: warn.append(f'pilot "{pilot}" not in infobox for {title}: {pil[:4]}')
        for q in (untagged or pil):
            if len(pilots) >= 4: break
            if q not in pilots and not any(fold(q) in fold(z) for z in pilots): pilots.append(q)
        sers = clean(ib.get('series', '')) + ' ' + clean(ib.get('debut', ''))
        key = re.sub(r'[^a-z0-9]', '', series.lower().split(':')[0].split(' - ')[0])
        norm = lambda z: re.sub(r'[^a-z0-9]', '', z.lower().replace('∀', 'turna').replace('ξ', 'xi'))
        sv = not (key[:18] not in norm(sers) and norm(series.split(':')[-1])[:14] not in norm(sers))
        if not sv: warn.append(f'series "{series}" not confirmed by infobox (series/debut) of {title}')
        ops = [x for x, _ in items(ib.get('operator', ''), 6)]
        arms = [x for x, _ in items(ib.get('fixedArmaments', ''), 8)] + [x for x, _ in items(ib.get('handheldArmaments', ''), 8)]
        arms = list(dict.fromkeys(a for a in arms if len(a) < 80))[:10]
        utype = {'suit': 'Mobile Suit', 'armor': 'Mobile Armor', 'fighter': 'Mobile Fighter', 'doll': 'Mobile Doll'}.get(ib.get('type', '').strip().lower(), clean(ib.get('type', 'Mobile Suit')) or 'Mobile Suit')
        model = title.split(' ')[0]
        if title.startswith('Concept-X'): model = 'CONCEPT-X 6-1-2'
        if title.startswith('LM314V23/24'): model = 'LM314V23/24'
        name = clean(ib.get('english', '')) or title
        uid = f'ms-{idx:04d}'
        # ---- game design ----
        rm = RARITY_MULT[rarity]; pr = ROLE[role]
        st = [round(BASE[k] * rm * pr[k] * (0.96 + 0.08 * h(uid, 'abcde'[k]))) for k in range(5)]
        weapons = []
        for a in arms:
            al = a.lower()
            if re.search(r'shield|armor|coating|system|frame|unit$', al) and not re.search(r'rifle|cannon|gun|saber', al): continue
            for rx, ty, bp in WTYPES:
                if re.search(rx, al):
                    weapons.append({'name': a, 'type': ty, 'power': round(bp * rm), 'energy': {'mega': 40, 'remote': 30, 'beam': 12, 'melee': 8}.get(ty, 0)}); break
            if len(weapons) >= 4: break
        if not weapons: weapons.append({'name': 'Standard Armament', 'type': 'beam', 'power': round(120 * rm), 'energy': 12})
        sk = special_skills(title, series, pilot, role, arms)
        ult = ULT_BY_LINE.get(line) if variant != 'base' or line in ULT_BY_LINE else None
        ult = ULT_BY_LINE.get(line, ROLE_ULT[role])
        units.append({
            'id': uid,
            'canon': {
                'name': name, 'modelNumber': model, 'wikiTitle': p['title'], 'timeline': clean(ib.get('era', '')) or 'Unknown',
                'animeSeries': series, 'year': year, 'pilots': pilots, 'faction': ops[0] if ops else 'Unknown', 'operators': ops,
                'unitType': utype, 'production': clean(ib.get('production', '')), 'usage': clean(ib.get('usage', '')),
                'manufacturer': ', '.join(x for x, _ in items(ib.get('manufacturer', ''), 3)), 'mechanicalDesigner': clean(ib.get('mechdesigner', '')), 'wikiDebut': clean(ib.get('debut', '')),
                'armaments': arms,
                'referenceImage': {'url': img, 'from': p['title'], 'usage': 'reference-only'} if img else None,
                'verified': {'wikiPage': True, 'referenceImage': bool(img), 'pilot': pv, 'seriesInInfobox': sv},
                'sourceUrl': p.get('fullurl') or WIKI + urllib.parse.quote(p['title'].replace(' ', '_')),
            },
            'game': {
                'rarity': rarity, 'role': role,
                'stats': {'attack': st[0], 'defense': st[1], 'hp': st[2], 'speed': st[3], 'energy': st[4]},
                'weapons': weapons,
                'specialSkills': [{'name': n, 'th': SKILL_TH[n][0], 'desc': SKILL_TH[n][1], 'effect': SKILL_TH[n][2]} for n in sk],
                'ultimate': {'name': ult, 'power': round(320 * rm), 'energyCost': 100, 'desc': 'ท่าไม้ตาย (ค่าดาเมจออกแบบเพื่อสมดุลเกม)'},
                'art': art_for(title, role, rarity, line),
            },
            'evolution': {'line': line, 'variant': variant},
        })
        lines.setdefault(line, []).append(units[-1])
    for line, us in lines.items():
        for i, u in enumerate(us):
            u['evolution'].update({'stage': i + 1, 'from': us[i - 1]['id'] if i else None, 'to': [us[i + 1]['id']] if i + 1 < len(us) else []})
    db = {
        'schema': 1,
        'generated': datetime.date.today().isoformat(),
        'about': {
            'canon': 'Canon fields (names, model numbers, timeline, series, pilots, faction, armaments, source URL) come from each unit\'s own page on the Gundam Wiki (gundam.fandom.com, CC BY-SA). Mobile Suit Gundam and all related names are © Sotsu・Sunrise / Bandai Namco Filmworks.',
            'referenceImages': 'referenceImage.url is the lead image of that unit\'s own wiki page, kept ONLY as a study reference link. It is not displayed or used as in-game art.',
            'game': 'Everything under `game` (rarity, role, stats, weapon power, skills, ultimate damage, art palette) is original balance/design data for MECHA STRIKE and is not canon.',
            'sources': ['https://gundam.fandom.com/wiki/List_of_Gundams_in_the_Gundam_franchise', 'https://gundam.fandom.com/wiki/Category:Mobile_Weapons',
                        'https://www.mobilesuit.dev/', 'https://en.gundam-official.com/series?view=list', 'https://www.gundamunofficial.com/mslibrary/'],
        },
        'balance': {'rarityMultiplier': RARITY_MULT, 'roleProfile(atk,def,hp,spd,en)': ROLE, 'base(atk,def,hp,spd,en)': BASE,
                    'rarityOrder': ['N', 'R', 'SR', 'SSR', 'UR', 'LR']},
        'units': units,
    }
    out = os.path.join(os.path.dirname(__file__), '..', 'data', 'mobile_suits.json')
    with open(out, 'w', encoding='utf-8') as f: json.dump(db, f, ensure_ascii=False, indent=1)
    print(f'wrote {len(units)} units -> {os.path.normpath(out)}')
    for w in warn: print('WARN', w)

if __name__ == '__main__':
    build()
