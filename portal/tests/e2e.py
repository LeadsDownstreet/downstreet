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
# a missing amount keeps what the pro picked and typed
r = pro.post(B + '/jobs/3', data={'csrf': c, 'status': 'Won', 'amount': '', 'collected_on': '2026-12-20', 'next_step': 'Call back Fri'}, headers=H)
check('missing amount says so and keeps the form', 'Add the amount you collected' in r.text and re.search(r'value="Won" checked', r.text) is not None and 'value="Call back Fri"' in r.text and 'value="2026-12-20"' in r.text)
r = pro.post(B + '/jobs/3', data={'csrf': c, 'status': 'Won', 'amount': '12,500', 'collected_on': '2026-12-20'}, headers=H, allow_redirects=False)
check('report won redirects', r.status_code == 303)
r = pro.get(B + r.headers['Location']); check('won message with fee', '$2,250' in r.text and 'Saved as Selected' in r.text)
r = pro.post(B + '/jobs/3', data={'csrf': 'bad', 'status': 'Lost'}, headers=H, allow_redirects=False); check('bad csrf refused', r.status_code == 303 and 'signin' in r.headers['Location'])
r = pro.post(B + '/jobs/3', data={'csrf': c, 'status': 'Lost'}, headers=H); check('closed job locked', 'closed' in r.text)
r = pro.post(B + '/jobs/1', data={'csrf': c, 'status': 'Bad lead'}, headers=H); check('bad lead needs reason', 'Pick what was wrong' in r.text)
r = pro.post(B + '/jobs/2', data={'csrf': c, 'status': 'Quoted', 'next_step': 'Follow up Mon <script>'}, headers=H)
r = pro.get(B + '/jobs'); check('next step escaped', '&lt;script&gt;' in r.text and 'Mon <script>' not in r.text)
r = pro.get(B + '/invoices'); inv3 = re.findall(r'/invoices/(\d+)"', r.text); check('new invoice exists', '$2,250' in r.text)
r = pro.get(B + '/invoices/1'); check('pay page shows card off and no zelle', 'Zelle' not in r.text and 'aren’t switched on' in r.text)
r = pro.post(B + '/invoices/1/zelle', data={'csrf': c}, headers=H, allow_redirects=False); r = follow(pro, r); check('zelle report ignored', 'Zelle' not in r.text)
r = pro.get(B + '/invoices/3'); 
r2 = follow(pro, pro.get(B + '/lang?to=es&back=/jobs', allow_redirects=False)); check('spanish', 'Mis trabajos' in r2.text and 'Hola, Maria' in r2.text)
pro.get(B + '/lang?to=en&back=/jobs')

# other pro cannot see invoice 1
roof = signin('demo-roofer@example.com')
r = roof.get(B + '/invoices/1'); check('other pro cannot see invoice', r.status_code == 404)
r = roof.post(B + '/invoices/1/zelle', data={'csrf': csrf(roof.get(B + '/jobs').text)}, headers=H, allow_redirects=False)

adm = signin('demo-admin@example.com')
r = adm.get(B + '/admin'); check('admin overview', 'Fees owed' in r.text)
r = adm.get(B + '/admin/invoices'); c = csrf(r.text); check('admin invoices', 'INV-1001' in r.text)
r = adm.post(B + '/admin/invoices/1', data={'csrf': c, 'action': 'paid', 'method': 'check'}, headers=H, allow_redirects=False); r = follow(adm, r); check('mark paid', 'Marked paid' in r.text)
r = pro.get(B + '/jobs'); check('pro sees fee paid', 'Fee paid' in r.text)
r = adm.post(B + '/admin/contractors', data={'csrf': c, 'name': 'Test Pro', 'business': 'Test Painting LLC', 'email': 'test-pro@example.com', 'lang': 'es', 'trades': ['Painting', 'Drywall'], 'specialized': 'Painting', 'available': '1'}, headers=H, allow_redirects=False)
cid = re.search(r'/admin/contractors/(\d+)', r.headers['Location']).group(1); r = follow(adm, r)
check('add contractor with trades', 'Contractor added' in r.text and 'Test Pro' in r.text and 'Painting · ★ Specialized' in r.text and 'Drywall' in r.text)
r = adm.post(B + '/admin/contractors', data={'csrf': c, 'name': 'Bad Spec', 'email': 'bad-spec@example.com', 'trades': ['Painting'], 'specialized': 'Roofing'}, headers=H); check('specialized must be ticked', 'has to be one of the ticked' in r.text)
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
r = adm.post(B + '/admin/contractors/' + cid, data={'csrf': c, 'name': 'Test Pro', 'email': 'test-pro@example.com', 'active': '0', 'trades': ['Painting'], 'specialized': 'Painting'}, headers=H, allow_redirects=False)
r = tp.get(B + '/jobs', allow_redirects=False); check('turned-off pro is signed out', r.status_code == 303)
r = adm.post(B + '/signout', data={'csrf': c}, headers=H, allow_redirects=False); r = adm.get(B + '/admin', allow_redirects=False); check('sign out works', r.status_code == 303)
# ---- trades, availability, search, quotes, matching, sheet sync (Dec 25)
adm = signin('demo-admin@example.com'); c = csrf(adm.get(B + '/admin').text)
r = adm.get(B + '/admin/contractors?q=roofing'); check('search by trade finds roofer', 'Ray Turner' in r.text and 'Maria Lopez' not in r.text and 'Specializes in Roofing' in r.text)
r = adm.get(B + '/admin/contractors?q=techos'); check('search by Spanish trade name', 'Ray Turner' in r.text)
r = adm.get(B + '/admin/contractors?q=lopez+fence'); check('search by company', 'Maria Lopez' in r.text and 'Ray Turner' not in r.text and 'Specializes in Fencing' in r.text)
r = adm.get(B + '/admin/contractors?q=fencing'); check('fencing search lists specialist first', 'Maria Lopez' in r.text and 'Sam Okafor' in r.text and r.text.index('Maria Lopez') < r.text.index('Sam Okafor'))
r = adm.get(B + '/admin/contractors?q=fencing&avail=1'); check('available filter hides unavailable', 'Sam Okafor' not in r.text and 'Maria Lopez' in r.text)
r = adm.get(B + '/admin/contractors?q=fencing&spec=1'); check('specialized filter', 'Maria Lopez' in r.text and 'Sam Okafor' not in r.text)
r = adm.get(B + '/admin/contractors?q=nobody+here'); check('no match message', 'No one matches' in r.text)
r = adm.get(B + '/admin'); check('overview shows quotes to match', 'Quote requests to match' in r.text)
# admin to-do list
def todo_state(html, label):
    for m in re.finditer(r'<li class="todo-item (\w+)"[^>]*>(.*?)(?:<template|</li>)', html, re.S):
        if label in m.group(2): return m.group(1)
    return None
