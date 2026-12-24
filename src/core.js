export const VERSION = 2;
export const STATES = ['pending','approved','returned','rejected'];
const allowed = {pending:['approved','returned','rejected'],returned:['pending'],approved:[],rejected:[]};
const clean = (value,max,field) => {
  if(typeof value !== 'string' || !value.trim() || value.trim().length > max)
    throw new Error(field);
  return value.trim();
};
const optional = (value,max,field) => value == null || value === '' ? '' : clean(value,max,field);
export const empty = () => ({version:VERSION,groups:[],volunteers:[],reports:[],history:[]});
export function addGroup(db, name, id = crypto.randomUUID()) {
  name=clean(name,80,'group');
  if(db.groups.length>=LIMITS.groups)throw new Error('limit');
  if(db.groups.some(g=>g.name.toLowerCase()===name.toLowerCase() || g.id===id)) throw new Error('duplicateGroup');
  return {...db,groups:[...db.groups,{id,name}]};
}
export function createReport(db,input,at=new Date().toISOString(),id=crypto.randomUUID()){
  if(db.reports.length>=LIMITS.reports||db.history.length>=LIMITS.history)throw new Error('limit');
  if(!db.groups.some(g=>g.id===input.groupId)) throw new Error('group');
  if(db.reports.some(r=>r.id===id)) throw new Error('duplicateReport');
  const date=clean(input.date,10,'date');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0,10)!==date) throw new Error('date');
  if(!['morning','evening'].includes(input.shift)) throw new Error('shift');
  if(db.reports.some(r=>r.groupId===input.groupId&&r.date===date&&r.shift===input.shift)) throw new Error('duplicateReport');
  const volunteerId=input.volunteerId||null;
  if(volunteerId && !db.volunteers.some(v=>v.id===volunteerId&&v.active&&v.groupId===input.groupId)) throw new Error('volunteer');
  const report={id,groupId:input.groupId,volunteerId,date,shift:input.shift,place:clean(input.place,120,'place'),note:optional(input.note,500,'note'),status:'pending',createdAt:at,updatedAt:at};
  return {...db,reports:[...db.reports,report],history:[...db.history,{reportId:id,from:null,to:'pending',at,note:''}]};
}
function transition(db,id,to,note='',at=new Date().toISOString()){
  if(db.history.length>=LIMITS.history)throw new Error('limit');
  const r=db.reports.find(x=>x.id===id);
  if(!r || !allowed[r.status]?.includes(to)) throw new Error('transition');
  if(Date.parse(at)<Date.parse(r.updatedAt))throw new Error('clock');
  note=to==='approved'?optional(note,500,'reason'):clean(note,500,'reason');
  return {...db,reports:db.reports.map(x=>x.id===id?{...x,status:to,updatedAt:at}:x),history:[...db.history,{reportId:id,from:r.status,to,at,note}]};
}
export function changeStatus(db,id,to,note='',at=new Date().toISOString()){
  if(to==='pending')throw new Error('transition');
  return transition(db,id,to,note,at);
}
export function reviseReport(db,id,input,at=new Date().toISOString()){
  const r=db.reports.find(x=>x.id===id);
  if(!r || r.status!=='returned') throw new Error('transition');
  const place=clean(input.place,120,'place'),note=optional(input.note,500,'note');
  const next=transition(db,id,'pending',clean(input.reason,500,'reason'),at);
  return {...next,reports:next.reports.map(x=>x.id===id?{...x,place,note}:x),
    history:next.history.map((x,i)=>i===next.history.length-1?{...x,previous:{place:r.place,note:r.note}}:x)};
}
export function counts(db){return Object.fromEntries(STATES.map(s=>[s,db.reports.filter(r=>r.status===s).length]));}
export function filterReports(db,{status='all',date='',groupId=''}={}){
  return db.reports.filter(r=>(status==='all'||r.status===status)&&(!date||r.date===date)&&(!groupId||r.groupId===groupId)).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt));
}
export function demo(today){
  let db=addGroup(empty(),'Demo Group A','demo-a');
  db=addGroup(db,'Demo Group B','demo-b');
  db=createReport(db,{groupId:'demo-a',date:today,shift:'morning',place:'Demo Town A',note:'Sample report only'},new Date().toISOString(),'demo-r1');
  return createReport(db,{groupId:'demo-b',date:today,shift:'morning',place:'Demo Town B',note:'Sample report only'},new Date().toISOString(),'demo-r2');
}

