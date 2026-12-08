export const investorQuestions = [
  ['customer','¿Está documentado el cliente y el problema que resuelve?'],
  ['revenue','¿Hay ingresos recurrentes verificados?'],
  ['retention','¿Hay métricas de retención documentadas?'],
  ['runway','¿Se conoce el runway actual?'],
  ['funding','¿Hay financiación documentada?'],
  ['team','¿Están documentados los roles del equipo directivo?'],
];
export const founderQuestions = [
  ['previous-founder','¿Ha fundado otra compañía antes?'],
  ['relevant-experience','¿Tiene experiencia previa relacionada con su función actual?'],
  ['sector-experience','¿Tiene experiencia previa documentada en el sector de la startup?'],
  ['scaling','¿Ha participado antes en una organización a gran escala?'],
  ['prior-collaboration','¿Había trabajado antes con los otros cofundadores?'],
  ['operating-role','¿Tiene un rol operativo documentado en la startup?'],
];
export const sortColumns = [['name','Startup'],['sector','Sector'],['stage','Etapa'],['location','Ubicación'],['founded','Fundación'],['founders','Founders'],['signals','Señales'],['lastSignal','Última señal']];
const collator = new Intl.Collator('es',{sensitivity:'base',numeric:true});
const stages = ['Pre-seed','Seed','Series A','Series B','Series C','Series D','Growth','IPO'];
export function sortStartups(rows, signals, key='name', direction='asc') {
  const value = s => {
    if (key==='founders') return s.founderIds.length;
    const events = signals.filter(x=>x.startupId===s.id);
    if (key==='signals') return events.length;
    if (key==='lastSignal') return events.map(x=>x.date).filter(Boolean).sort().at(-1)||null;
    if (key==='founded') return /^\d{4}$/.test(s.founded)?Number(s.founded):null;
    if (key==='stage') {const i=stages.findIndex(x=>s.stage.toLowerCase().startsWith(x.toLowerCase()));return i<0?null:i;}
    const v=s[key];return !v || /^no documentado/i.test(v)?null:v;
  };
  return [...rows].sort((a,b)=>{const av=value(a),bv=value(b);if(av===null&&bv!==null)return 1;if(bv===null&&av!==null)return -1;if(av===null&&bv===null)return collator.compare(a.name,b.name);const cmp=typeof av==='number'?av-bv:collator.compare(av,bv);return (direction==='desc'?-cmp:cmp)||collator.compare(a.name,b.name);});
}
export function closedQuestions(definitions, answers=[]) {
  return definitions.map(([id,question])=>({answer:'Desconocido',note:'No hay evidencia suficiente para responder.',evidence:[],...answers.find(a=>a.id===id),id,question}));
}
export function validatePeopleData(data) {
  const sources=new Set(data.content.flatMap(c=>[c.id,...(c.evidence||[]).map(e=>e.sourceId)]));
  function evidence(refs,required=false){
    if(!Array.isArray(refs)||(required&&!refs.length))throw Error('Falta evidencia para el análisis de personas');
    for(const ref of refs)if(!ref||typeof ref.sourceId!=='string'||typeof ref.quote!=='string'||!ref.quote.trim()||!sources.has(ref.sourceId))throw Error('Evidencia de personas inválida o fuente desconocida');
  }
  function answers(rows,definitions){
    if(rows===undefined)return;if(!Array.isArray(rows))throw Error('Las respuestas deben ser un array');const ids=new Set();
    for(const a of rows){if(!a||!definitions.some(([id])=>id===a.id)||ids.has(a.id)||!['Sí','No','Parcial','Desconocido'].includes(a.answer)||typeof a.note!=='string')throw Error('Respuesta cerrada inválida o duplicada');ids.add(a.id);evidence(a.evidence,a.answer!=='Desconocido');}
  }
  for(const s of data.startups){
    answers(s.investorAnswers,investorQuestions);
    if(s.team!==undefined){if(!Array.isArray(s.team))throw Error('team debe ser un array');const ids=new Set();for(const m of s.team){if(!m||typeof m.id!=='string'||!m.id||ids.has(m.id)||typeof m.name!=='string'||typeof m.role!=='string'||!['c-level','team'].includes(m.group))throw Error('Miembro de equipo inválido');ids.add(m.id);evidence(m.evidence,true);}}
  }
  for(const f of data.founders){
    if(f.executiveStatus!==undefined&&!['current','historical','unknown'].includes(f.executiveStatus))throw Error('Estado ejecutivo inválido');
    answers(f.closedAnswers,founderQuestions);
    for(const [key,fields] of [['timeline',['period','title','description']],['advantages',['title','description']]])if(f[key]!==undefined){if(!Array.isArray(f[key]))throw Error(`${key} debe ser un array`);for(const item of f[key]){if(!item||fields.some(field=>typeof item[field]!=='string'||!item[field].trim()))throw Error(`${key}: campo obligatorio ausente`);evidence(item.evidence,true);}}
  }
  return data;
}
