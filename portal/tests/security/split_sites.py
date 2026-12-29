# Checks the two front doors: the admin site (ADMIN_SITE=1) and the pro site (PRO_ONLY=1). Usage: split_sites.py <url> admin|pro
import re, sys, requests
B=[a for a in sys.argv if a.startswith('http')][0]; mode='admin' if 'admin' in sys.argv else 'pro'; H={'Origin':B}; fails=[]
def check(n,c):
    print(('PASS ' if c else 'FAIL ')+n)
    if not c: fails.append(n)
def code(email):
    s=requests.Session(); r=s.post(B+'/signin',data={'email':email},headers=H,allow_redirects=False)
    m=re.search(r'your code is <b>(\d{6})</b>',r.text)
    if not m: return s, None
    r=s.post(B+'/signin/verify',data={'email':email,'code':m.group(1)},headers=H,allow_redirects=False); return s, r
if mode=='admin':
    s,r=code('john.doe@example.com'); check('pro gets no code on admin site', r is None)
    s,r=code('demo-admin@example.com'); check('admin signs in', r is not None)
    r=s.get(B+'/admin'); check('admin page loads green', r.status_code==200 and '#22C55E' in r.text and 'ADMIN' in r.text and '/jobs"' not in r.text)
    check('no pro pages', s.get(B+'/jobs').status_code==404 and requests.get(B+'/h').status_code==404)
    r=s.get(B+'/signin'); 
    check('staff sign-in wording', 'Staff sign-in' in requests.get(B+'/signin').text)
    check('footer names the admin site', 'Downstreet Admin · Fort Worth' in requests.get(B+'/signin').text)
else:
    s,r=code('demo-admin@example.com'); check('admin gets no code on pro site', r is None)
    s,r=code('john.doe@example.com'); check('pro signs in', r is not None)
    r=s.get(B+'/jobs'); check('no admin link', '/admin"' not in r.text and r.status_code==200)
    check('admin pages gone', s.get(B+'/admin').status_code==404)
    check('footer names the pro site', 'Downstreet Pro · Fort Worth' in requests.get(B+'/signin').text)
print(len(fails),'failures')