r = adm.get(B + '/admin'); check('to-do list greets admin', 'Your to-do list' in r.text and 'todo-wrap' in r.text and re.search(r'Find jobs for contractors \(0/\d+\)', r.text) is not None)
check('bad-lead item ignores other job updates', 'Look over bad-lead reports (' not in r.text)
rc = csrf(roof.get(B + '/jobs/7').text)
r = roof.post(B + '/jobs/7', data={'csrf': rc, 'status': 'Bad lead', 'reason': 'Wrong number'}, headers=H, allow_redirects=False); check('roofer reports a bad lead', r.status_code == 303)
r = adm.get(B + '/admin?todo=1'); check('bad-lead item counts the report', 'Look over bad-lead reports (0/1)' in r.text and '/admin/jobs?s=bad' in r.text)
r = adm.get(B + '/admin/jobs?s=bad'); check('bad-lead list shows the report and reason', 'DEMO-1061' in r.text and 'Wrong number' in r.text and 'DEMO-1053' not in r.text)
r = adm.post(B + '/admin/todo/late/cancel', data={'csrf': c}, headers=H, allow_redirects=False); r = follow(adm, r)
check('cancel an item for today', todo_state(r.text, 'Follow up on overdue fees') == 'cancel' and 'todo-wrap' in r.text)
r = follow(adm, adm.post(B + '/admin/todo/late/undo', data={'csrf': c}, headers=H, allow_redirects=False)); check('undo a cancel', todo_state(r.text, 'Follow up on overdue fees') == 'open')
r = follow(adm, adm.post(B + '/admin/todo/match/done', data={'csrf': c}, headers=H, allow_redirects=False)); check('check off by hand', todo_state(r.text, 'Find jobs for contractors') == 'done')
r = follow(adm, adm.post(B + '/admin/todo/add', data={'csrf': c, 'text': 'Call the sign shop'}, headers=H, allow_redirects=False)); check('add own to-do', 'Call the sign shop' in r.text and 'Check off Call the sign shop' in r.text)
oid = re.search(r'/admin/todo/own/(\d+)/done', r.text).group(1)
r = follow(adm, adm.post(B + '/admin/todo/own/' + oid + '/cancel', data={'csrf': c}, headers=H, allow_redirects=False)); check('cancel own to-do', todo_state(r.text, 'Call the sign shop') == 'cancel')
r = adm.post(B + '/admin/todo/add', data={'text': 'no csrf'}, headers=H, allow_redirects=False); check('to-do needs csrf', r.status_code == 303 and '/signin' in r.headers['Location'])
r = adm.get(B + '/admin/todo/hide', allow_redirects=False); ck = re.search(r'ds_todo=([^;]+)', r.headers.get('Set-Cookie', ''))
check('dashboard button hides list', r.status_code == 303 and ck is not None)
a2 = requests.Session(); a2.headers['Cookie'] = adm.headers['Cookie'] + '; ds_todo=' + ck.group(1)
r = a2.get(B + '/admin'); check('list stays hidden after', 'todo-wrap' not in r.text and 'Your to-do list (' in r.text)
r = a2.get(B + '/admin?todo=1'); check('list reopens from button', 'todo-wrap' in r.text)
r = pro.post(B + '/admin/todo/add', data={'csrf': csrf(pro.get(B + '/jobs').text), 'text': 'x'}, headers=H, allow_redirects=False); check('pro cannot add admin to-dos', r.status_code == 404)
r = adm.post(B + '/admin/todo/late/done', data={'csrf': c}, headers={'Origin': B, 'X-Requested-With': 'fetch'}, allow_redirects=False); check('tap saves without a reload', r.status_code == 204)
r = adm.get(B + '/admin?todo=1'); check('tap was saved', todo_state(r.text, 'Follow up on overdue fees') == 'done')
adm.post(B + '/admin/todo/late/undo', data={'csrf': c}, headers={'Origin': B, 'X-Requested-With': 'fetch'}, allow_redirects=False)
# give out jobs from the home page
r = adm.get(B + '/admin'); check('home page lists jobs to give out', 'Give out jobs (' in r.text and 'Give to ' in r.text)
m = re.search(r'action="/admin/quotes/(\d+)/match">.*?name="contractor_id" value="(\d+)"><input type="hidden" name="back" value="home">', r.text)
gq, gc = m.group(1), m.group(2)
r = adm.post(B + '/admin/quotes/' + gq + '/match', data={'csrf': c, 'contractor_id': gc, 'back': 'home'}, headers=H, allow_redirects=False)
check('give from home goes back home', r.status_code == 303 and r.headers['Location'].startswith('/admin?m=given'))
r = adm.get(B + '/admin?m=given'); check('home shows it was given', 'Job sent.' in r.text and 'Given out today' in r.text and 'Take it back' in r.text)
r = adm.post(B + '/admin/quotes/' + gq + '/unmatch', data={'csrf': c, 'back': 'home'}, headers=H, allow_redirects=False)
check('take back from home', r.status_code == 303 and 'm=takenback' in r.headers['Location'])
r = adm.get(B + '/admin'); check('request waiting again', ('/admin/quotes/' + gq + '/match') in r.text)
r = adm.get(B + '/admin/quotes'); check('quotes list', 'DEMO-2101' in r.text and 'DEMO-2103' in r.text)
qid = re.search(r'/admin/quotes/(\d+)">Match</a></td></tr>', r.text.split('DEMO-2101')[1]).group(1)
r = adm.get(B + '/admin/quotes/' + qid); check('match page ranks fencing pros', 'Send to Maria' in r.text and 'Send to Sam' in r.text and r.text.index('Send to Maria') < r.text.index('Send to Sam') and 'Ray Turner' not in r.text.split('Or send to anyone')[0])
r = adm.post(B + '/admin/quotes/' + qid + '/match', data={'csrf': c, 'contractor_id': '2'}, headers=H, allow_redirects=False); r = follow(adm, r)
check('match sends it to the pro', 'Sent to the pro' in r.text and 'Maria Lopez' in r.text)
pro = signin('demo-pro@example.com')
r = pro.get(B + '/jobs'); check('pro sees matched request as a job', 'DEMO-2101' in r.text and 'Lee Sample' in r.text)
roof = signin('demo-roofer@example.com')
r = roof.get(B + '/jobs'); check('other pro does not see it', 'DEMO-2101' not in r.text)
r = adm.post(B + '/admin/quotes/' + qid + '/match', data={'csrf': c, 'contractor_id': '3'}, headers=H); check('cannot match twice', 'isn’t open anymore' in r.text)
r = adm.post(B + '/admin/quotes/' + qid + '/unmatch', data={'csrf': c}, headers=H, allow_redirects=False); r = follow(adm, r); check('take it back', 'Taken back' in r.text)
r = pro.get(B + '/jobs'); check('job gone after take back', 'DEMO-2101' not in r.text)
r = adm.post(B + '/admin/quotes', data={'csrf': c, 'name': 'Phone Caller', 'phone': '817-555-0130', 'trade': 'Roofing', 'zip': '76109', 'details': 'Called in'}, headers=H, allow_redirects=False); r = follow(adm, r)
check('add quote by hand', 'Phone Caller' in r.text and 'Send to Ray' in r.text)
# profile
r = pro.get(B + '/profile'); pc = csrf(r.text); check('profile shows trades', 'Trades you take' in r.text and 'value="Fencing" checked' in r.text)
r = pro.post(B + '/profile', data={'csrf': pc, 'trades': ['Fencing'], 'specialized': 'Roofing', 'available': '1'}, headers=H); check('profile spec must be ticked', 'has to be one you ticked' in r.text)
r = pro.post(B + '/profile', data={'csrf': pc, 'available': '1'}, headers=H); check('profile needs a trade', 'at least one trade' in r.text)
r = pro.post(B + '/profile', data={'csrf': pc, 'trades': ['Fencing', 'Decks', 'Landscaping'], 'specialized': 'Decks', 'available': '0', 'available_note': 'Out of town <b>'}, headers=H, allow_redirects=False); r = follow(pro, r)
check('profile saves', 'Saved.' in r.text)
r = pro.get(B + '/jobs'); check('jobs page banner when not available', 'not taking new jobs' in r.text)
r = adm.get(B + '/admin/contractors?q=landscaping'); check('admin sees new trade and availability', 'Maria Lopez' in r.text and 'Specializes in Decks' in r.text and 'Not available' in r.text and 'Out of town &lt;b&gt;' in r.text)
r = pro.get(B + '/lang?to=es&back=/profile', allow_redirects=False); r = follow(pro, r); check('profile in Spanish', 'Oficios que hace' in r.text and 'Terrazas de madera' in r.text)
pro.get(B + '/lang?to=en&back=/jobs')
r = pro.get(B + '/admin/quotes'); check('pro cannot open quotes', r.status_code == 404)
# sheet sync
r = requests.get(B + '/sync/export'); check('export needs key', r.status_code == 401)
r = requests.get(B + '/sync/export', headers={'Authorization': 'Bearer dsk_' + '0' * 48}); check('export refuses wrong key', r.status_code == 401)
r = adm.post(B + '/admin/sync/key', data={'csrf': c}, headers=H); key = re.search(r'(dsk_[a-f0-9]{48})', r.text); check('make sync key', bool(key))
A = {'Authorization': 'Bearer ' + key.group(1)}
r = requests.get(B + '/sync/export', headers=A); d = r.json() if r.status_code == 200 else {}
tabs = d.get('tabs', {})
check('export has 4 tabs', set(tabs) == {'Contractors', 'Quotes', 'Jobs', 'Invoices'})
mar = [row for row in tabs.get('Contractors', []) if row[0] == 'Maria Lopez']
check('export contractor row', bool(mar) and 'Decks' in mar[0][4] and mar[0][5] == 'Decks' and mar[0][6] == 'No')
check('export leaves out admins', not any(row[0] == 'Demo Admin' for row in tabs.get('Contractors', [])))
body = {'quotes': [{'lead_id': 'DEMO-3001', 'received': '2026-12-24', 'name': 'Form Person', 'phone': '817-555-0140', 'trade': 'Techos', 'zip': '76116', 'details': 'From the form'},
                   {'lead_id': 'DEMO-2102', 'name': 'dup'}, {'lead_id': 'DEMO-3002', 'source': 'offline'}],
        'changes': [{'row': 2, 'type': 'Match', 'lead_id': 'DEMO-3001', 'email': 'demo-roofer@example.com'},
                    {'row': 3, 'type': 'Available', 'email': 'demo-pro@example.com', 'value': 'Yes'},
                    {'row': 4, 'type': 'Quote status', 'lead_id': 'DEMO-2104', 'value': 'Closed'},
                    {'row': 5, 'type': 'Match', 'lead_id': 'NOPE-1', 'email': 'demo-roofer@example.com'},
                    {'row': 6, 'type': 'Dance', 'lead_id': 'x'}]}