export const LIMITS=Object.freeze({bytes:2_000_000,groups:250,volunteers:2000,reports:4000,history:12000});
const checkedId=(v)=>{if(typeof v!=='string'||! /^[A-Za-z0-9_-]{1,100}$/.test(v))throw new Error('backupInvalid');return v;};
const checkedDate=(v)=>{if(typeof v!=='string'||! /^\d{4}-\d{2}-\d{2}$/.test(v)||isNaN(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw new Error('backupInvalid');return v;};
const checkedTime=v=>{if(typeof v!=='string'||! /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(v)||!Number.isFinite(Date.parse(v)))throw new Error('backupInvalid');return v;};
const checkedArray=(v,max)=>{if(!Array.isArray(v)||v.length>max)throw new Error('backupInvalid');return v;};
const unique=(set,v)=>{if(set.has(v))throw new Error('backupInvalid');set.add(v);return v;};
const plain=v=>{if(!v||typeof v!=='object'||Array.isArray(v)||Object.getPrototypeOf(v)!==Object.prototype)throw new Error('backupInvalid');return v;};
export function addVolunteer(db,{groupId,code},id=crypto.randomUUID()){
  if(!db.groups.some(g=>g.id===groupId))throw new Error('group');
  code=clean(code,40,'volunteer');
  if(db.volunteers.some(v=>v.code.toLowerCase()===code.toLowerCase()||v.id===id))throw new Error('duplicateVolunteer');
  if(db.volunteers.length>=LIMITS.volunteers)throw new Error('limit');
  return {...db,volunteers:[...db.volunteers,{id,groupId,code,active:true}]};
}
export function setVolunteerActive(db,id,active){
  if(typeof active!=='boolean'||!db.volunteers.some(v=>v.id===id))throw new Error('volunteer');
  return {...db,volunteers:db.volunteers.map(v=>v.id===id?{...v,active}:v)};
}
export function validateBackup(input){
  try{
    const d=plain(input);
    if(d.version!==1&&d.version!==2)throw new Error();
    const groupIds=new Set(),names=new Set(),volIds=new Set(),codes=new Set(),reportIds=new Set(),keys=new Set();
    const groups=checkedArray(d.groups,LIMITS.groups).map(raw=>{const g=plain(raw),name=clean(g.name,80,'backupInvalid');unique(names,name.toLowerCase());return{id:unique(groupIds,checkedId(g.id)),name};});
    const volunteers=checkedArray(d.version===1?[]:d.volunteers,LIMITS.volunteers).map(raw=>{const v=plain(raw),code=clean(v.code,40,'backupInvalid');if(!groupIds.has(v.groupId)||typeof v.active!=='boolean')throw new Error();unique(codes,code.toLowerCase());return{id:unique(volIds,checkedId(v.id)),groupId:v.groupId,code,active:v.active};});
    const reports=checkedArray(d.reports,LIMITS.reports).map(raw=>{
      const r=plain(raw),id=unique(reportIds,checkedId(r.id)),date=checkedDate(r.date);
      if(!groupIds.has(r.groupId)||!['morning','evening'].includes(r.shift)||!STATES.includes(r.status))throw new Error();
      unique(keys,JSON.stringify([r.groupId,date,r.shift]));
      const volunteerId=d.version===1?null:(r.volunteerId??null);
      if(volunteerId!==null&&!volunteers.some(v=>v.id===volunteerId&&v.groupId===r.groupId))throw new Error();
      const createdAt=checkedTime(r.createdAt),updatedAt=checkedTime(r.updatedAt);
      if(Date.parse(updatedAt)<Date.parse(createdAt))throw new Error();
      return{id,groupId:r.groupId,volunteerId,date,shift:r.shift,place:clean(r.place,120,'backupInvalid'),note:optional(r.note,500,'backupInvalid'),status:r.status,createdAt,updatedAt};
    });
    const current=new Map(),lastTime=new Map(),firstTime=new Map();
    const history=checkedArray(d.history,LIMITS.history).map(raw=>{
      const h=plain(raw),at=checkedTime(h.at);
      if(!reportIds.has(h.reportId)||!STATES.includes(h.to))throw new Error();
      const previousStatus=current.get(h.reportId)??null;
      if(h.from!==previousStatus||(previousStatus===null?h.to!=='pending':!allowed[previousStatus].includes(h.to)))throw new Error();
      if(lastTime.has(h.reportId)&&Date.parse(at)<Date.parse(lastTime.get(h.reportId)))throw new Error();
      if(!firstTime.has(h.reportId))firstTime.set(h.reportId,at);
      current.set(h.reportId,h.to);lastTime.set(h.reportId,at);
      const note=previousStatus===null||h.to==='approved'?optional(h.note,500,'backupInvalid'):clean(h.note,500,'backupInvalid');
      const result={reportId:h.reportId,from:h.from,to:h.to,at,note};
      if(h.previous){const p=plain(h.previous);result.previous={place:clean(p.place,120,'backupInvalid'),note:optional(p.note,500,'backupInvalid')};}
      if((previousStatus==='returned'&&h.to==='pending')!==Boolean(result.previous))throw new Error();
      return result;
    });
    for(const r of reports){if(current.get(r.id)!==r.status||firstTime.get(r.id)!==r.createdAt||lastTime.get(r.id)!==r.updatedAt)throw new Error();}
    return{version:VERSION,groups,volunteers,reports,history};
  }catch{throw new Error('backupInvalid');}
}
export function parseBackup(text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>LIMITS.bytes)throw new Error('backupInvalid');
  try{return validateBackup(JSON.parse(text));}catch{throw new Error('backupInvalid');}
}
export function csvCell(value){
  let s=String(value??'');
  if(/^[\s\uFEFF]*[=+@-]/u.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
}
export function exportCsv(db,filter={}){
  const header=['Date','Shift','Group','Volunteer code','Location','Remarks','Status'];
  const rows=filterReports(db,filter).map(r=>[r.date,r.shift,db.groups.find(g=>g.id===r.groupId)?.name??'',db.volunteers.find(v=>v.id===r.volunteerId)?.code??'',r.place,r.note,r.status]);
  return [header,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
