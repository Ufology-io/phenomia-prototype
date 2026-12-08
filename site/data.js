import {validatePeopleData} from './intelligence.js';
export const collections = ['startups','founders','investors','content','signals'];
export function parseCSV(text) {
 const rows=[]; let row=[],field='',quoted=false;
 text=text.replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){ const c=text[i]; if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else if(!quoted&&field!=='') throw Error('Comillas CSV inválidas'); else quoted=!quoted;}else if(c===','&&!quoted){row.push(field);field='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(Boolean))rows.push(row);row=[];field='';}else field+=c; }
 if(quoted)throw Error('CSV con comillas sin cerrar');
 row.push(field);if(row.some(Boolean))rows.push(row);
 const headers=rows.shift();if(!headers || !headers.includes('id'))throw Error('El CSV necesita una columna id');
 if(new Set(headers).size!==headers.length)throw Error('Hay columnas duplicadas');
 return rows.map((r)=>{if(r.length!==headers.length)throw Error('El número de columnas no coincide');return Object.fromEntries(headers.map((h,i)=>{let v=r[i];if(v.startsWith('[')||v.startsWith('{')){try{v=JSON.parse(v);}catch{throw Error(`JSON inválido en ${h}`);}}return[h,v];}));});
}
const required={startups:['name','description','sector','stage','location','founded','color','overview','market','founderIds','questions','gaps'],founders:['name','role','overview','startupIds','tags','beliefs'],investors:['name','type','description','geography','sectors','stages','questions','gaps','research'],content:['title','summary','date','format','source','startupIds','founderIds','investorIds','tags','body'],signals:['title','date','type','startupId','contentId','summary','why','next','status']};
const arrays=new Set(['founderIds','startupIds','investorIds','questions','gaps','tags','beliefs','sectors','stages','research']);
export function validateData(data){
 for(const kind of collections){if(!Array.isArray(data[kind]))throw Error(`Falta la colección ${kind}`);const ids=new Set();for(const item of data[kind]){if(typeof item.id!=='string'||!item.id||ids.has(item.id))throw Error(`ID inválido o duplicado en ${kind}`);ids.add(item.id);for(const key of required[kind]){if(arrays.has(key)){if(!Array.isArray(item[key]))throw Error(`${kind}.${key} debe ser un array`);if(key==='beliefs'){for(const b of item[key])if(!b||typeof b.text!=='string'||typeof b.context!=='string'||typeof b.contentId!=='string')throw Error('Belief inválida');}else if(item[key].some(x=>typeof x!=='string'))throw Error(`${key} debe contener textos`);}else if(typeof item[key]!=='string')throw Error(`Falta ${kind}.${key}`);}if(item.date&&!/^\d{4}-\d{2}-\d{2}$/.test(item.date))throw Error('Fecha inválida: usar YYYY-MM-DD');}}
 const has=(kind,id)=>data[kind].some(x=>x.id===id);
 for(const [kind,key,target] of [['startups','founderIds','founders'],['founders','startupIds','startups'],['content','startupIds','startups'],['content','founderIds','founders'],['content','investorIds','investors']])for(const x of data[kind])for(const id of x[key])if(!has(target,id))throw Error(`Referencia desconocida: ${target}/${id}`);
 for(const s of data.signals)if(!has('startups',s.startupId)||!has('content',s.contentId))throw Error('Señal con referencia desconocida');
 for(const f of data.founders)for(const b of f.beliefs)if(!has('content',b.contentId))throw Error('Belief sin contenido vinculado');
 return validatePeopleData(data);
}
export async function loadData(url='./data/demo.json'){const response=await fetch(url,{headers:{Accept:'application/json'}});if(!response.ok)throw Error(`No se pudieron cargar los datos (${response.status})`);return validateData(await response.json());}
export function searchData(data,query){const tokens=query.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9]{3,}/g)||[];const stop=new Set(['que','las','los','del','una','para','con','sobre','como','hay','tiene','por']);const terms=tokens.filter(t=>!stop.has(t));if(!terms.length)return[];return collections.flatMap(kind=>data[kind].map(item=>{const body=JSON.stringify(item).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');return{kind,item,score:terms.reduce((s,t)=>s+(body.includes(t)?1:0),0)};})).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,8);}