r = requests.post(B + '/sync/import', json=body, headers=A); o = r.json() if r.status_code == 200 else {}
q, ch = o.get('quotes', {}), o.get('changes', {})
check('import adds new quote', q.get('DEMO-3001') == 'added')
check('import skips existing quote', q.get('DEMO-2102') == 'already here')
check('import skips empty quote', 'skipped' in q.get('DEMO-3002', ''))
check('import match done', ch.get('2') == 'done')
check('import availability done', ch.get('3') == 'done')
check('import quote status done', ch.get('4') == 'done')
check('import bad lead id errors', ch.get('5', '').startswith('error'))
check('import bad type errors', ch.get('6', '').startswith('error'))
r = roof.get(B + '/jobs'); check('sheet match reaches pro', 'DEMO-3001' in r.text and 'Form Person' in r.text)
r = adm.get(B + '/admin/quotes?status=Closed'); check('sheet status change applied', 'DEMO-2104' in r.text)
r = adm.get(B + '/admin/sync'); check('sync page shows times', 'Last copy to the sheet' in r.text and 'never' not in r.text.split('Last copy to the sheet')[1][:40])
r = requests.post(B + '/sync/import', json=body, headers=A); o = r.json(); check('import is repeat-safe', o['quotes'].get('DEMO-3001') == 'already here' and o['changes'].get('2', '').startswith('error'))

