import re, sys, requests
B = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8787'
H = {'Origin': B}
fails = []
def check(name, cond):
    print(('PASS ' if cond else 'FAIL ') + name)
    if not cond: fails.append(name)

def signin(email):
    s = requests.Session()
    r = s.post(B + '/signin', data={'email': email}, headers=H, allow_redirects=False)
    m = re.search(r'your code is <b>(\d{6})</b>', r.text)
    assert m, r.text[:3000]
    r = s.post(B + '/signin/verify', data={'email': email, 'code': m.group(1)}, headers=H, allow_redirects=False)
    tok = re.search(r'ds_s=([a-f0-9]{64})', r.headers.get('Set-Cookie', ''))
    assert tok, (r.status_code, r.text[:500])
    s.headers['Cookie'] = 'ds_s=' + tok.group(1)
    return s

def follow(sess, r):
    while r.status_code in (301,302,303):
        r = sess.get(B + r.headers['Location'] if r.headers['Location'].startswith('/') else r.headers['Location'], allow_redirects=False)
    return r

def csrf(html):
    return re.search(r'name="csrf" value="([a-f0-9]+)"', html).group(1)

# signed-out
r = requests.get(B + '/jobs', allow_redirects=False); check('signed-out /jobs redirects', r.status_code == 303 and '/signin' in r.headers['Location'])
r = requests.get(B + '/'); check('sign-in page shows', 'Email me a code' in r.text)
r = requests.post(B + '/signin', data={'email': 'nobody@example.com'}, headers=H); check('unknown email looks the same, no code shown', 'Check your email' in r.text and 'your code is' not in r.text)
r = requests.post(B + '/signin', data={'email': 'someone@gmail.com'}, headers=H); check('real email with mail off says mail is off', 'isn’t switched on' in r.text)
r = requests.post(B + '/signin', data={'email': 'demo-pro@example.com'}, headers={'Origin': 'https://evil.example'}); check('cross-site POST blocked', r.status_code == 403)
# wrong code
s0 = requests.Session(); s0.post(B + '/signin', data={'email': 'demo-roofer@example.com'}, headers=H)
r = s0.post(B + '/signin/verify', data={'email': 'demo-roofer@example.com', 'code': '000000'}, headers=H, allow_redirects=False)
check('wrong code refused', 'didn’t work' in r.text or 'expired' in r.text)

pro = signin('demo-pro@example.com')
r = pro.get(B + '/jobs'); check('pro sees own jobs', 'DEMO-1055' in r.text and 'Storm-damaged fence' in r.text)
check('pro does not see other pro job', 'DEMO-1061' not in r.text and 'Roof leak' not in r.text)
check('fees due tile', '$2,380' in r.text)
r = pro.get(B + '/jobs/7'); check('pro cannot open other pro job', r.status_code == 404)
r = pro.get(B + '/admin'); check('pro cannot open admin', r.status_code == 404)
r = pro.get(B + '/invoices'); check('invoices list', 'INV-1001' in r.text and 'INV-1002' in r.text)
# report won on job 3: $12,500 -> fee 2000 + 250 = 2250
r = pro.get(B + '/jobs/3'); c = csrf(r.text)
r = pro.post(B + '/jobs/3', data={'csrf': c, 'status': 'Won', 'amount': '12,500', 'collected_on': '2026-12-20'}, headers=H, allow_redirects=False)
check('report won redirects', r.status_code == 303)
r = pro.get(B + r.headers['Location']); check('won message with fee', '$2,250' in r.text and 'Marked won' in r.text)
r = pro.post(B + '/jobs/3', data={'csrf': 'bad', 'status': 'Lost'}, headers=H, allow_redirects=False); check('bad csrf refused', r.status_code == 303 and 'signin' in r.headers['Location'])
r = pro.post(B + '/jobs/3', data={'csrf': c, 'status': 'Lost'}, headers=H); check('closed job locked', 'closed' in r.text)
r = pro.post(B + '/jobs/1', data={'csrf': c, 'status': 'Bad lead'}, headers=H); check('bad lead needs reason', 'Pick what was wrong' in r.text)
r = pro.post(B + '/jobs/2', data={'csrf': c, 'status': 'Quoted', 'next_step': 'Follow up Mon <script>'}, headers=H)
r = pro.get(B + '/jobs'); check('next step escaped', '&lt;script&gt;' in r.text and '<script>' not in r.text)
r = pro.get(B + '/invoices'); inv3 = re.findall(r'/invoices/(\d+)"', r.text); check('new invoice exists', '$2,250' in r.text)
r = pro.get(B + '/invoices/1'); check('pay page shows zelle + card off', 'Pay by Zelle' in r.text and 'aren’t switched on' in r.text)
r = pro.post(B + '/invoices/1/zelle', data={'csrf': c}, headers=H, allow_redirects=False); r = follow(pro, r); check('zelle reported', 'Zelle arrives' in r.text)
r = pro.get(B + '/invoices/3'); 
r2 = follow(pro, pro.get(B + '/lang?to=es&back=/jobs', allow_redirects=False)); check('spanish', 'Mis trabajos' in r2.text and 'Hola, Maria' in r2.text)
pro.get(B + '/lang?to=en&back=/jobs')

