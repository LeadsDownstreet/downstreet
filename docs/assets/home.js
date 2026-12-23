/* Built by tools/build.py from src/home.dc.html. Edit the source, then rebuild. */
(function () {
var TEMPLATE = ["\n",["div",{"class":"{{rootClass}}","style":"{{rootVars}} background: var(--bg); color: var(--text); font-family: Epilogue, system-ui, sans-serif; font-size: 17px; line-height: 1.55"},["\n",["header",{"style":"position: sticky; top: 0; z-index: 50; padding: 18px clamp(20px, 5vw, 64px); border-bottom: 1px solid var(--line); background: var(--bg)"},["\n",["nav",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px","aria-label":"Main"},["\n",["a",{"href":"{{homeHref}}","onclick":"{{goHome}}","style":"display: flex; align-items: center; gap: 11px; text-decoration: none; color: var(--text)"},["\n",["div",{"style":"{{m40.box}}","role":"img","aria-label":"{{brandAlt}}"},["\n",["sc-for",{"list":"{{m40.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["span",{"class":"brand-word","style":"font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 27px; line-height: 1; letter-spacing: -0.025em"},["Downstreet"]],"\n"]],"\n",["div",{"class":"tabs"},["\n",["sc-for",{"list":"{{tabs}}","as":"t","hint-placeholder-count":"5"},["\n",["a",{"href":"{{t.href}}","onclick":"{{t.go}}","aria-current":"{{t.current}}","style":"{{t.style}}"},["{{t.label}}"]],"\n"]],"\n",["a",{"class":"pro-tab","href":"/pro/","style":"display: none; align-items: center; color: var(--text); text-decoration: none; font-weight: 600; white-space: nowrap"},["For Pros"]],"\n"]],"\n",["a",{"class":"pro-link","href":"/pro/","style":"display: inline-flex; align-items: center; gap: 7px; min-height: 44px; padding: 0 16px; box-sizing: border-box; border-radius: 8px; background: #3B8CFF; color: #1E2226; text-decoration: none; font-weight: 700; font-size: 15px; white-space: nowrap"},["For Pros"]],"\n",["a",{"class":"lang-link ","data-lang-switch":"","href":"#","hreflang":"es","lang":"es","aria-label":"Ver este sitio en español","style":"display: inline-flex; align-items: center; justify-content: center; min-height: 40px; min-width: 44px; padding: 0 12px; box-sizing: border-box; border: 1px solid var(--line); border-radius: 8px; color: var(--text); text-decoration: none; font-weight: 600; font-size: 14px; white-space: nowrap"},[["span",{"class":"lang-long"},["Español"]],["span",{"class":"lang-short"},["ES"]]]],"\n",["button",{"type":"button","class":"{{ctaClass}}","onclick":"{{ctaGo}}","style":"min-height: 44px; display: inline-flex; align-items: center; gap: 8px; background: var(--btn); color: var(--btn-text); border: none; padding: 11px 20px; border-radius: 8px; font: inherit; font-weight: 700; font-size: 15px; white-space: nowrap; cursor: pointer"},[["svg",{"viewBox":"0 0 24 24","width":"18","height":"18","aria-hidden":"true","style":"flex: none"},[["path",{"d":"M7 22 V13 C7 9.5 9.5 7 13 7 H15","style":"fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: butt"},[]],["path",{"d":"M14 2 L21.5 7 L14 12 Z","style":"fill: currentColor"},[]]]],"{{ctaLabel}}"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isHome}}","hint-placeholder-val":"{{ true }}"},["\n",["section",{"id":"top","data-sticky-hide":"","style":"padding: clamp(40px, 7vw, 88px) clamp(20px, 5vw, 64px) clamp(48px, 7vw, 88px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: clamp(36px, 5vw, 64px); align-items: start"},["\n",["div",{"class":"rise","style":"display: flex; flex-direction: column; gap: 22px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["HOME PROS · FORT WORTH AND NEARBY"]],"\n",["h1",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: clamp(44px, 6.2vw, 80px); line-height: 1.04; letter-spacing: -0.03em"},["Need a pro? There’s one ",["span",{"class":"hl"},["down the street"]]]],"\n",["p",{"class":"tw-line","aria-hidden":"true"},["Need a hand with ",["span",{"class":"tw hl","data-keep":"1","data-type-words":"roofing|a new fence|painting|clogged gutters|Christmas lights|your kitchen|drywall"},["roofing"]]]],"\n",["p",{"style":"margin: 0; max-width: 520px; font-size: 20px; color: var(--body)"},["Tell us what needs doing. We’ll call you to go over it, then set you up with a local pro."]],"\n",["p",{"style":"margin: 0; font-weight: 600; color: var(--body)"},["Free for homeowners · No obligation to hire"]],"\n"]],"\n",["div",{"class":"rise rise2","id":"get","style":"background: var(--surface); border: 1px solid var(--line); border-radius: 24px; padding: clamp(22px, 3.4vw, 36px); box-shadow: 0 18px 40px -28px rgba(30,34,38,0.45)"},["\n",["sc-if",{"value":"{{sent}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px; min-height: 520px; justify-content: center"},["\n",["div",{"style":"{{m56.box}}","role":"img","aria-label":"Downstreet logo"},["\n",["sc-for",{"list":"{{m56.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["div",{"style":"font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 34px; line-height: 1.05; letter-spacing: -0.02em"},["{{thanksTitle}}"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["{{thanksBody}}"]],"\n",["button",{"type":"button","onclick":"{{reset}}","style":"align-self: flex-start; min-height: 44px; margin-top: 6px; background: none; border: 2px solid var(--text); border-radius: 8px; padding: 10px 22px; font: inherit; font-weight: 600; color: var(--text); cursor: pointer"},["Send another request"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{notSent}}","hint-placeholder-val":"{{ true }}"},["\n",["form",{"onsubmit":"{{submit}}","style":"position: relative; display: flex; flex-direction: column; gap: 14px"},["\n",["input",{"type":"text","name":"ds_hp","tabindex":"-1","autocomplete":"off","aria-hidden":"true","style":"position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0"},[]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 4px 12px"},["\n",["h2",{"id":"form-title","tabindex":"-1","style":"margin: 0; outline: none; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 28px; line-height: 1.1; letter-spacing: -0.02em"},["{{formTitle}}"]],"\n",["span",{"style":"font-size: 13px; font-weight: 600; color: var(--muted)"},["{{stepLabel}}"]],"\n"]],"\n",["input",{"type":"hidden","name":"service","value":"{{tradeVal}}"},[]],"\n",["div",{"style":"{{step1Style}}"},["\n",["label",{"style":"position: relative; display: block"},[["span",{"class":"vh"},["Search for a job"]],"\n",["svg",{"viewBox":"0 0 24 24","width":"20","height":"20","aria-hidden":"true","style":"position: absolute; left: 14px; top: 15px; fill: none; stroke: var(--muted); stroke-width: 2; stroke-linecap: round"},[["circle",{"cx":"10.5","cy":"10.5","r":"6.5"},[]],["path",{"d":"M15.5 15.5 L21 21"},[]]]],"\n",["input",{"type":"search","onchange":"{{onSearch}}","placeholder":"Search jobs, e.g. fencing or roof leak","autocomplete":"off","enterkeyhint":"search","style":"width: 100%; min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px 10px 44px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["sc-if",{"value":"{{showPopular}}","hint-placeholder-val":"{{ true }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 10px"},["\n",["span",{"style":"font-size: 13px; font-weight: 600; color: var(--muted)"},["Popular right now"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px"},["\n",["sc-for",{"list":"{{popular}}","as":"t","hint-placeholder-count":"6"},["\n",["button",{"type":"button","class":"chip","onclick":"{{t.pick}}","aria-pressed":"{{t.pressed}}","style":"{{t.tile}}"},["{{t.label}}"]],"\n"]],"\n"]],"\n",["button",{"type":"button","onclick":"{{openAll}}","style":"align-self: flex-start; min-height: 44px; border: 0; background: none; padding: 0; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; color: var(--text); cursor: pointer"},["Browse every job"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{showResults}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 10px"},["\n",["span",{"role":"status","style":"font-size: 13px; font-weight: 600; color: var(--muted)"},["{{resultsLabel}}"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px"},["\n",["sc-for",{"list":"{{results}}","as":"t","hint-placeholder-count":"3"},["\n",["button",{"type":"button","class":"chip","onclick":"{{t.pick}}","aria-pressed":"{{t.pressed}}","style":"{{t.tile}}"},["{{t.label}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{showAll}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 16px; max-height: 360px; overflow-y: auto; padding: 2px 4px 2px 2px"},["\n",["sc-for",{"list":"{{groups}}","as":"g","hint-placeholder-count":"3"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 8px"},["\n",["span",{"style":"font-size: 13px; font-weight: 700; letter-spacing: 0.1em; color: var(--text)"},["{{g.name}}"]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 8px"},["\n",["sc-for",{"list":"{{g.items}}","as":"c","hint-placeholder-count":"10"},["\n",["button",{"type":"button","class":"chip","onclick":"{{c.choose}}","aria-pressed":"{{c.pressed}}","style":"{{c.small}}"},["{{c.label}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["div",{},[["button",{"type":"button","class":"chip","onclick":"{{chooseOther}}","aria-pressed":"{{otherPressed}}","style":"{{otherSmall}}"},["Something else"]]]],"\n"]],"\n",["button",{"type":"button","onclick":"{{closeAll}}","style":"align-self: flex-start; min-height: 44px; border: 0; background: none; padding: 0; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; color: var(--text); cursor: pointer"},["Show fewer"]],"\n"]],"\n",["sc-if",{"value":"{{hasTrade}}","hint-placeholder-val":"{{ false }}"},["\n",["p",{"style":"margin: 0; font-size: 15px; color: var(--body)"},["Your job: ",["strong",{"style":"color: var(--text)"},["{{trade}}"]]]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["ZIP code\n",["input",{"type":"text","name":"zip","required":"required","inputmode":"numeric","pattern":"[0-9]{5}","maxlength":"5","autocomplete":"postal-code","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["sc-if",{"value":"{{hasStepErr}}","hint-placeholder-val":"{{ false }}"},[["p",{"role":"alert","style":"margin: 0; padding: 12px 14px; border-radius: 12px; border: 1.5px solid #E5484D; font-weight: 600"},["{{stepErr}}"]]]],"\n",["button",{"type":"button","class":"btn-ink","onclick":"{{next}}","style":"min-height: 54px; margin-top: 4px; background: var(--btn); color: var(--btn-text); border: none; border-radius: 8px; font: inherit; font-weight: 700; font-size: 18px; cursor: pointer"},["Next: your contact info"]],"\n"]],"\n",["div",{"style":"{{step2Style}}"},["\n",["p",{"style":"margin: 0; font-size: 15px; color: var(--body)"},[["strong",{"style":"color: var(--text)"},["{{trade}}"]]," · ZIP {{zip}} · ",["button",{"type":"button","onclick":"{{back}}","style":"min-height: 0; border: 0; background: none; padding: 0; font: inherit; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; color: var(--text); cursor: pointer"},["Change"]]]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["Your name\n",["input",{"type":"text","name":"name","required":"{{req2}}","autocomplete":"name","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["Mobile number\n",["input",{"type":"tel","name":"phone","required":"{{req2}}","autocomplete":"tel","inputmode":"tel","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},[["span",{},["About the job ",["span",{"style":"font-weight: 400; color: var(--muted)"},["(optional)"]]]],"\n",["span",{"style":"font-size: 13px; font-weight: 400; color: var(--muted)"},["Example: back fence is leaning after the storm"]],"\n",["textarea",{"name":"details","rows":"2","style":"box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 12px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text); resize: vertical"},[]],"\n"]],"\n",["sc-if",{"value":"{{hasSendErr}}","hint-placeholder-val":"{{ false }}"},[["p",{"role":"alert","style":"margin: 0; padding: 12px 14px; border-radius: 12px; border: 1.5px solid #E5484D; font-weight: 600"},["{{sendErr}}"]]]],"\n",["label",{"data-consent":"","style":"display: flex; gap: 10px; align-items: flex-start; margin: 0; font-size: 13.5px; line-height: 1.45; color: var(--body); cursor: pointer"},[["input",{"type":"checkbox","name":"callTextConsent","value":"yes","style":"width: 20px; height: 20px; margin: 1px 0 0; flex: none; accent-color: var(--btn); cursor: pointer"},[]],["span",{},["Yes, Downstreet can call and text me at this number about my project, and one local pro Downstreet matches me with can call me about it. Message and data rates may apply. Reply STOP to stop texts. Agreeing isn’t a condition of any purchase."]]]],"\n",["button",{"type":"submit","class":"btn-ink","aria-busy":"{{sendingAttr}}","style":"min-height: 54px; margin-top: 4px; background: var(--btn); color: var(--btn-text); border: none; border-radius: 8px; font: inherit; font-weight: 700; font-size: 18px; cursor: pointer"},["{{submitLabel}}"]],"\n",["p",{"style":"margin: 0; font-size: 12.5px; line-height: 1.5; color: var(--muted)"},["See our ",["a",{"href":"/privacy/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["privacy policy"]],"."]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["section",{"class":"reveal","style":"background: var(--surface); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: clamp(48px, 7vw, 80px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 32px"},["\n",["h2",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: clamp(28px, 3.6vw, 40px); line-height: 1.05; letter-spacing: -0.02em"},["How it works"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 28px 40px"},["\n",["sc-for",{"list":"{{stepsShort}}","as":"s","hint-placeholder-count":"3"},["\n",["div",{"style":"display: flex; gap: 16px; align-items: flex-start"},["\n",["div",{"style":"{{s.icon44.box}}","role":"img","aria-label":"{{s.alt}}"},["\n",["sc-for",{"list":"{{s.icon44.layers}}","as":"l","hint-placeholder-count":"4"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 2px"},["\n",["h3",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["{{s.title}}"]],"\n",["p",{"style":"margin: 0; color: var(--muted); font-size: 16px"},["{{s.short}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["section",{"class":"reveal","style":"padding: clamp(48px, 7vw, 80px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 28px 40px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 6px"},[["h3",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["One pro, not a bidding war"]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["Your request goes to one contractor who already works near you. Your phone won’t ring off the hook."]]]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 6px"},[["h3",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["Checked before they get a job"]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["Licensed where Texas requires it, insured, and their public reviews read."]]]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 6px"},[["h3",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["Free for you"]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["The contractor pays Downstreet, and only after a job that came from us."]]]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isHow}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 44px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px; max-width: 760px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["HOW IT WORKS"]],"\n",["h1",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.025em"},["You do step one.",["br",{},[]],["span",{"class":"hl"},["We do the rest"]]]],"\n"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 20px"},["\n",["sc-for",{"list":"{{steps}}","as":"s","hint-placeholder-count":"3"},["\n",["div",{"style":"background: var(--surface); border: 1px solid var(--line); border-radius: 22px; padding: 30px; display: flex; flex-direction: column; gap: 14px"},["\n",["div",{"style":"display: flex; align-items: center; justify-content: space-between; gap: 12px"},["\n",["div",{"style":"{{s.icon64.box}}","role":"img","aria-label":"{{s.alt}}"},["\n",["sc-for",{"list":"{{s.icon64.layers}}","as":"l","hint-placeholder-count":"4"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["STEP {{s.n}}"]],"\n"]],"\n",["h3",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 28px; line-height: 1.1"},["{{s.title}}"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["{{s.body}}"]],"\n"]],"\n"]],"\n"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 20px"},["\n",["div",{"style":"background: var(--surface); border: 1px solid var(--line); border-radius: 22px; padding: 30px; display: flex; flex-direction: column; gap: 8px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["WHAT YOU PAY US"]],"\n",["div",{"style":"font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 72px; line-height: 1; letter-spacing: -0.03em"},["$0"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["Requests are free. Downstreet never charges homeowners."]],"\n"]],"\n",["div",{"style":"background: var(--band); color: #F5F3EE; border-radius: 22px; padding: 30px; display: flex; flex-direction: column; gap: 8px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: #F5C400"},["HOW WE GET PAID"]],"\n",["div",{"style":"font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: 32px; line-height: 1.1; letter-spacing: -0.02em"},["The pro pays a fee, only if you hire them"]],"\n",["p",{"style":"margin: 0; color: #CFCCC4"},["That’s how it stays free for you, and why we only send pros worth hiring."]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isServices}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 36px"},["\n",["div",{"style":"display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 20px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["SERVICES"]],"\n",["h1",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.025em"},["Find your job"]],"\n"]],"\n",["p",{"style":"margin: 0; max-width: 400px; color: var(--body)"},["Tap one to start a request. Don’t see yours? Pick “Something else.”"]],"\n"]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 30px"},["\n",["sc-for",{"list":"{{groups}}","as":"g","hint-placeholder-count":"3"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 12px"},["\n",["div",{"style":"display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px"},[["h3",{"style":"margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0.14em; color: var(--text)"},["{{g.name}}"]],["span",{"style":"font-size: 15px; color: var(--muted)"},["{{g.desc}}"]]]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 10px"},["\n",["sc-for",{"list":"{{g.items}}","as":"c","hint-placeholder-count":"12"},["\n",["button",{"type":"button","class":"chip","onclick":"{{c.pick}}","aria-pressed":"{{c.pressed}}","style":"{{c.style}}"},["{{c.label}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["div",{},["\n",["button",{"type":"button","class":"chip","onclick":"{{pickOther}}","style":"min-height: 46px; padding: 10px 18px; border-radius: 8px; font: inherit; font-weight: 600; font-size: 16px; cursor: pointer; background: transparent; color: var(--text); border: 1px dashed #8C887D"},["Something else"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isFaq}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0.14em; color: var(--muted)"},["FAQ"]],"\n",["h1",{"style":"margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.025em"},["Good questions"]],"\n"]],"\n",["div",{"style":"background: var(--surface); border: 1px solid var(--line); border-radius: 24px; padding: 6px clamp(20px, 4vw, 40px)"},["\n",["sc-for",{"list":"{{faqs}}","as":"f","hint-placeholder-count":"6"},["\n",["div",{"style":"{{f.row}}"},["\n",["button",{"type":"button","onclick":"{{f.toggle}}","aria-expanded":"{{f.expanded}}","style":"width: 100%; min-height: 64px; display: flex; justify-content: space-between; align-items: center; gap: 16px; background: none; border: none; padding: 18px 0; font: inherit; font-weight: 600; font-size: 19px; color: var(--text); text-align: left; cursor: pointer"},["\n",["span",{},["{{f.q}}"]],"\n",["span",{"style":"{{f.signStyle}}","aria-hidden":"true"},["{{f.sign}}"]],"\n"]],"\n",["p",{"hidden":"{{f.hidden}}","style":"margin: 0 0 22px; color: var(--body); max-width: 700px"},["{{f.a}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{showBand}}","hint-placeholder-val":"{{ true }}"},["\n",["section",{"class":"reveal","data-sticky-hide":"","style":"padding: 0 clamp(20px, 5vw, 64px) clamp(48px, 7vw, 80px)"},["\n",["div",{"class":"on-dark","style":"max-width: 1200px; margin: 0 auto; box-sizing: border-box; background: var(--band); color: #F5F3EE; border-radius: 24px; padding: clamp(24px, 4vw, 40px); display: flex; flex-wrap: wrap; align-items: center; gap: 20px 28px"},["\n",["div",{"style":"{{mBand.box}}","role":"img","aria-label":"Downstreet logo"},["\n",["sc-for",{"list":"{{mBand.layers}}","as":"l","hint-placeholder-count":"3"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["h2",{"style":"flex: 1 1 280px; margin: 0; font-family: 'Epilogue', sans-serif; font-weight: 800; font-size: clamp(26px, 3.4vw, 36px); line-height: 1.08; letter-spacing: -0.02em"},["The right pro is closer than you think"]],"\n",["button",{"type":"button","class":"btn-yellow","onclick":"{{goForm}}","style":"min-height: 54px; display: inline-flex; align-items: center; gap: 10px; background: #F5C400; color: #1E2226; border: none; border-radius: 8px; padding: 14px 28px; font: inherit; font-weight: 700; font-size: 18px; cursor: pointer"},[["svg",{"viewBox":"0 0 24 24","width":"18","height":"18","aria-hidden":"true","style":"flex: none"},[["path",{"d":"M7 22 V13 C7 9.5 9.5 7 13 7 H15","style":"fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: butt"},[]],["path",{"d":"M14 2 L21.5 7 L14 12 Z","style":"fill: currentColor"},[]]]],"Get a pro"]],"\n"]],"\n"]],"\n"]],"\n",["div",{"class":"sticky-cta"},[["button",{"type":"button","class":"sticky-btn","onclick":"{{goForm}}"},["Get a pro"]]]],"\n",["footer",{"style":"padding: 36px clamp(20px, 5vw, 64px) 44px; border-top: 1px solid var(--line)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 20px 40px; align-items: center; justify-content: space-between; font-size: 15px; color: var(--muted)"},["\n",["div",{"style":"display: flex; align-items: center; gap: 12px"},["\n",["div",{"style":"{{m32.box}}","role":"img","aria-label":"{{brandAlt}}"},["\n",["sc-for",{"list":"{{m32.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["span",{},[["strong",{"style":"color: var(--text)"},["{{footName}}"]]," · {{footLine}}"]],"\n"]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 8px 22px"},["\n",["span",{},["Fort Worth, TX"]],"\n",["sc-if",{"value":"{{hasPhone}}","hint-placeholder-val":"{{ false }}"},[["span",{},["{{phone}}"]]]],"\n",["sc-if",{"value":"{{hasEmail}}","hint-placeholder-val":"{{ false }}"},[["span",{},["{{email}}"]]]],"\n",["a",{"href":"/privacy/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["Privacy policy"]],"\n",["a",{"href":"/terms/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["Terms of use"]],"\n",["a",{"href":"/pro/","style":"color: inherit; text-decoration: none"},["Contractor? ",["strong",{"style":"color: var(--text); text-decoration: underline"},["Downstreet Pro"]]]],"\n",["button",{"type":"button","class":"theme-link","onclick":"{{toggleTheme}}","aria-pressed":"{{darkPressed}}","style":"min-height: 0; border: 0; background: none; padding: 0; font: inherit; color: inherit; text-decoration: underline; text-underline-offset: 2px; cursor: pointer"},["{{themeText}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"];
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
// Each job: n = name shown, g = group, s = words an ad link can use (?job=fence), w = extra words the search box knows.
var JOB_GROUPS = [
  {name:'OUTSIDE', desc:'The roof, the yard and the outside of the house.'},
  {name:'INSIDE', desc:'Rooms, floors, walls and what’s plugged in.'},
  {name:'REMODELS', desc:'Bigger projects that change a room or add one.'}
];
var JOBS = [
  {n:'Christmas lights', g:0, s:'lights|christmas-lights', w:'holiday lights lighting xmas'},
  {n:'Handyman', g:1, s:'handyman', w:'small repairs odd jobs fix mount shelves'},
  {n:'Painting', g:1, s:'painting', w:'paint painter walls interior exterior'},
  {n:'Drywall', g:1, s:'drywall', w:'sheetrock hole patch ceiling wall'},
  {n:'Gutters & gutter cleaning', g:0, s:'gutters|gutter-cleaning', w:'gutter downspout clog'},
  {n:'Pressure washing', g:0, s:'pressure-washing', w:'power wash clean driveway siding'},
  {n:'Appliance repair', g:1, s:'appliance-repair', w:'washer dryer fridge refrigerator oven stove dishwasher'},
  {n:'Flooring', g:1, s:'flooring', w:'floor floors tile wood laminate carpet vinyl'},
  {n:'Epoxy floor coatings', g:1, s:'epoxy|epoxy-floor-coatings', w:'epoxy garage floor coating'},
  {n:'Cabinets & countertops', g:1, s:'cabinets|countertops', w:'cabinet counter granite quartz'},
  {n:'Windows & doors', g:0, s:'windows|doors', w:'window door glass'},
  {n:'Fencing', g:0, s:'fence|fencing', w:'fence gate wood iron'},
  {n:'Decks', g:0, s:'decks|deck', w:'deck patio porch pergola'},
  {n:'Insulation', g:1, s:'insulation', w:'attic insulation energy'},
  {n:'Landscaping', g:0, s:'landscaping', w:'yard lawn sprinkler trees mulch garden'},
  {n:'Chimney & fireplace', g:1, s:'chimney|fireplace', w:'chimney fireplace'},
  {n:'Generators', g:0, s:'generators|generator', w:'generator power outage backup'},
  {n:'Water treatment & softeners', g:1, s:'water-treatment|water-softeners', w:'water softener filter hard water'},
  {n:'Smart home & security', g:1, s:'smart-home|security', w:'camera alarm doorbell security'},
  {n:'Kitchen remodeling', g:2, s:'kitchen|kitchen-remodeling', w:'kitchen remodel'},
  {n:'Bath remodeling', g:2, s:'bath|bathroom|bath-remodeling', w:'bathroom shower tub remodel'},
  {n:'Basements', g:2, s:'basements|basement', w:'basement'},
  {n:'Home additions & remodels', g:2, s:'additions|remodels', w:'addition room remodel garage conversion'},
  {n:'Roofing', g:0, s:'roofing|roof|roof-repair', w:'roof leak shingles hail storm'},
  {n:'Siding', g:0, s:'siding', w:'hardie vinyl exterior'},
  {n:'Foundation & waterproofing', g:0, s:'foundation|waterproofing', w:'foundation crack slab settling water'},
  {n:'Concrete & driveways', g:0, s:'concrete|driveways', w:'driveway patio slab sidewalk'},
  {n:'Masonry & stucco', g:0, s:'masonry|stucco', w:'brick stone stucco'},
  {n:'Solar', g:0, s:'solar', w:'solar panels'},
  {n:'Septic & sewer', g:0, s:'septic|sewer', w:'septic sewer drain line'}
];
var OTHER = 'Something else';
var GROUPS = JOB_GROUPS.map(function (grp, gi) {
  var items = JOBS.filter(function (j) { return j.g === gi; }).map(function (j) { return j.n; }).sort(function (x, y) { return x.localeCompare(y); });
  if (gi === 0) { items = [JOBS[0].n].concat(items.filter(function (t) { return t !== JOBS[0].n; })); }
  return { name: grp.name, desc: grp.desc, items: items };
});
var ALL = GROUPS.reduce(function (all, g) { return all.concat(g.items); }, []);
// Ad links can open the form with the job already chosen: add ?job=fence (or roofing, lights, kitchen...)
// to the page address. The same words work on both language sites.
function jobFromUrl() {
  try {
    var p = (new URLSearchParams(window.location.search).get('job') || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!p) { return ''; }
    for (var i = 0; i < JOBS.length; i++) {
      var names = JOBS[i].s.split('|');
      for (var k = 0; k < names.length; k++) {
        if (names[k] === p || (p.length >= 4 && names[k].indexOf(p) === 0)) { return JOBS[i].n; }
      }
    }
  } catch (err) {}
  return '';
}
function plain(s) {
  s = String(s || '').toLowerCase();
  try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (err) {}
  return s.replace(/[^a-z0-9]+/g, ' ').trim();
}
// Search: every word typed must appear in the job's name or its extra words. A plural 's' is ignored.
function findJobs(q) {
  var parts = plain(q).split(' ').filter(Boolean).map(function (p) { return p.length > 3 ? p.replace(/e?s$/, '') : p; });
  if (!parts.length) { return []; }
  return JOBS.filter(function (j) {
    var hay = plain(j.n + ' ' + j.w);
    return parts.every(function (p) { return hay.indexOf(p) !== -1; });
  }).map(function (j) { return j.n; }).slice(0, 6);
}
var POPULAR = ['Christmas lights', 'Roofing', 'Fencing', 'Painting', 'Handyman', 'Kitchen remodeling'];
var CONTACT_PHONE = '[PHONE]';
var CONTACT_EMAIL = '[EMAIL]';
var STEPS = [
  {n:'1', title:'Tell us the job', short:'What it is, your ZIP and your number.', body:'Pick what needs doing, add your ZIP code and the best number to reach you. A line about the job helps, but it’s optional.'},
  {n:'2', title:'We call you', short:'A quick call, then we find your pro.', body:'We call to go over the job and when you’re free, then match you with a local pro who does that kind of work in your area.'},
  {n:'3', title:'Your pro calls you', short:'They set a time, come out and quote. Hiring them is up to you.', body:'Your pro calls to set a time, comes out and gives you a quote. Then you decide. You never owe Downstreet anything.'}
];
var FAQS = [
  {q:'Is it really free?', a:'Yes. Homeowners never pay Downstreet. The pro pays us a fee if you hire them.'},
  {q:'Do I have to hire the pro who calls?', a:'No. Ask questions, get a quote and decide. If it’s not a fit, just say so.'},
  {q:'Who are the pros?', a:'Local contractors who work in and around Fort Worth. Before a pro gets a job from us, we talk with the owner and check three things: their state license if Texas requires one for the work, a current certificate of liability insurance, and their public reviews. Then we keep watching. If a pro is slow to call back or homeowners tell us about problems, we stop sending them jobs. Your contract and warranty are with the pro, so get the quote and the warranty in writing.'},
  {q:'Does my pro need a Texas license?', a:'It depends on the work. Texas has no state license for roofing, fencing, foundation repair or remodeling. Electrical, plumbing and air conditioning work must be done by people the state licenses, so on a kitchen remodel those parts go to licensed trades. Many jobs also need a city permit, and your pro pulls it. You can look up a license yourself with the license search at tdlr.texas.gov (electrical and air conditioning) or tsbpe.texas.gov (plumbing).'},
  {q:'My roof is going through insurance. What should I know?', a:'Texas law says a roofer can’t act as your insurance adjuster and can’t offer to waive, rebate or pay your deductible. If a roofer offers either one, tell us.'},
  {q:'Who gets my number?', a:'Us and the one pro we match you with. We don’t sell your number to a list of companies.'},
  {q:'Where do you work?', a:'We’re starting in Fort Worth and nearby cities: Arlington, Bedford, Benbrook, Colleyville, Euless, Grapevine, Haltom City, Hurst, Keller, Mansfield, North Richland Hills, Saginaw, Southlake, Watauga and White Settlement. Don’t see yours? Send your request anyway. If we don’t have a pro near you yet, we’ll tell you instead of sending someone from far away.'},
  {q:'Why the name Downstreet?', a:'Because the right pro is usually closer than you think. Often just down the street.'}
];
var PAGES = [
  {id:'home', label:'Home', route:''},
  {id:'how', label:'How it works', route:'how-it-works/'},
  {id:'services', label:'Services', route:'services/'},
  {id:'faq', label:'FAQ', route:'faq/'}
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
function tileStyle(on) {
  return 'min-height: 52px; padding: 10px 14px; border-radius: 10px; font: inherit; font-weight: 600; font-size: 15px; line-height: 1.25; text-align: left; cursor: pointer; ' + (on ? 'background: var(--btn); color: var(--btn-text); border: 1px solid var(--btn)' : 'background: var(--surface); color: var(--text); border: 1px solid var(--chip-line)');
}
function smallChip(on) {
  return 'min-height: 44px; padding: 8px 14px; border-radius: 999px; font: inherit; font-weight: 600; font-size: 14px; cursor: pointer; ' + (on ? 'background: var(--btn); color: var(--btn-text); border: 1px solid var(--btn)' : 'background: var(--surface); color: var(--text); border: 1px solid var(--chip-line)');
}
function dsSubmit(kind, data) { try { if (typeof window !== 'undefined' && window.DS_SUBMIT) { return window.DS_SUBMIT(kind, data); } } catch (err) { return Promise.reject(err); } return Promise.resolve({ok: true, saved: false}); }
function field(form, name) {
  try {
    var el = form && form.elements && form.elements.namedItem(name);
    return el && el.value ? String(el.value).trim() : '';
  } catch (err) { return ''; }
}
// Typewriter: types each word in data-type-words once, then stops on the first. Still under Reduce Motion
// and while the page's own Pause animation switch is off.
function dsSticky() {
  try {
    var root = document.documentElement;
    if (!('IntersectionObserver' in window)) { root.classList.add('ds-cta-on'); return; }
    if (/\/(get-leads|recibir-clientes|report-a-job|reportar-trabajo|portal)\//.test(location.pathname)) { root.classList.remove('ds-cta-on'); return; }
    function update() {
      var any = false;
      window.__dsVis.forEach(function (v, k) { if (v && document.contains(k)) { any = true; } });
      root.classList.toggle('ds-cta-on', !any);
    }
    if (!window.__dsIO) {
      window.__dsVis = new Map();
      window.__dsIO = new IntersectionObserver(function (es) { es.forEach(function (e) { window.__dsVis.set(e.target, e.isIntersecting); }); update(); }, { threshold: 0 });
    }
    var els = document.querySelectorAll('[data-sticky-hide]');
    for (var i = 0; i < els.length; i++) { if (!els[i].__dsObs) { els[i].__dsObs = 1; window.__dsIO.observe(els[i]); } }
    update();
  } catch (err) {}
}

function dsTypewriter() {
  var el = null;
  try { el = document.querySelector('[data-type-words]'); } catch (err) { return; }
  if (!el || el.__typing) { return; }
  el.__typing = true;
  var words = (el.getAttribute('data-type-words') || '').split('|').filter(Boolean);
  if (words.length < 2) { return; }
  var mq = null;
  try { mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)'); } catch (err) {}
  var i = 0, n = words[0].length, back = false, looped = false;
  function step() {
    if (!el.isConnected) { return; }
    if ((mq && mq.matches) || window.__dsMotionOff) { n = words[i].length; back = false; el.textContent = words[i]; setTimeout(step, 1500); return; }
    if (!back) {
      if (n >= words[i].length) { if (looped && i === 0) { return; } back = true; setTimeout(step, 1900); return; }
      n++;
    } else {
      if (n <= 0) { back = false; i = (i + 1) % words.length; if (i === 0) { looped = true; } setTimeout(step, 350); return; }
      n--;
    }
    el.textContent = words[i].slice(0, n);
    setTimeout(step, back ? 38 : 80);
  }
  setTimeout(step, 1600);
}
class Component extends DCLogic {
  constructor(props) {
    super(props);
    var prefersDark = false;
    try { prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (err) {}
    try { var saved = window.localStorage.getItem('downstreet-theme'); if (saved) { prefersDark = saved === 'dark'; } } catch (err) {}
    this.state = { page: 'home', trade: jobFromUrl(), step: 1, query: '', all: false, zip: '', stepErr: '', open: 0, sent: false, sentName: '', sentTrade: '', sentZip: '', sentPhone: '', dark: prefersDark };
  }
  go(page, e) {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) { return; }
    if (e && e.preventDefault) { e.preventDefault(); }
    this.setState({ page: page });
    try { window.scrollTo(0, 0); } catch (err) {}
  }
  pick(trade) {
    this.setState({ trade: trade, page: 'home', sent: false, step: 1, all: false, stepErr: '' });
    try { window.scrollTo(0, 0); } catch (err) {}
  }
  focusTitle() {
    setTimeout(function () { try { var h = document.getElementById('form-title'); if (h) { h.focus(); } } catch (err) {} }, 30);
  }
  toStep2(form) {
    var zip = '';
    try { zip = String(form.elements.namedItem('zip').value || '').trim(); } catch (err) {}
    if (!this.state.trade) { this.setState({ stepErr: 'Pick a job first.' }); return; }
    if (!/^[0-9]{5}$/.test(zip)) { this.setState({ stepErr: 'Enter your 5-digit ZIP code.' }); return; }
    this.setState({ step: 2, zip: zip, stepErr: '' });
    this.focusTitle();
  }
  renderVals() {
    if (typeof window !== 'undefined') { setTimeout(dsTypewriter, 0); setTimeout(dsSticky, 0); }
    var self = this;
    var st = this.state;
    var page = st.page;
    var mode = st.dark ? 'dark' : 'light';
    var TAB_BASE = 'display: inline-flex; align-items: center; box-sizing: border-box; text-decoration: none; min-height: 44px; padding: 10px 14px; border: none; border-radius: 8px; font: inherit; font-size: 15px; white-space: nowrap; cursor: pointer; ';
    var first = st.sentName ? st.sentName.split(' ')[0] : '';
    var job = st.sentTrade && st.sentTrade !== 'Something else' ? st.sentTrade.toLowerCase() + ' ' : '';
    var BASE = '/';
    try { BASE = (document.documentElement.getAttribute('data-site-base') || '/').replace(/\/?$/, '/'); } catch (err) {}
    function choose(t) { self.setState({ trade: t, stepErr: '' }); }
    function chips(list) {
      return list.map(function (t) {
        var on = st.trade === t;
        return { label: t, pressed: on ? 'true' : 'false', style: chipStyle(on), tile: tileStyle(on), small: smallChip(on),
          pick: function () { self.pick(t); }, choose: function () { choose(t); } };
      });
    }
    var searching = !!plain(st.query);
    var hits = searching ? findJobs(st.query) : [];
    var onStep2 = st.step === 2;
    var SHOW = 'display: flex; flex-direction: column; gap: 14px';
    return {
      tabs: PAGES.filter(function (p) { return p.id !== 'home'; }).map(function (p) {
        var on = p.id === page;
        return {
          label: p.label,
          href: BASE + (p.route || ''),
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
      homeHref: BASE,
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
      footLine: 'Need a pro? There’s one down the street',
      m56: mk(mode, 56),
      mBand: mkL(MARK, 'dark', 64),
      rootClass: st.dark ? 'ds dark' : 'ds',
      rootVars: vars(mode),
      isDark: !!st.dark,
      isLight: !st.dark,
      darkPressed: st.dark ? 'true' : 'false',
      themeLabel: st.dark ? 'Switch to light mode' : 'Switch to dark mode',
      toggleTheme: function () { var next = !self.state.dark; try { window.localStorage.setItem('downstreet-theme', next ? 'dark' : 'light'); } catch (err) {} self.setState({ dark: next }); },
      
      groups: GROUPS.map(function (g) { return { name: g.name, desc: g.desc, items: chips(g.items) }; }),
      allServices: ALL,
      stepsShort: STEPS.map(function (x, i) { return Object.assign({}, x, {alt: x.title, icon44: mkL(ICONS[i] || MARK, mode, 44)}); }),
      steps: STEPS.map(function (x, i) { return Object.assign({}, x, {alt: x.title, icon64: mkL(ICONS[i] || MARK, mode, 64)}); }),
      faqs: FAQS.map(function (f, i) {
        var open = st.open === i;
        return {
          q: f.q, a: f.a, open: open, hidden: !open,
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
        if (self.state.step !== 2) { self.toStep2(form); return; }
        var data = { name: field(form, 'name'), phone: field(form, 'phone'), service: field(form, 'service'), zip: field(form, 'zip'), details: field(form, 'details'), callTextConsent: (form && form.elements && form.elements.namedItem('callTextConsent') && form.elements.namedItem('callTextConsent').checked) ? 'Yes' : 'No' };
        if (self.state.sending) { return; }
        self.setState({ sending: true, sendErr: '' });
        dsSubmit('homeowner-request', data).then(function (res) {
          self.setState({ sending: false, sent: true, leadId: (res && res.leadId) || '', sentName: data.name, sentTrade: data.service, sentZip: data.zip, sentPhone: data.phone });
        }, function () {
          self.setState({ sending: false, sendErr: 'That didn’t go through. Check your connection and try again.' });
        });
      },
      reset: function () { self.setState({ sent: false, trade: '', sendErr: '', leadId: '', step: 1, query: '', all: false, zip: '', stepErr: '' }); },
      formTitle: onStep2 ? 'Where can we call you?' : 'What needs doing?',
      stepLabel: 'Step {n} of 2'.replace('{n}', onStep2 ? '2' : '1'),
      step1Style: onStep2 ? 'display: none' : SHOW,
      step2Style: onStep2 ? SHOW : 'display: none',
      req2: onStep2,
      tradeVal: st.trade || '',
      trade: st.trade || '',
      hasTrade: !!st.trade,
      zip: st.zip || '',
      onSearch: function (e) { self.setState({ query: e && e.target ? e.target.value : '', all: false }); },
      showPopular: !searching && !st.all,
      showResults: searching,
      showAll: !searching && !!st.all,
      popular: chips(POPULAR),
      results: chips(hits.concat([OTHER])),
      resultsLabel: hits.length ? 'Tap the one that fits.' : 'No match yet. Pick Something else, and you can describe the job on the next step.',
      openAll: function () { self.setState({ all: true }); },
      closeAll: function () { self.setState({ all: false }); },
      chooseOther: function () { choose(OTHER); },
      otherPressed: st.trade === OTHER ? 'true' : 'false',
      otherSmall: smallChip(st.trade === OTHER) + '; border-style: dashed',
      hasStepErr: !!st.stepErr, stepErr: st.stepErr || '',
      next: function (e) { self.toStep2(e && e.currentTarget ? e.currentTarget.form : null); },
      back: function () { self.setState({ step: 1, stepErr: '' }); self.focusTitle(); },
      themeText: st.dark ? 'Light mode' : 'Dark mode',
      hasPhone: CONTACT_PHONE.charAt(0) !== '[', phone: CONTACT_PHONE,
      hasEmail: CONTACT_EMAIL.charAt(0) !== '[', email: CONTACT_EMAIL,
      _end: true
    };
  }
}
return Component;
}
DC.mount({ template: TEMPLATE, factory: factory, routes: {"home": "", "how": "how-it-works/", "services": "services/", "faq": "faq/"}, titles: {"home": "Downstreet · Find a local home pro in Fort Worth, TX", "how": "How Downstreet works · Free local pros in Fort Worth", "services": "Home services around Fort Worth, TX · Downstreet", "faq": "Questions about Downstreet · Fort Worth home pros"}, alt: {"base": "/es/", "routes": {"home": "", "how": "como-funciona/", "services": "servicios/", "faq": "preguntas/"}} });
})();