# invoice-due notice and reminders (Dec 25)
import datetime, zoneinfo
jd = signin('john.doe@example.com')
r = jd.get(B + '/jobs'); check('due notice on jobs page', 'You have an overdue invoice' in r.text and 'Overdue by 2 days' in r.text and '5 days left' in r.text and 'Pay $960' in r.text and 'Pay $360' in r.text)
r = jd.get(B + '/invoices'); check('overdue chip and notice on invoices page', 'Overdue</span>' in r.text and 'You have an overdue invoice' in r.text)
iid = re.search(r'/invoices/(\d+)">Pay \$960', r.text).group(1)
r = jd.get(B + '/invoices/' + iid); check('invoice page says overdue', 'Overdue by 2 days' in r.text)
r = adm.get(B + '/admin/invoices/' + iid + '/reminder'); check('reminder email says days, not day(s)', 'so it’s now 2 days late' in r.text and 'day(s)' not in r.text)
r = adm.get(B + '/admin/invoices'); check('admin sees overdue and reminder link', '/invoices/' + iid + '/reminder"' in r.text and 'Overdue</span>' in r.text)
r = adm.get(B + '/admin/invoices/' + iid + '/reminder'); check('reminder preview', 'is overdue' in r.text and 'john.doe@example.com' in r.text and 'isn’t set up' in r.text and 'disabled' in r.text)
r = adm.post(B + '/admin/invoices/' + iid + '/reminder', data={'csrf': csrf(r.text)}, headers=H); check('send now refused without mailer', 'isn’t set up yet' in r.text)
r = jd.get(B + '/admin/invoices/' + iid + '/reminder'); check('pro cannot open reminder page', r.status_code == 404)
t1 = signin('test1@example.com'); r = t1.get(B + '/jobs'); check('no notice when nothing is due', 'invoice due' not in r.text and 'overdue invoice' not in r.text)
r = pro.get(B + '/invoices'); due7 = (datetime.datetime.now(zoneinfo.ZoneInfo('America/Chicago')).date() + datetime.timedelta(days=7))
check('new invoice due 7 days after invoice date', due7.strftime('%b ') + str(due7.day) + due7.strftime(', %Y') in r.text and '7 days left' in pro.get(B + '/jobs').text)
jes = signin('jane.doe@example.com'); r = jes.get(B + '/jobs'); check('no notice for jane', 'Tiene una factura' not in r.text)
r = jd.get(B + '/jobs'); check('overdue notice says it puts the agreement at risk', 'This is past due, so please pay it today. Overdue fees put your agreement with Downstreet at risk.' in r.text)
if len(sys.argv) > 2:  # 3 days or less left: amber notice that asks for attention now (Dec 27)
    import sqlite3; dbc = sqlite3.connect(sys.argv[2]); d2 = (datetime.datetime.now(zoneinfo.ZoneInfo('America/Chicago')).date() + datetime.timedelta(days=2)).isoformat()
    cur = dbc.execute("INSERT INTO invoices (contractor_id, amount_cents, status, due_on) SELECT id, 15000, 'open', ? FROM contractors WHERE email = 'test1@example.com'", (d2,)); dbc.commit(); soon_id = cur.lastrowid
    r = t1.get(B + '/jobs'); check('due-soon notice', 'Please pay your invoice soon' in r.text and 'This needs your attention now. Paying on time keeps your agreement with Downstreet in good standing, and overdue fees put it at risk.' in r.text and 'Pay $150 now' in r.text and '2 days left' in r.text and 'role="alert"' in r.text)
    r = adm.get(B + '/admin/invoices/' + str(soon_id) + '/reminder'); check('due-soon email wording', 'Please pay soon: INV-' in r.text and 'overdue fees put it at risk' in r.text)
    dbc.execute('DELETE FROM invoices WHERE id = ?', (soon_id,)); dbc.commit(); dbc.close()