# other pro cannot see invoice 1
roof = signin('demo-roofer@example.com')
r = roof.get(B + '/invoices/1'); check('other pro cannot see invoice', r.status_code == 404)
r = roof.post(B + '/invoices/1/zelle', data={'csrf': csrf(roof.get(B + '/jobs').text)}, headers=H, allow_redirects=False)

adm = signin('demo-admin@example.com')
r = adm.get(B + '/admin'); check('admin overview', 'Fees owed' in r.text and 'zelle reported' in r.text)
r = adm.get(B + '/admin/invoices'); c = csrf(r.text); check('admin invoices', 'INV-1001' in r.text)
r = adm.post(B + '/admin/invoices/1', data={'csrf': c, 'action': 'paid', 'method': 'zelle'}, headers=H, allow_redirects=False); r = follow(adm, r); check('mark paid', 'Marked paid' in r.text)
r = pro.get(B + '/jobs'); check('pro sees fee paid', 'Fee paid' in r.text)
r = adm.post(B + '/admin/contractors', data={'csrf': c, 'name': 'Test Pro', 'email': 'test-pro@example.com', 'trade': 'Painting', 'lang': 'es'}, headers=H, allow_redirects=False); r = follow(adm, r); check('add contractor', 'Contractor added' in r.text and 'Test Pro' in r.text)
cid = re.search(r'/admin/contractors/(\d+)">Edit</a></td></tr>', r.text.split('Test Pro')[1]).group(1)
r = adm.post(B + '/admin/jobs', data={'csrf': c, 'contractor_id': cid, 'lead_id': 'demo-2001', 'title': 'Paint two bedrooms', 'status': 'New', 'homeowner_name': 'Sam Sample', 'homeowner_phone': '817-555-0199', 'zip': '76104'}, headers=H, allow_redirects=False); r = follow(adm, r)
check('add job', 'DEMO-2001' in r.text)
r = adm.post(B + '/admin/jobs', data={'csrf': c, 'contractor_id': cid, 'lead_id': 'DEMO-2001', 'title': 'dup'}, headers=H); check('duplicate lead id refused', 'already used' in r.text)
r = adm.post(B + '/admin/contractors/' + cid + '/link', data={'csrf': c}, headers=H); link = re.search(r'(http[^<"]+/link/[a-f0-9]{48})', r.text); check('make sign-in link', bool(link))
lpath = link.group(1).replace('http://127.0.0.1:8787', B).split(B)[-1] if link else ''
n = requests.get(B + lpath); check('link preview does not sign in', 'Continue' in n.text and 'Set-Cookie' not in n.headers)
n = requests.post(B + lpath, headers=H, allow_redirects=False); check('link signs in', 'ds_s=' in n.headers.get('Set-Cookie', ''))
tp = requests.Session(); tp.headers['Cookie'] = 'ds_s=' + re.search(r'ds_s=([a-f0-9]{64})', n.headers['Set-Cookie']).group(1)
r = tp.get(B + '/jobs'); check('new pro sees job in spanish', 'Paint two bedrooms' in r.text and 'Hola, Test' in r.text)
n2 = requests.post(B + lpath, headers=H, allow_redirects=False); check('link works once', 'ds_s=' not in n2.headers.get('Set-Cookie', ''))
# admin edits job to Won -> invoice
jid = re.search(r'/admin/jobs/(\d+)', adm.get(B + '/admin/jobs').text).group(1)
r = adm.post(B + '/admin/jobs/' + jid, data={'csrf': c, 'contractor_id': cid, 'lead_id': 'DEMO-2001', 'title': 'Paint two bedrooms', 'status': 'Won', 'amount': '15000', 'collected_on': '2026-12-21'}, headers=H, allow_redirects=False); r = follow(adm, r)
check('admin won makes invoice 2500', '$2,500' in r.text)
r = adm.post(B + '/admin/contractors/' + cid, data={'csrf': c, 'name': 'Test Pro', 'email': 'test-pro@example.com', 'active': '0'}, headers=H, allow_redirects=False)
r = tp.get(B + '/jobs', allow_redirects=False); check('turned-off pro is signed out', r.status_code == 303)
r = adm.post(B + '/signout', data={'csrf': c}, headers=H, allow_redirects=False); r = adm.get(B + '/admin', allow_redirects=False); check('sign out works', r.status_code == 303)
print('\n%d failures' % len(fails)); sys.exit(1 if fails else 0)
