let config = null;
let applications = [];
let generalQs = ['چرا مجموعه ما را برای کار انتخاب کرده‌اید؟','در شلوغ‌ترین ساعات کاری چگونه استرس خود را مدیریت می‌کنید؟','اگر مشتری از غذا یا خدمات ناراضی باشد، چه واکنشی نشان می‌دهید؟'];

async function loadData() {
  try {
    const [cRes, aRes] = await Promise.all([fetch('/api/config'), fetch('/api/applications')]);
    config = await cRes.json();
    applications = await aRes.json();
    initAll();
  } catch(e) { console.error(e); }
}

function initAll() {
  updateStats(); renderApps(); renderBrand(); renderJobs(); renderGenQs(); renderJobQs(); renderExport();
}

function showSec(id) {
  document.querySelectorAll('.content-section').forEach(s=>s.classList.remove('active'));
  const sec = document.getElementById('sec-'+id);
  if(sec) sec.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const nav = document.querySelector('.nav-item[data-sec="'+id+'"]');
  if(nav) nav.classList.add('active');
  if(id==='apps') renderApps();
  if(id==='export') renderExport();
}

function updateStats() {
  document.getElementById('totalApps').textContent = applications.length + ' درخواست';
  const grid = document.getElementById('statsGrid');
  const total = applications.length;
  const jobs = {};
  applications.forEach(a => { const j=a.jobTitle||'نامشخص'; jobs[j]=(jobs[j]||0)+1; });
  let html = '<div class="stat-item"><div class="stat-num">'+total+'</div><div class="stat-label">کل درخواست‌ها</div></div>';
  Object.entries(jobs).sort((a,b)=>b[1]-a[1]).slice(0,5).forEach(([k,v]) => {
    html += '<div class="stat-item"><div class="stat-num" style="font-size:1.3rem">'+v+'</div><div class="stat-label">'+k+'</div></div>';
  });
  grid.innerHTML = html;
  
  const recent = document.getElementById('recentApps');
  const latest = applications.slice(-5).reverse();
  if(!latest.length) { recent.innerHTML='<p style="color:var(--text-light);text-align:center;padding:20px">هنوز درخواستی ثبت نشده</p>'; return; }
  recent.innerHTML = latest.map(a => '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border-bottom:1px solid #eee;cursor:pointer" onclick="showDetail(''+a.id+'')"><div><strong>'+(a.firstName||'')+' '+(a.lastName||'')+'</strong> - '+(a.jobTitle||'')+'</div><div style="font-size:.78rem;color:var(--text-light)">'+new Date(a.submittedAt).toLocaleDateString('fa-IR')+'</div></div>').join('');
}

function renderApps() {
  const search = (document.getElementById('searchApps')?.value||'').toLowerCase();
  const filter = document.getElementById('jobFilter')?.value||'';
  const filterEl = document.getElementById('jobFilter');
  if(filterEl && config) {
    const cur = filterEl.value;
    filterEl.innerHTML = '<option value="">همه شغل‌ها</option>';
    config.jobPositions.forEach(j => { filterEl.innerHTML += '<option value="'+j.id+'">'+j.title+'</option>'; });
    filterEl.value = cur;
  }
  let filtered = applications.filter(a => {
    const name = ((a.firstName||'')+' '+(a.lastName||'')).toLowerCase();
    const phone = (a.phone||'').toLowerCase();
    const job = (a.jobTitle||'').toLowerCase();
    return (name.includes(search)||phone.includes(search)||job.includes(search)) && (!filter||a.jobPosition===filter);
  }).reverse();
  
  const tbody = document.getElementById('appsBody');
  if(!filtered.length) { tbody.innerHTML='<tr><td colspan="5" style="text-align:center;padding:30px;color:var(--text-light)">موردی یافت نشد</td></tr>'; return; }
  tbody.innerHTML = filtered.map(a => '<tr><td><strong>'+(a.firstName||'')+' '+(a.lastName||'')+'</strong></td><td>'+(a.phone||'')+'</td><td><span class="badge badge-gold">'+(a.jobTitle||'')+'</span></td><td>'+new Date(a.submittedAt).toLocaleDateString('fa-IR')+'</td><td><button class="btn btn-sm btn-secondary" onclick="showDetail(''+a.id+'')">مشاهده</button> <button class="btn btn-sm btn-danger" onclick="deleteApp(''+a.id+'')">حذف</button></td></tr>').join('');
}