# Dec 27: "Selected" instead of "Won", small fee calculator, more time on an invoice
r = jd.get(B + '/jobs'); check('selected wording, no won', 'Selected' in r.text and '>Won<' not in r.text and 'Won this month' not in r.text)
check('fee calculator on my jobs', 'Fee calculator' in r.text and 'id="fc-fee"' in r.text and "jobs you aren’t selected for" in r.text)
r = jd.get(B + '/jobs?amt=13800'); check('calculator works without javascript', '$2,380' in r.text and '$11,420' in r.text)
r = adm.get(B + '/admin/jobs'); check('admin says selected', 'Selected' in r.text and '>Won<' not in r.text)
open_inv = re.search(r'/invoices/(\d+)"', jd.get(B + '/invoices').text)
soon = [m for m in re.findall(r'href="/invoices/(\d+)"', jd.get(B + '/invoices').text)]
r = jd.get(B + '/invoices/' + soon[-1]); check('more time form on invoice', 'Need more time?' in r.text and 'name="days"' in r.text)
xid = soon[-1]
r = jd.post(B + '/invoices/' + xid + '/extension', data={'csrf': csrf(r.text), 'days': '9', 'reason': ''}, headers=H, allow_redirects=False); check('reason needed', 'x=reason' in r.headers.get('Location', ''))
r = jd.get(B + '/invoices/' + xid)
r = jd.post(B + '/invoices/' + xid + '/extension', data={'csrf': csrf(r.text), 'days': '9', 'reason': 'Homeowner check clears Friday'}, headers=H, allow_redirects=False)
r = jd.get(B + r.headers['Location']); check('request sent and shown', 'Your request was sent' in r.text and 'You asked for 7 more days' in r.text)
r = jd.post(B + '/invoices/' + xid + '/extension', data={'csrf': csrf(r.text), 'days': '3', 'reason': 'again'}, headers=H, allow_redirects=False); check('only one request per invoice', 'x=used' in r.headers.get('Location', ''))
r = adm.get(B + '/admin'); check('admin sees request waiting', 'for more time</b> waiting' in r.text)
r = adm.get(B + '/admin/extensions'); check('admin list shows request', 'Homeowner check clears Friday' in r.text and '7 more days' in r.text)
eid = re.search(r'/admin/extensions/(\d+)/approve', r.text).group(1)
r = jd.post(B + '/admin/extensions/' + eid + '/approve', data={'csrf': csrf(jd.get(B + '/jobs').text)}, headers=H, allow_redirects=False); check('pro cannot approve', r.status_code in (403, 404) or 'signin' in r.headers.get('Location', ''))
r = adm.post(B + '/admin/extensions/' + eid + '/approve', data={'csrf': csrf(adm.get(B + '/admin/extensions').text)}, headers=H, allow_redirects=False)
r = jd.get(B + '/invoices/' + xid); check('pro sees approved final date', 'More time approved' in r.text and 'This is the final date' in r.text)
if len(sys.argv) > 2:
    import sqlite3; dbc = sqlite3.connect(sys.argv[2])
    dbc.execute("UPDATE invoices SET due_on = date('now', '-6 hours', '-1 day') WHERE id = ?", (xid,)); dbc.commit()
    r = jd.get(B + '/jobs'); r = jd.get(B + '/jobs'); check('agreement ends after extended date passes', 'Your agreement with Downstreet has ended' in r.text)
    r = adm.get(B + '/admin'); check('admin alerted', 'Agreement ended:' in r.text and 'John Doe' in r.text)
    jdid = dbc.execute("SELECT id FROM contractors WHERE email = 'john.doe@example.com'").fetchone()[0]
    r = adm.get(B + '/admin/contractors/' + str(jdid)); check('restore button', 'Restore agreement' in r.text)
    r = adm.post(B + '/admin/contractors/' + str(jdid) + '/restore', data={'csrf': csrf(r.text)}, headers=H, allow_redirects=False)
    check('restored', dbc.execute("SELECT agreement_ended_at FROM contractors WHERE id = ?", (jdid,)).fetchone()[0] is None)
    dbc.close()

