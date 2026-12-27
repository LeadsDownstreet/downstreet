// Downstreet Pro portal: a small fee calculator for signed-in pros, on My jobs.
// Same rule as the invoices: 20% of the first $10,000 collected on a job and 10% of anything above.
// Works without JavaScript too (the form reloads My jobs with ?amt=). Keep this file free of backticks.
import {esc, money} from './worker.js';

const CAP = 1000000; // $10,000 in cents
export function feeCents(c) { c = Math.max(0, Math.round(Number(c) || 0)); return Math.round(0.2 * Math.min(c, CAP) + 0.1 * Math.max(c - CAP, 0)); }

const CW = {
  en: {h: 'Fee calculator', label: 'What the homeowner paid you', fee: 'Downstreet fee', keep: 'You keep', go: 'Figure it',
    split: '{a} at 20% + {b} at 10%', splitOne: '{a} at 20%',
    rule: 'Figured per job: 20% of the first $10,000 you collect and 10% of anything above. Nothing is due on jobs you aren’t selected for.'},
  es: {h: 'Calculadora de cuota', label: 'Lo que el cliente le pagó', fee: 'Cuota de Downstreet', keep: 'Usted se queda con', go: 'Calcular',
    split: '{a} al 20% + {b} al 10%', splitOne: '{a} al 20%',
    rule: 'Se calcula por trabajo: 20% de los primeros $10,000 que cobra y 10% de lo que pase de esa cantidad. No se debe nada en trabajos para los que no lo seleccionan.'}
};
function fill(s, v) { return s.replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? '' : v[k])); }

export function feeCalc(lang, amtParam) {
  const w = CW[lang] || CW.en, dollars = Math.min(10000000, Math.max(0, Number(String(amtParam || '').replace(/[^0-9.]/g, '')) || 0));
  const start = dollars || 5000, c = Math.round(start * 100), f = feeCents(c);
  const split = c > CAP ? fill(w.split, {a: money(CAP), b: money(c - CAP)}) : fill(w.splitOne, {a: money(c)});
  const js = '(function(){var f=document.getElementById("fcalc");if(!f)return;var i=f.elements.amt,F=document.getElementById("fc-fee"),K=document.getElementById("fc-keep"),S=document.getElementById("fc-split");' +
    'var W=' + JSON.stringify({split: w.split, one: w.splitOne}) + ';' +
    'function m(c){return "$"+(c/100).toLocaleString("en-US",{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});}' +
    'function u(){var d=Math.max(0,Math.min(10000000,parseFloat(String(i.value).replace(/[^0-9.]/g,""))||0)),c=Math.round(d*100),fee=Math.round(0.2*Math.min(c,1000000)+0.1*Math.max(c-1000000,0));' +
    'F.textContent=m(fee);K.textContent=m(c-fee);S.textContent=c>1000000?W.split.replace("{a}",m(1000000)).replace("{b}",m(c-1000000)):W.one.replace("{a}",m(c));}' +
    'i.addEventListener("input",u);f.addEventListener("submit",function(e){e.preventDefault();u();});})();';
  return '<section class="card fcalc" style="display:flex;flex-direction:column;gap:12px"><h2 style="font-size:20px">' + esc(w.h) + '</h2>' +
    '<form id="fcalc" method="get" action="/jobs" class="row" style="align-items:flex-end;gap:10px">' +
    '<label style="flex:1;min-width:180px">' + esc(w.label) + '<input name="amt" inputmode="decimal" autocomplete="off" value="' + esc(String(start)) + '" style="font-size:20px"></label>' +
    '<noscript><button class="btn ghost sm">' + esc(w.go) + '</button></noscript></form>' +
    '<div class="row" style="gap:12px;flex-wrap:wrap"><div class="kpi" style="flex:1;min-width:140px"><span>' + esc(w.fee) + '</span><b id="fc-fee">' + money(f) + '</b></div>' +
    '<div class="kpi" style="flex:1;min-width:140px"><span>' + esc(w.keep) + '</span><b id="fc-keep">' + money(c - f) + '</b></div></div>' +
    '<p class="muted" style="margin:0" id="fc-split">' + esc(split) + '</p><p class="muted" style="margin:0">' + esc(w.rule) + '</p>' +
    '<script>' + js + '</script></section>';
}