function showDetail(id) {
  const a = applications.find(x=>x.id===id);
  if(!a) return;
  const content = document.getElementById('detailContent');
  const modal = document.getElementById('detailModal');
  let html = '<h2 style="font-size:1.2rem;font-weight:800;margin-bottom:16px">'+(a.firstName||'')+' '+(a.lastName||'')+'</h2>'+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">'+
    '<div><strong>تماس:</strong> '+(a.phone||'-')+'</div><div><strong>اضطراری:</strong> '+(a.emergencyPhone||'-')+'</div>'+
    '<div><strong>سمت:</strong> '+(a.jobTitle||'-')+'</div><div><strong>فرزندان:</strong> '+(a.children||'-')+'</div>'+
    '<div><strong>تحصیلات:</strong> '+(a.education||'-')+'</div><div><strong>تاریخ:</strong> '+new Date(a.submittedAt).toLocaleString('fa-IR')+'</div></div>'+
    '<div style="border-top:1px solid #eee;padding-top:12px;margin-bottom:12px"><strong>سابقه:</strong><p>بیمه: '+(a.insurance||'-')+(a.insuranceYears?' ('+a.insuranceYears+' سال)':'')+'</p><p>آخرین محل: '+(a.lastWorkplace||'-')+' | سمت: '+(a.prevPosition||'-')+'</p><p>مدت: '+(a.workDuration||'-')+' ماه | حقوق: '+(a.lastSalary||'-')+'</p>'+(a.leaveReason?'<p>دلیل ترک: '+a.leaveReason+'</p>':'')+'</div>'+
    (a.generalAnswers?'<div style="border-top:1px solid #eee;padding-top:12px;margin-bottom:12px"><strong>پاسخ‌های عمومی:</strong>'+a.generalAnswers+'</div>':'')+
    (a.specialAnswers?'<div style="border-top:1px solid #eee;padding-top:12px;margin-bottom:12px"><strong>پاسخ‌های تخصصی:</strong>'+a.specialAnswers+'</div>':'')+
    '<div style="border-top:1px solid #eee;padding-top:12px;margin-bottom:12px"><strong>حقوق درخواستی:</strong> '+(a.requestedSalary||'-')+' تومان | موافق وزارت کار: '+(a.salaryAgreement||'-')+'</div>'+
    (a.benefits&&a.benefits.length?'<div><strong>تسهیلات:</strong> '+a.benefits.join('، ')+'</div>':'')+
    '<div style="border-top:1px solid #eee;padding-top:12px;margin-top:12px"><strong>سلامت:</strong> بیماری: '+(a.disease||'-')+' | گروه خونی: '+(a.bloodType||'-')+' | حساسیت: '+(a.allergies||'-')+'</div>'+
    (a.refName?'<div style="border-top:1px solid #eee;padding-top:12px;margin-top:12px"><strong>معرف:</strong> '+a.refName+' - '+(a.refPhone||'')+'</div>':'')+
    (a.resumeFile?'<div style="border-top:1px solid #eee;padding-top:12px;margin-top:12px"><a href="'+a.resumeFile+'" target="_blank" class="btn btn-sm btn-secondary">📄 دانلود رزومه</a></div>':'')+
    (a.photoFile?'<div style="border-top:1px solid #eee;padding-top:12px;margin-top:12px"><img src="'+a.photoFile+'" style="max-width:120px;border-radius:8px"></div>':'')+
    '<button class="btn btn-primary btn-sm" onclick="document.getElementById('detailModal').classList.remove('active')" style="margin-top:20px">بستن</button>';
  content.innerHTML = html;
  modal.classList.add('active');
  modal.onclick = function(e) { if(e.target===this) this.classList.remove('active'); };
}

async function deleteApp(id) {
  if(!confirm('حذف شود؟')) return;
  await fetch('/api/applications/'+id, {method:'DELETE'});
  applications = applications.filter(a=>a.id!==id);
  renderApps(); updateStats();
}

function renderBrand() {
  if(!config) return;
  document.getElementById('brandName').value = config.brand.name||'';
  document.getElementById('brandNameEn').value = config.brand.nameEn||'';
  document.getElementById('brandTagline').value = config.brand.tagline||'';
  document.getElementById('brandWelcome').value = config.brand.welcomeMessage||'';
  document.getElementById('brandTime').value = config.brand.estimatedTime||'';
  document.getElementById('primaryColor').value = config.brand.primaryColor||'#5D0102';
  document.getElementById('secondaryColor').value = config.brand.secondaryColor||'#C9A84C';
}

async function saveBrand() {
  const brand = {
    name: document.getElementById('brandName').value,
    nameEn: document.getElementById('brandNameEn').value,
    tagline: document.getElementById('brandTagline').value,
    welcomeMessage: document.getElementById('brandWelcome').value,
    estimatedTime: document.getElementById('brandTime').value,
    primaryColor: document.getElementById('primaryColor').value,
    secondaryColor: document.getElementById('secondaryColor').value
  };
  await fetch('/api/config', {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({brand})});
  alert('ذخیره شد');
  loadData();
}