# phone app and one-tap Accept (Dec 25)
r = requests.get(B + '/manifest.webmanifest'); mf = r.json() if r.status_code == 200 else {}
check('manifest served', mf.get('display') == 'standalone' and any(i['sizes'] == '512x512' for i in mf.get('icons', [])))
r = requests.get(B + '/icon-192.png'); check('png icon is a real png', r.content[:8] == b'\x89PNG\r\n\x1a\n' and r.headers.get('Content-Type') == 'image/png' and len(r.content) > 100)
import struct; check('png icon is 192 wide', struct.unpack('>I', r.content[16:20])[0] == 192)
r = requests.get(B + '/sw.js'); check('service worker served', 'caches' in r.text and 'javascript' in r.headers.get('Content-Type', ''))
r = requests.get(B + '/offline'); check('offline page', 'offline' in r.text)
r = jd.get(B + '/jobs'); check('jobs page links manifest and hint', 'rel="manifest"' in r.text and 'home screen' in r.text and 'serviceWorker' in r.text)
r = pro.get(B + '/jobs'); acc = re.findall(r'action="/jobs/(\d+)/accept"', r.text); check('new jobs show Accept', len(acc) >= 1 and 'Accept job' in r.text)
c = csrf(r.text); jid = acc[0]
r = follow(pro, pro.post(B + '/jobs/' + jid + '/accept', data={'csrf': c}, headers=H, allow_redirects=False)); check('accept works', 'You accepted this job' in r.text and 'action="/jobs/' + jid + '/accept"' not in r.text and 'Accepted</span>' in r.text)
r = adm.get(B + '/admin/jobs'); check('admin sees accepted', 'Accepted ' in r.text)
r = roof.get(B + '/jobs'); rc = csrf(r.text)
r = roof.post(B + '/jobs/' + jid + '/accept', data={'csrf': rc}, headers=H, allow_redirects=False); r2 = pro.get(B + '/jobs')
check('other pro cannot accept', r2.text.count('Accepted</span>') == 1)
r = pro.post(B + '/jobs/' + jid + '/accept', data={'csrf': 'bad'}, headers=H, allow_redirects=False); check('accept needs csrf', r.status_code == 303 and 'signin' in r.headers['Location'])
r = jd.get(B + '/invoices/' + iid); check('apple pay wording', 'Apple Pay' in r.text)

# homeowner chat (Dec 25)
def hsignin(email):
    s = requests.Session()
    r = s.post(B + '/h/signin', data={'email': email}, headers=H)
    m = re.search(r'your code is <b>(\d{6})</b>', r.text)
    if not m: return None, r
    r = s.post(B + '/h/verify', data={'email': email, 'code': m.group(1)}, headers=H, allow_redirects=False)
    tok = re.search(r'ds_h=([a-f0-9]{64})', r.headers.get('Set-Cookie', ''))
    if tok: s.headers['Cookie'] = 'ds_h=' + tok.group(1)
    return s, r
