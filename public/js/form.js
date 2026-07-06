let config = null;
let currentStep = 0;
let selectedJob = null;
let resumeFile = null;
let photoFile = null;
const formData = {};

const JOB_ICONS = {
  'cash-register':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="22" height="18" rx="2"/><polyline points="1 9 23 9"/><line x1="1" y1="15" x2="23" y2="15"/><line x1="6" y1="3" x2="6" y2="21"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="18" y1="3" x2="18" y2="21"/></svg>',
  'utensils':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  'knife':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14.5 2L3 13.5c-1.3 1.3-1.3 3.4 0 4.7L7.8 23c1.3 1.3 3.4 1.3 4.7 0L23 11.5"/><line x1="10" y1="10" x2="17" y2="17"/></svg>',
  'chef-hat':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.5 5.5 0 0 1 9.18 0 4 4 0 0 1 1.41 7.87"/><path d="M6 17h12v3a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-3z"/></svg>',
  'hands-wash':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  'scale':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  'motorcycle':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="5.5" cy="18.5" r="3.5"/><circle cx="18.5" cy="18.5" r="3.5"/><line x1="15" y1="5" x2="20" y2="5"/><path d="M9 18h6"/><path d="M5.5 18L3 8h6l2 5h3l1-4h4"/></svg>',
  'calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10"/><line x1="12" y1="10" x2="12" y2="10"/><line x1="16" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="8" y2="14"/><line x1="12" y1="14" x2="12" y2="14"/><line x1="16" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="8" y2="18"/><line x1="12" y1="18" x2="12" y2="18"/><line x1="16" y1="18" x2="16" y2="18"/></svg>',
  'share-alt':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
  'pasta':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22c-4 0-7-2-7-6V2h14v14c0 4-3 6-7 6z"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="12" y1="2" x2="12" y2="22"/><line x1="16" y1="2" x2="16" y2="16"/></svg>',
  'ellipsis':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>'
};

async function loadConfig() {
  try {
    const res = await fetch('/api/config');
    config = await res.json();
    updateBranding();
    renderJobs();
    renderBenefits();
    renderBloodTypes();
  } catch(e) { console.error("Config error:", e); }
}

function updateBranding() {
  if (!config) return;
  document.getElementById('brandName').textContent = config.brand.name;
  document.getElementById('brandNameEn').textContent = config.brand.nameEn;
  document.getElementById('tagline').textContent = config.brand.tagline;
  document.getElementById('welcomeMsg').textContent = config.brand.welcomeMessage;
  document.getElementById('estimateTime').textContent = config.brand.estimatedTime;
  document.getElementById('footerName').textContent = config.brand.name;
  document.documentElement.style.setProperty('--primary', config.brand.primaryColor);
}

function renderJobs() {
  const grid = document.getElementById('jobGrid');
  if(!grid) return;
  grid.innerHTML = '';
  config.jobPositions.forEach(j => {
    const card = document.createElement('div');
    card.className = 'job-card';
    card.dataset.job = j.id;
    card.innerHTML = '<div class="job-icon">'+(JOB_ICONS[j.icon]||JOB_ICONS.ellipsis)+'</div><h4>'+j.title+'</h4><p>'+j.description+'</p>';
    card.onclick = function() {
      document.querySelectorAll('.job-card').forEach(c=>c.classList.remove('selected'));
      this.classList.add('selected');
      selectedJob = this.dataset.job;
      const err = document.getElementById('jobError');
      if(err) { err.classList.remove('visible'); err.textContent = ''; }
    };
    grid.appendChild(card);
  });
}

function renderBenefits() {
  const g = document.getElementById('benefitsGroup');
  if(!g) return;
  g.innerHTML = '';
  (config.benefits||[]).forEach(b => {
    const label = document.createElement('label');
    label.className = 'check-item';
    label.onclick = function(e) {
      if(e.target.tagName!=='INPUT') { this.classList.toggle('active'); this.querySelector('input').checked = !this.querySelector('input').checked; }
    };
    label.innerHTML = '<input type="checkbox" value="'+b+'"><span>'+b+'</span>';
    g.appendChild(label);
  });
}

