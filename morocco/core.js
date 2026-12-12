/* Local CSV comparison. No I/O, network, storage, or model calls. */
(function (root, factory) { const api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else root.MoroccoCompare = api; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
const SUPPORTED = new Set(['MAD','EUR','USD','GBP','CAD','CHF','AED','SAR','KES','EGP','ZAR']);
const FIELDS = ['order','carrier','currency','amount'];
const LABELS = {equal:'Montants identiques',difference:'Écart de montants',missing_statement:'Absent du relevé fourni',missing_order:'Absent du fichier attendu',review:'À vérifier manuellement'};
function parseCSV(text, delimiter=',') {
 if (![';',',','\t'].includes(delimiter)) throw Error('Séparateur non pris en charge.');
 if (typeof text!=='string' || text.length>2*1024*1024) throw Error('Limite : 2 Mio par fichier.');
 text=text.replace(/^\uFEFF/,'');
 if (text.includes('\0') || text.includes('\uFFFD')) throw Error('Encodage incorrect. Exportez en CSV UTF-8.');
 const records=[]; let row=[],cell='',quoted=false,afterQuote=false,atStart=true,line=1,start=1;
 function pushCell(){row.push(cell);cell='';afterQuote=false;atStart=true;}
 function pushRow(){pushCell();if(row.some(v=>v.trim()!=='')){records.push({cells:row,lineStart:start,lineEnd:line});if(records.length>10001)throw Error('Limite : 10 000 lignes de données.');}row=[];}
 for(let i=0;i<text.length;i++) { const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;afterQuote=true;}}else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;cell+='\n';line++;}else cell+=c;continue;}
  if(c===delimiter){pushCell();continue;}
  if(c==='\r'||c==='\n'){pushRow();if(c==='\r'&&text[i+1]==='\n')i++;line++;start=line;continue;}
  if(afterQuote)throw Error('Caractère après guillemet fermant, ligne '+line+'.');
  if(c==='"'){if(!atStart)throw Error('Guillemet ambigu, ligne '+line+'.');quoted=true;atStart=false;}else{cell+=c;atStart=false;}
 }
 if(quoted)throw Error('Guillemet non fermé, ligne '+start+'.');
 if(cell!==''||row.length||afterQuote)pushRow();
 if(records.length<2)throw Error('Un en-tête et au moins une ligne sont requis.');
 const header=records.shift().cells.map(x=>x.trim());
 if(header.some(x=>!x)||new Set(header).size!==header.length)throw Error('En-têtes vides ou dupliqués : corrigez le fichier.');
 if(header.length>100)throw Error('Limite : 100 colonnes.');
 for(const r of records)if(r.cells.length!==header.length)throw Error('Nombre de colonnes incorrect, ligne '+r.lineStart+'.');
 return {header,rows:records};
}
function cents(raw,decimal='.') {
 const s=String(raw).trim();const re=decimal===','?/^[0-9]{1,12}(?:,[0-9]{1,2})?$/:/^[0-9]{1,12}(?:\.[0-9]{1,2})?$/;
 if(!re.test(s))return null;
 const p=s.split(decimal);return BigInt(p[0])*100n+BigInt((p[1]||'').padEnd(2,'0'));
}
function money(n){if(n===null||n===undefined)return '';const neg=n<0n;const a=neg?-n:n;return (neg?'-':'')+(a/100n).toString()+'.'+(a%100n).toString().padStart(2,'0');}
function validateMapping(data,map){if(FIELDS.some(f=>!Number.isInteger(map[f])||map[f]<0||map[f]>=data.header.length))throw Error('Sélectionnez les 4 colonnes de chaque fichier.');if(new Set(FIELDS.map(f=>map[f])).size!==4)throw Error('Chaque champ doit utiliser une colonne différente.');}
function normalize(data,map,decimal,source){validateMapping(data,map);return data.rows.map(r=>{
 const item={source,lineStart:r.lineStart,lineEnd:r.lineEnd,order:r.cells[map.order].trim(),carrier:r.cells[map.carrier].trim(),currency:r.cells[map.currency].trim().toUpperCase(),rawAmount:r.cells[map.amount].trim(),amount:null,reasons:[]};
 if(!item.order||!item.carrier)item.reasons.push('Identifiant ou transporteur absent');
 if(item.order.length>200||item.carrier.length>200)item.reasons.push('Identifiant trop long');
 if(!SUPPORTED.has(item.currency))item.reasons.push('Devise non prise en charge (2 décimales uniquement)');
 item.amount=cents(item.rawAmount,decimal);if(item.amount===null)item.reasons.push('Montant non explicite : pas de signe, milliers, symbole ou plus de 2 décimales');
 item.key=JSON.stringify([item.order,item.carrier,item.currency]);return item;
 });}