ho, r = hsignin('sky.sample@example.com'); check('homeowner signs in with a code', ho is not None and r.status_code == 303)
r = ho.get(B + '/h'); check('homeowner sees their job and pro', 'Gutter replacement' in r.text and 'John Doe' in r.text and 'Hail damage' not in r.text)
hj = re.search(r'/h/chat/(\d+)"', r.text).group(1)
r = ho.get(B + '/h/chat/' + hj); check('homeowner sees chat history', 'downspout' in r.text and 'Thursday after 3' in r.text)
hc = csrf(r.text)
r = ho.post(B + '/h/chat/' + hj, data={'csrf': hc, 'body': 'Thursday works <script>alert(1)</script>'}, headers=H, allow_redirects=False); check('homeowner sends a message', r.status_code == 303)
r = jd.get(B + '/jobs/' + hj + '/chat'); check('pro sees the message, escaped', 'Thursday works &lt;script&gt;' in r.text and 'alert(1)</script>' not in r.text)
if len(sys.argv) > 2:
    import sqlite3; keys_on = sqlite3.connect(sys.argv[2]).execute("SELECT body FROM messages ORDER BY id DESC LIMIT 1").fetchone()[0].startswith('enc1:')
    en_line, es_line = 'Messages are stored encrypted.', 'Los mensajes se guardan cifrados.'
    r1 = jd.get(B + '/jobs/' + hj + '/chat').text; r2 = ho.get(B + '/h/chat/' + hj).text
    jd.get(B + '/lang?to=es&back=/jobs'); r3 = jd.get(B + '/jobs/' + hj + '/chat').text; jd.get(B + '/lang?to=en&back=/jobs')
    check('encryption line shows only when messages are encrypted (pro, homeowner, Spanish)', (en_line in r1) == keys_on and (en_line in r2) == keys_on and (es_line in r3) == keys_on)
r = jd.get(B + '/jobs'); check('pro job card links messages', '/jobs/' + hj + '/chat">Messages (3)' in r.text)
jc = csrf(jd.get(B + '/jobs/' + hj + '/chat').text)
r = jd.post(B + '/jobs/' + hj + '/chat', data={'csrf': 'bad', 'body': 'x'}, headers=H, allow_redirects=False); check('pro chat post needs csrf', 'signin' in r.headers.get('Location', ''))
jd.post(B + '/jobs/' + hj + '/chat', data={'csrf': jc, 'body': 'See you then.'}, headers=H)
r = ho.get(B + '/h/chat/' + hj + '/poll?after=0'); o = r.json() if r.status_code == 200 else {}
check('homeowner poll gets new messages', any(m['body'] == 'See you then.' and m['sender'] == 'pro' for m in o.get('msgs', [])))
r = ho.get(B + '/h/chat/1', allow_redirects=False); check('homeowner cannot open another job chat', r.status_code == 303)
r = ho.post(B + '/h/chat/' + hj, data={'csrf': 'bad', 'body': 'x'}, headers=H, allow_redirects=False); check('homeowner post needs csrf', r.status_code == 303 and r.headers['Location'] == '/h')
r = roof.get(B + '/jobs/' + hj + '/chat'); check('other pro cannot open the chat', r.status_code == 404)
r = requests.get(B + '/h/chat/' + hj, allow_redirects=False); check('signed-out homeowner sent to sign-in', r.status_code == 303)
x, r = hsignin('nobody.here@example.com'); check('unknown homeowner email gets no code', x is None and 'Check your email' in r.text)
r = adm.get(B + '/admin/chats'); check('admin chat list', 'Gutter replacement' in r.text and '/admin/chats/' + hj in r.text)
adm.get(B + '/admin/chats/' + hj); r = adm.get(B + '/admin/chats/' + hj); check('admin read is logged', 'This read was logged' in r.text and 'demo-admin@example.com (' in r.text and 'See you then.' in r.text)
r = jd.get(B + '/admin/chats'); check('pro cannot open admin chats', r.status_code == 404)
c = csrf(adm.get(B + '/admin/jobs/1').text)
r = adm.get(B + '/admin/jobs/1'); check('admin job form has homeowner email', 'name="homeowner_email"' in r.text and 'pat.sample@example.com' in r.text)