async function uploadBrand(type) {
  const input = document.getElementById(type==='logo'?'logoUpload':'patternUpload');
  const file = input.files[0];
  if(!file) return;
  const form = new FormData();
  form.append('file', file); form.append('type', type);
  await fetch('/api/upload/brand', {method:'POST', body:form});
  alert(type==='logo'?'لوگو آپلود شد':'پترن آپلود شد');
}

function renderJobs() {
  const container = document.getElementById('jobsList');
  if(!container||!config) return;
  container.innerHTML = config.jobPositions.map((j,i) => 
    '<div class="job-list-item"><div class="job-info"><h4><input class="form-control" style="display:inline;width:auto;padding:4px 8px" value="'+j.title+'" data-jt="'+i+'"></h4><p><textarea class="form-control" style="margin-top:4px" data-jd="'+i+'" rows="1">'+(j.description||'')+'</textarea></p></div><button class="btn btn-sm btn-danger" onclick="removeJob('+i+')">✕</button></div>'
  ).join('');
}

function addJob() {
  if(!config) return;
  config.jobPositions.push({id:'job_'+Date.now(),title:'شغل جدید',icon:'ellipsis',description:'توضیحات',questions:[]});
  renderJobs();
}

function removeJob(i) {
  if(!config) return;
  config.jobPositions.splice(i,1);
  renderJobs();
}

async function saveJobs() {
  document.querySelectorAll('[data-jt]').forEach(el => { const i=parseInt(el.dataset.jt); if(config.jobPositions[i]) config.jobPositions[i].title=el.value; });
  document.querySelectorAll('[data-jd]').forEach(el => { const i=parseInt(el.dataset.jd); if(config.jobPositions[i]) config.jobPositions[i].description=el.value; });
  await fetch('/api/config', {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({jobPositions:config.jobPositions})});
  alert('ذخیره شد');
  loadData();
}

function renderGenQs() {
  const container = document.getElementById('generalQs');
  if(!container) return;
  container.innerHTML = generalQs.map((q,i) => 
    '<div class="question-item"><span style="font-weight:700;font-size:.75rem;padding-top:8px">'+(i+1)+'.</span><textarea data-gq="'+i+'">'+q+'</textarea><button class="btn btn-sm btn-danger" onclick="removeGenQ('+i+')">✕</button></div>'
  ).join('');
}

function addGenQ() { generalQs.push('سوال جدید'); renderGenQs(); }
function removeGenQ(i) { generalQs.splice(i,1); renderGenQs(); }

function renderJobQs() {
  const container = document.getElementById('jobQsEditor');
  if(!container||!config) return;
  container.innerHTML = config.jobPositions.map((j,ji) => 
    '<div style="margin-bottom:12px;padding:12px;background:var(--cream);border-radius:8px"><h4 style="font-size:.85rem;font-weight:700;color:var(--primary);margin-bottom:8px">'+j.title+'</h4>'+
    (j.questions||[]).map((q,qi) => 
      '<div class="question-item"><span style="font-weight:700;font-size:.75rem;padding-top:8px">'+(qi+1)+'.</span><textarea data-jq="'+ji+','+qi+'">'+q+'</textarea><button class="btn btn-sm btn-danger" onclick="removeJobQ('+ji+','+qi+')">✕</button></div>'
    ).join('')+
    '<button class="btn btn-sm btn-secondary" onclick="addJobQ('+ji+')" style="margin-top:6px">+ سوال</button></div>'
  ).join('');
}

function addJobQ(ji) {
  if(!config.jobPositions[ji].questions) config.jobPositions[ji].questions = [];
  config.jobPositions[ji].questions.push('سوال تخصصی جدید');
  renderJobQs();
}
function removeJobQ(ji, qi) {
  if(config.jobPositions[ji]?.questions) { config.jobPositions[ji].questions.splice(qi,1); renderJobQs(); }
}

async function saveQs() {
  document.querySelectorAll('[data-gq]').forEach(el => { const i=parseInt(el.dataset.gq); generalQs[i]=el.value; });
  document.querySelectorAll('[data-jq]').forEach(el => {
    const [ji,qi] = el.dataset.jq.split(',').map(Number);
    if(config.jobPositions[ji]?.questions) config.jobPositions[ji].questions[qi] = el.value;
  });
  await fetch('/api/config', {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({jobPositions:config.jobPositions})});
  alert('سوالات ذخیره شدند');
}

function renderExport() {
  const preview = document.getElementById('jsonPreview');
  if(preview) preview.textContent = JSON.stringify(applications, null, 2);
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(applications,null,2)], {type:'application/json'});
  const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='pastano-applications.json'; a.click();
}

async function clearAll() {
  if(!confirm('همه درخواست‌ها پاک شوند؟ این عمل قابل بازگشت نیست!')) return;
  for(const a of [...applications]) { await fetch('/api/applications/'+a.id, {method:'DELETE'}); }
  applications = []; renderExport(); updateStats(); renderApps();
}

// Init
loadData();
