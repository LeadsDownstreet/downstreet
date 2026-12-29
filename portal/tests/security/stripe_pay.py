# Paying an invoice by card in Stripe test mode, against a local stand-in for Stripe. Usage: stripe_pay.py <url>
import re, sys, time, json, hmac, hashlib, requests
B=[a for a in sys.argv if a.startswith('http')][0]; H={'Origin':B}; fails=[]
def check(n,c):
    print(('PASS ' if c else 'FAIL ')+n)
    if not c: fails.append(n)
def signin(email):
    s=requests.Session(); r=s.post(B+'/signin',data={'email':email},headers=H)
    code=re.search(r'your code is <b>(\d{6})</b>',r.text).group(1)
    r=s.post(B+'/signin/verify',data={'email':email,'code':code},headers=H,allow_redirects=False)
    s.headers['Cookie']='ds_s='+re.search(r'ds_s=([a-f0-9]{64})',r.headers.get('Set-Cookie','')).group(1); return s
def csrf(t): return re.search(r'name="csrf" value="([a-f0-9]+)"',t).group(1)
def hook(obj, typ='checkout.session.completed', secret='whsec_test'):
    body=json.dumps({'type':typ,'data':{'object':obj}}); ts=str(int(time.time()))
    sig=hmac.new(secret.encode(),(ts+'.'+body).encode(),hashlib.sha256).hexdigest()
    return requests.post(B+'/stripe/webhook',data=body,headers={'Stripe-Signature':'t='+ts+',v1='+sig,'Content-Type':'application/json'})
john=signin('john.doe@example.com')
lst=john.get(B+'/invoices').text
pages={i: john.get(B+'/invoices/'+i).text for i in sorted(set(re.findall(r'/invoices/(\d+)"', lst)))}
pick=lambda job: next((i for i,t in pages.items() if job in t), None)
I4, I5 = pick('DEMO-4001'), pick('DEMO-4002')
N4, N5 = 'INV-%d' % (1000+int(I4 or 0)), 'INV-%d' % (1000+int(I5 or 0))
check('John has his two open invoices', I4 is not None and I5 is not None)
r=john.get(B+'/invoices/'+I5); check('card button and test-mode note show', 'Pay by card' in r.text and '$360' in r.text and 'Stripe test mode' in r.text)
r=john.post(B+'/invoices/'+I5+'/stripe',data={'csrf':csrf(r.text)},headers=H,allow_redirects=False)
loc=r.headers.get('Location',''); check('goes to Stripe checkout', r.status_code==303 and loc.startswith('https://checkout.stripe.com/c/pay/cs_test_'))
sid=loc.rsplit('/',1)[1]
r=john.get(B+'/pay/done?session_id='+sid); check('back from checkout: invoice paid', N5 in r.text and ('Paid' in r.text))
r=john.get(B+'/invoices'); check('invoice list shows it paid', re.search(N5+r'</b>(?:(?!</tr>).)*Paid', r.text, re.S) is not None)
# someone else's session id does nothing for another pro
jane=signin('jane.doe@example.com'); r=jane.get(B+'/pay/done?session_id='+sid,allow_redirects=False); check('another pro cannot use the session', r.status_code==303)
# webhook path for the overdue invoice
r=john.get(B+'/invoices/'+I4); r=john.post(B+'/invoices/'+I4+'/stripe',data={'csrf':csrf(r.text)},headers=H,allow_redirects=False); sid2=r.headers['Location'].rsplit('/',1)[1]
r=hook({'id':sid2,'metadata':{'invoice_id':I4},'amount_total':1,'currency':'usd','payment_status':'paid','status':'complete'}); check('webhook with wrong amount accepted but not paid', r.status_code==200 and re.search(N4+r'</b>(?:(?!</tr>).)*Paid', john.get(B+'/invoices').text, re.S) is None)
r=hook({'id':sid2,'metadata':{'invoice_id':I4},'amount_total':96000,'currency':'usd','payment_status':'paid','status':'complete'},secret='whsec_wrong'); check('webhook with bad signature refused', r.status_code==400)
r=hook({'id':sid2,'metadata':{'invoice_id':I4},'amount_total':96000,'currency':'usd','payment_status':'paid','status':'complete'}); check('signed webhook marks it paid', r.status_code==200 and re.search(N4+r'</b>(?:(?!</tr>).)*Paid', john.get(B+'/invoices').text, re.S) is not None)
r=john.get(B+'/jobs'); check('overdue notice gone once paid', 'overdue invoice' not in r.text)
print(len(fails),'failures')
