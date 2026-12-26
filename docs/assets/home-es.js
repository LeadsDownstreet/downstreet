/* Built by tools/build.py from src/home.es.dc.html. Edit the source, then rebuild. */
(function () {
var TEMPLATE = ["\n",["div",{"class":"{{rootClass}}","style":"{{rootVars}} background: var(--bg); color: var(--text); font-family: Epilogue, Epilogue Fallback, system-ui, sans-serif; font-size: 17px; line-height: 1.55"},["\n",["header",{"style":"position: sticky; top: 0; z-index: 50; padding: 18px clamp(20px, 5vw, 64px); border-bottom: 1px solid var(--line); background: var(--bg)"},["\n",["nav",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px","aria-label":"Principal"},["\n",["a",{"href":"{{homeHref}}","onclick":"{{goHome}}","style":"display: flex; align-items: center; gap: 11px; text-decoration: none; color: var(--text)"},["\n",["div",{"class":"logo-door","style":"{{m40.box}}","role":"img","aria-label":"{{brandAlt}}"},["\n",["sc-for",{"list":"{{m40.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["span",{"class":"brand-word","style":"font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 27px; line-height: 1; letter-spacing: -0.01em"},["Downstreet"]],"\n"]],"\n",["div",{"class":"tabs"},["\n",["sc-for",{"list":"{{tabs}}","as":"t","hint-placeholder-count":"5"},["\n",["a",{"href":"{{t.href}}","onclick":"{{t.go}}","aria-current":"{{t.current}}","style":"{{t.style}}"},[["span",{"class":"nav-u"},["{{t.label}}"]]]],"\n"]],"\n",["button",{"type":"button","class":"tab-theme","onclick":"{{toggleTheme}}","aria-label":"{{themeLabel}}","title":"{{themeLabel}}"},[["sc-if",{"value":"{{isDark}}","hint-placeholder-val":"{{ false }}"},[["svg",{"viewBox":"0 0 24 24","width":"20","height":"20","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true","style":"display: block; flex: none"},[["circle",{"cx":"12","cy":"12","r":"4.2"},[]],["path",{"d":"M12 2.5 V4.5 M12 19.5 V21.5 M2.5 12 H4.5 M19.5 12 H21.5 M5.3 5.3 L6.7 6.7 M17.3 17.3 L18.7 18.7 M5.3 18.7 L6.7 17.3 M17.3 6.7 L18.7 5.3"},[]]]]]],["sc-if",{"value":"{{isLight}}","hint-placeholder-val":"{{ true }}"},[["svg",{"viewBox":"0 0 24 24","width":"20","height":"20","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true","style":"display: block; flex: none"},[["path",{"d":"M19.5 14.5 A8 8 0 0 1 9.5 4.5 A8 8 0 1 0 19.5 14.5 Z"},[]]]]]]]],"\n",["a",{"class":"pro-tab","href":"/es/pro/","style":"display: none; align-items: center; color: var(--text); text-decoration: none; font-weight: 600; white-space: nowrap"},["Para pros"]],"\n"]],"\n",["a",{"class":"pro-link","href":"/es/pro/","style":"display: inline-flex; align-items: center; gap: 7px; min-height: 44px; padding: 0 16px; box-sizing: border-box; border-radius: 8px; background: #3B8CFF; color: #1E2226; text-decoration: none; font-weight: 700; font-size: 15px; white-space: nowrap"},["Para pros"]],"\n",["a",{"class":"lang-link ","data-lang-switch":"","href":"#","hreflang":"en","lang":"en","aria-label":"View this site in English","style":"display: inline-flex; align-items: center; justify-content: center; min-height: 40px; min-width: 44px; padding: 0 12px; box-sizing: border-box; border: 1px solid var(--line); border-radius: 8px; color: var(--text); text-decoration: none; font-weight: 600; font-size: 14px; white-space: nowrap"},[["span",{"class":"lang-long"},["English"]],["span",{"class":"lang-short"},["EN"]]]],"\n",["button",{"type":"button","class":"{{ctaClass}}","onclick":"{{ctaGo}}","style":"min-height: 44px; display: inline-flex; align-items: center; gap: 8px; background: var(--btn); color: var(--btn-text); border: none; padding: 11px 20px; border-radius: 8px; font: inherit; font-weight: 700; font-size: 15px; white-space: nowrap; cursor: pointer"},[["svg",{"viewBox":"0 0 24 24","width":"18","height":"18","aria-hidden":"true","style":"flex: none"},[["path",{"d":"M7 22 V13 C7 9.5 9.5 7 13 7 H15","style":"fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: butt"},[]],["path",{"d":"M14 2 L21.5 7 L14 12 Z","style":"fill: currentColor"},[]]]],"{{ctaLabel}}"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isHome}}","hint-placeholder-val":"{{ true }}"},["\n",["section",{"id":"top","style":"padding: clamp(40px, 7vw, 88px) clamp(20px, 5vw, 64px) clamp(48px, 7vw, 88px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: clamp(36px, 5vw, 64px); align-items: start"},["\n",["div",{"class":"rise","style":"display: flex; flex-direction: column; gap: 22px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0; color: var(--muted)"},["Profesionales para el hogar · Fort Worth y alrededores"]],"\n",["h1",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: clamp(44px, 6.2vw, 80px); line-height: 1.04; letter-spacing: -0.01em"},["¿Necesita un profesional? Hay uno ",["span",{"class":"hl"},["a la vuelta de la esquina"]]]],"\n",["p",{"class":"tw-line","aria-hidden":"true"},["Le ayudamos con ",["span",{"class":"tw hl","data-keep":"1","data-type-words":"su techo|una cerca nueva|pintura|las canaletas|luces de Navidad|su cocina|tablaroca"},["su techo"]]]],"\n",["p",{"style":"margin: 0; max-width: 520px; font-size: 20px; color: var(--body)"},["Díganos qué necesita. Le llamamos o le escribimos para hablar del trabajo y luego le conectamos con un profesional local."]],"\n",["p",{"style":"margin: 0; font-weight: 600; color: var(--body)"},["Gratis para dueños de casa · Sin obligación de contratar"]],"\n"]],"\n",["div",{"class":"rise rise2","id":"get","data-sticky-hide":"","style":"background: var(--surface); border-radius: 12px; padding: clamp(22px, 3.4vw, 36px); box-shadow: 0 18px 40px -28px rgba(30,34,38,0.45)"},["\n",["sc-if",{"value":"{{sent}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px; min-height: 520px; justify-content: center"},["\n",["div",{"style":"{{m56.box}}","role":"img","aria-label":"Logotipo de Downstreet"},["\n",["sc-for",{"list":"{{m56.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["div",{"style":"font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 34px; line-height: 1.05; letter-spacing: -0.01em"},["{{thanksTitle}}"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["{{thanksBody}}"]],"\n",["button",{"type":"button","onclick":"{{reset}}","style":"align-self: flex-start; min-height: 44px; margin-top: 6px; background: none; border: 2px solid var(--text); border-radius: 8px; padding: 10px 22px; font: inherit; font-weight: 600; color: var(--text); cursor: pointer"},["Enviar otra solicitud"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{notSent}}","hint-placeholder-val":"{{ true }}"},["\n",["form",{"onsubmit":"{{submit}}","style":"position: relative; display: flex; flex-direction: column; gap: 14px"},["\n",["input",{"type":"text","name":"ds_hp","tabindex":"-1","autocomplete":"off","aria-hidden":"true","style":"position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0"},[]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 4px 12px"},["\n",["h2",{"id":"form-title","tabindex":"-1","style":"margin: 0; outline: none; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 28px; line-height: 1.1; letter-spacing: -0.01em"},["{{formTitle}}"]],"\n",["span",{"style":"font-size: 13px; font-weight: 600; color: var(--muted)"},["{{stepLabel}}"]],"\n"]],"\n",["input",{"type":"hidden","name":"service","value":"{{tradeVal}}"},[]],"\n",["div",{"style":"{{step1Style}}"},["\n",["label",{"style":"position: relative; display: block"},[["span",{"class":"vh"},["Buscar un trabajo"]],"\n",["svg",{"viewBox":"0 0 24 24","width":"20","height":"20","aria-hidden":"true","style":"position: absolute; left: 14px; top: 15px; fill: none; stroke: var(--muted); stroke-width: 2; stroke-linecap: round"},[["circle",{"cx":"10.5","cy":"10.5","r":"6.5"},[]],["path",{"d":"M15.5 15.5 L21 21"},[]]]],"\n",["input",{"type":"search","onchange":"{{onSearch}}","placeholder":"Busque un trabajo, p. ej. cercas o goteras","autocomplete":"off","enterkeyhint":"search","style":"width: 100%; min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px 10px 44px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["sc-if",{"value":"{{showPopular}}","hint-placeholder-val":"{{ true }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 10px"},["\n",["span",{"style":"font-size: 13px; font-weight: 600; color: var(--muted)"},["Lo más pedido"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px"},["\n",["sc-for",{"list":"{{popular}}","as":"t","hint-placeholder-count":"6"},["\n",["button",{"type":"button","class":"chip","onclick":"{{t.pick}}","aria-pressed":"{{t.pressed}}","style":"{{t.tile}}"},["{{t.label}}"]],"\n"]],"\n"]],"\n",["button",{"type":"button","onclick":"{{openAll}}","style":"align-self: flex-start; min-height: 44px; border: 0; background: none; padding: 0; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; color: var(--text); cursor: pointer"},["Ver todos los trabajos"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{showResults}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 10px"},["\n",["span",{"role":"status","style":"font-size: 13px; font-weight: 600; color: var(--muted)"},["{{resultsLabel}}"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px"},["\n",["sc-for",{"list":"{{results}}","as":"t","hint-placeholder-count":"3"},["\n",["button",{"type":"button","class":"chip","onclick":"{{t.pick}}","aria-pressed":"{{t.pressed}}","style":"{{t.tile}}"},["{{t.label}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{showAll}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 16px; max-height: 360px; overflow-y: auto; padding: 2px 4px 2px 2px"},["\n",["sc-for",{"list":"{{groups}}","as":"g","hint-placeholder-count":"3"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 8px"},["\n",["span",{"style":"font-size: 13px; font-weight: 700; letter-spacing: 0; color: var(--text)"},["{{g.name}}"]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 8px"},["\n",["sc-for",{"list":"{{g.items}}","as":"c","hint-placeholder-count":"10"},["\n",["button",{"type":"button","class":"chip","onclick":"{{c.choose}}","aria-pressed":"{{c.pressed}}","style":"{{c.small}}"},["{{c.label}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["div",{},[["button",{"type":"button","class":"chip","onclick":"{{chooseOther}}","aria-pressed":"{{otherPressed}}","style":"{{otherSmall}}"},["Otro"]]]],"\n"]],"\n",["button",{"type":"button","onclick":"{{closeAll}}","style":"align-self: flex-start; min-height: 44px; border: 0; background: none; padding: 0; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; color: var(--text); cursor: pointer"},["Ver menos"]],"\n"]],"\n",["sc-if",{"value":"{{hasTrade}}","hint-placeholder-val":"{{ false }}"},["\n",["p",{"style":"margin: 0; font-size: 15px; color: var(--body)"},["Su trabajo: ",["strong",{"style":"color: var(--text)"},["{{trade}}"]]]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["Código postal\n",["input",{"type":"text","name":"zip","required":"required","inputmode":"numeric","pattern":"[0-9]{5}","maxlength":"5","autocomplete":"postal-code","enterkeyhint":"next","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["sc-if",{"value":"{{hasStepErr}}","hint-placeholder-val":"{{ false }}"},[["p",{"role":"alert","style":"margin: 0; padding: 12px 14px; border-radius: 12px; border: 1.5px solid #E5484D; font-weight: 600"},["{{stepErr}}"]]]],"\n",["button",{"type":"button","class":"btn-ink","onclick":"{{next}}","style":"min-height: 54px; margin-top: 4px; background: var(--btn); color: var(--btn-text); border: none; border-radius: 8px; font: inherit; font-weight: 700; font-size: 18px; cursor: pointer"},["Siguiente: sus datos de contacto"]],"\n"]],"\n",["div",{"style":"{{step2Style}}"},["\n",["p",{"style":"margin: 0; font-size: 15px; color: var(--body)"},[["strong",{"style":"color: var(--text)"},["{{trade}}"]]," · Código postal {{zip}} · ",["button",{"type":"button","onclick":"{{back}}","style":"min-height: 0; border: 0; background: none; padding: 0; font: inherit; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; color: var(--text); cursor: pointer"},["Cambiar"]]]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["Su nombre\n",["input",{"type":"text","name":"name","required":"{{req2}}","autocomplete":"name","autocapitalize":"words","spellcheck":"false","enterkeyhint":"next","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},["Número de celular\n",["input",{"type":"tel","name":"phone","required":"{{req2}}","autocomplete":"tel","inputmode":"tel","enterkeyhint":"next","style":"min-height: 50px; box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 10px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text)"},[]],"\n"]],"\n",["label",{"style":"display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600"},[["span",{},["Sobre el trabajo ",["span",{"style":"font-weight: 400; color: var(--muted)"},["(opcional)"]]]],"\n",["span",{"style":"font-size: 13px; font-weight: 400; color: var(--muted)"},["Ejemplo: la cerca de atrás quedó inclinada después de la tormenta"]],"\n",["textarea",{"name":"details","rows":"2","style":"box-sizing: border-box; border: 1px solid var(--field-line); border-radius: 12px; padding: 12px 14px; font: inherit; font-weight: 400; background: var(--surface); color: var(--text); resize: vertical"},[]],"\n"]],"\n",["sc-if",{"value":"{{photoOn}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 8px"},["\n",["span",{"style":"font-size: 15px; font-weight: 600"},["Fotos del problema ",["span",{"style":"font-weight: 400; color: var(--muted)"},["(opcional)"]]]],"\n",["span",{"style":"font-size: 13px; color: var(--muted)"},["Hasta 3. Le ayudan al profesional a entender el trabajo antes de llamar."]],"\n",["sc-if",{"value":"{{photoHas}}","hint-placeholder-val":"{{ false }}"},["\n",["div",{"style":"display: flex; gap: 14px; flex-wrap: wrap; padding-top: 6px"},["\n",["sc-for",{"list":"{{photoList}}","as":"p","hint-placeholder-count":"2"},["\n",["div",{"style":"position: relative; width: 84px; height: 84px"},["\n",["img",{"src":"{{p.url}}","alt":"{{p.alt}}","width":"84","height":"84","style":"width: 84px; height: 84px; object-fit: cover; border-radius: 10px; border: 1px solid var(--field-line); display: block"},[]],"\n",["button",{"type":"button","onclick":"{{p.remove}}","aria-label":"{{p.removeLabel}}","style":"position: absolute; top: -10px; right: -10px; width: 36px; height: 36px; border-radius: 50%; border: 2px solid var(--surface); background: var(--btn); color: var(--btn-text); font: inherit; font-size: 20px; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0"},["×"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{photoCanAdd}}","hint-placeholder-val":"{{ true }}"},["\n",["label",{"class":"photo-add","style":"align-self: flex-start; display: inline-flex; align-items: center; gap: 10px; min-height: 48px; box-sizing: border-box; padding: 10px 18px; border: 1.5px dashed var(--field-line); border-radius: 12px; font-size: 15px; font-weight: 600; cursor: pointer; background: var(--surface); color: var(--text)"},["\n",["svg",{"viewBox":"0 0 24 24","width":"22","height":"22","aria-hidden":"true","style":"fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round"},[["path",{"d":"M4 8h3l2-3h6l2 3h3v11H4z"},[]],["circle",{"cx":"12","cy":"13","r":"3.5"},[]]]],"\n",["span",{},["{{photoAddLabel}}"]],"\n",["input",{"type":"file","accept":"image/*","multiple":"","onchange":"{{photoPick}}","class":"vh"},[]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{photoBusy}}","hint-placeholder-val":"{{ false }}"},[["span",{"role":"status","style":"font-size: 13px; color: var(--muted)"},["Preparando su foto…"]]]],"\n",["sc-if",{"value":"{{hasPhotoErr}}","hint-placeholder-val":"{{ false }}"},[["p",{"role":"alert","style":"margin: 0; padding: 10px 14px; border-radius: 12px; border: 1.5px solid #E5484D; font-size: 14px; font-weight: 600"},["{{photoErr}}"]]]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{hasSendErr}}","hint-placeholder-val":"{{ false }}"},[["p",{"role":"alert","style":"margin: 0; padding: 12px 14px; border-radius: 12px; border: 1.5px solid #E5484D; font-weight: 600"},["{{sendErr}}"]]]],"\n",["label",{"data-consent":"","style":"display: flex; gap: 10px; align-items: flex-start; margin: 0; font-size: 13.5px; line-height: 1.45; color: var(--body); cursor: pointer"},[["input",{"type":"checkbox","name":"callTextConsent","value":"yes","style":"width: 20px; height: 20px; margin: 1px 0 0; flex: none; accent-color: var(--btn); cursor: pointer"},[]],["span",{},["Sí, Downstreet puede llamarme y enviarme mensajes de texto a este número sobre mi proyecto, y un profesional local que Downstreet me asigne puede llamarme sobre el mismo. Pueden aplicarse tarifas de mensajes y datos. Responda STOP para dejar de recibir textos. Aceptar no es condición para ninguna compra."]]]],"\n",["button",{"type":"submit","class":"btn-ink","aria-busy":"{{sendingAttr}}","style":"min-height: 54px; margin-top: 4px; background: var(--btn); color: var(--btn-text); border: none; border-radius: 8px; font: inherit; font-weight: 700; font-size: 18px; cursor: pointer"},["{{submitLabel}}"]],"\n",["p",{"style":"margin: 0; font-size: 12.5px; line-height: 1.5; color: var(--muted)"},["Consulte nuestra ",["a",{"href":"/es/privacidad/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["política de privacidad"]],"."]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["section",{"class":"reveal","style":"background: var(--surface); padding: clamp(48px, 7vw, 80px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 32px"},["\n",["h2",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: clamp(28px, 3.6vw, 40px); line-height: 1.05; letter-spacing: -0.01em"},["Cómo funciona"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 28px 40px"},["\n",["sc-for",{"list":"{{stepsShort}}","as":"s","hint-placeholder-count":"3"},["\n",["div",{"style":"display: flex; gap: 16px; align-items: flex-start"},["\n",["div",{"style":"{{s.icon44.box}}","role":"img","aria-label":"{{s.alt}}"},["\n",["sc-for",{"list":"{{s.icon44.layers}}","as":"l","hint-placeholder-count":"4"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 2px"},["\n",["h3",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["{{s.title}}"]],"\n",["p",{"style":"margin: 0; color: var(--muted); font-size: 16px"},["{{s.short}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["section",{"class":"reveal","style":"padding: clamp(48px, 7vw, 80px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 28px 40px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 6px"},[["h3",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["Un solo profesional, no una subasta"]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["Su solicitud va a un solo contratista que ya trabaja cerca de usted. Su teléfono no va a sonar sin parar."]]]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 6px"},[["h3",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["Revisados antes de recibir trabajos"]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["Con licencia donde Texas la exige, con seguro y con sus reseñas públicas revisadas."]]]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 6px"},[["h3",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 21px; line-height: 1.2"},["Gratis para usted"]],["p",{"style":"margin: 0; color: var(--body); font-size: 16px; line-height: 1.55"},["El contratista le paga a Downstreet, y solo después de un trabajo que vino de nosotros."]]]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isHow}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 44px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px; max-width: 760px"},["\n",["h1",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.01em"},["Usted da el primer paso",["br",{},[]],"y ",["span",{"class":"hl"},["nosotros hacemos el resto"]]]],"\n"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 20px"},["\n",["sc-for",{"list":"{{steps}}","as":"s","hint-placeholder-count":"3"},["\n",["div",{"style":"background: var(--surface); border-radius: 12px; padding: 30px; display: flex; flex-direction: column; gap: 14px"},["\n",["div",{"style":"display: flex; align-items: center; justify-content: space-between; gap: 12px"},["\n",["div",{"style":"{{s.icon64.box}}","role":"img","aria-label":"{{s.alt}}"},["\n",["sc-for",{"list":"{{s.icon64.layers}}","as":"l","hint-placeholder-count":"4"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n"]],"\n",["h3",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 28px; line-height: 1.1"},["{{s.title}}"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["{{s.body}}"]],"\n"]],"\n"]],"\n"]],"\n",["div",{"style":"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 20px"},["\n",["div",{"style":"background: var(--surface); border-radius: 12px; padding: 30px; display: flex; flex-direction: column; gap: 8px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0; color: var(--muted)"},["Lo que nos paga"]],"\n",["div",{"style":"font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 72px; line-height: 1; letter-spacing: -0.01em"},["$0"]],"\n",["p",{"style":"margin: 0; color: var(--body)"},["Las solicitudes son gratis. Downstreet nunca les cobra a los dueños de casa."]],"\n"]],"\n",["div",{"style":"background: var(--band); color: #F5F3EE; border-radius: 12px; padding: 30px; display: flex; flex-direction: column; gap: 8px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0; color: #F5C400"},["Cómo nos pagan"]],"\n",["div",{"style":"font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: 32px; line-height: 1.1; letter-spacing: -0.01em"},["El profesional paga una comisión, solo si usted lo contrata"]],"\n",["p",{"style":"margin: 0; color: #CFCCC4"},["Así es gratis para usted, y por eso solo enviamos profesionales que vale la pena contratar."]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isServices}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 36px"},["\n",["div",{"style":"display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 20px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px"},["\n",["h1",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.01em"},["Encuentre su trabajo"]],"\n"]],"\n",["p",{"style":"margin: 0; max-width: 400px; color: var(--body)"},["Toque uno para empezar una solicitud. ¿No ve el suyo? Elija «Otro»."]],"\n"]],"\n",["div",{"style":"display: flex; flex-direction: column; gap: 30px"},["\n",["sc-for",{"list":"{{groups}}","as":"g","hint-placeholder-count":"3"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 12px"},["\n",["div",{"style":"display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px"},[["h3",{"style":"margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0; color: var(--text)"},["{{g.name}}"]],["span",{"style":"font-size: 15px; color: var(--muted)"},["{{g.desc}}"]]]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 10px"},["\n",["sc-for",{"list":"{{g.items}}","as":"c","hint-placeholder-count":"12"},["\n",["button",{"type":"button","class":"chip","onclick":"{{c.pick}}","aria-pressed":"{{c.pressed}}","style":"{{c.style}}"},["{{c.label}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["div",{},["\n",["button",{"type":"button","class":"chip","onclick":"{{pickOther}}","style":"min-height: 46px; padding: 10px 18px; border-radius: 8px; font: inherit; font-weight: 600; font-size: 16px; cursor: pointer; background: transparent; color: var(--text); border: 1px dashed #8C887D"},["Otro"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["section",{"class":"reveal","style":"padding: 0 clamp(20px, 5vw, 64px) clamp(56px, 8vw, 104px)"},["\n",["div",{"class":"cities-wrap"},["\n",["h2",{"class":"cities-h"},["Dónde trabajamos"]],"\n",["p",{"class":"cities-sub"},["Fort Worth y 15 ciudades cercanas, con algunos datos del suelo, el agua y el clima de cada una."]],"\n",["div",{"class":"cities"},["\n",["sc-for",{"list":"{{cities}}","as":"c","hint-placeholder-count":"16"},["\n",["article",{"class":"city"},[["h3",{},["{{c.city}}"]],["ul",{"class":"{{c.cls}}"},[["sc-for",{"list":"{{c.facts}}","as":"f","hint-placeholder-count":"4"},[["li",{"style":"{{f.style}}"},[["span",{"class":"ckind"},["{{f.kind}}"]],["span",{"class":"ctext"},["{{f.text}}"]],["a",{"class":"csrc","href":"{{f.url}}","target":"_blank","rel":"noopener nofollow"},["{{f.srcLabel}}"]]]]]]]],["sc-if",{"value":"{{c.hasLinks}}","hint-placeholder-val":"{{ false }}"},[["p",{"class":"clinks"},[["sc-for",{"list":"{{c.links}}","as":"l","hint-placeholder-count":"1"},[["a",{"href":"{{l.url}}"},["{{l.name}}"]]]]]]]]]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{isFaq}}","hint-placeholder-val":"{{ false }}"},["\n",["section",{"style":"padding: clamp(56px, 8vw, 104px) clamp(20px, 5vw, 64px)"},["\n",["div",{"style":"max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px"},["\n",["div",{"style":"display: flex; flex-direction: column; gap: 14px"},["\n",["div",{"style":"font-size: 13px; font-weight: 600; letter-spacing: 0; color: var(--muted)"},["Preguntas"]],"\n",["h1",{"style":"margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: clamp(38px, 5.4vw, 64px); line-height: 1; letter-spacing: -0.01em"},["Buenas preguntas"]],"\n"]],"\n",["div",{"style":"background: var(--surface); border-radius: 12px; padding: 6px clamp(20px, 4vw, 40px)"},["\n",["sc-for",{"list":"{{faqs}}","as":"f","hint-placeholder-count":"6"},["\n",["div",{"style":"{{f.row}}"},["\n",["button",{"type":"button","onclick":"{{f.toggle}}","aria-expanded":"{{f.expanded}}","style":"width: 100%; min-height: 64px; display: flex; justify-content: space-between; align-items: center; gap: 16px; background: none; border: none; padding: 18px 0; font: inherit; font-weight: 600; font-size: 19px; color: var(--text); text-align: left; cursor: pointer"},["\n",["span",{},["{{f.q}}"]],"\n",["span",{"style":"{{f.signStyle}}","aria-hidden":"true"},["{{f.sign}}"]],"\n"]],"\n",["p",{"hidden":"{{f.hidden}}","style":"margin: 0 0 22px; color: var(--body); max-width: 700px"},["{{f.a}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n",["sc-if",{"value":"{{showBand}}","hint-placeholder-val":"{{ true }}"},["\n",["section",{"class":"reveal","style":"padding: 0 clamp(20px, 5vw, 64px) clamp(48px, 7vw, 80px)"},["\n",["div",{"class":"on-dark","style":"max-width: 1200px; margin: 0 auto; box-sizing: border-box; background: var(--band); color: #F5F3EE; border-radius: 12px; padding: clamp(24px, 4vw, 40px); display: flex; flex-wrap: wrap; align-items: center; gap: 20px 28px"},["\n",["div",{"style":"{{mBand.box}}","role":"img","aria-label":"Logotipo de Downstreet"},["\n",["sc-for",{"list":"{{mBand.layers}}","as":"l","hint-placeholder-count":"3"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["h2",{"style":"flex: 1 1 280px; margin: 0; font-family: 'Epilogue', Epilogue Fallback, sans-serif; font-weight: 800; font-size: clamp(26px, 3.4vw, 36px); line-height: 1.08; letter-spacing: -0.01em"},["El profesional indicado está más cerca de lo que cree"]],"\n",["button",{"type":"button","class":"btn-yellow","onclick":"{{goForm}}","style":"min-height: 54px; display: inline-flex; align-items: center; gap: 10px; background: #F5C400; color: #1E2226; border: none; border-radius: 8px; padding: 14px 28px; font: inherit; font-weight: 700; font-size: 18px; cursor: pointer"},[["svg",{"viewBox":"0 0 24 24","width":"18","height":"18","aria-hidden":"true","style":"flex: none"},[["path",{"d":"M7 22 V13 C7 9.5 9.5 7 13 7 H15","style":"fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: butt"},[]],["path",{"d":"M14 2 L21.5 7 L14 12 Z","style":"fill: currentColor"},[]]]],"Pedir un pro"]],"\n"]],"\n"]],"\n"]],"\n",["div",{"class":"sticky-cta"},[["button",{"type":"button","class":"sticky-btn","onclick":"{{goForm}}"},["Pedir ayuda"]]]],"\n",["footer",{"style":"padding: 36px clamp(20px, 5vw, 64px) 44px; border-top: 1px solid var(--line)"},["\n",["div",{"style":"max-width: 1200px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 20px 40px; align-items: center; justify-content: space-between; font-size: 15px; color: var(--muted)"},["\n",["div",{"style":"display: flex; align-items: center; gap: 12px"},["\n",["div",{"style":"{{m32.box}}","role":"img","aria-label":"{{brandAlt}}"},["\n",["sc-for",{"list":"{{m32.layers}}","as":"l","hint-placeholder-count":"2"},["\n",["svg",{"viewBox":"0 0 100 100","style":"{{l.svg}}","aria-hidden":"true"},[["path",{"d":"{{l.d}}","style":"{{l.st}}"},[]]]],"\n"]],"\n"]],"\n",["span",{},[["strong",{"style":"color: var(--text)"},["{{footName}}"]]," · {{footLine}}"]],"\n"]],"\n",["div",{"style":"display: flex; flex-wrap: wrap; gap: 8px 22px"},["\n",["span",{},["Fort Worth, TX"]],"\n",["sc-if",{"value":"{{hasPhone}}","hint-placeholder-val":"{{ false }}"},[["span",{},["{{phone}}"]]]],"\n",["sc-if",{"value":"{{hasEmail}}","hint-placeholder-val":"{{ false }}"},[["span",{},["{{email}}"]]]],"\n",["a",{"href":"/es/privacidad/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["Política de privacidad"]],"\n",["a",{"href":"/es/terminos/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["Términos de uso"]],"\n",["a",{"href":"/es/guias/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["Guías para la casa"]],"\n",["a",{"href":"/es/como-hacer/","style":"color: inherit; text-decoration: underline; text-underline-offset: 2px"},["Arréglelo usted mismo"]],"\n",["a",{"href":"/es/pro/","style":"color: inherit; text-decoration: none"},["¿Es contratista? ",["strong",{"style":"color: var(--text); text-decoration: underline"},["Downstreet Pro"]]]],"\n",["button",{"type":"button","class":"theme-link","onclick":"{{toggleTheme}}","aria-pressed":"{{darkPressed}}","style":"min-height: 0; border: 0; background: none; padding: 0; font: inherit; color: inherit; text-decoration: underline; text-underline-offset: 2px; cursor: pointer"},["{{themeText}}"]],"\n"]],"\n"]],"\n"]],"\n"]],"\n"];
var factory = function (DCLogic) {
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
  {name:'Afuera', desc:'El techo, el jardín y el exterior de la casa.'},
  {name:'Adentro', desc:'Cuartos, pisos, paredes y aparatos.'},
  {name:'Remodelaciones', desc:'Proyectos más grandes que cambian o agregan un cuarto.'}
];
var JOBS = [
  {n:'Luces de Navidad', g:0, s:'lights|christmas-lights', w:'luces navideñas navidad decoración christmas lights christmas lights'},
  {n:'Reparaciones generales', g:1, s:'handyman', w:'arreglos reparaciones pequeñas handyman handyman'},
  {n:'Pintura', g:1, s:'painting', w:'pintar pintor paredes painting painting'},
  {n:'Tablaroca (drywall)', g:1, s:'drywall', w:'tablaroca pared agujero techo interior drywall drywall'},
  {n:'Canaletas y limpieza de canaletas', g:0, s:'gutters|gutter-cleaning', w:'canaletas canaleta bajante limpieza gutters gutters & gutter cleaning'},
  {n:'Lavado a presión', g:0, s:'pressure-washing', w:'lavado a presión lavar hidrolavado limpieza pressure washing pressure washing'},
  {n:'Reparación de electrodomésticos', g:1, s:'appliance-repair', w:'lavadora secadora refrigerador estufa horno lavaplatos aparatos appliance repair'},
  {n:'Limpieza de casas', g:1, s:'house-cleaning|cleaning', w:'limpieza casa limpiadora profunda mudanza house cleaning maid'},
  {n:'Control de plagas', g:0, s:'pest-control|extermination', w:'plagas fumigación fumigador exterminador insectos hormigas cucarachas termitas ratones pest control'},
  {n:'Pisos', g:1, s:'flooring', w:'piso pisos azulejo loseta madera laminado alfombra flooring flooring'},
  {n:'Recubrimientos epóxicos para pisos', g:1, s:'epoxy|epoxy-floor-coatings', w:'epóxico epoxi garaje piso epoxy epoxy floor coatings'},
  {n:'Gabinetes y encimeras', g:1, s:'cabinets|countertops', w:'gabinetes encimeras cubierta granito cuarzo cabinets cabinets & countertops'},
  {n:'Ventanas y puertas', g:0, s:'windows|doors', w:'ventana ventanas puerta puertas vidrio windows doors windows & doors'},
  {n:'Cercas', g:0, s:'fence|fencing', w:'cerca cercas reja portón valla fence fencing'},
  {n:'Terrazas de madera (decks)', g:0, s:'decks|deck', w:'terraza deck porche pérgola patio decks'},
  {n:'Aislamiento', g:1, s:'insulation', w:'aislamiento ático insulation insulation'},
  {n:'Jardinería y paisajismo', g:0, s:'landscaping', w:'jardín jardinería pasto césped aspersores árboles landscaping landscaping'},
  {n:'Chimeneas', g:1, s:'chimney|fireplace', w:'chimenea chimeneas fireplace chimney & fireplace'},
  {n:'Generadores', g:0, s:'generators|generator', w:'generador planta de luz apagón generator generators'},
  {n:'Tratamiento y suavizadores de agua', g:1, s:'water-treatment|water-softeners', w:'agua suavizador filtro water softener water treatment & softeners'},
  {n:'Casa inteligente y seguridad', g:1, s:'smart-home|security', w:'cámara alarma timbre seguridad smart home smart home & security'},
  {n:'Remodelación de cocina', g:2, s:'kitchen|kitchen-remodeling', w:'cocina remodelación kitchen kitchen remodeling'},
  {n:'Remodelación de baño', g:2, s:'bath|bathroom|bath-remodeling', w:'baño regadera ducha tina remodelación bathroom bath remodeling'},
  {n:'Sótanos', g:2, s:'basements|basement', w:'sótano basement basements'},
  {n:'Ampliaciones y remodelaciones', g:2, s:'additions|remodels', w:'ampliación cuarto remodelación agregar addition home additions & remodels'},
  {n:'Techos', g:0, s:'roofing|roof|roof-repair', w:'techo techos gotera goteras tejas granizo tormenta roof roofing'},
  {n:'Revestimiento exterior (siding)', g:0, s:'siding', w:'revestimiento exterior siding siding'},
  {n:'Cimientos e impermeabilización', g:0, s:'foundation|waterproofing', w:'cimientos grietas impermeabilización base foundation foundation & waterproofing'},
  {n:'Concreto y entradas de auto', g:0, s:'concrete|driveways', w:'concreto entrada de auto banqueta losa concrete driveway concrete & driveways'},
  {n:'Albañilería y estuco', g:0, s:'masonry|stucco', w:'ladrillo piedra estuco albañilería masonry masonry & stucco'},
  {n:'Paneles solares', g:0, s:'solar', w:'paneles solares solar solar'},
  {n:'Sépticos y drenaje', g:0, s:'septic|sewer', w:'séptico drenaje alcantarillado septic sewer septic & sewer'}
];
var CITIES = [{"city": "Fort Worth", "links": [{"name": "Reparación y cambio de techos en Fort Worth", "url": "/es/local/reparacion-de-techos-fort-worth-tx/"}, {"name": "Reparación de cimientos en Fort Worth", "url": "/es/local/reparacion-de-cimientos-fort-worth-tx/"}, {"name": "Instalación y reparación de cercas en Fort Worth", "url": "/es/local/instalacion-de-cercas-fort-worth-tx/"}], "facts": [{"kind": "Suelo", "text": "El oeste de Fort Worth está sobre suelo de pradera pesado y oscuro encima de roca caliza dura. El este tiene suelo más ligero, pedregoso y arenoso.", "src": "City of Fort Worth, Waterways and Climate", "url": "https://www.fortworthtexas.gov/files/assets/public/development-services/documents/historic/resources/waterways-and-climate.pdf"}, {"kind": "Agua", "text": "El agua de la llave de Fort Worth viene toda de lagos de la zona. El reporte de 2023 de la ciudad marcó una dureza de 5 a 8 granos por galón.", "src": "City of Fort Worth Water, Water Quality", "url": "https://fortworthtexas.gov/departments/water/water-quality"}, {"kind": "Clima", "text": "La tormenta de Mayfest de 1995 dejó caer granizo del tamaño de una pelota de softbol en Fort Worth, con unos $2 mil millones en daños en los condados de Tarrant y Dallas.", "src": "National Weather Service Fort Worth, 1995 Mayfest Storm", "url": "https://www.weather.gov/fwd/mayfest15"}, {"kind": "Historia", "text": "Fort Worth creció con los arreos de ganado como “Cowtown” y se llama a sí misma “la ciudad donde empieza el Oeste”.", "src": "Handbook of Texas, Fort Worth, TX", "url": "https://www.tshaonline.org/handbook/entries/fort-worth-tx"}]}, {"city": "Arlington", "links": [{"name": "Reparación y cambio de techos en Arlington", "url": "/es/local/reparacion-de-techos-arlington-tx/"}, {"name": "Instalación y reparación de cercas en Arlington", "url": "/es/local/instalacion-de-cercas-arlington-tx/"}], "facts": [{"kind": "Suelo", "text": "El este de Arlington está sobre el suelo fértil de la Pradera Negra (Blackland Prairie), y el oeste tiene suelo franco arenoso.", "src": "Handbook of Texas, Arlington, TX", "url": "https://www.tshaonline.org/handbook/entries/arlington-tx"}, {"kind": "Agua", "text": "El agua de Arlington viene de cuatro lagos: Cedar Creek, Richland-Chambers, Lake Arlington y Lake Benbrook. Ha ganado tres veces el premio de Texas al agua superficial de mejor sabor.", "src": "City of Arlington, Best Tasting Water 2021", "url": "https://arlingtontx.gov/news/my_arlington_t_x/news_stories/best_tasting_water_2021"}, {"kind": "Clima", "text": "En abril de 2012, un tornado EF-2 recorrió 4.6 millas desde Kennedale hasta Arlington y dañó casas antes de terminar cerca de Lake Arlington.", "src": "National Weather Service Fort Worth, Kennedale-Arlington tornado", "url": "https://www.weather.gov/fwd/april32012kennedalearlington"}, {"kind": "Historia", "text": "Six Flags Over Texas abrió en Arlington el 5 de agosto de 1961.", "src": "Handbook of Texas, Arlington, TX", "url": "https://www.tshaonline.org/handbook/entries/arlington-tx"}]}, {"city": "Bedford", "links": [], "facts": [{"kind": "Suelo", "text": "Bajo la mayoría de las casas de Dallas-Fort Worth hay arcilla expansiva. Cuando se seca y se encoge, los cimientos pueden asentarse.", "src": "Dallas Morning News, How prolonged heat affects North Texas homes (2023)", "url": "https://dallasnews.com/news/weather/2023/08/24/how-does-excessive-prolonged-heat-affect-homes-in-north-texas"}, {"kind": "Agua", "text": "Bedford recibe su agua de la Trinity River Authority, que trata agua cruda que llega por tubería desde Lake Arlington.", "src": "Trinity River Authority, Tarrant County Water Supply Project", "url": "https://trinityra.org/services/water_treatment_and_distribution/tarrant_county_water_supply_project.php"}, {"kind": "Clima", "text": "En la helada de febrero de 2021, la estación del clima de DFW llegó a -2°F y se quedó en 32°F o menos por 139 horas seguidas.", "src": "National Weather Service Fort Worth, February 2021 Winter Event", "url": "https://weather.gov/fwd/Feb-2021-WinterEvent"}, {"kind": "Historia", "text": "Los pioneros de Bedford le pusieron el nombre del condado de Tennessee de donde muchos venían.", "src": "Handbook of Texas, Bedford, TX", "url": "https://www.tshaonline.org/handbook/entries/bedford-tx"}]}, {"city": "Benbrook", "links": [], "facts": [{"kind": "Suelo", "text": "Alrededor de Benbrook Lake el suelo es franco arcilloso, poco profundo y pedregoso, donde crecen enebros y robles.", "src": "Handbook of Texas, Benbrook Reservoir", "url": "https://www.tshaonline.org/handbook/entries/benbrook-reservoir"}, {"kind": "Agua", "text": "El agua de la Benbrook Water Authority viene sobre todo de Benbrook Lake, y pozos locales completan el suministro.", "src": "Benbrook Water Authority, Drinking Water Quality Report 2022", "url": "https://issuu.com/roguewater/docs/bwa-ccr2022-web"}, {"kind": "Clima", "text": "En marzo de 2016, el Servicio Nacional de Meteorología confirmó que un tornado EF-0 tocó tierra en Benbrook.", "src": "KERA News, March 9, 2016", "url": "https://www.keranews.org/news/2016-03-09/latest-ef-0-tornado-confirmed-in-benbrook-bringing-total-to-five-tornadoes-in-24-hours"}, {"kind": "Historia", "text": "Benbrook se llamaba Miranda al principio, y después tomó el nombre de James M. Benbrook, que venía de Indiana.", "src": "Handbook of Texas, Benbrook, TX", "url": "https://www.tshaonline.org/handbook/entries/benbrook-tx"}]}, {"city": "Colleyville", "links": [], "facts": [{"kind": "Suelo", "text": "El plan de riesgos de 2025 del condado de Tarrant incluye el suelo expansivo como un riesgo en todo el condado, también en Colleyville.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Agua", "text": "Colleyville compra su agua a la Trinity River Authority, sobre todo de Lake Arlington. Su reporte de 2023 marcó una dureza de 119 mg/L.", "src": "City of Colleyville 2023 Water Quality Report", "url": "https://colleyville.com/home/showpublisheddocument/11764/638562026247130000"}, {"kind": "Clima", "text": "Las tormentas eléctricas, con granizo, vientos fuertes y rayos, encabezan la lista de riesgos naturales de Colleyville en el plan del condado de 2025.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Historia", "text": "Colleyville lleva el nombre del Dr. Lilburn Howard Colley, un médico de la zona, y se hizo ciudad el 10 de enero de 1956.", "src": "City of Colleyville, History", "url": "https://colleyville.com/colleyville/history-of-colleyville"}]}, {"city": "Euless", "links": [], "facts": [{"kind": "Suelo", "text": "El suelo expansivo es uno de los riesgos que Euless incluye en el plan de 2025 del condado de Tarrant, que dice que afecta a todo el condado.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Agua", "text": "Euless compra la mayor parte de su agua a la Trinity River Authority, con respaldo de pozos de la ciudad en el acuífero Trinity.", "src": "City of Euless, Water and Wastewater", "url": "https://www.eulesstx.gov/departments/public-works-and-engineering/water-and-wastewater"}, {"kind": "Clima", "text": "Las tormentas eléctricas, con granizo, vientos fuertes y rayos, son el riesgo natural número 1 de Euless en el plan del condado de 2025.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Historia", "text": "Euless lleva el nombre de Adam Euless, cuya desmotadora servía a los granjeros de la zona. Fue elegido sheriff del condado de Tarrant en 1892.", "src": "City of Euless, History", "url": "https://www.eulesstx.gov/community/history"}]}, {"city": "Grapevine", "links": [{"name": "Suavizadores de agua en Grapevine", "url": "/es/local/suavizadores-de-agua-grapevine-tx/"}], "facts": [{"kind": "Suelo", "text": "El plan maestro de Grapevine señala el suelo expansivo, sobre todo en el sureste de la ciudad, como un límite para construir.", "src": "City of Grapevine Comprehensive Master Plan (2023)", "url": "https://grapevinetexas.gov/DocumentCenter/View/10075/Comprehensive-Master-Plan_December-2023"}, {"kind": "Agua", "text": "Grapevine trata agua de Lake Grapevine y también compra a la Trinity River Authority. Su dureza en 2024 fue de 117 mg/L.", "src": "City of Grapevine 2024 Water Quality Report", "url": "https://grapevinetexas.gov/DocumentCenter/View/11501/Water-Quality-Report-24-Final"}, {"kind": "Clima", "text": "Los tornados son el riesgo natural número 1 de Grapevine y las tormentas con granizo el número 2 en el plan del condado de 2025.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Historia", "text": "Grapevine se fundó en 1844 y lleva el nombre de las uvas silvestres mustang que crecían por toda la zona.", "src": "Grapevine Convention & Visitors Bureau, FAQs", "url": "https://www.grapevinetexasusa.com/faqs/"}]}, {"city": "Haltom City", "links": [], "facts": [{"kind": "Suelo", "text": "El plan de riesgos de 2025 del condado de Tarrant dice que el suelo expansivo afecta a todo el condado, también a Haltom City.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Agua", "text": "El agua de Haltom City viene de lagos como Eagle Mountain Lake, Lake Worth y Cedar Creek. Su dureza en 2024 fue de 5 a 10 granos por galón.", "src": "Haltom City Water Quality Report (2024 data)", "url": "https://www.haltomcitytx.com/272/2025-Water-Quality-Report-PDF"}, {"kind": "Clima", "text": "Las inundaciones son el riesgo natural número 1 de Haltom City en el plan del condado de 2025, antes que los tornados y el granizo.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Historia", "text": "En Haltom City está el sitio de Birdville, la primera sede del condado de Tarrant, de 1849 a 1856.", "src": "Texas Historical Commission Atlas, Birdville", "url": "https://atlas.thc.texas.gov/Details/5439004893"}]}, {"city": "Hurst", "links": [], "facts": [{"kind": "Suelo", "text": "Hurst está justo al norte del brazo oeste del río Trinity, donde a principios de los 1900 se sacaba arena y grava del fondo del río.", "src": "Handbook of Texas, Hurst, TX", "url": "https://www.tshaonline.org/handbook/entries/hurst-tx"}, {"kind": "Agua", "text": "Hurst recibe la mayor parte de su agua de Fort Worth, más pozos en el acuífero Trinity. Su reporte de 2025 marca una dureza de 6 a 9 granos por galón.", "src": "City of Hurst Water Quality Report (2025)", "url": "https://www.hursttx.gov/home/showpublisheddocument/14578/639167769286870000"}, {"kind": "Clima", "text": "En octubre de 2010, una tormenta fuerte en la zona de Lakes of River Trails en Hurst rompió ventanas, separó cercas y aflojó tejas.", "src": "CBS News Texas, October 23, 2010", "url": "https://cbsnews.com/texas/news/storm-causes-severe-damage-in-hurst"}, {"kind": "Historia", "text": "Hurst lleva el nombre de William “Uncle Billy” Hurst, que en 1903 dejó pasar el ferrocarril Rock Island por su tierra si construía una estación.", "src": "City of Hurst Public Library, Hurst History", "url": "https://hursttx.gov/about-us/departments/library/hurst-history"}]}, {"city": "Keller", "links": [], "facts": [{"kind": "Suelo", "text": "Keller está en el Eastern Cross Timbers, una franja de suelo franco y profundo donde crecen robles post oak y blackjack.", "src": "Handbook of Texas, Keller, TX and Tarrant County", "url": "https://www.tshaonline.org/handbook/entries/keller-tx"}, {"kind": "Agua", "text": "Keller compra agua tratada a Fort Worth. Su reporte de 2021 marcó una dureza de 6 a 11 granos por galón.", "src": "City of Keller 2021 Drinking Water Quality Report", "url": "https://cityofkeller.com/home/showpublisheddocument/27234/637877724257470000"}, {"kind": "Clima", "text": "En abril de 2021, el Servicio Nacional de Meteorología recibió reportes de granizo de hasta 3.25 pulgadas en Keller.", "src": "FOX 4 News, April 2021", "url": "https://www.fox4news.com/news/large-hail-impacts-parts-of-northern-tarrant-county"}, {"kind": "Historia", "text": "Keller se llamaba Athol al principio y para 1882 tomó el nombre de John C. Keller, capataz del ferrocarril.", "src": "City of Keller, History", "url": "https://www.cityofkeller.com/about-us/history"}]}, {"city": "Mansfield", "links": [], "facts": [{"kind": "Suelo", "text": "Mansfield está en el sureste del condado de Tarrant, donde la Pradera Negra (Blackland Prairie) tiene suelo arcilloso y franco muy rico.", "src": "Handbook of Texas, Tarrant County and Mansfield, TX", "url": "https://www.tshaonline.org/handbook/entries/tarrant-county"}, {"kind": "Agua", "text": "Mansfield trata agua de lago del Tarrant Regional Water District en su planta Bud Ervin. Tiene una dureza de unos 5 a 7 granos.", "src": "City of Mansfield 2025 Water Quality Report", "url": "https://cdnc.heyzine.com/flip-book/pdf/c8f6f05a980ef7e891df5a42397eecdbef416f4e-1.pdf"}, {"kind": "Clima", "text": "El 15 de enero de 2017, un tornado EF-0 tocó tierra en Mansfield y dañó edificios de metal, una casa y un granero.", "src": "National Weather Service Fort Worth, January 2017 storms", "url": "https://www.weather.gov/fwd/170115_storms"}, {"kind": "Historia", "text": "Mansfield creció alrededor de un molino de trigo y maíz de tres pisos, movido por vapor, construido en el invierno de 1859-60.", "src": "Texas Historical Commission Atlas, Mansfield Mill", "url": "https://atlas.thc.texas.gov/Details/5439003198"}]}, {"city": "North Richland Hills", "links": [], "facts": [{"kind": "Agua", "text": "North Richland Hills compra su agua a dos proveedores, la ciudad de Fort Worth y la Trinity River Authority, más o menos la mitad de cada uno.", "src": "City of North Richland Hills FY2023 budget", "url": "https://citybudgets.tarrantcounty.com/flipbook/CityBudgets/2023/North%20Richland%20Hills/files/basic-html/page151.html"}, {"kind": "Clima", "text": "En marzo de 2023, vientos en línea recta golpearon fuerte a North Richland Hills, dañaron techos y partieron postes de luz.", "src": "CBS News Texas, March 3, 2023", "url": "https://cbsnews.com/texas/news/north-richland-hills-hit-hard-storms"}, {"kind": "Historia", "text": "Antes de los suburbios, la tierra que hoy es North Richland Hills era sobre todo de granjas lecheras.", "src": "City of North Richland Hills FY2023 budget, history", "url": "https://citybudgets.tarrantcounty.com/flipbook/CityBudgets/2023/North%20Richland%20Hills/files/basic-html/page90.html"}]}, {"city": "Saginaw", "links": [], "facts": [{"kind": "Suelo", "text": "El suelo expansivo es el riesgo natural número 3 de Saginaw en el plan del condado de 2025, solo detrás de los tornados y las tormentas.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Agua", "text": "Saginaw compra toda su agua a Fort Worth, que la saca de lagos como Eagle Mountain y Lake Worth. Su dureza es de 6 a 9 granos por galón.", "src": "City of Saginaw 2025 Water Quality Report", "url": "https://cms2.revize.com/revize/saginawtx/Document%20Center/Department/Public%20Works/Water%20&%20Wastewater/Water%20Quality%20Report/WQR-Saginaw%20TX-Web%20CCR%202025.pdf"}, {"kind": "Historia", "text": "Hacia 1936 Saginaw recibió el elevador de granos de Burrus Mill, entonces el más grande de Texas. Su primer gerente fue el futuro gobernador W. Lee O’Daniel.", "src": "Handbook of Texas, Saginaw, TX", "url": "https://www.tshaonline.org/handbook/entries/saginaw-tx"}]}, {"city": "Southlake", "links": [], "facts": [{"kind": "Suelo", "text": "Southlake está en el Eastern Cross Timbers, una franja de robles post oak y blackjack que crece en suelo arenoso o franco arenoso.", "src": "Texas Parks and Wildlife, Cross Timbers ecoregion", "url": "https://tpwd.texas.gov/landwater/land/habitats/cross_timbers/ecoregions/cross_timbers.phtml"}, {"kind": "Agua", "text": "El agua de Southlake sale de cuatro lagos del Tarrant Regional Water District y la trata la ciudad de Fort Worth.", "src": "MySouthlakeNews (City of Southlake)", "url": "https://mysouthlakenews.com/how-is-water-delivered-to-southlake/"}, {"kind": "Clima", "text": "En mayo de 2025, un rayo incendió una casa en Southlake. Un vecino dijo que era el tercer rayo en la cuadra en cinco años.", "src": "CBS News Texas, May 6, 2025", "url": "https://www.cbsnews.com/texas/news/north-texas-lightning-strikes-southlake-colleyville-homes-damaged"}, {"kind": "Historia", "text": "Southlake se hizo pueblo en 1956 por solo seis votos, y la hija de 13 años del alcalde sugirió el nombre.", "src": "Southlake Historical Society timeline", "url": "https://southlakehistory.org/history-of-southlake/timeline/"}]}, {"city": "Watauga", "links": [], "facts": [{"kind": "Suelo", "text": "El suelo expansivo es el quinto riesgo natural de Watauga en el plan del condado de 2025.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Agua", "text": "Watauga compra su agua potable a la ciudad de North Richland Hills.", "src": "City of Watauga Annual Budget, Water and Sewer Fund", "url": "https://citybudgets.tarrantcounty.com/flipbook/CityBudgets/2026/Watauga/files/basic-html/page44.html"}, {"kind": "Clima", "text": "En agosto de 2026, vientos fuertes de una tormenta en Watauga tumbaron cables de luz y rompieron ventanas en Rufe Snow Drive.", "src": "NBC 5 Dallas-Fort Worth, August 27, 2026", "url": "https://www.nbcdfw.com/news/local/strong-storms-leave-damage-power-outages-across-parts-of-tarrant-county/4068661/"}, {"kind": "Historia", "text": "El nombre de Watauga viene de una palabra cheroqui que, según se dice, significa “pueblo de muchos manantiales”.", "src": "Handbook of Texas, Watauga, TX", "url": "https://www.tshaonline.org/handbook/entries/watauga-tx"}]}, {"city": "White Settlement", "links": [], "facts": [{"kind": "Suelo", "text": "El plan de riesgos de 2025 del condado de Tarrant incluye el suelo expansivo como riesgo en todo el condado, también en White Settlement.", "src": "Tarrant County Hazard Mitigation Action Plan (2025)", "url": "https://www.tarrantcountytx.gov/content/dam/main/emergency-management/documents/Tarrant_County_Multi-Jurisdictional_HazMAP_Redacted_EMGT.pdf"}, {"kind": "Agua", "text": "White Settlement mezcla agua que compra a Fort Worth con agua de seis pozos de la ciudad en los acuíferos Paluxy y Trinity.", "src": "City of White Settlement 2024 Water Quality Report", "url": "https://wstx.us/DocumentCenter/View/4476/2024-Water-Consumer-Confidence-Report"}, {"kind": "Clima", "text": "En octubre de 2019, unas tormentas dejaron caer granizo del tamaño de pelotas de golf en partes de White Settlement.", "src": "CBS News Texas, October 11, 2019", "url": "https://www.cbsnews.com/texas/news/severe-thunderstorms-golf-ball-sized-hail-tarrant-county"}, {"kind": "Historia", "text": "White Settlement creció a finales de los 1850 alrededor de las granjas de los hermanos Farmer, de Tennessee, y se incorporó en 1941.", "src": "Handbook of Texas, White Settlement, TX", "url": "https://www.tshaonline.org/handbook/entries/white-settlement-tx"}]}];   // per city: sourced facts (tools/build.py fills this from src/cities.json)
var OTHER = 'Otro';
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
var POPULAR = ['Luces de Navidad', 'Techos', 'Cercas', 'Pintura', 'Reparaciones generales', 'Remodelación de cocina'];
var CONTACT_PHONE = '[PHONE]';
var CONTACT_EMAIL = '[EMAIL]';
var STEPS = [
  {n:'1', title:'Cuéntenos el trabajo', short:'Qué es, su código postal y su número.', body:'Elija lo que necesita, ponga su código postal y el mejor número para comunicarnos. Una línea sobre el trabajo ayuda, pero es opcional.'},
  {n:'2', title:'Nos comunicamos', short:'Una llamada o un mensaje rápido y buscamos su profesional.', body:'Le llamamos o le escribimos para hablar del trabajo y de cuándo puede, y luego le conectamos con un profesional local que hace ese tipo de trabajo en su zona.'},
  {n:'3', title:'Su profesional le llama', short:'Quedan en una hora, va a verle y le da un presupuesto. Contratarlo es decisión suya.', body:'Su profesional le llama para quedar en una hora, va a verle y le da un presupuesto. Luego usted decide. Usted nunca le debe nada a Downstreet.'}
];
var FAQS = [
  {q:'¿De verdad es gratis?', a:'Sí. Los dueños de casa nunca le pagan a Downstreet. El profesional nos paga una comisión si usted lo contrata.'},
  {q:'¿Tengo que contratar al profesional que me llama?', a:'No. Haga sus preguntas, reciba un presupuesto y decida. Si no le conviene, solo dígalo.'},
  {q:'¿Quiénes son los profesionales?', a:'Contratistas locales que trabajan en Fort Worth y sus alrededores. Antes de que un profesional reciba un trabajo nuestro, hablamos con el dueño y revisamos tres cosas: su licencia estatal si Texas la exige para ese trabajo, un certificado vigente de seguro de responsabilidad civil y sus reseñas públicas. Después seguimos pendientes. Si un profesional tarda en devolver llamadas o los dueños de casa nos reportan problemas, dejamos de enviarle trabajos. Su contrato y su garantía son con el profesional, así que pida el presupuesto y la garantía por escrito.'},
  {q:'¿Mi profesional necesita una licencia de Texas?', a:'Depende del trabajo. Texas no tiene licencia estatal para techos, cercas, reparación de cimientos ni remodelaciones. Los trabajos eléctricos, de plomería y de aire acondicionado sí deben hacerlos personas con licencia del estado, así que en una remodelación de cocina esas partes las hacen técnicos con licencia. Muchos trabajos también necesitan un permiso de la ciudad, y su profesional lo tramita. Puede verificar una licencia usted mismo con la búsqueda de licencias en tdlr.texas.gov (electricidad y aire acondicionado) o tsbpe.texas.gov (plomería).'},
  {q:'Mi techo va por el seguro. ¿Qué debo saber?', a:'La ley de Texas dice que un techador no puede actuar como su ajustador de seguros ni ofrecerle no cobrar, devolver o pagar su deducible. Si un techador le ofrece cualquiera de las dos cosas, avísenos.'},
  {q:'¿Quién recibe mi número?', a:'Nosotros y el único profesional que le asignamos. No vendemos su número a una lista de empresas.'},
  {q:'¿Dónde trabajan?', a:'Empezamos en Fort Worth y ciudades cercanas: Arlington, Bedford, Benbrook, Colleyville, Euless, Grapevine, Haltom City, Hurst, Keller, Mansfield, North Richland Hills, Saginaw, Southlake, Watauga y White Settlement. ¿No ve su ciudad? Envíe su solicitud de todos modos. Si todavía no tenemos un profesional cerca de usted, se lo diremos en lugar de mandarle a alguien de lejos.'},
  {q:'¿Por qué el nombre Downstreet?', a:'Porque el profesional indicado suele estar más cerca de lo que cree. Muchas veces, en la misma calle.'}
];
var PAGES = [
  {id:'home', label:'Inicio', route:''},
  {id:'how', label:'Cómo funciona', route:'como-funciona/'},
  {id:'services', label:'Servicios', route:'servicios/'},
  {id:'faq', label:'Preguntas', route:'preguntas/'}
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
// Photos from the camera or photo library, shrunk on the phone to about 1280 px before sending so they
// upload fast on cell data. Shown only when photoUpload is on in assets/config.js (the form script saves them).
var DS_PHOTO_MAX = 3, DS_PHOTO_EDGE = 1280;
function dsPhotoOn() { try { return !!(window.DS_CONFIG && window.DS_CONFIG.photoUpload && window.URL && URL.createObjectURL && window.FileReader); } catch (err) { return false; } }
function dsShrinkPhoto(file) {
  return new Promise(function (resolve, reject) {
    if (!file || (file.type && file.type.indexOf('image/') !== 0) || file.size > 40 * 1024 * 1024) { reject(new Error('type')); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      try {
        var w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, DS_PHOTO_EDGE / Math.max(w, h, 1));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { if (b) { resolve(b); } else { reject(new Error('encode')); } }, 'image/jpeg', 0.8);
      } catch (err) { URL.revokeObjectURL(url); reject(err); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('read')); };
    img.src = url;
  });
}
function dsBlobToBase64(blob) {
  return new Promise(function (resolve, reject) {
    var r = new FileReader();
    r.onload = function () { resolve(String(r.result).replace(/^data:[^,]*,/, '')); };
    r.onerror = function () { reject(r.error); };
    r.readAsDataURL(blob);
  });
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
      root.classList.toggle('ds-cta-on', !any && (window.pageYOffset || document.documentElement.scrollTop || 0) > 120);
    }
    if (!window.__dsScroll) { window.__dsScroll = 1; window.addEventListener('scroll', function () { if (window.__dsUpd) { window.__dsUpd(); } }, { passive: true }); }
    window.__dsUpd = update;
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
    this.state = { page: 'home', trade: jobFromUrl(), step: 1, query: '', all: false, zip: '', stepErr: '', open: 0, sent: false, sentName: '', sentTrade: '', sentZip: '', sentPhone: '', dark: prefersDark, photoN: 0, photoBusy: false, photoErr: '' };
    this.photos = [];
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
    if (!this.state.trade) { this.setState({ stepErr: 'Primero elija un trabajo.' }); return; }
    if (!/^[0-9]{5}$/.test(zip)) { this.setState({ stepErr: 'Escriba su código postal de 5 dígitos.' }); return; }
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
    var job = st.sentTrade && st.sentTrade !== 'Otro' ? st.sentTrade.toLowerCase() + ' ' : '';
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
          style: TAB_BASE + (on ? 'background: transparent; color: var(--text); font-weight: 700' : 'background: transparent; color: var(--body); font-weight: 500'),
          go: function (e) { self.go(p.id, e); }
        };
      }),
      isHome: page === 'home',
      isHow: page === 'how',
      isServices: page === 'services',
      cities: CITIES.map(function (c) { return {city: c.city, links: c.links || [], hasLinks: !!(c.links && c.links.length), cls: 'cfacts cf' + Math.min(4, c.facts.length), facts: c.facts.map(function (f, i) { return {kind: f.kind, text: f.text, url: f.url, srcLabel: 'Fuente: ' + f.src, style: 'animation-delay: ' + (i * 6) + 's'}; })}; }),
      isFaq: page === 'faq',
      showBand: true,
      goHome: function (e) { self.go('home', e); },
      homeHref: BASE,
      goForm: function (e) {
        if (e && e.preventDefault) { e.preventDefault(); }
        if (self.state.page !== 'home') { self.go('home'); }
        setTimeout(function () { var g = document.getElementById('get'), still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; if (g) { g.scrollIntoView({behavior: still ? 'auto' : 'smooth', block: 'start'}); } }, 80);
      },
      goServices: function (e) { self.go('services', e); },
      pickOther: function () { self.pick('Otro'); },
      m40: mk(mode, 40),
      m32: mk(mode, 32),
      brandAlt: 'Logotipo de Downstreet',
      ctaLabel: 'Pedir un pro',
      ctaClass: 'nav-cta btn-ink',
      ctaGo: function (e) { self.go('home', e); },
      footName: 'Downstreet',
      footLine: '¿Necesita un profesional? Hay uno a la vuelta de la esquina',
      m56: mk(mode, 56),
      mBand: mkL(MARK, 'dark', 64),
      rootClass: st.dark ? 'ds dark' : 'ds',
      rootVars: vars(mode),
      isDark: !!st.dark,
      isLight: !st.dark,
      darkPressed: st.dark ? 'true' : 'false',
      themeLabel: st.dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro',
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
      submitLabel: st.sending ? 'Enviando…' : 'Conseguir mi profesional',
      sendingAttr: st.sending ? 'true' : 'false',
      hasSendErr: !!st.sendErr, sendErr: st.sendErr || '',
      notSent: !st.sent,
      thanksTitle: (first ? '¡Listo, ' + first + '!' : '¡Listo!'),
      thanksBody: 'Estamos buscando un profesional para su solicitud' + (st.sentTrade && st.sentTrade !== 'Otro' ? ' de ' + st.sentTrade.toLowerCase() : '') + (st.sentZip ? ' cerca de ' + st.sentZip : '') + '. Le llamaremos o le escribiremos' + (st.sentPhone ? ' al ' + st.sentPhone : '') + ' pronto para hablar del trabajo y luego le conectamos con un profesional local.' + (st.leadId ? ' Su número de solicitud es ' + String(st.leadId).replace(/-/g, '\u2011') + '.' : ''),
      submit: function (e) {
        if (e && e.preventDefault) { e.preventDefault(); }
        var form = e && (e.currentTarget || e.target);
        if (self.state.step !== 2) { self.toStep2(form); return; }
        var data = { name: field(form, 'name'), phone: field(form, 'phone'), service: field(form, 'service'), zip: field(form, 'zip'), details: field(form, 'details'), callTextConsent: (form && form.elements && form.elements.namedItem('callTextConsent') && form.elements.namedItem('callTextConsent').checked) ? 'Yes' : 'No' };
        if (self.state.sending) { return; }
        self.setState({ sending: true, sendErr: '' });
        var withPhotos = self.photos.length ? Promise.all(self.photos.map(function (ph) { return dsBlobToBase64(ph.blob); })).then(function (list) {
          data.photos = list.map(function (b64) { return {type: 'image/jpeg', data: b64}; });
        }) : Promise.resolve();
        withPhotos.then(function () { return dsSubmit('homeowner-request', data); }).then(function (res) {
          self.photos.forEach(function (ph) { try { URL.revokeObjectURL(ph.url); } catch (err) {} }); self.photos = [];
          self.setState({ sending: false, sent: true, leadId: (res && res.leadId) || '', sentName: data.name, sentTrade: data.service, sentZip: data.zip, sentPhone: data.phone });
        }, function () {
          self.setState({ sending: false, sendErr: 'No se pudo enviar. Revise su conexión e intente de nuevo.' });
        });
      },
      reset: function () { self.photos = []; self.setState({ photoN: 0, photoErr: '', sent: false, trade: '', sendErr: '', leadId: '', step: 1, query: '', all: false, zip: '', stepErr: '' }); },
      photoOn: dsPhotoOn(),
      photoHas: self.photos.length > 0,
      photoCanAdd: self.photos.length < DS_PHOTO_MAX && !st.photoBusy,
      photoAddLabel: self.photos.length ? 'Agregar otra foto' : 'Agregar una foto',
      photoBusy: !!st.photoBusy,
      hasPhotoErr: !!st.photoErr, photoErr: st.photoErr || '',
      photoList: self.photos.map(function (ph, i) {
        return {url: ph.url, alt: 'Foto {n} que agregó'.replace('{n}', String(i + 1)), removeLabel: 'Quitar foto {n}'.replace('{n}', String(i + 1)),
          remove: function () { var gone = self.photos.splice(i, 1)[0]; if (gone) { try { URL.revokeObjectURL(gone.url); } catch (err) {} } self.setState({photoN: self.photos.length, photoErr: ''}); }};
      }),
      photoPick: function (e) {
        var input = e && e.target, files = input && input.files ? Array.prototype.slice.call(input.files) : [];
        if (input) { try { input.value = ''; } catch (err) {} }
        if (!files.length) { return; }
        var room = Math.max(0, DS_PHOTO_MAX - self.photos.length);
        self.setState({photoBusy: true, photoErr: files.length > room ? 'Puede agregar hasta 3 fotos.' : ''});
        Promise.all(files.slice(0, room).map(function (f) { return dsShrinkPhoto(f).then(null, function () { return null; }); })).then(function (blobs) {
          var bad = 0;
          blobs.forEach(function (b) { if (!b) { bad++; } else if (self.photos.length < DS_PHOTO_MAX) { self.photos.push({blob: b, url: URL.createObjectURL(b)}); } });
          self.setState({photoBusy: false, photoN: self.photos.length, photoErr: bad ? 'Una foto no se pudo abrir. Pruebe con JPG o PNG, o tome una foto nueva.' : self.state.photoErr});
        });
      },
      formTitle: onStep2 ? '¿Cómo nos comunicamos con usted?' : '¿Qué necesita?',
      stepLabel: 'Paso {n} de 2'.replace('{n}', onStep2 ? '2' : '1'),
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
      resultsLabel: hits.length ? 'Toque el que le corresponda.' : 'Todavía no hay resultados. Elija Otro y podrá describir el trabajo en el siguiente paso.',
      openAll: function () { self.setState({ all: true }); },
      closeAll: function () { self.setState({ all: false }); },
      chooseOther: function () { choose(OTHER); },
      otherPressed: st.trade === OTHER ? 'true' : 'false',
      otherSmall: smallChip(st.trade === OTHER) + '; border-style: dashed',
      hasStepErr: !!st.stepErr, stepErr: st.stepErr || '',
      next: function (e) { self.toStep2(e && e.currentTarget ? e.currentTarget.form : null); },
      back: function () { self.setState({ step: 1, stepErr: '' }); self.focusTitle(); },
      themeText: st.dark ? 'Modo claro' : 'Modo oscuro',
      hasPhone: CONTACT_PHONE.charAt(0) !== '[', phone: CONTACT_PHONE,
      hasEmail: CONTACT_EMAIL.charAt(0) !== '[', email: CONTACT_EMAIL,
      _end: true
    };
  }
}
return Component;
};
DC.mount({ template: TEMPLATE, factory: factory, routes: {"home": "", "how": "como-funciona/", "services": "servicios/", "faq": "preguntas/"}, titles: {"home": "Downstreet · Profesionales para su casa en Fort Worth, TX", "how": "Cómo funciona Downstreet · Profesionales locales gratis en Fort Worth", "services": "Servicios para el hogar en Fort Worth, TX · Downstreet", "faq": "Preguntas sobre Downstreet · Profesionales en Fort Worth"}, alt: {"base": "/", "routes": {"home": "", "how": "how-it-works/", "services": "services/", "faq": "faq/"}} });
})();
