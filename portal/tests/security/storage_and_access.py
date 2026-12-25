import re, sys, sqlite3, requests
B, DBF = sys.argv[1], sys.argv[2]
KEYS = (sys.argv[3] == '1') if len(sys.argv) > 3 else True
H = {'Origin': B}; fails = []
def check(n, c):
    print(('PASS ' if c else 'FAIL ') + n)
    if not c: fails.append(n)
def signin(email):
    s = requests.Session()
    r = s.post(B + '/signin', data={'email': email}, headers=H, allow_redirects=False)
    m = re.search(r'your code is <b>(\d{6})</b>', r.text)
    if not m: return None, r
    r = s.post(B + '/signin/verify', data={'email': email, 'code': m.group(1)}, headers=H, allow_redirects=False)
    tok = re.search(r'ds_s=([a-f0-9]{64})', r.headers.get('Set-Cookie', ''))
    s.headers['Cookie'] = 'ds_s=' + tok.group(1)
    return s, r
db = sqlite3.connect(DBF)
r = requests.get(B + '/signin')
for h in ['Strict-Transport-Security', 'Content-Security-Policy', 'X-Frame-Options', 'Permissions-Policy', 'X-Content-Type-Options']:
    check('header ' + h, h in r.headers)
adm, r = signin('demo-admin@example.com')
check('admin session is 12 hours', 'Max-Age=43200' in r.headers.get('Set-Cookie', ''))
pro, r = signin('demo-pro@example.com')
check('pro session is 30 days', 'Max-Age=2592000' in r.headers.get('Set-Cookie', ''))
code_hashes = [x[0] for x in db.execute("SELECT code_hash FROM codes WHERE code_hash <> 'none'")]
check('code hashes ' + ('keyed (h1:)' if KEYS else 'sha256'), all(h.startswith('h1:') == KEYS for h in code_hashes) and code_hashes)
# add a quote by hand as admin, check storage and display
a = adm.get(B + '/admin/quotes'); cs = re.search(r'name="csrf" value="([a-f0-9]+)"', a.text).group(1)
adm.post(B + '/admin/quotes', data={'csrf': cs, 'lead_id': 'SEC-1', 'name': 'Secret Person', 'phone': '817-555-0199', 'email': 'sp@example.org', 'trade': 'Roofing', 'address': '1 Hidden Ln', 'city': 'Fort Worth', 'zip': '76102', 'details': 'Leak over the kitchen'}, headers=H)
row = db.execute("SELECT name, phone, email, address, details, city FROM quotes WHERE lead_id='SEC-1'").fetchone()
check('quote stored ' + ('encrypted' if KEYS else 'plain without key'), row and all(v.startswith('enc1:') == KEYS for v in row[:5]) and row[5] == 'Fort Worth')
a = adm.get(B + '/admin/quotes?status=')
check('admin sees decrypted quote', 'Secret Person' in a.text and '817-555-0199' in a.text and 'enc1:' not in a.text)
qid = db.execute("SELECT id FROM quotes WHERE lead_id='SEC-1'").fetchone()[0]
pid = db.execute("SELECT id FROM contractors WHERE email='demo-pro@example.com'").fetchone()[0]
adm.post(B + '/admin/quotes/%d/match' % qid, data={'csrf': cs, 'contractor_id': pid}, headers=H)
j = db.execute("SELECT homeowner_name, homeowner_phone, address, details FROM jobs WHERE lead_id='SEC-1'").fetchone()
check('matched job stored ' + ('encrypted' if KEYS else 'plain'), j and all(v.startswith('enc1:') == KEYS for v in j))
pj = pro.get(B + '/jobs')
check('pro sees decrypted homeowner', 'Secret Person' in pj.text and 'enc1:' not in pj.text)
# sync export decrypted
sk = adm.post(B + '/admin/sync/key', data={'csrf': cs}, headers=H)
key = re.search(r'(dsk_[a-f0-9]{48})', sk.text).group(1)
ex = requests.get(B + '/sync/export', headers={'Authorization': 'Bearer ' + key})
check('sheet export readable', ex.status_code == 200 and 'Secret Person' in ex.text and 'enc1:' not in ex.text)
check('sync without key refused', requests.get(B + '/sync/export').status_code == 401)
if KEYS:
    o = adm.get(B + '/admin')
    check('overview offers to encrypt older records', 'older record(s)' in o.text)
    adm.post(B + '/admin/encrypt', data={'csrf': cs}, headers=H)
    left = db.execute("SELECT COUNT(*) FROM jobs WHERE homeowner_name NOT LIKE 'enc1:%' AND homeowner_name <> ''").fetchone()[0]
    check('older records encrypted', left == 0)
    check('pro still sees jobs after encrypting', 'DEMO-1055' in pro.get(B + '/jobs').text)
# IDOR: pro opening another pro's job
other = db.execute("SELECT id FROM jobs WHERE contractor_id <> ? LIMIT 1", (pid,)).fetchone()[0]
check('pro cannot open another pro job', pro.get(B + '/jobs/%d' % other).status_code == 404)
check('pro cannot open admin', pro.get(B + '/admin').status_code == 404 and pro.get(B + '/admin/contractors').status_code == 404)
pcs = re.search(r'name="csrf" value="([a-f0-9]+)"', pro.get(B + '/jobs').text).group(1)
r = pro.post(B + '/admin/contractors', data={'csrf': pcs, 'name': 'x', 'email': 'x@x.com'}, headers=H, allow_redirects=False)
check('pro cannot add contractors', r.status_code == 404)
r = pro.post(B + '/jobs/%d' % other, data={'csrf': 'bad'}, headers=H, allow_redirects=False)
check('bad csrf refused', r.status_code == 303 and 'signin' in r.headers.get('Location', ''))
# demo guard: a real contractor appears -> demo stops
db.execute("INSERT INTO contractors (email, name) VALUES ('real.pro@gmail.com', 'Real Pro')"); db.commit()
s2, r = signin('demo-pro@example.com')
check('demo codes stop once real data exists', s2 is None)
check('demo sessions stop once real data exists', '/signin' in pro.get(B + '/jobs', allow_redirects=False).headers.get('Location', ''))
print('\n%d failures' % len(fails))
