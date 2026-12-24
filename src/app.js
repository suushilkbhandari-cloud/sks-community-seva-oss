import {empty, addGroup, createReport, changeStatus, reviseReport, counts, filterReports, demo, STATES, addVolunteer, setVolunteerActive, parseBackup, validateBackup, exportCsv, LIMITS} from './core.js';
const T={
hi:{subtitle:'सामुदायिक सेवा रिपोर्टिंग',notice:'स्थानीय परीक्षण संस्करण — केवल काल्पनिक / गैर-संवेदनशील जानकारी डालें। इसमें वास्तविक एडमिन लॉगिन या ऑनलाइन सिंक नहीं है।',addGroup:'नया सेवा समूह',groupName:'समूह का नाम',add:'समूह जोड़ें',newReport:'नई रिपोर्ट',group:'समूह',date:'दिनांक',shift:'समय',morning:'प्रातः',evening:'सायं',place:'नगर / स्थान',note:'टिप्पणी',submit:'रिपोर्ट जमा करें',reports:'सेवा रिपोर्ट',export:'JSON बैकअप',status:'स्थिति',all:'सभी',pending:'लंबित',approved:'स्वीकृत',returned:'सुधार हेतु',rejected:'अस्वीकृत',localData:'स्थानीय डेटा',loadDemo:'काल्पनिक उदाहरण भरें',reset:'स्थानीय डेटा हटाएँ',storage:'डेटा इसी ब्राउज़र में रहता है। बैकअप फ़ाइल में रिपोर्ट और स्थानीय परिवर्तन इतिहास शामिल हैं।',reason:'निर्णय / सुधार का कारण',approve:'स्वीकृत करें',return:'सुधार हेतु लौटाएँ',reject:'अस्वीकृत करें',resubmit:'सुधार कर पुनः भेजें',history:'परिवर्तन इतिहास',noReports:'कोई रिपोर्ट नहीं है।',success:'सहेजा गया।',duplicateGroup:'समूह पहले से है।',duplicateReport:'इस समूह, दिन और समय की रिपोर्ट पहले से है।',transition:'यह कार्रवाई वर्तमान स्थिति में संभव नहीं है।',confirmReset:'इस ब्राउज़र का पूरा स्थानीय डेटा हटाएँ?',confirmDemo:'वर्तमान स्थानीय डेटा को काल्पनिक उदाहरणों से बदलें?',storageError:'ब्राउज़र में डेटा सहेजना असफल रहा।',loadError:'स्थानीय डेटा पढ़ना संभव नहीं हुआ। उसे स्वतः नहीं बदला गया।',invalid:'कृपया सभी आवश्यक जानकारी सही भरें।'},
en:{subtitle:'Community service reporting',notice:'Local prototype — use fictional or non-sensitive data only. No real administrator login or online sync.',addGroup:'New service group',groupName:'Group name',add:'Add group',newReport:'New report',group:'Group',date:'Date',shift:'Shift',morning:'Morning',evening:'Evening',place:'Town / location',note:'Remarks',submit:'Submit report',reports:'Service reports',export:'JSON backup',status:'Status',all:'All',pending:'Pending',approved:'Approved',returned:'Returned',rejected:'Rejected',localData:'Local data',loadDemo:'Load fictional examples',reset:'Clear local data',storage:'Data stays in this browser. The backup includes reports and local change history.',reason:'Reason for decision / correction',approve:'Approve',return:'Return',reject:'Reject',resubmit:'Correct and resubmit',history:'Change history',noReports:'No reports found.',success:'Saved.',duplicateGroup:'This group already exists.',duplicateReport:'A report already exists for this group, date and shift.',transition:'This action is not available for the current status.',confirmReset:'Clear all local data in this browser?',confirmDemo:'Replace current local data with fictional examples?',storageError:'Unable to save data in this browser.',loadError:'Unable to read local data. It has not been automatically overwritten.',invalid:'Please enter valid values in all required fields.'}
};
Object.assign(T.hi,{volunteerRoster:'सेवा सहयोगी',volunteerCode:'काल्पनिक सहयोगी कोड',addVolunteer:'सहयोगी जोड़ें',volunteerOptional:'सहयोगी कोड (वैकल्पिक)',none:'कोई नहीं',activate:'सक्रिय करें',deactivate:'निष्क्रिय करें',active:'सक्रिय',inactive:'निष्क्रिय',csv:'CSV रिपोर्ट',restore:'JSON बहाल करें',confirmRestore:'मान्य बैकअप वर्तमान स्थानीय डेटा की जगह लेगा। जारी रखें?',backupInvalid:'बैकअप अमान्य या बहुत बड़ा है। डेटा बदला नहीं गया।',duplicateVolunteer:'यह सहयोगी कोड पहले से है।',volunteer:'मान्य समूह का सक्रिय सहयोगी चुनें।',limit:'स्थानीय डेटा की क्षमता पूरी हो गई है।',conflict:'दूसरे टैब में डेटा बदल गया है। परिवर्तन सहेजा नहीं गया; पेज फिर खोलें।',clock:'डिवाइस समय पिछली रिपोर्ट से पहले है। समय ठीक करें।',requiredReason:'कृपया निर्णय या सुधार का कारण लिखें।'});
Object.assign(T.en,{volunteerRoster:'Volunteer roster',volunteerCode:'Fictional volunteer code',addVolunteer:'Add volunteer',volunteerOptional:'Volunteer code (optional)',none:'None',activate:'Activate',deactivate:'Deactivate',active:'Active',inactive:'Inactive',csv:'CSV report',restore:'Restore JSON',confirmRestore:'A valid backup will replace current local data. Continue?',backupInvalid:'Invalid or oversized backup. No data was changed.',duplicateVolunteer:'This volunteer code already exists.',volunteer:'Select an active volunteer in the group.',limit:'Local data limit reached.',conflict:'Data changed in another tab. Nothing was saved; reload this page.',clock:'Device time is earlier than the previous report. Check your clock.',requiredReason:'A decision or correction reason is required.'});
const $=s=>document.querySelector(s), key='sks-community-seva-v1';
let lang='hi', db=empty(), corrupt=false, loadedRaw=null;
const t=k=>T[lang][k]??k;
const today=()=>{const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
function message(k,error=false){const el=$('#message');el.textContent=t(k);el.classList.toggle('error',error);}
try{
 loadedRaw=localStorage.getItem(key);
 if(loadedRaw!==null)db=parseBackup(loadedRaw);
}catch{corrupt=true;message('loadError',true);}
function save(next,allowReplace=false){
 if(corrupt&&!allowReplace)throw new Error('loadError');
 const safe=validateBackup(next),raw=JSON.stringify(safe);
 if(new TextEncoder().encode(raw).length>LIMITS.bytes)throw new Error('limit');
 try{if(localStorage.getItem(key)!==loadedRaw)throw new Error('conflict');localStorage.setItem(key,raw);}catch(e){if(e.message==='conflict')throw e;throw new Error('storageError');}
 loadedRaw=raw;db=safe;corrupt=false;render();message('success');
}
function act(fn){try{fn();}catch(e){message(e.message==='reason'?'requiredReason':T[lang][e.message]?e.message:'invalid',true);}}
function node(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;}
function button(text,fn,cls='secondary'){const b=node('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
function actionField(label,value='',multiline=false){const l=node('label',label);const x=node(multiline?'textarea':'input');x.value=value;x.maxLength=multiline?500:120;l.append(x);return [l,x];}
function groupsFor(select,all=false){
 const prev=select.value;select.replaceChildren();
 if(all){const o=node('option',t('all'));o.value='';select.append(o);}
 for(const g of db.groups){const o=node('option',g.name);o.value=g.id;select.append(o);}
 if(Array.from(select.options).some(o=>o.value===prev))select.value=prev;
}
function volunteersForReport(){
 const select=$('#reportForm select[name=volunteerId]'),prev=select.value,groupId=$('#reportForm select[name=groupId]').value;
 select.replaceChildren();const none=node('option',t('none'));none.value='';select.append(none);
 for(const v of db.volunteers.filter(x=>x.active&&x.groupId===groupId)){const o=node('option',v.code);o.value=v.id;select.append(o);}
 if(Array.from(select.options).some(o=>o.value===prev))select.value=prev;
}
function currentFilter(){return {status:$('#filterStatus').value,date:$('#filterDate').value,groupId:$('#filterGroup').value};}
function download(value,type,name){const blob=new Blob([value],{type}),url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function render(){
 document.documentElement.lang=lang;
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 $('#subtitle').textContent=t('subtitle');$('#notice').textContent=t('notice');$('#lang').textContent=lang==='hi'?'English':'हिन्दी';
 const stat=$('#stats');stat.replaceChildren();const totals=counts(db);
 for(const s of STATES){const box=node('div',null,'stat');box.append(node('span',t(s)),node('strong',String(totals[s])));stat.append(box);}
 groupsFor($('#reportForm select[name=groupId]'));groupsFor($('#volunteerForm select[name=groupId]'));groupsFor($('#filterGroup'),true);volunteersForReport();
 $('#volunteerForm button').disabled=!db.groups.length;
 const roster=$('#volunteerList');roster.replaceChildren();
 for(const v of db.volunteers){const item=node('div',null,'roster-row');const name=node('div',v.code+' · '+(db.groups.find(g=>g.id===v.groupId)?.name??'')+' · '+t(v.active?'active':'inactive'));item.append(name,button(t(v.active?'deactivate':'activate'),()=>act(()=>save(setVolunteerActive(db,v.id,!v.active)))));roster.append(item);}
 $('#reportForm button').disabled=!db.groups.length;
 const list=$('#reportList');list.replaceChildren();const records=filterReports(db,currentFilter());
 if(!records.length)list.append(node('p',t('noReports'),'empty'));
 for(const r of records){
  const article=node('article',null,'report');const title=node('h3',db.groups.find(g=>g.id===r.groupId)?.name??'—');
  const meta=node('div',r.date+' · '+t(r.shift)+' · '+r.place,'meta');
  article.append(title,meta,node('span',t(r.status),'tag '+r.status));if(r.volunteerId)article.append(node('p',db.volunteers.find(v=>v.id===r.volunteerId)?.code??'','meta'));if(r.note)article.append(node('p',r.note));
  if(r.status==='pending'){
   const review=node('div',null,'review');const [l,reason]=actionField(t('reason'),'',true);
   const actions=node('div',null,'actions');
   for(const [s,k] of [['approved','approve'],['returned','return'],['rejected','reject']]){
    actions.append(button(t(k),()=>act(()=>save(changeStatus(db,r.id,s,reason.value))),s==='approved'?'':'secondary'));
   }
   review.append(l,actions);article.append(review);
  }
  if(r.status==='returned'){
   const details=node('details');details.open=true;details.append(node('summary',t('resubmit')));
   const [pl,p]=actionField(t('place'),r.place),[nl,n]=actionField(t('note'),r.note,true),[rl,reason]=actionField(t('reason'),'',true);
   details.append(pl,nl,rl,button(t('resubmit'),()=>act(()=>save(reviseReport(db,r.id,{place:p.value,note:n.value,reason:reason.value})))));article.append(details);
  }
  const hist=node('details');hist.append(node('summary',t('history')));const ul=node('ul');
  for(const h of db.history.filter(h=>h.reportId===r.id)){ul.append(node('li',new Date(h.at).toLocaleString(lang==='hi'?'hi-IN':'en-IN')+' · '+(h.from?t(h.from)+' → ':'')+t(h.to)+(h.note?' · '+h.note:'')+(h.previous?' · '+t('place')+': '+h.previous.place:'')));}
  hist.append(ul);article.append(hist);list.append(article);
 }
}
$('#groupForm').addEventListener('submit',e=>{e.preventDefault();act(()=>{save(addGroup(db,new FormData(e.currentTarget).get('name')));e.currentTarget.reset();});});
$('#volunteerForm').addEventListener('submit',e=>{e.preventDefault();act(()=>{save(addVolunteer(db,Object.fromEntries(new FormData(e.currentTarget))));e.currentTarget.reset();});});
$('#reportForm select[name=groupId]').addEventListener('change',volunteersForReport);
$('#reportForm').elements.namedItem('date').value=today();
$('#reportForm').addEventListener('submit',e=>{e.preventDefault();act(()=>{save(createReport(db,Object.fromEntries(new FormData(e.currentTarget))));e.currentTarget.reset();e.currentTarget.elements.namedItem('date').value=today();volunteersForReport();});});
$('#lang').addEventListener('click',()=>{lang=lang==='hi'?'en':'hi';$('#message').textContent='';render();});
$('#filterStatus').addEventListener('change',render);$('#filterDate').addEventListener('change',render);$('#filterGroup').addEventListener('change',render);
$('#loadDemo').addEventListener('click',()=>{if(confirm(t('confirmDemo')))act(()=>save(demo(today()),true));});
$('#reset').addEventListener('click',()=>{if(confirm(t('confirmReset')))act(()=>save(empty(),true));});
$('#export').addEventListener('click',()=>{if(corrupt){message('loadError',true);return;}download(JSON.stringify(db,null,2),'application/json','sks-community-seva-'+today()+'.json');});
$('#csv').addEventListener('click',()=>{if(corrupt){message('loadError',true);return;}download('\uFEFF'+exportCsv(db,currentFilter()),'text/csv;charset=utf-8','sks-community-seva-'+today()+'.csv');});
$('#restore').addEventListener('click',()=>$('#backupFile').click());
$('#backupFile').addEventListener('change',async(e)=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{if(f.size>LIMITS.bytes)throw new Error('backupInvalid');const safe=parseBackup(await f.text());if(confirm(t('confirmRestore')))save(safe,true);}
 catch(err){message(T[lang][err.message]?err.message:'backupInvalid',true);}
});
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)message('conflict',true);});
render();