function evidence(rows){return rows.map(r=>r.lineStart===r.lineEnd?String(r.lineStart):r.lineStart+'–'+r.lineEnd).join(';');}
function compare(expected,statement,expectedMap,statementMap,options={}){
 const left=normalize(expected,expectedMap,options.expectedDecimal||'.','attendu');const right=normalize(statement,statementMap,options.statementDecimal||'.','relevé');const groups=new Map();
 for(const row of [...left,...right]){if(!groups.has(row.key))groups.set(row.key,{left:[],right:[]});groups.get(row.key)[row.source==='attendu'?'left':'right'].push(row);}
 const results=[];const totals={};
 for(const g of groups.values()){
  const a=g.left[0],b=g.right[0],ref=a||b;
  const item={order:ref.order,carrier:ref.carrier,currency:ref.currency,status:'review',expected:'',statement:'',difference:'',expectedLines:evidence(g.left),statementLines:evidence(g.right),reason:''};
  const issues=[...new Set([...g.left,...g.right].flatMap(r=>r.reasons))];
  if(g.left.length>1)issues.push('Plusieurs lignes attendues pour cette clé : aucun cumul ni dédoublonnage');
  if(g.right.length>1)issues.push('Plusieurs lignes du relevé pour cette clé : aucun cumul ni dédoublonnage');
  if(g.left.length===1)item.expected=money(a.amount);if(g.right.length===1)item.statement=money(b.amount);
  if(issues.length)item.reason=issues.join(' ; ');
  else if(!a){item.status='missing_order';item.reason='Aucune ligne correspondante dans le fichier attendu ; ce n’est pas une preuve de trop-perçu.';}
  else if(!b){item.status='missing_statement';item.reason='Aucune ligne dans ce relevé ; vérifiez périmètre, date et identifiants. Ce n’est pas une preuve de retard ou de non-paiement.';}
  else {const diff=b.amount-a.amount;item.difference=money(diff);item.status=diff===0n?'equal':'difference';item.reason='Net du relevé moins net attendu ; aucune vérification bancaire.';if(!totals[item.currency])totals[item.currency]={pairs:0,expected:0n,statement:0n,difference:0n};const t=totals[item.currency];t.pairs++;t.expected+=a.amount;t.statement+=b.amount;t.difference+=diff;}
  results.push(item);
 }
 const counts=Object.fromEntries(Object.keys(LABELS).map(k=>[k,results.filter(r=>r.status===k).length]));
 const byCurrency=Object.fromEntries(Object.entries(totals).map(([cur,t])=>[cur,{pairs:t.pairs,expected:money(t.expected),statement:money(t.statement),difference:money(t.difference)}]));
 return {results,counts,byCurrency,inputRows:{expected:left.length,statement:right.length}};
}
function csvCell(value){let s=String(value??'');if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function exportCSV(results){const headers=['commande','transporteur','devise','statut','net_attendu','net_releve','ecart_releve_moins_attendu','lignes_attendu','lignes_releve','explication'];const lines=[headers.map(csvCell).join(',')];for(const r of results)lines.push([r.order,r.carrier,r.currency,LABELS[r.status],r.expected,r.statement,r.difference,r.expectedLines,r.statementLines,r.reason].map(csvCell).join(','));return '\uFEFF'+lines.join('\r\n');}
return {parseCSV,cents,money,compare,exportCSV,LABELS,SUPPORTED:[...SUPPORTED]};
});
