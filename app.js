const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const seed={students:[{id:'ST01',name:'Aarav Sharma',email:'aarav@example.com'},{id:'ST02',name:'Priya Singh',email:'priya@example.com'},{id:'ST03',name:'Riya Verma',email:'riya@example.com'},{id:'ST04',name:'Kabir Mehta',email:'kabir@example.com'},{id:'ST05',name:'Ananya Rao',email:'ananya@example.com'},{id:'ST06',name:'Ishita Das',email:'ishita@example.com'},{id:'ST07',name:'Arjun Gupta',email:'arjun@example.com'},{id:'ST08',name:'Meera Jain',email:'meera@example.com'}],subjects:[{id:'SUB01',name:'Mathematics',code:'MTH101',duration:120},{id:'SUB02',name:'Physics',code:'PHY101',duration:120},{id:'SUB03',name:'Chemistry',code:'CHM101',duration:120},{id:'SUB04',name:'Computer Science',code:'CSC101',duration:120},{id:'SUB05',name:'English',code:'ENG101',duration:120},{id:'SUB06',name:'Economics',code:'ECO101',duration:120}],registrations:[],exams:[]};
let db=JSON.parse(localStorage.getItem('clashfree-manshi')||'null')||seed;
if(!db.registrations.length){const map={SUB01:['ST01','ST02','ST03','ST04'],SUB02:['ST01','ST02','ST05'],SUB03:['ST03','ST04','ST06'],SUB04:['ST01','ST06','ST07'],SUB05:['ST02','ST05','ST08'],SUB06:['ST04','ST07','ST08']};Object.entries(map).forEach(([subjectId,ids])=>ids.forEach(studentId=>db.registrations.push({studentId,subjectId})));save();}
function save(){localStorage.setItem('clashfree-manshi',JSON.stringify(db));}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2400)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function subject(id){return db.subjects.find(s=>s.id===id)}
function student(id){return db.students.find(s=>s.id===id)}
function go(page){$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)go(g.dataset.go);const a=e.target.closest('[data-action]');if(a)actions[a.dataset.action]?.();});
const actions={ 'add-student':()=>openForm('student'), 'add-subject':()=>openForm('subject'), 'add-registration':()=>openForm('registration'), 'add-exam':()=>openForm('exam'), generate:generate, export:exportCSV };
function openForm(type,item=null){
 const configs={
 student:{title:item?'Edit Student':'Add Student',fields:[['name','Student name','text',item?.name],['id','Student ID','text',item?.id],['email','Email address','email',item?.email]]},
 subject:{title:item?'Edit Subject':'Add Subject',fields:[['name','Subject name','text',item?.name],['id','Subject code / ID','text',item?.id],['duration','Duration (minutes)','number',item?.duration||120]]},
 registration:{title:'Add Registration',fields:[['studentId','Student','select',item?.studentId,db.students.map(s=>[s.id,s.name])],['subjectId','Subject','select',item?.subjectId,db.subjects.map(s=>[s.id,s.name])]]},
 exam:{title:item?'Edit Exam':'Add Exam',fields:[['subjectId','Subject','select',item?.subjectId,db.subjects.map(s=>[s.id,s.name])],['date','Date','date',item?.date||'2026-12-01'],['time','Time','time',item?.time||'09:00'],['room','Room','text',item?.room||'Room 101'],['slot','Slot number','number',item?.slot||1]]}
 };
 const cfg=configs[type];$('#modalTitle').textContent=cfg.title;$('#modalFields').innerHTML=cfg.fields.map(([n,label,t,val,opts])=>`<div class="field"><label>${label}</label>${t==='select'?`<select name="${n}">${(opts||[]).map(([v,l])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(l)}</option>`).join('')}</select>`:`<input name="${n}" type="${t}" value="${esc(val??'')}" ${n==='id'&&item?'readonly':''} required>`}</div>`).join('');
 $('#modal').showModal();$('#modalForm').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(type==='student'){if(item)Object.assign(item,data);else db.students.push(data);}
 if(type==='subject'){data.duration=+data.duration;if(item)Object.assign(item,data);else db.subjects.push(data);}
 if(type==='registration'){if(db.registrations.some(r=>r.studentId===data.studentId&&r.subjectId===data.subjectId)){toast('This registration already exists ♡');return;}db.registrations.push(data);}
 if(type==='exam'){data.slot=+data.slot;if(item)Object.assign(item,data);else db.exams.push(data);}
 save();$('#modal').close();render();toast('Saved with love! ♡');};
}
function remove(kind,id){if(!confirm('Are you sure you want to delete this item?'))return;
 if(kind==='student'){db.students=db.students.filter(x=>x.id!==id);db.registrations=db.registrations.filter(x=>x.studentId!==id);}
 if(kind==='subject'){db.subjects=db.subjects.filter(x=>x.id!==id);db.registrations=db.registrations.filter(x=>x.subjectId!==id);db.exams=db.exams.filter(x=>x.subjectId!==id);}
 if(kind==='registration')db.registrations.splice(+id,1);
 if(kind==='exam')db.exams.splice(+id,1);
 save();render();toast('Item removed ♡');
}
function tableRows(){
 $('#studentsTable').innerHTML=db.students.map(s=>`<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.id)}</td><td>${esc(s.email)}</td><td>${db.registrations.filter(r=>r.studentId===s.id).length}</td><td><button class="action-btn" data-edit="student:${esc(s.id)}">Edit</button><button class="action-btn danger" data-delete="student:${esc(s.id)}">Delete</button></td></tr>`).join('');
 $('#subjectsTable').innerHTML=db.subjects.map(s=>`<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.id)}</td><td>${s.duration} min</td><td>${db.registrations.filter(r=>r.subjectId===s.id).length}</td><td><button class="action-btn" data-edit="subject:${esc(s.id)}">Edit</button><button class="action-btn danger" data-delete="subject:${esc(s.id)}">Delete</button></td></tr>`).join('');
 $('#registrationsTable').innerHTML=db.registrations.map((r,i)=>`<tr><td>${esc(student(r.studentId)?.name||'Unknown')}</td><td>${esc(subject(r.subjectId)?.name||'Unknown')}</td><td><span class="status">Registered</span></td><td><button class="action-btn danger" data-delete="registration:${i}">Remove</button></td></tr>`).join('');
 const rows=db.exams.map((x,i)=>`<tr><td><b>${esc(subject(x.subjectId)?.name||'Unknown')}</b></td><td>${esc(x.date)}</td><td>${esc(x.time)}</td><td>${esc(x.room)}</td><td>${x.slot}</td><td><button class="action-btn" data-edit-exam="${i}">Edit</button><button class="action-btn danger" data-delete="exam:${i}">Delete</button></td></tr>`).join('');
 $('#timetableTable').innerHTML=rows;$('#timetableEmpty').hidden=!!db.exams.length;
}
document.addEventListener('click',e=>{const ed=e.target.closest('[data-edit]');if(ed){const [k,id]=ed.dataset.edit.split(':');openForm(k,db[k+'s'].find(x=>x.id===id));}const del=e.target.closest('[data-delete]');if(del){const [k,id]=del.dataset.delete.split(':');remove(k,id);}const ex=e.target.closest('[data-edit-exam]');if(ex)openForm('exam',db.exams[+ex.dataset.editExam]);});
function graph(){const g=CLASH.buildGraph(db.subjects,db.registrations);return g;}
function graphSvg(target,large=false){const g=graph(),nodes=db.subjects;const w=large?850:380,h=large?320:130,cx=w/2,cy=h/2,rx=large?300:130,ry=large?110:48;const pos={};nodes.forEach((s,i)=>{const a=2*Math.PI*i/Math.max(nodes.length,1)-Math.PI/2;pos[s.id]=[cx+rx*Math.cos(a),cy+ry*Math.sin(a)];});
 let svg=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Subject conflict graph">`;Object.entries(g).forEach(([a,ns])=>ns.forEach(b=>{if(a<b){const [x1,y1]=pos[a],[x2,y2]=pos[b];svg+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e88abd" stroke-width="2"/>`;}}));nodes.forEach((s,i)=>{const [x,y]=pos[s.id];svg+=`<circle cx="${x}" cy="${y}" r="${large?34:20}" fill="${['#f8a8d0','#d9a3e8','#f6c0df','#ed83bd'][i%4]}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+4}" text-anchor="middle" class="node-label">${esc(s.name.length>14?s.name.slice(0,12)+'…':s.name)}</text>`;});svg+='</svg>';$(target).innerHTML=svg;
 const conflicts=[];Object.entries(g).forEach(([a,ns])=>ns.forEach(b=>{if(a<b)conflicts.push(`${subject(a).name} ↔ ${subject(b).name}`)}));if($('#conflictList'))$('#conflictList').innerHTML=conflicts.length?conflicts.map(x=>`<span class="conflict-chip">${esc(x)}</span>`).join(''):'No subject conflicts found ♡';
}
function generate(){if(!db.subjects.length){toast('Add subjects first ♡');return;}const g=graph(),col=CLASH.colour(db.subjects,g),max=Math.max(0,...Object.values(col));db.exams=db.subjects.map((s,i)=>({subjectId:s.id,slot:col[s.id]+1,date:`2026-12-${String(1+col[s.id]).padStart(2,'0')}`,time:col[s.id]%2?'12:00':'09:00',room:`Room ${101+col[s.id]}`})).sort((a,b)=>a.slot-b.slot);save();render();toast(`Conflict-free timetable generated in ${max+1} slot(s)! ♡`);go('timetable');}
function exportCSV(){const lines=[['Subject','Date','Time','Room','Slot'],...db.exams.map(e=>[subject(e.subjectId)?.name,e.date,e.time,e.room,e.slot])];const blob=new Blob([lines.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='CLASHFREE_Manshi_Timetable.csv';a.click();URL.revokeObjectURL(a.href);}
function render(){save();$('#studentCount').textContent=db.students.length.toString().padStart(2,'0');$('#subjectCount').textContent=db.subjects.length.toString().padStart(2,'0');$('#slotCount').textContent=db.exams.length?new Set(db.exams.map(e=>e.slot)).size.toString().padStart(2,'0'):'00';$('#conflictCount').textContent=Object.values(graph()).reduce((n,s)=>n+s.size,0)/2;tableRows();
 const sorted=[...db.exams].sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));$('#dashboardTimetable').innerHTML=sorted.slice(0,6).map(e=>`<tr><td><span class="subject-dot"></span><b>${esc(subject(e.subjectId)?.name)}</b></td><td>${esc(e.date)}</td><td>${esc(e.time)}</td><td>${esc(e.room)}</td><td><span class="status">✓ Scheduled</span></td></tr>`).join('');$('#emptySchedule').hidden=!!db.exams.length;
 $('#upcoming').innerHTML=(sorted.length?sorted.slice(0,3):db.subjects.slice(0,3).map(s=>({subjectId:s.id,date:'To be scheduled',time:'',room:'—'}))).map((e,i)=>`<div class="upcoming-card"><span class="emoji">${['▦','⚛','⚗'][i%3]}</span><small>${esc(e.date)} ${esc(e.time)}</small><b>${esc(subject(e.subjectId)?.name)}</b><small>${esc(e.room)}</small></div>`).join('');
 graphSvg('#miniGraph');graphSvg('#fullGraph',true);
}
$('#globalSearch').addEventListener('input',e=>{const q=e.target.value.toLowerCase();$$('#studentsTable tr,#subjectsTable tr').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q));});
$('#studentFilter').addEventListener('input',e=>$$('#studentsTable tr').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase())));
render();
