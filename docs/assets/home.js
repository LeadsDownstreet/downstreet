/* Built by tools/build.py from src/home.dc.html. Edit the source, then rebuild. */
(function () {
var TEMPLATE = ["\n",["div",{"class":"{{rootClass}}","style":"{{rootVars}} background: var(--bg); color: var(--text); font-family: Inter, system-ui, sans-serif; font-size: 17px; line-height: 1.55"},["\n",["header",{"style":"position: sticky; top: 0; z-index: 50; padding: 18px clamp(20px, 5vw, 64px); border-bottom: 1px solid var(--line); background: var(--bg)"},["\n",["nav",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px","aria-label":"Main"},["\n",["a",{"href":"#top","onclick":"{{goHome}}","style":"display: flex; align-items: center; gap: 11px; text-decoration: none; color: var(--text)"},["\n",["div",{"style":"{{m40.box}}","role":"img","aria-label":"{{brandAlt}}"},["\n",["sc-for",{"list":"{{m40.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["span",{"class":"brand-word","style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 27px; line-height: 1; letter-spacing: -0.025em"},["Downstreet"]],"\n"]],"\n",["div",{"class":"tabs"},["\n",["sc-for",{"list":"{{tabs}}","as":"t","hint-placeholder-count":"5"},["\n",["button",{"type":"button","onclick":"{{t.go}}","aria-current":"{{t.current}}","style":"{{t.style}}"},["{{t.label}}"]],"\n"]],"\n",["a",{"class":"pro-tab","href":"/downstreet/pro/","style":"display: none; align-items: center; color: var(--text); text-decoration: none; font-weight: 600; white-space: nowrap"},["For Pros"]],"\n"]],"\n",["a",{"class":"pro-link","href":"/downstreet/pro/","style":"display: inline-flex; align-items: center; gap: 7px; min-height: 44px; padding: 0 4px; color: var(--text); text-decoration: none; font-weight: 600; font-size: 15px; white-space: nowrap"},["For Pros"]],"\n",["a",{"class":"lang-link ","data-lang-switch":"","href":"#","hreflang":"es","lang":"es","aria-label":"Ver este sitio en español","style":"display: inline-flex; align-items: center; justify-content: center; min-height: 40px; min-width: 44px; padding: 0 12px; box-sizing: border-box; border: 1px solid var(--line); border-radius: 8px; color: var(--text); text-decoration: none; font-weight: 600; font-size: 14px; white-space: nowrap"},[["span",{"class":"lang-long"},["Español"]],["span",{"class":"lang-short"},["ES"]]]],"\n",["button",{"type":"button","class":"theme-toggle","onclick":"{{toggleTheme}}","aria-pressed":"{{darkPressed}}","aria-label":"{{themeLabel}}","title":"{{themeLabel}}","style":"width: 44px; height: 44px; flex: none; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); color: var(--text); cursor: pointer; padding: 0"},["\n",["sc-if",{"value":"{{isDark}}","hint-placeholder-val":"{{ false }}"},[["svg",{"viewBox":"0 0 24 24","width":"20","height":"20","aria-hidden":"true"},[["path",{"d":"M12 4 V2 M12 22 V20 M4 12 H2 M22 12 H20 M6.3 6.3 L4.9 4.9 M19.1 19.1 L17.7 17.7 M6.3 17.7 L4.9 19.1 M19.1 4.9 L17.7 6.3","style":"fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round"},[]],["path",{"d":"M12 7 A5 5 0 1 0 12 17 A5 5 0 1 0 12 7 Z","style":"fill: currentColor"},[]]]]]],"\n",["sc-if",{"value":"{{isLight}}","hint-placeholder-val":"{{ true }}"},[["svg",{"viewBox":"0 0 24 24","width":"20","height":"20","aria-hidden":"true"},[["path",{"d":"M20 14.5 A8.5 8.5 0 0 1 9.5 4 A8.5 8.5 0 1 0 20 14.5 Z","style":"fill: currentColor"},[]]]]]],"\n"]],"\n",["button",{"type":"button","class":"{{ctaClass}}","onclick":"{{ctaGo}}","style":"min-height: 44px; display: inline-flex; align-items: center; gap: 8px; background: var(--btn); color: var(--btn-text); border: none; padding: 11px 20px; border-radius: 8px; font: inherit; font-weight: 700; font-size: 15px; white-space: nowrap; cursor: pointer"},[["svg",{"viewBox":"0 0 24 24","width":"18","height":"18","aria-hidden":"true","style":"flex: none"},[["path",{"d":"M7 22 V13 C7 9.5 9.5 7 13 7 H15","style":"fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: butt"},[]],["path",{"d":"M14 2 L21.5 7 L14 12 Z","style":"fill: currentColor"},[]]]],"{{ctaLabel}}"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isHome}}","hint-placeholder-val":"{{ true }}"},["\n",["section",{"id":"top","style":"padding: clamp(40px, 7vw, 88px) clamp(20px, 5vw, 64px) clamp(48px, 7vw, 88px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: clamp(36px, 5vw, 64px); align-items: center"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 22px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["HOME PROS · FORT WORTH AND NEARBY"]],"\n",["h1",{"style":"margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(44px, 6.2vw, 80px); line-height: 0.98; letter-spacing: -0.03em"},["Need a pro? There’s one ",["span",{"class":"hl"},["down the street."]]]],"\n",["p",{"style":"margin: 0; max-width: 520px; font-size: 20px; color: var(--body)"},["Tell us what needs doing. We’ll call you to go over it, then set you up with a local pro."]],"\n",["ul",{"style":"list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px"},["\n",["sc-for",{"list":"{{points}}","as":"p","hint-placeholder-count":"3"},["\n",["li",{"style":"display: flex; align-items: center; gap: 12px; font-weight: 600"},[["span",{"style":"width: 18px; height: 5px; border-radius: 3px; background: #F5C400; box-shadow: 0 0 0 1px rgba(30,34,38,0.18); flex: none","aria-hidden":"true"},[]],"{{p}}"]],"\n"]],"\n"]],"\n"]],"\n",["div",{"id":"get","style":"background: var(--surface); border: 1px solid var(--line); border-radius: 24px; padding: clamp(22px, 3.4vw, 36px); box-shadow: 0 18px 40px -28px rgba(30,34,38,0.45)"},["\n",["sc-if",{"value":"{{sent}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px; min-height: 520px; justify-content: center"},["\n",["div",{"style":"{{m56.box}}","role":"img","aria-label":"Downstreet logo"},["\n",["sc-for",{"list":"{{m56.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 34px; line-height: 1.05; letter-spacing: -0.02em"},["{{thanksTitle}}"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["{{thanksBody}}"]],"\n",["button",{"type":"button","onclick":"{{reset}}","style":"align-self: flex-start; min-height: 44px; margin-top: 6px; background: none; border: 2px solid var(--text); border-radius: 8px; padding: 10px 22px; font: inherit; font-weight: 600; color: var(--text); cursor: pointer"},["Send another request"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{notSent}}","hint-placeholder-val":"{{ true }}"},["\n",["form",{"onsubmit":"{{submit}}","style":"position: relative; display: flex; flex-direction: column; gap: 14px"},["\n",["input",{"type":"text","name":"ds_hp","tabindex":"-1","autocomplete":"off","aria-hidden":"true","style":"position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0"},[]],"\n",["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 28px; line-height: 1.1; letter-spacing: -0.02em"},["Get a local pro"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["What do you need help with?\n",["select",{"name":"service","required":"required","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},["\n",["sc-for",{"list":"{{serviceOptions}}","as":"s","hint-placeholder-count":"30"},["\n",["option",{"value":"{{s.v}}"},["{{s.label}}"]],"\n"]],"\n"]],"\n"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap: 14px"},["\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["ZIP code\n",["input",{"type":"text","name":"zip","required":"required","inputmode":"numeric","pattern":"[0-9]{5}","maxlength":"5","autocomplete":"postal-code","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["Your name\n",["input",{"type":"text","name":"name","required":"required","autocomplete":"name","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["Mobile number\n",["input",{"type":"tel","name":"phone","required":"required","autocomplete":"tel","inputmode":"tel","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},[["span",{},["About the job ",["span",{"style":"font-weight: 400; color: var(--muted)"},["(optional)"]]]],"\n",["textarea",{"name":"details","rows":"2","placeholder":"Example: back fence is leaning after the storm","style":"box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 12px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text); resize: vertical"},[]],"\n"]],"\n",["sc-if",{"value":"{{hasSendErr}}","hint-placeholder-val":"{{ false }}"},[["p",{"role":"alert","style":"margin: 0; padding: 12px 14px; border-radius: 12px; border: 1.5px solid #E5484D; font-weight: 600"},["{{sendErr}}"]]]],"\n",["button",{"type":"submit","class":"btn-ink","aria-busy":"{{sendingAttr}}","style":"min-height: 54px; margin-top: 4px; background: var(--btn); color: var(--btn-text); border: none; border-radius: 8px; font: inherit; font-weight: 700; font-size: 18px; cursor: pointer"},["{{submitLabel}}"]],"\n",["p",{"data-consent":"","style":"margin: 0; font-size: 12.5px; line-height: 1.5; color: var(--muted)"},["By tapping Get my pro, you agree that Downstreet and the local pro we match you with may call or text you at this number about your request, including by automated means. Consent isn’t a condition of any purchase. Message and data rates may apply. Reply STOP to opt out. See our ",["a",{"href":"/downstreet/privacy/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["privacy policy"]],"."]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["section",{"style":"padding: 0 clamp(20px, 5vw, 64px) clamp(56px, 8vw, 96px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; background: var(--surface); border: 1px solid var(--line); border-radius: 28px; overflow: hidden; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); align-items: center"},["\n",["div",{"style":"padding: clamp(28px, 4vw, 52px); display: flex; flex-direction: column; gap: 16px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["CLOSE BY"]],"\n",["h2",{"style":"margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(32px, 4.2vw, 50px); line-height: 1.02; letter-spacing: -0.025em"},["Pros from your part of town."]],"\n",["p",{"style":"margin: 0; max-width: 440px; color: var(--body)"},["We match you with contractors who already work near your home, so the pro who shows up knows the area."]],"\n"]],"\n",["ol",{"class":"near-list","style":"list-style: none; margin: 0; padding: clamp(28px, 4vw, 52px); display: flex; flex-direction: column; gap: 24px; align-self: stretch; justify-content: center; border-left: 1px solid var(--line)"},[["li",{"style":"display: flex; flex-direction: column; gap: 6px"},[["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["1. They already work near you."]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["We only send your job to a contractor who already works in your part of town. Less driving for them means a faster visit for you."]]]],["li",{"style":"display: flex; flex-direction: column; gap: 6px"},[["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["2. One pro, not a bidding war."]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["Your request goes to one contractor for that trade, and nobody else. Your phone won’t ring off the hook."]]]],["li",{"style":"display: flex; flex-direction: column; gap: 6px"},[["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["3. Checked before they get a job."]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["Licensed where Texas requires it, insured, and their public reviews read. Pros who don’t call back get dropped."]]]],["li",{"style":"display: flex; flex-direction: column; gap: 6px"},[["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["4. Free for you."]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["The contractor pays Downstreet, and only after they finish a job that came from us."]]]]]],"\n"]],"\n"]],"\n",["section",{"style":"padding: 0 clamp(20px, 5vw, 64px) clamp(56px, 8vw, 96px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 22px"},["\n",["div",{"style":"display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px 24px"},["\n",["h2",{"style":"margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(30px, 4vw, 44px); line-height: 1.05; letter-spacing: -0.02em"},["What needs doing?"]],"\n",["p",{"style":"margin: 0; color: var(--muted); font-size: 16px"},["Tap a job and it fills in the form."]],"\n"]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 10px"},["\n",["sc-for",{"list":"{{common}}","as":"c","hint-placeholder-count":"8"},["\n",["button",{"type":"button","class":"chip","onclick":"{{c.pick}}","aria-pressed":"{{c.pressed}}","style":"{{c.style}}"},["{{c.label}}"]],"\n"]],"\n",["button",{"type":"button","class":"chip","onclick":"{{goServices}}","style":"min-height: 46px; padding: 10px 18px; border-radius: 8px; font: inherit; font-weight: 600; font-size: 16px; cursor: pointer; background: transparent; color: var(--text); border: 1px dashed #8C887D"},["All 30 services →"]],"\n"]],"\n"]],"\n"]],"\n",["section",{"style":"padding: 0 clamp(20px, 5vw, 64px) clamp(56px, 8vw, 96px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px"},["\n",["sc-for",{"list":"{{stepsShort}}","as":"s","hint-placeholder-count":"3"},["\n",["div",{"style":"display: flex; gap: 16px; align-items: flex-start; padding: 22px; border-radius: 18px; background: var(--surface); border: 1px solid var(--line)"},["\n",["div",{"style":"{{s.icon44.box}}","role":"img","aria-label":"{{s.alt}}"},["\n",["sc-for",{"list":"{{s.icon44.layers}}","as":"l","hint-placeholder-count":"4"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 2px"},["\n",["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["{{s.title}}"]],"\n",["div",{"style":"color: var(--muted); font-size: 16px"},["{{s.short}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isHow}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 44px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px; max-width: 760px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["HOW IT WORKS"]],"\n",["h2",{"style":"margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.025em"},["You do step one.",["br",{},[]],["span",{"class":"hl"},["We do the rest."]]]],"\n"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 20px"},["\n",["sc-for",{"list":"{{steps}}","as":"s","hint-placeholder-count":"3"},["\n",["div",{"style":"background: var(--surface); border: 1px solid var(--line); border-radius: 22px; padding: 30px; display: flex; flex-direction: column; gap: 14px"},["\n",["div",{"style":"display: flex; align-items: center; justify-content: space-between; gap: 12px"},["\n",["div",{"style":"{{s.icon64.box}}","role":"img","aria-label":"{{s.alt}}"},["\n",["sc-for",{"list":"{{s.icon64.layers}}","as":"l","hint-placeholder-count":"4"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["STEP {{s.n}}"]],"\n"]],"\n",["h3",{"style":"margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 28px; line-height: 1.1"},["{{s.title}}"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["{{s.body}}"]],"\n"]],"\n"]],"\n"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 20px"},["\n",["div",{"style":"background: var(--surface); border: 1px solid var(--line); border-radius: 22px; padding: 30px; display: flex; flex-direction: column; gap: 8px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["WHAT YOU PAY US"]],"\n",["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 72px; line-height: 1; letter-spacing: -0.03em"},["$0"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["Requests are free. Downstreet never charges homeowners."]],"\n"]],"\n",["div",{"style":"background: var(--band); color: #F5F3EE; border-radius: 22px; padding: 30px; display: flex; flex-direction: column; gap: 8px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: #F5C400"},["HOW WE GET PAID"]],"\n",["div",{"style":"font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 32px; line-height: 1.1; letter-spacing: -0.02em"},["The pro pays a fee, only if you hire them."]],"\n",["p",{"style":"margin: 0; color: #CFCCC4"},["That’s how it stays free for you, and why we only send pros worth hiring."]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isServices}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 36px"},["\n",["div",{"style":"display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 20px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["SERVICES"]],"\n",["h2",{"style":"margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.025em"},["30 kinds of home jobs."]],"\n"]],"\n",["p",{"style":"margin: 0; max-width: 400px; color: var(--body)"},["Tap one to start a request. Big remodels and quick fixes both. Don’t see yours? Pick “Something else.”"]],"\n"]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 30px"},["\n",["sc-for",{"list":"{{groups}}","as":"g","hint-placeholder-count":"3"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 12px"},["\n",["div",{"style":"display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px"},[["h3",{"style":"margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0.14em; color: var(--text)"},["{{g.name}}"]],["span",{"style":"font-size: 15px; color: var(--muted)"},["{{g.desc}}"]]]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 10px"},["\n",["sc-for",{"list":"{{g.items}}","as":"c","hint-placeholder-count":"12"},["\n",["button",{"type":"button","class":"chip","onclick":"{{c.pick}}","aria-pressed":"{{c.pressed}}","style":"{{c.style}}"},["{{c.label}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["div",{},["\n",["button",{"type":"button","class":"chip","onclick":"{{pickOther}}","style":"min-height: 46px; padding: 10px 18px; border-radius: 8px; font: inherit; font-weight: 600; font-size: 16px; cursor: pointer; background: transparent; color: var(--text); border: 1px dashed #8C887D"},["Something else"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isFaq}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["FAQ"]],"\n",["h2",{"style":"margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.025em"},["Good questions."]],"\n"]],"\n",["div",{"style":"background: var(--surface); border: 1px solid var(--line); border-radius: 24px; padding: 6px clamp(20px, 4vw, 40px)"},["\n",["sc-for",{"list":"{{faqs}}","as":"f","hint-placeholder-count":"6"},["\n",["div",{"style":"{{f.row}}"},["\n",["button",{"type":"button","onclick":"{{f.toggle}}","aria-expanded":"{{f.expanded}}","style":"width: 100%; min-height: 64px; display: flex; justify-content: space-between; align-items: center; gap: 16px; background: none; border: none; padding: 18px 0; font: inherit; font-weight: 600; font-size: 19px; color: var(--text); text-align: left; cursor: pointer"},["\n",["span",{},["{{f.q}}"]],"\n",["span",{"style":"{{f.signStyle}}","aria-hidden":"true"},["{{f.sign}}"]],"\n"]],"\n",["sc-if",{"value":"{{f.open}}","hint-placeholder-val":"{{ false }}"},["\n",["p",{"style":"margin: 0 0 22px; color: var(--body); max-width: 700px"},["{{f.a}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{showBand}}","hint-placeholder-val":"{{ true }}"},["\n",["section",{"class":"on-dark","style":"background: var(--band); color: #F5F3EE; padding: clamp(56px, 8vw, 100px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 48px; align-items: center"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 18px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: #F5C400"},["LOCAL ONLY"]],"\n",["h2",{"style":"margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.025em"},["The right pro is closer than you think."]],"\n",["p",{"style":"margin: 0; max-width: 480px; color: #CFCCC4"},["We only work with pros in and around Fort Worth, so whoever shows up knows the area."]],"\n",["button",{"type":"button","class":"btn-yellow","onclick":"{{goForm}}","style":"align-self: flex-start; min-height: 54px; margin-top: 6px; display: inline-flex; align-items: center; gap: 10px; background: #F5C400; color: #1E2226; border: none; border-radius: 8px; padding: 14px 28px; font: inherit; font-weight: 700; font-size: 18px; cursor: pointer"},[["svg",{"viewBox":"0 0 24 24","width":"18","height":"18","aria-hidden":"true","style":"flex: none"},[["path",{"d":"M7 22 V13 C7 9.5 9.5 7 13 7 H15","style":"fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: butt"},[]],["path",{"d":"M14 2 L21.5 7 L14 12 Z","style":"fill: currentColor"},[]]]],"Get a pro"]],"\n"]],"\n",["div",{"style":"display: flex; justify-content: center; align-items: center; min-height: 260px"},["\n",["div",{"style":"{{mBand.box}}","role":"img","aria-label":"Downstreet logo: a house with a yellow door and a path to the street"},["\n",["sc-for",{"list":"{{mBand.layers}}","as":"l","hint-placeholder-count":"4"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["footer",{"style":"padding: 36px clamp(20px, 5vw, 64px) 44px; border-top: 1px solid var(--line)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 20px 40px; align-items: center; justify-content: space-between; font-size: 15px; color: var(--muted)"},["\n",["div",{"style":"display: flex; align-items: center; gap: 12px"},["\n",["div",{"style":"{{m32.box}}","role":"img","aria-label":"{{brandAlt}}"},["\n",["sc-for",{"list":"{{m32.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["span",{},[["strong",{"style":"color: var(--text)"},["{{footName}}"]]," · {{footLine}}"]],"\n"]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 8px 22px"},["\n",["span",{},["Fort Worth, TX"]],"\n",["span",{},["[PHONE]"]],"\n",["span",{},["[EMAIL]"]],"\n",["a",{"href":"/downstreet/privacy/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["Privacy policy"]],"\n",["a",{"href":"/downstreet/terms/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["Terms of use"]],"\n",["a",{"href":"/downstreet/pro/","style":"color: inherit; text-decoration: none"},["Contractor? ",["strong",{"style":"color: var(--text); text-decoration: underline"},["Downstreet Pro"]]]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"];
function factory(DCLogic) {
var C = {ink:'#1E2226', yellow:'#F5C400', ground:'#F5F3EE'};
var MARK = [
  {d: 'M50 6 L89 36 V72 H11 V36 Z', f: 'main', s: 'main', w: 6},
  {d: 'M40 42 H60 V72 H40 Z', f: 'acc'},
  {d: 'M42 79 H58 L68 98 H32 Z', f: 'acc'}
];
function scalePath(d, k) {
  return d.replace(/-?\d*\.?\d+/g, function (n) { return String(Math.round(parseFloat(n) * k * 100) / 100); });
}
var TILE = 'M10 3 H90 Q97 3 97 10 V90 Q97 97 90 97 H10 Q3 97 3 90 V10 Q3 3 10 3 Z';
var ICONS = [
  [{d: 'M50 9 L89 40 V75 H40 L26 90 V75 H11 V40 Z', f: 'bub', s: 'line', w: 6}, {d: 'M28 55 H72', s: 'dot', w: 7, cap: 'butt', da: '12 4'}],
  [{d: TILE, f: 'asph'}, {d: 'M38 100 V62 C38 46 47 39 60 39', s: 'white', w: 12, cap: 'butt', clip: TILE}, {d: 'M58 22 L83 39 L58 56 Z', f: 'white', s: 'white', w: 4}, {d: 'M15 0 V100', s: 'paint', w: 3.5, cap: 'butt', da: '9 8', clip: TILE}],
  null
];
function mk(theme, px) { return mkL(MARK, theme, px); }
function mkL(L, theme, px) {
  var t = theme === 'dark' ? {main: C.ground, acc: C.yellow, line: C.ink, asph: '#3A4047', paint: C.yellow, white: '#FFFFFF', bub: C.ground, dot: C.ink} : {main: C.ink, acc: C.yellow, line: C.ink, asph: C.ink, paint: C.yellow, white: '#FFFFFF', bub: C.yellow, dot: C.ink};
  return {
    box: 'position: relative; width: ' + px + 'px; height: ' + px + 'px; flex: none',
    layers: L.map(function (l) {
      return {
        d: l.d,
        svg: 'position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible' + (l.clip ? "; clip-path: path('" + scalePath(l.clip, px / 100) + "')" : ''),
        st: 'fill: ' + (l.f ? t[l.f] : 'none') + '; stroke: ' + (l.s ? t[l.s] : 'none') + '; stroke-width: ' + (l.w || 0) + 'px; stroke-linecap: ' + (l.cap || 'round') + '; stroke-linejoin: round' + (l.da ? '; stroke-dasharray: ' + l.da : '') + (l.dof != null ? '; stroke-dashoffset: ' + l.dof : '')
      };
    })
  };
}
var GROUPS = [
  {name:'LIGHT WORK', desc:'Quick jobs, often done in a day or two.', items:['Christmas lights', 'Handyman', 'Painting', 'Drywall', 'Gutters & gutter cleaning', 'Pressure washing', 'Appliance repair']},
  {name:'MID-SIZE', desc:'Installs and upgrades that take a few days to a week or so.', items:['Flooring', 'Epoxy floor coatings', 'Cabinets & countertops', 'Windows & doors', 'Fencing', 'Decks', 'Insulation', 'Landscaping', 'Chimney & fireplace', 'Generators', 'Water treatment & softeners', 'Smart home & security']},
  {name:'HEAVY DUTY', desc:'Big projects. Bigger crews, longer timelines, often permits.', items:['Kitchen remodeling', 'Bath remodeling', 'Basements', 'Home additions & remodels', 'Roofing', 'Siding', 'Foundation & waterproofing', 'Concrete & driveways', 'Masonry & stucco', 'Solar', 'Septic & sewer']}
];
var ALL = ['Christmas lights'].concat(GROUPS.reduce(function (all, g) { return all.concat(g.items); }, []).filter(function (t) { return t !== 'Christmas lights'; }).sort());
// Ad links can open the form with the job already chosen: add ?job=fence (or roofing, lights, kitchen...)
// to the page address. The same words work on the Spanish site. Order matches GROUPS above.
var JOB_SLUGS = ['lights|christmas-lights', 'handyman', 'painting', 'drywall', 'gutters|gutter-cleaning', 'pressure-washing', 'appliance-repair', 'flooring', 'epoxy|epoxy-floor-coatings', 'cabinets|countertops', 'windows|doors', 'fence|fencing', 'decks|deck', 'insulation', 'landscaping', 'chimney|fireplace', 'generators|generator', 'water-treatment|water-softeners', 'smart-home|security', 'kitchen|kitchen-remodeling', 'bath|bathroom|bath-remodeling', 'basements|basement', 'additions|remodels', 'roofing|roof|roof-repair', 'siding', 'foundation|waterproofing', 'concrete|driveways', 'masonry|stucco', 'solar', 'septic|sewer'];
function jobFromUrl() {
  try {
    var p = (new URLSearchParams(window.location.search).get('job') || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!p) { return ''; }
    var items = GROUPS.reduce(function (all, g) { return all.concat(g.items); }, []);
    for (var i = 0; i < JOB_SLUGS.length; i++) {
      var names = JOB_SLUGS[i].split('|');
      for (var j = 0; j < names.length; j++) {
        if (names[j] === p || (p.length >= 4 && names[j].indexOf(p) === 0)) { return items[i] || ''; }
      }
    }
  } catch (err) {}
  return '';
}
var COMMON = ['Christmas lights', 'Roofing', 'Fencing', 'Kitchen remodeling', 'Bath remodeling', 'Painting', 'Flooring', 'Gutters & gutter cleaning', 'Handyman'];
var POINTS = ['Free for homeowners', 'Pros who work near you', 'No obligation to hire'];
var STEPS = [
  {n:'1', title:'Tell us the job.', short:'What it is, your ZIP and your number.', body:'Pick what needs doing, add your ZIP code and the best number to reach you. A line about the job helps, but it’s optional.'},
  {n:'2', title:'We call you.', short:'A quick call, then we find your pro.', body:'We call to go over the job and when you’re free, then match you with a local pro who does that kind of work in your area.'},
  {n:'3', title:'Your pro comes out.', short:'Get a quote. Hiring them is up to you.', body:'Talk it through, get a quote and decide. You never owe Downstreet anything.'}
];
var FAQS = [
  {q:'Is it really free?', a:'Yes. Homeowners never pay Downstreet. The pro pays us a fee if you hire them.'},
  {q:'Do I have to hire the pro who calls?', a:'No. Ask questions, get a quote and decide. If it’s not a fit, just say so.'},
  {q:'Who are the pros?', a:'Local contractors who work in and around Fort Worth. [Add how you check them: license, insurance, reviews.]'},
  {q:'Who gets my number?', a:'Us and the one pro we match you with. We don’t sell your number to a list of companies.'},
  {q:'Where do you work?', a:'Fort Worth and cities within about 50 miles. [List your cities.]'},
  {q:'Why the name Downstreet?', a:'Because the right pro is usually closer than you think. Often just down the street.'}
];
var PAGES = [
  {id:'home', label:'Home'},
  {id:'how', label:'How it works'},
  {id:'services', label:'Services'},
  {id:'faq', label:'FAQ'}
];
var THEME = {
  light: {'--bg': '#F5F3EE', '--text': '#1E2226', '--surface': '#FFFFFF', '--line': '#E4E2DC', '--muted': '#5E5A4E', '--body': '#45484C', '--field-line': '#BDB9AE', '--btn': '#1E2226', '--btn-text': '#F5C400', '--band': '#1E2226', '--tab-on': '#E8E5DD', '--chip-line': '#CFCBC0'},
  dark: {'--bg': '#15181B', '--text': '#F5F3EE', '--surface': '#1F2428', '--line': '#33393F', '--muted': '#B5B0A3', '--body': '#C9C6BE', '--field-line': '#4A5057', '--btn': '#F5C400', '--btn-text': '#1E2226', '--band': '#22282D', '--tab-on': '#2C3237', '--chip-line': '#4A5057'}
};
function vars(mode) { var v = THEME[mode]; return Object.keys(v).map(function (k) { return k + ': ' + v[k] + ';'; }).join(' '); }
var CHIP = 'min-height: 46px; padding: 10px 18px; border-radius: 8px; font: inherit; font-weight: 600; font-size: 16px; cursor: pointer; ';
function chipStyle(on) {
  return CHIP + (on ? 'background: var(--btn); color: var(--btn-text); border: 1px solid var(--btn)' : 'background: var(--surface); color: var(--text); border: 1px solid var(--chip-line)');
}
function dsSubmit(kind, data) { try { if (typeof window !== 'undefined' && window.DS_SUBMIT) { return window.DS_SUBMIT(kind, data); } } catch (err) { return Promise.reject(err); } return Promise.resolve({ok: true, saved: false}); }
function field(form, name) {
  try {
    var el = form && form.elements && form.elements.namedItem(name);
    return el && el.value ? String(el.value).trim() : '';
  } catch (err) { return ''; }
}
class Component extends DCLogic {
  constructor(props) {
    super(props);
    var prefersDark = false;
    try { prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (err) {}
    try { var saved = window.localStorage.getItem('downstreet-theme'); if (saved) { prefersDark = saved === 'dark'; } } catch (err) {}
    this.state = { page: 'home', trade: jobFromUrl(), open: 0, sent: false, sentName: '', sentTrade: '', sentZip: '', sentPhone: '', dark: prefersDark };
  }
  go(page, e) {
    if (e && e.preventDefault) { e.preventDefault(); }
    this.setState({ page: page });
    try { window.scrollTo(0, 0); } catch (err) {}
  }
  pick(trade) {
    this.setState({ trade: trade, page: 'home', sent: false });
    try { window.scrollTo(0, 0); } catch (err) {}
  }
  renderVals() {
    var self = this;
    var st = this.state;
    var page = st.page;
    var mode = st.dark ? 'dark' : 'light';
    var TAB_BASE = 'min-height: 44px; padding: 10px 14px; border: none; border-radius: 8px; font: inherit; font-size: 15px; white-space: nowrap; cursor: pointer; ';
    var first = st.sentName ? st.sentName.split(' ')[0] : '';
    var job = st.sentTrade && st.sentTrade !== 'Something else' ? st.sentTrade.toLowerCase() + ' ' : '';
    var options = st.trade
      ? [{v: st.trade, label: st.trade}].concat(ALL.filter(function (t) { return t !== st.trade; }).map(function (t) { return {v: t, label: t}; }))
      : [{v: '', label: 'Choose a service'}].concat(ALL.map(function (t) { return {v: t, label: t}; }));
    if (st.trade !== 'Something else') { options.push({v: 'Something else', label: 'Something else'}); }
    function chips(list) {
      return list.map(function (t) {
        var on = st.trade === t;
        return { label: t, pressed: on ? 'true' : 'false', style: chipStyle(on), pick: function () { self.pick(t); } };
      });
    }
    return {
      tabs: PAGES.map(function (p) {
        var on = p.id === page;
        return {
          label: p.label,
          current: on ? 'page' : undefined,
          style: TAB_BASE + (on ? 'background: var(--tab-on); color: var(--text); font-weight: 600' : 'background: transparent; color: var(--body); font-weight: 500'),
          go: function (e) { self.go(p.id, e); }
        };
      }),
      isHome: page === 'home',
      isHow: page === 'how',
      isServices: page === 'services',
      isFaq: page === 'faq',
      showBand: true,
      goHome: function (e) { self.go('home', e); },
      goForm: function (e) { self.go('home', e); },
      goServices: function (e) { self.go('services', e); },
      pickOther: function () { self.pick('Something else'); },
      m40: mk(mode, 40),
      m32: mk(mode, 32),
      brandAlt: 'Downstreet logo',
      ctaLabel: 'Get a pro',
      ctaClass: 'nav-cta btn-ink',
      ctaGo: function (e) { self.go('home', e); },
      footName: 'Downstreet',
      footLine: 'Need a pro? There’s one down the street.',
      m56: mk(mode, 56),
      mBand: mkL(MARK, 'dark', 240),
      rootClass: st.dark ? 'ds dark' : 'ds',
      rootVars: vars(mode),
      isDark: !!st.dark,
      isLight: !st.dark,
      darkPressed: st.dark ? 'true' : 'false',
      themeLabel: st.dark ? 'Switch to light mode' : 'Switch to dark mode',
      toggleTheme: function () { var next = !self.state.dark; try { window.localStorage.setItem('downstreet-theme', next ? 'dark' : 'light'); } catch (err) {} self.setState({ dark: next }); },
      
      points: POINTS,
      common: chips(COMMON),
      groups: GROUPS.map(function (g) { return { name: g.name, desc: g.desc, items: chips(g.items) }; }),
      allServices: ALL,
      serviceOptions: options,
      stepsShort: STEPS.map(function (x, i) { return Object.assign({}, x, {alt: x.title, icon44: mkL(ICONS[i] || MARK, mode, 44)}); }),
      steps: STEPS.map(function (x, i) { return Object.assign({}, x, {alt: x.title, icon64: mkL(ICONS[i] || MARK, mode, 64)}); }),
      faqs: FAQS.map(function (f, i) {
        var open = st.open === i;
        return {
          q: f.q, a: f.a, open: open,
          expanded: open ? 'true' : 'false',
          row: i < FAQS.length - 1 ? 'border-bottom: 1px solid var(--line)' : '',
          sign: open ? '−' : '+',
          signStyle: 'width: 32px; height: 32px; flex: none; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; line-height: 1; ' + (open ? 'background: var(--btn); color: var(--btn-text)' : 'background: #F5C400; color: #1E2226'),
          toggle: function () { self.setState({ open: open ? -1 : i }); }
        };
      }),
      sent: st.sent,
      submitLabel: st.sending ? 'Sending…' : 'Get my pro',
      sendingAttr: st.sending ? 'true' : 'false',
      hasSendErr: !!st.sendErr, sendErr: st.sendErr || '',
      notSent: !st.sent,
      thanksTitle: 'You’re all set' + (first ? ', ' + first : '') + '.',
      thanksBody: 'We’re matching your ' + job + 'request' + (st.sentZip ? ' near ' + st.sentZip : '') + '. We’ll call you' + (st.sentPhone ? ' at ' + st.sentPhone : '') + ' soon to go over it, then set you up with a local pro.' + (st.leadId ? ' Your request number is ' + st.leadId + '.' : ''),
      submit: function (e) {
        if (e && e.preventDefault) { e.preventDefault(); }
        var form = e && (e.currentTarget || e.target);
        var data = { name: field(form, 'name'), phone: field(form, 'phone'), service: field(form, 'service'), zip: field(form, 'zip'), details: field(form, 'details') };
        if (self.state.sending) { return; }
        self.setState({ sending: true, sendErr: '' });
        dsSubmit('homeowner-request', data).then(function (res) {
          self.setState({ sending: false, sent: true, leadId: (res && res.leadId) || '', sentName: data.name, sentTrade: data.service, sentZip: data.zip, sentPhone: data.phone });
        }, function () {
          self.setState({ sending: false, sendErr: 'That didn’t go through. Check your connection and try again.' });
        });
      },
      reset: function () { self.setState({ sent: false, trade: '', sendErr: '', leadId: '' }); },
      _end: true
    };
  }
}
return Component;
}
DC.mount({ template: TEMPLATE, factory: factory, routes: {"home": "", "how": "how-it-works/", "services": "services/", "faq": "faq/"}, titles: {"home": "Downstreet · Need a pro? There’s one down the street.", "how": "How it works · Downstreet", "services": "Services · Downstreet", "faq": "Questions · Downstreet"}, alt: {"base": "/downstreet/es/", "routes": {"home": "", "how": "como-funciona/", "services": "servicios/", "faq": "preguntas/"}} });
})();
