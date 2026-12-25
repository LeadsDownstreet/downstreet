import re, sys, sqlite3, requests, concurrent.futures as cf
B, DBF = sys.argv[1], sys.argv[2]
H = {'Origin': B}; fails = []
def check(n, c):
    print(('PASS ' if c else 'FAIL ') + n)
    if not c: fails.append(n)
db = sqlite3.connect(DBF)
# 20 lookalike: Kelvin sign K (U+212A) lowercases to k
r = requests.post(B + '/signin', data={'email': 'dem\u043e-pr\u043e@example.com'}, headers=H)
check('lookalike letters refused', 'Enter a valid email' in r.text or 'valid' in r.text)
# 2 overlong
r = requests.post(B + '/signin', data={'email': 'a' * 300 + '@example.com'}, headers=H)
check('overlong email refused, not cut short', 'valid' in r.text)
r = requests.post(B + '/signin', data={'email': 'x', 'pad': 'y' * 200000}, headers=H)
check('oversized form refused', r.status_code == 413)
# 6 + race: parallel wrong guesses get only 5 tries
s = requests.Session(); r = s.post(B + '/signin', data={'email': 'demo-roofer@example.com'}, headers=H)
real = re.search(r'your code is <b>(\d{6})</b>', r.text).group(1)
wrong = '%06d' % ((int(real) + 1) % 1000000)
with cf.ThreadPoolExecutor(30) as ex:
    list(ex.map(lambda i: requests.post(B + '/signin/verify', data={'email': 'demo-roofer@example.com', 'code': wrong}, headers=H), range(30)))
tries = db.execute("SELECT tries FROM codes WHERE email='demo-roofer@example.com' ORDER BY id DESC LIMIT 1").fetchone()[0]
check('30 parallel guesses use at most 5 tries (got %d)' % tries, tries <= 5)
r = requests.post(B + '/signin/verify', data={'email': 'demo-roofer@example.com', 'code': real}, headers=H, allow_redirects=False)
check('right code refused after tries are used up', 'ds_s=' not in r.headers.get('Set-Cookie', ''))
# replay: a code works once, even sent twice at the same moment
r = requests.post(B + '/signin', data={'email': 'john.doe@example.com'}, headers=H)
c2 = re.search(r'your code is <b>(\d{6})</b>', r.text).group(1)
with cf.ThreadPoolExecutor(8) as ex:
    res = list(ex.map(lambda i: requests.post(B + '/signin/verify', data={'email': 'john.doe@example.com', 'code': c2}, headers=H, allow_redirects=False), range(8)))
ok = sum('ds_s=' in x.headers.get('Set-Cookie', '') for x in res)
check('one code makes one session even when sent 8 times at once (got %d)' % ok, ok == 1)
r = requests.post(B + '/signin/verify', data={'email': 'john.doe@example.com', 'code': c2}, headers=H, allow_redirects=False)
check('used code refused later', 'ds_s=' not in r.headers.get('Set-Cookie', ''))
# rate limit holds under a burst
with cf.ThreadPoolExecutor(20) as ex:
    list(ex.map(lambda i: requests.post(B + '/signin', data={'email': 'jane.doe@example.com'}, headers=H), range(20)))
n = db.execute("SELECT COUNT(*) FROM codes WHERE email='jane.doe@example.com'").fetchone()[0]
check('20 code requests at once store at most 5 codes (got %d)' % n, n <= 5)
# homeowner sign-in: same protections
s = requests.Session(); r = s.post(B + '/h/signin', data={'email': 'sky.sample@example.com'}, headers=H)
hcode = re.search(r'<b>(\d{6})</b>', r.text).group(1)
hw = '%06d' % ((int(hcode) + 1) % 1000000)
with cf.ThreadPoolExecutor(30) as ex:
    list(ex.map(lambda i: requests.post(B + '/h/verify', data={'email': 'sky.sample@example.com', 'code': hw}, headers=H), range(30)))
r = requests.post(B + '/h/verify', data={'email': 'sky.sample@example.com', 'code': hcode}, headers=H, allow_redirects=False)
check('homeowner: 30 parallel guesses use up the code, right code then refused', 'ds_h=' not in r.headers.get('Set-Cookie', ''))
with cf.ThreadPoolExecutor(20) as ex:
    list(ex.map(lambda i: requests.post(B + '/h/signin', data={'email': 'pat.sample@example.com'}, headers=H), range(20)))
n = db.execute("SELECT COUNT(*) FROM codes WHERE email LIKE 'h:%' AND created_at > strftime('%s','now') - 60").fetchone()[0]
check('homeowner: a burst of code requests stays within the limit (got %d)' % n, n <= 6)
print('\n%d failures' % len(fails))