# ratings, job history and nearby pros (Dec 27)
r = ho.get(B + '/h/chat/' + hj); check('homeowner can rate a finished job', 'How did John do?' in r.text and 'name="stars"' in r.text)
r = ho.post(B + '/h/chat/' + hj + '/rate', data={'csrf': csrf(r.text), 'stars': '5', 'comment': 'Great <b>work</b>'}, headers=H, allow_redirects=False)
check('rating saves', r.status_code == 303 and 'rated=1' in r.headers['Location'])
r = ho.get(B + '/h/chat/' + hj + '?rated=1'); check('homeowner sees their rating', 'You rated this job 5 of 5 stars.' in r.text and 'Your rating is saved' in r.text)
r = ho.post(B + '/h/chat/' + hj + '/rate', data={'csrf': csrf(r.text), 'stars': '9'}, headers=H, allow_redirects=False); r = ho.get(B + '/h/chat/' + hj)
check('bad star value ignored', 'You rated this job 5 of 5 stars.' in r.text)
r = ho.post(B + '/h/chat/' + hj + '/rate', data={'csrf': 'bad', 'stars': '1'}, headers=H, allow_redirects=False); check('rating needs csrf', r.headers.get('Location') == '/h')
ph, r = hsignin('pat.sample@example.com'); r = ph.get(B + '/h/chat/1'); check('no rating box before the job is done', 'name="stars"' not in r.text)
r = ho.get(B + '/profile', allow_redirects=False); check('homeowner cannot see job history', r.status_code == 303)
r = jd.get(B + '/profile'); check('pro sees own history, no average yet', 'Your job history' in r.text and 'shows after 5 completed jobs' in r.text and 'aria-label="5 of 5 stars"' not in r.text and 'name="zip"' in r.text)
r = pro.get(B + '/profile'); check('pro with 5 jobs sees average', 'Your average rating: 4.8 of 5' in r.text and 'DEMO-1014' in r.text)
r = adm.get(B + '/admin'); check('home ranks with ratings and place', re.search(r'★ 4\.\d · \d+ jobs', r.text) is not None and 'New · ' in r.text and 'Same ZIP' in r.text)
mid = re.search(r'href="/admin/contractors/(\d+)">Open</a>', adm.get(B + '/admin/contractors?q=Maria').text).group(1)
r = adm.get(B + '/admin/contractors/' + mid); check('admin sees pro job history', 'Job history' in r.text and 'never homeowners' in r.text and 'DEMO-1021' in r.text)
r = adm.get(B + '/admin/jobs/' + hj); check('admin sees homeowner rating', 'Homeowner rating' in r.text and 'Great &lt;b&gt;work&lt;/b&gt;' in r.text)
ac = csrf(adm.get(B + '/admin/contractors').text)
for k in range(6): adm.post(B + '/admin/contractors', data={'csrf': ac, 'name': 'Solar Pro %d' % k, 'email': 'solar%d@example.com' % k, 'trades': ['Solar'], 'city': 'Plano', 'zip': '75024'}, headers=H, allow_redirects=False)
adm.post(B + '/admin/quotes', data={'csrf': ac, 'lead_id': 'DEMO-2199', 'name': 'Solar Sample', 'phone': '817-555-0100', 'trade': 'Solar', 'city': 'Plano', 'zip': '75024', 'details': 'Panels'}, headers=H, allow_redirects=False)
r = adm.get(B + '/admin'); qs = re.search(r'id="q(\d+)"><div class="top"><h3>Solar', r.text).group(1)
check('show 5 more button', ('/admin?p' + qs + '=10#q' + qs) in r.text and r.text.split('id="q' + qs + '"')[1].split('give-q')[0].count('Give to ') == 5)
r = adm.get(B + '/admin?p' + qs + '=10'); check('5 more shows the rest', r.text.split('id="q' + qs + '"')[1].split('give-q')[0].count('Give to ') > 5 and 'Same ZIP' in r.text.split('id="q' + qs + '"')[1].split('give-q')[0])
r = adm.get(B + '/admin/quotes/' + qs); check('quote page shows 5 and more', 'Show 5 more' in r.text and r.text.count('>Send to ') == 5)

# security round 1 (Dec 25)
r0 = requests.Session(); r0.post(B + '/signin', data={'email': 'demo-admin@example.com'}, headers=H)
import re as _re
code = _re.search(r'your code is <b>(\d{6})</b>', r0.post(B + '/signin', data={'email': 'demo-admin@example.com'}, headers=H).text).group(1)
r = r0.post(B + '/signin/verify', data={'email': 'demo-admin@example.com', 'code': code}, headers=H, allow_redirects=False)
check('admin session lasts 12 hours', 'Max-Age=43200' in r.headers.get('Set-Cookie', ''))
r = pro.get(B + '/jobs'); check('security headers', 'max-age=31536000' in r.headers.get('Strict-Transport-Security', '') and r.headers.get('X-Frame-Options') == 'DENY')
# a real contractor turns the demo accounts off
c = csrf(adm.get(B + '/admin/contractors').text)
adm.post(B + '/admin/contractors', data={'csrf': c, 'name': 'Real Pro', 'email': 'real.pro@gmail.com', 'trades': ['Painting']}, headers=H, allow_redirects=False)
r = pro.get(B + '/jobs', allow_redirects=False); check('demo session stops once a real pro exists', r.status_code == 303)
r = requests.post(B + '/signin', data={'email': 'demo-pro@example.com'}, headers=H); check('demo sign-in stops once a real pro exists', 'your code is' not in r.text)
if len(sys.argv) > 2:
    import sqlite3; dbx = sqlite3.connect(sys.argv[2])
    cnt = lambda k: (dbx.execute("SELECT n FROM counters WHERE k = ?", (k,)).fetchone() or [0])[0]
    check('quote counter matches the table', cnt('quotes_new') == dbx.execute("SELECT COUNT(*) FROM quotes WHERE status = 'New'").fetchone()[0])
    check('more-time counter matches the table', cnt('ext_pending') == dbx.execute("SELECT COUNT(*) FROM extensions WHERE status = 'pending'").fetchone()[0])
    check('ended counter matches the table', cnt('ended') == dbx.execute("SELECT COUNT(*) FROM contractors WHERE agreement_ended_at IS NOT NULL").fetchone()[0])
    dbx.close()
print('\n%d failures' % len(fails)); sys.exit(1 if fails else 0)