function renderBloodTypes() {
  const sel = document.getElementById('bloodType');
  if(!sel) return;
  sel.innerHTML = '<option value="">انتخاب کنید</option>';
  (config.bloodTypes||[]).forEach(b => { sel.innerHTML += '<option value="'+b+'">'+b+'</option>'; });
}

function goToStep(step) {
  currentStep = step;
  document.querySelectorAll('.form-card').forEach(c => c.classList.remove('active'));
  const card = document.querySelector('.form-card[data-step="'+step+'"]');
  if(card) card.classList.add('active');
  document.querySelectorAll('.step-dot').forEach(d => {
    const s = parseInt(d.dataset.step);
    d.classList.remove('active','done');
    if(s===step) d.classList.add('active');
    else if(s<step) d.classList.add('done');
  });
  if(step===3) renderQuestions();
  if(step===5) renderReview();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectRadio(el) {
  const name = el.querySelector('input').name;
  document.querySelectorAll('input[name="'+name+'"]').forEach(inp => { 
    const parent = inp.closest('.radio-item');
    if(parent) parent.classList.remove('active');
  });
  el.classList.add('active');
  el.querySelector('input').checked = true;
}

function validateStep1() {
  let valid = true;
  const fn = document.getElementById('firstName');
  const ln = document.getElementById('lastName');
  const ph = document.getElementById('phone');
  const em = document.getElementById('emergencyPhone');
  
  if(!fn.value.trim()) { showError(fn,'نام را وارد کنید'); valid=false; } else clearError(fn);
  if(!ln.value.trim()) { showError(ln,'نام خانوادگی را وارد کنید'); valid=false; } else clearError(ln);
  const phoneClean = ph.value.replace(/[\s\-]/g,'');
  const emClean = em.value.replace(/[\s\-]/g,'');
  if(!phoneClean || !/^(\+98|0)?9\d{9}$/.test(phoneClean)) { showError(ph,'شماره موبایل معتبر وارد کنید'); valid=false; } else clearError(ph);
  if(!emClean || !/^(\+98|0)?9\d{9}$/.test(emClean)) { showError(em,'شماره اضطراری معتبر وارد کنید'); valid=false; } else clearError(em);
  if(!selectedJob) { const err=document.getElementById('jobError'); if(err){err.textContent='لطفاً یک موقعیت شغلی انتخاب کنید';err.classList.add('visible');} valid=false; }
  if(!resumeFile) { const err=document.getElementById('resumeError'); if(err){err.textContent='لطفاً رزومه خود را آپلود کنید';err.classList.add('visible');} valid=false; }
  if(!valid) return;
  
  formData.firstName = fn.value.trim();
  formData.lastName = ln.value.trim();
  formData.phone = phoneClean;
  formData.emergencyPhone = document.getElementById('emergencyPhone').value.replace(/[\s\-]/g,'');
  formData.children = document.getElementById('children').value;
  formData.education = document.getElementById('education').value.trim();
  formData.jobPosition = selectedJob;
  const job = (config.jobPositions||[]).find(j=>j.id===selectedJob);
  formData.jobTitle = job ? job.title : selectedJob;
  goToStep(2);
}

function showError(el, msg) { el.classList.add('error'); const err=el.parentElement.querySelector('.error-message'); if(err){err.textContent=msg;err.classList.add('visible');} }
function clearError(el) { el.classList.remove('error'); const err=el.parentElement.querySelector('.error-message'); if(err){err.textContent='';err.classList.remove('visible');} }

function handleResume(input) {
  const file = input.files[0];
  if(!file) return;
  const allowed = ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if(!allowed.includes(file.type)) { document.getElementById('resumeError').textContent='فرمت فایل باید PDF, DOC یا DOCX باشد'; document.getElementById('resumeError').classList.add('visible'); return; }
  if(file.size > 5*1024*1024) { document.getElementById('resumeError').textContent='حجم فایل نباید بیشتر از 5 مگابایت باشد'; document.getElementById('resumeError').classList.add('visible'); return; }
  resumeFile = file;
  document.getElementById('resumeError').classList.remove('visible');
  const area = document.getElementById('resumeUpload');
  area.classList.add('has-file');
  area.querySelector('.file-name').textContent = file.name;
  area.querySelector('.file-size').textContent = (file.size/1024).toFixed(1)+' KB';
}

function removeResume() { resumeFile=null; document.getElementById('resumeInput').value=''; document.getElementById('resumeUpload').classList.remove('has-file'); }

function handlePhoto(input) {
  const file = input.files[0];
  if(!file) return;
  photoFile = file;
  const reader = new FileReader();
  reader.onload = function(e) { const p=document.getElementById('photoPreview'); p.src=e.target.result; p.classList.add('has-photo'); };
  reader.readAsDataURL(file);
}

function formatNumber(input) {
  let val = input.value.replace(/[^0-9]/g,'');
  if(val) input.value = val.replace(/\B(?=(\d{3})+(?!\d))/g,',');
}

const generalQuestions = [
  'چرا مجموعه ما را برای کار انتخاب کرده‌اید؟',
  'در شلوغ‌ترین ساعات کاری چگونه استرس خود را مدیریت می‌کنید؟',
  'اگر مشتری از غذا یا خدمات ناراضی باشد، چه واکنشی نشان می‌دهید؟'
];

function renderQuestions() {
  const container = document.getElementById('questionsContainer');
  if(!container) return;
  let html = '<div class="section-title">سوالات عمومی مصاحبه</div>';
  generalQuestions.forEach((q,i) => {
    html += '<div class="form-group"><label>'+q+' <span class="required">*</span></label><textarea id="genQ'+i+'" rows="3" placeholder="پاسخ خود را بنویسید..."></textarea><span class="error-message"></span></div>';
  });
  if(selectedJob) {
    const job = (config.jobPositions||[]).find(j=>j.id===selectedJob);
    if(job && job.questions && job.questions.length) {
      html += '<div class="step-separator"></div><div class="section-title">سوالات تخصصی - '+job.title+'</div>';
      job.questions.forEach((q,i) => {
        html += '<div class="form-group"><label>'+q+' <span class="required">*</span></label><textarea id="specQ'+i+'" rows="3" placeholder="پاسخ خود را بنویسید..."></textarea><span class="error-message"></span></div>';
      });
    }
  }
  container.innerHTML = html;
}

function renderReview() {
  const el = document.getElementById('reviewContent');
  if(!el) return;
  
  const insuranceYes = document.getElementById('insuranceYes')?.checked;
  const insuranceNo = document.getElementById('insuranceNo')?.checked;
  const salaryAgree = document.getElementById('salaryAgree')?.checked;
  const disYes = document.getElementById('disYes')?.checked;
  
  let genAns = '';
  generalQuestions.forEach((q,i) => {
    const a = document.getElementById('genQ'+i)?.value||'';
    if(a) genAns += '<p><strong>'+q+'</strong><br>'+a+'</p>';
  });
  let specAns = '';
  if(selectedJob) {
    const job = (config.jobPositions||[]).find(j=>j.id===selectedJob);
    if(job && job.questions) {
      job.questions.forEach((q,i) => {
        const a = document.getElementById('specQ'+i)?.value||'';
        if(a) specAns += '<p><strong>'+q+'</strong><br>'+a+'</p>';
      });
    }
  }
  const benefits = [];
  document.querySelectorAll('#benefitsGroup input[type="checkbox"]:checked').forEach(cb => benefits.push(cb.value));
  
  formData.insurance = insuranceYes ? 'دارم' : insuranceNo ? 'ندارم' : '';
  formData.insuranceYears = document.getElementById('insuranceYears')?.value||'';
  formData.lastWorkplace = document.getElementById('lastWorkplace')?.value||'';
  formData.prevPosition = document.getElementById('prevPosition')?.value||'';
  formData.workDuration = document.getElementById('workDuration')?.value||'';
  formData.lastSalary = document.getElementById('lastSalary')?.value||'';
  formData.leaveReason = document.getElementById('leaveReason')?.value||'';
  formData.generalAnswers = genAns;
  formData.specialAnswers = specAns;
  formData.requestedSalary = document.getElementById('requestedSalary')?.value||'';
  formData.salaryAgreement = salaryAgree ? 'بله' : 'خیر';
  formData.benefits = benefits;
  formData.disease = disYes ? 'بله' : 'خیر';
  formData.allergies = document.getElementById('allergies')?.value||'';
  formData.bloodType = document.getElementById('bloodType')?.value||'';
  formData.refName = document.getElementById('refName')?.value||'';
  formData.refPhone = document.getElementById('refPhone')?.value||'';
  
  el.innerHTML = '<div class="review-section">'+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">'+
    '<div><strong>نام:</strong> '+formData.firstName+' '+formData.lastName+'</div>'+
    '<div><strong>تماس:</strong> '+formData.phone+'</div>'+
    '<div><strong>اضطراری:</strong> '+formData.emergencyPhone+'</div>'+
    '<div><strong>فرزندان:</strong> '+(formData.children||'-')+'</div>'+
    '<div><strong>تحصیلات:</strong> '+(formData.education||'-')+'</div>'+
    '<div><strong>سمت:</strong> '+formData.jobTitle+'</div></div>'+
    '<div style="border-top:1px solid #eee;padding-top:12px;margin-bottom:12px"><strong>سابقه شغلی:</strong>'+
    '<p>بیمه: '+formData.insurance+(formData.insuranceYears?' ('+formData.insuranceYears+' سال)':'')+'</p>'+
    '<p>آخرین محل: '+(formData.lastWorkplace||'-')+(formData.prevPosition?' - '+formData.prevPosition:'')+'</p>'+
    '<p>مدت: '+(formData.workDuration||'-')+' ماه | حقوق: '+(formData.lastSalary||'-')+' تومان</p>'+
    (formData.leaveReason?'<p>دلیل ترک: '+formData.leaveReason+'</p>':'')+'</div>'+
    (formData.requestedSalary?'<div style="border-top:1px solid #eee;padding-top:12px;margin-bottom:12px"><strong>حقوق درخواستی:</strong> '+formData.requestedSalary+' تومان | موافق وزارت کار: '+formData.salaryAgreement+'</div>':'')+
    (benefits.length?'<div style="padding-bottom:8px"><strong>تسهیلات:</strong> '+benefits.join('، ')+'</div>':'')+
    (formData.bloodType?'<div><strong>گروه خونی:</strong> '+formData.bloodType+'</div>':'')+
    (formData.allergies?'<div><strong>حساسیت:</strong> '+formData.allergies+'</div>':'')+
    '</div>';
}

async function submitForm() {
  if(!document.getElementById('commitment').checked) { alert('لطفاً تعهدات را مطالعه و تایید کنید'); return; }
  const btn = document.querySelector('.btn-success');
  btn.classList.add('loading'); btn.disabled = true;
  try {
    const payload = new FormData();
    if(resumeFile) payload.append('resume', resumeFile);
    if(photoFile) payload.append('photo', photoFile);
    payload.append('data', JSON.stringify(formData));
    const res = await fetch('/api/apply', { method: 'POST', body: payload });
    const result = await res.json();
    if(result.success) { document.getElementById('successModal').classList.add('active'); document.body.style.overflow='hidden'; }
    else { alert('خطا در ارسال فرم'); }
  } catch(e) { alert('خطا در ارتباط با سرور'); console.error(e); }
  btn.classList.remove('loading'); btn.disabled = false;
}

function closeModal() {
  document.getElementById('successModal').classList.remove('active');
  document.body.style.overflow = '';
  location.reload();
}

// Drag & drop for resume
document.addEventListener('DOMContentLoaded', function() {
  const area = document.getElementById('resumeUpload');
  if(area) {
    area.addEventListener('dragover', function(e) { e.preventDefault(); e.stopPropagation(); this.classList.add('dragover'); });
    area.addEventListener('dragleave', function(e) { e.preventDefault(); e.stopPropagation(); this.classList.remove('dragover'); });
    area.addEventListener('drop', function(e) {
      e.preventDefault(); e.stopPropagation(); this.classList.remove('dragover');
      if(e.dataTransfer.files.length>0) {
        const input = document.getElementById('resumeInput');
        input.files = e.dataTransfer.files;
        handleResume(input);
      }
    });
  }
  loadConfig();
});
