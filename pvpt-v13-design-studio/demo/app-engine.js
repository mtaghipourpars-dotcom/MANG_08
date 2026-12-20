/* PVPT connected-domain interaction layer.
   Public catalogue facts are sourced; all operational fixtures stay DEMO_SYNTHETIC.
   This browser prototype persists only in this browser, not in an enterprise database. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const DATA_CLASS={PUBLIC_VERIFIED:'مرجع عمومی',INTERNAL_VERIFIED:'داده داخلی تأییدشده',USER_APPROVED_ASSUMPTION:'فرض تأییدشده کاربر',DEMO_SYNTHETIC:'سناریوی ساختگی دمو',UNKNOWN:'نامشخص'};
const KEYS=['home','decisions','projects','portfolio','issues','solutions','risk','interventions','resources','memory','sources','design_studio'];
const LABELS_FA={home:'نمای مدیرعامل',decisions:'فرصت‌های تصمیم',projects:'پروژه، تعهد و تولید',portfolio:'سبد محصولات',issues:'مدیریت چالش',solutions:'راهکارها',risk:'نقشه ارزش و ریسک',interventions:'فرصت‌های مداخله',resources:'منابع و ظرفیت‌ها',memory:'حافظه تصمیم و نتایج',sources:'تنظیمات و منشأ داده',design_studio:'صفحه طراحی'};
const LABELS_EN={home:'CEO Cockpit',decisions:'Decision Queue',projects:'Projects & Commitments',portfolio:'Product Portfolio',issues:'Issues',solutions:'Solutions',risk:'Risk & Value Map',interventions:'Intervention Windows',resources:'Resources & Capacity',memory:'Knowledge & Memory',sources:'Settings & Data Provenance',design_studio:'Design Studio'};
let LABELS={...LABELS_FA};
const SUBS={
home:[['overview','نمای کلان'],['priority','تصمیم‌های ضروری']],
decisions:[['queue','صف تصمیم'],['cases','پرونده‌ها و گزینه‌ها'],['council','شورای مدیران'],['register','ثبت تصمیم']],
projects:[['projects','پروژه‌ها'],['wbs_economics','WBS، هزینه و تولید اقتصادی'],['commitments','تعهدات'],['milestones','نقاط عطف'],['chain','زنجیره تعهد'],['bom','BOM و Cell'],['routing','مسیر و فعالیت'],['orders','سفارش و اجرا']],
portfolio:[['families','خانواده‌های محصول'],['catalog','کاتالوگ محصول'],['wbs_economics','داشبورد سه‌گانه محصول (فیزیکی / هزینه / اقتصادی)'],['assignments','ارتباط محصول و پروژه']],
issues:[['overview','نمای کلان چالش‌ها'],['active','چالش‌های فعال و بحرانی'],['bottlenecks','گلوگاه‌های ۵M و مالی'],['register','ثبت چالش جدید']],
solutions:[['overview','نمای کلان راهکارها'],['pipeline','صف بررسی و تصویب'],['approved','مصوبات فعال'],['impact','ارزش حفاظت‌شده و کارایی'],['register','پیشنهاد راهکار جدید']],
risk:[['map','نقشه ارزش و ریسک'],['issues','ایشوها'],['impact','زنجیره اثر'],['conflicts','تعارض منابع'],['evidence','شواهد و یکپارچگی']],
interventions:[['windows','پنجره‌های مداخله'],['compare','مقایسه گزینه‌ها'],['simulate','آزمایش سناریو']],
resources:[['overview','نمای منابع'],['materials','متریال و قطعات'],['machines','ماشین‌آلات'],['labor','نیروی انسانی و مهارت'],['capacity','ظرفیت و بارگذاری'],['suppliers','تأمین‌کنندگان'],['cash','نقدینگی و محدودیت مالی']],
memory:[['decisions','حافظه تصمیم'],['outcomes','نتایج واقعی'],['lessons','درس‌آموخته‌ها'],['indicators','شاخص‌های مدیریتی'],['trend','روند ارزش در معرض ریسک']],
sources:[['readiness','آمادگی داده و تنظیمات (Theme & Language)'],['config','پیکربندی مدل و تم'],['provenance','منشأ داده و تأییدها'],['assumptions','فرضیات تأییدشده'],['registry','کاتالوگ منابع'],['access','نقش‌ها و دسترسی']],
design_studio:[['all','همه ۱۶ فیچر (گالری ارزیابی)'],['exec','لایه راهبردی و تصمیم'],['wbs','لایه محصول، WBS و تولید'],['ops','لایه چالش، ۵M و یادگیری'],['gov','لایه حاکمیت و RACI']]
};
const KEY='pvpt-interactive-workspace-v1';
const emptyLegacy={
 wbsRecords:[],wbsTrendSnapshots:[],
 issues:[],solutions:[],resources:[],projects:[],commitments:[],catalogResources:[],suppliers:[],sources:[],
 decisions:[],outcomes:[],lessons:[],assumptions:[],events:[]
};
const db={...structuredClone(emptyLegacy),selectedProject:'',selectedProduct:'',selectedScenario:'part',activeFilter:null};
const sections={legacy:null,cases:[],preferences:{}};
const revisions={legacy:0,cases:0,preferences:0};
const busySections=new Set();
let databaseReady=false;
function legacyModal() {return {evaluations:{},selected:{},decisions:[],actuals:[]};}
db.modal=legacyModal();

let catalog={families:[],products:[],assignments:[],projects:[],commitments:[],components:[],orders:[],operations:[],resources:[],suppliers:[],issues:[]};
let currentPage='home',currentView='overview';
let assignmentFamily=null;
let relationResourceId='';
let officialUrl='', seedProducts=[], seedFamilies=[], ceoProjects=[], ceoCommitments=[], ceoCashStages=[], ceoIssues=[], ceoDetailedIssues=[], ceoDetailedSolutions=[], scenarios={}, company1404Meta={}, company1404MacroPlan=[], company1404Groups=[], company1404DetailedUnits=[], company1404Busducts=[];
let reference, fixture;

function legacyValue() {
 return Object.fromEntries([...Object.keys(emptyLegacy),'modal'].map(key=>[key,db[key]]));
}
function hydrateLegacy(value) {
 for(const key of Object.keys(emptyLegacy)) db[key]=Array.isArray(value?.[key])?structuredClone(value[key]):[];
 if (!db.wbsRecords.length && typeof PVPT_WBS_REPOSITORY !== 'undefined') {
   db.wbsRecords = structuredClone(PVPT_WBS_REPOSITORY);
 }
 db.modal=value?.modal?{...legacyModal(),...structuredClone(value.modal)}:legacyModal();
 if(reference) window.pvptSetLegacyModal?.(reference.modal,db.modal);
}
function hydrateSection(section,value) {
 if(section==='legacy') {
   hydrateLegacy(value);
   if(reference) hydrateCatalog();
 } else if(section==='cases') {
   mang07Cases=Array.isArray(value)?structuredClone(value):[];
 } else {
   applyTheme(value?.theme||'light');
   applyLanguage(value?.lang||'fa');
 }
}
async function readDatabase(path) {
 const response=await fetch(path,{cache:'no-store'});
 if(!response.ok)throw Error('ارتباط با پایگاه داده برقرار نشد.');
 return response.json();
}
async function saveSection(section,value) {
 if(busySections.has(section)) throw Error('ثبت قبلی در دست انجام است.');
 busySections.add(section);
 try {
   const response=await fetch('/api/workspace/'+section,{
     method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:revisions[section],value})
   });
   const result=await response.json();
   if(response.status===409) {
     revisions[section]=result.revision;
     sections[section]=result.value;
     throw Error('نسخهٔ جدیدتری در پایگاه داده ثبت شده‌است. آن نسخه بارگذاری شد؛ ورودی را دوباره بررسی کنید.');
   }
   if(!response.ok) throw Error('ثبت در پایگاه داده انجام نشد.');
   revisions[section]=result.revision;
   sections[section]=result.value;
 } catch(error) {
   try {
     const latest=await readDatabase('/api/workspace');
     sections[section]=latest[section];
     revisions[section]=latest.revisions[section];
   } catch {}
   hydrateSection(section,sections[section]);
   rerender();
   throw error;
 } finally {
   busySections.delete(section);
 }
}
function canWrite(section) {
 if(databaseReady&&!busySections.has(section)) return true;
 notify('ثبت نشد',databaseReady?'ثبت قبلی در دست انجام است.':'پایگاه داده هنوز آماده نیست.');
 return false;
}
async function save() {
 await saveSection('legacy',legacyValue());
}
async function commitLegacy(title,detail,render=true) {
 try {
   await save();
   syncHomeKpis();
   if(render) rerender();
   if(title)notify(title,detail);
   return true;
 } catch(error) {
   notify('ثبت نشد',error.message);
   return false;
 }
}
function readOldStorage(key) {
 try {return window.localStorage.getItem(key);} catch {return null;}
}
function readOldJSON(key) {
 try {return JSON.parse(readOldStorage(key));} catch {return null;}
}
async function importLegacyStorage() {
 const oldLegacy=readOldJSON(KEY),oldCases=readOldJSON(mang07Key);
 const oldTheme=readOldStorage('pvpt_theme'),oldLanguage=readOldStorage('pvpt_lang');
 const oldPreferences={
   ...(['light','dark','factory'].includes(oldTheme)?{theme:oldTheme}:{}),
   ...(['fa','en'].includes(oldLanguage)?{lang:oldLanguage}:{})
 };
 const candidates=[
   ['legacy',oldLegacy&&Object.fromEntries(Object.keys(emptyLegacy).filter(key=>Array.isArray(oldLegacy[key])).map(key=>[key,oldLegacy[key]])),[KEY]],
   ['cases',Array.isArray(oldCases)?oldCases:null,[mang07Key]],
   ['preferences',Object.keys(oldPreferences).length?oldPreferences:null,['pvpt_theme','pvpt_lang']]
 ];
 for(const [section,value,keys] of candidates) if(value!==null&&revisions[section]===0) {
   try {
     await saveSection(section,value);
     for(const key of keys)try{window.localStorage.removeItem(key);}catch{}
   } catch(error) { notify('انتقال دادهٔ قبلی انجام نشد',error.message); }
 }
}
async function startDatabase() {
 // Catalogue and workspace are independent immutable reads.
 const [dataset,workspace]=await Promise.all([readDatabase('/api/catalog'),readDatabase('/api/workspace')]);
 ({reference,fixture}=dataset);
 ({officialUrl,seedProducts,seedFamilies,ceoProjects,ceoCommitments,ceoCashStages,ceoIssues,ceoDetailedIssues,ceoDetailedSolutions,scenarios,
   company1404Meta,company1404MacroPlan,company1404Groups,company1404DetailedUnits,company1404Busducts}=reference);
 Object.assign(revisions,workspace.revisions);
 for(const section of Object.keys(sections))sections[section]=workspace[section];
 await importLegacyStorage();
 for(const section of Object.keys(sections))hydrateSection(section,sections[section]);
 databaseReady=true;
 appOpenPage(currentPage,currentView);
 return true;
}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fa(v){return v===null||v===undefined||v===''?'—':Number(v).toLocaleString('fa-IR');}
function badge(text,kind='neutral'){return '<span class="app-badge '+kind+'">'+esc(text)+'</span>';}
function card(title,body,tag=''){return '<section class="app-card"><header class="app-card-head"><div><h3>'+title+'</h3></div>'+tag+'</header><div class="app-card-body">'+body+'</div></section>';}
function empty(title,desc,tag='DATA REQUIRED'){return '<div class="app-empty"><div class="app-empty-icon">⌁</div><strong>'+esc(title)+'</strong><p>'+esc(desc)+'</p>'+badge(tag,'warn')+'</div>';}
function table(headers,rows){return '<div class="app-table-wrap"><table class="app-table"><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+headers.length+'">'+empty('رکوردی برای نمایش وجود ندارد','پس از ورود داده معتبر یا ایجاد رکورد دمو، اطلاعات در این بخش ظاهر می‌شود.')+'</td></tr>')+'</tbody></table></div>';}
function button(label,action,kind='secondary',attrs=''){return '<button type="button" class="app-btn '+kind+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';}
function input(label,name,placeholder='',type='text',required=true){return '<label class="app-field"><span>'+label+'</span><input name="'+name+'" type="'+type+'" placeholder="'+placeholder+'" '+(required?'required':'')+'></label>';}
function select(label,name,options,required=true){return '<label class="app-field"><span>'+label+'</span><select name="'+name+'" '+(required?'required':'')+'>'+options.map(o=>'<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>').join('')+'</select></label>';}
function form(id,fields,submit='ثبت در پایگاه دادهٔ دمو'){return '<form class="app-form" data-form="'+id+'">'+fields.join('')+'<div class="app-form-actions"><button class="app-btn primary" type="submit">'+submit+'</button></div></form>';}

function filterBannerHtml(){
 const f=db.activeFilter;
 if(!f||(!f.context&&!f.project&&!f.family&&!f.status&&!f.scenario))return '';
 const tags=[];
 if(f.project)tags.push(badge('پروژه: '+f.project,'blue'));
 if(f.family){const fam=(catalog.families.find(x=>x.family_id===f.family)||{}).label_fa||f.family;tags.push(badge('خانواده محصول: '+fam,'blue'));}
 if(f.status)tags.push(badge('فیلتر وضعیت: '+f.status,'warn'));
 if(f.scenario)tags.push(badge('سناریو: '+(scenarios[f.scenario]?.id||f.scenario),'warn'));
 return '<div class="active-filter-banner"><div><strong>🔗 متصل به انتخاب شما در نمای مدیرعامل:</strong> <span>'+esc(f.context||'نمایش فیلترشده بر اساس انتخاب صفحه اصلی')+'</span> <span style="margin-right:8px">'+tags.join(' ')+'</span></div><div style="display:flex;gap:8px;align-items:center">'+button('نمایش همه رکوردها','clear-filter','secondary')+' '+button('بازگشت به صفحه اصلی ←','back-home','primary')+'</div></div>';
}

function frame(key,view,title,desc,content){
 const subs=SUBS[key]||[];
 return '<section class="app-page"><div class="app-page-title"><div><span class="app-eyebrow">PARS VALUE PROTECTION TOWER / '+esc(key.toUpperCase())+'</span><h1>'+esc(title||LABELS[key])+'</h1><p>'+esc(desc||'نمای عملیاتی متصل به مدل داده مشترک؛ وضعیت منشأ هر رکورد حفظ می‌شود.')+'</p></div><div class="app-page-state">'+badge('LOCAL DEMO','blue')+badge('منبع داخلی متصل نیست','warn')+'</div></div><nav class="app-subnav">'+subs.map(s=>'<button type="button" class="'+(s[0]===view?'active':'')+'" data-view="'+s[0]+'">'+s[1]+'</button>').join('')+'</nav>'+filterBannerHtml()+'<div class="app-page-content">'+content+'</div><footer class="app-page-footer">داده‌های عملیاتی واقعی PARS در این نسخه متصل نیستند. رکوردهای ایجادشده فقط در همین مرورگر ذخیره می‌شوند؛ تصمیم سازمانی یا ثبت ERP انجام نمی‌شود.</footer></section>';
}
function stat(label,value,detail,kind='blue'){return '<div class="app-stat '+kind+'"><span>'+label+'</span><strong>'+value+'</strong><small>'+detail+'</small></div>';}
function metrics(items){return '<div class="app-stats">'+items.join('')+'</div>';}
function provenance(r){return badge(DATA_CLASS[r.data_class]||'نامشخص',r.data_class==='PUBLIC_VERIFIED'?'good':r.data_class==='DEMO_SYNTHETIC'?'warn':'neutral');}

function filterProjectsList(list){
 const f=db.activeFilter;
 if(!f)return list;
 return list.filter(p=>{
   if(f.project && p.project_id!==f.project && p.legacy_id!==f.project)return false;
   if(f.family && p.family_id!==f.family)return false;
   if(f.status==='AT_RISK')return (p.var_billion||0)>=400 || p.status_code==='CRITICAL' || p.status_code==='HIGH_RISK';
   if(f.status==='CUSTOMER_AT_RISK')return Boolean(p.customer_at_risk);
   if(f.status==='CRITICAL')return p.status_code==='CRITICAL';
   if(f.status==='HIGH_RISK')return p.status_code==='HIGH_RISK';
   if(f.status==='ATTENTION')return p.status_code==='ATTENTION';
   if(f.status==='VAR_GT_1000')return (p.var_billion||0)>=1000;
   if(f.status==='VAR_500_1000')return (p.var_billion||0)>=500 && (p.var_billion||0)<1000;
   if(f.status==='VAR_100_500')return (p.var_billion||0)>=100 && (p.var_billion||0)<500;
   return true;
 });
}

function renderHomeIssuesAndSolutions() {
  const issuesList = db.issues && db.issues.length ? db.issues : ceoDetailedIssues;
  const solutionsList = db.solutions && db.solutions.length ? db.solutions : ceoDetailedSolutions;

  const issuesPanel = $('#homeIssuesListPanel');
  if (issuesPanel) {
    issuesPanel.innerHTML = table([
      'شناسه', 'پروژه', 'عنوان چالش', 'دسته ۵M', 'شدت', 'VaR (م.ت)', 'WIP Cost', 'PNR', 'عملیات'
    ], issuesList.slice(0, 4).map(x => [
      '<b>' + esc(x.id) + '</b>',
      '<b>' + esc(x.project_id) + '</b>',
      esc(x.title),
      badge(x.type_fa || x.type, 'neutral'),
      badge(x.severity === 'CRITICAL' ? 'بحرانی' : 'زیاد', x.severity === 'CRITICAL' ? 'bad' : 'warn'),
      fa(x.var_billion),
      fa(x.wip_cost_million) + ' م.ت/ماه',
      '<span style="color:#ed1c2e;font-weight:900">' + fa(x.days_to_pnr) + ' روز</span>',
      button('راهکار 💡', 'propose-solution-for-issue', 'primary', 'data-issue-id="' + esc(x.id) + '" data-project-id="' + esc(x.project_id) + '"')
    ]));
  }

  const solutionsPanel = $('#homeSolutionsListPanel');
  if (solutionsPanel) {
    solutionsPanel.innerHTML = table([
      'شناسه', 'پروژه', 'عنوان راهکار', 'هزینه (م.ت)', 'ارزش حفاظت‌شده', 'وضعیت', 'اقدام'
    ], solutionsList.slice(0, 4).map(x => [
      '<b>' + esc(x.id) + '</b>',
      '<b>' + esc(x.project_id) + '</b>',
      esc(x.title),
      fa(x.cost_million) + ' م.ت',
      '<span style="color:#169c59;font-weight:900">' + fa(x.protected_var_billion) + ' میلیارد</span>',
      badge(x.status_fa || x.status, x.status === 'APPROVED' ? 'good' : 'warn'),
      x.status === 'PROPOSED' || x.status === 'UNDER_REVIEW' ?
        button('تصویب ✓', 'approve-solution', 'primary', 'data-solution-id="' + esc(x.id) + '"') :
        badge('مصوب', 'good')
    ]));
  }

  const issuesBadge = $('#homeIssuesCountBadge');
  if (issuesBadge) issuesBadge.textContent = fa(issuesList.length);

  const solutionsBadge = $('#homeSolutionsCountBadge');
  if (solutionsBadge) solutionsBadge.textContent = fa(solutionsList.length);
}

function renderHomeProjects() {
  const tbody = $('#homeProjectsTbody');
  if (!tbody) return;
  const isEn = (currentLang === 'en');
  const filterTab = db.homeProjTab || 'all';

  let rowsHtml = '';
  if (filterTab === 'macro') {
    rowsHtml = company1404MacroPlan.map(r => {
      const name = (isEn ? r.product_en : r.product_fa) + (r.sub_fa ? ' — ' + (isEn ? r.sub_en : r.sub_fa) : '');
      const activeMonths = r.months.map((m, idx) => m !== '-' ? (isEn ? 'M' + (idx+1) : 'م' + (idx+1)) + ':' + m : '').filter(Boolean).join(' · ');
      return '<tr data-nav-page="projects" data-nav-view="commitments" data-filter-family="' + esc(r.family_id) + '" data-filter-context="' + esc(name) + '">'
        + '<td class="project-id">' + esc(r.code !== '—' ? r.code : (isEn ? 'Item ' + r.row : 'ردیف ' + r.row)) + '</td>'
        + '<td>' + esc(name) + '</td>'
        + '<td><span class="status" style="background:#e7f3fb;color:#1b628d;padding:2px 8px;border-radius:5px">' + esc(isEn ? r.annual_plan_en : r.annual_plan) + '</span></td>'
        + '<td style="white-space:normal;max-width:220px;font-size:9px">' + esc(activeMonths || '—') + '</td>'
        + '</tr>';
    }).join('');
  } else {
    const genRows = (filterTab === 'all' || filterTab === 'generators') ? company1404DetailedUnits.map(u => ({
      sortKey: u.need_date + '-1-' + String(u.row).padStart(2, '0'),
      filterProj: u.serial,
      family: u.family_id,
      col1: '❮ ' + esc(u.serial),
      col2: esc(isEn ? u.plant_en : u.plant_fa) + ' <small style="opacity:.7">(' + esc(isEn ? 'Unit ' + u.unit_no : 'واحد ' + u.unit_no) + ')</small>',
      col3: esc(isEn ? u.category_en : u.category_fa),
      col4: '<b style="color:#1664b0">' + esc(u.need_date) + '</b>',
      col5: u.note_fa !== '-' ? '<span class="status" style="background:#e5f6ed;color:#14754e;padding:2px 7px;border-radius:5px;white-space:normal">' + esc(isEn ? u.note_en : u.note_fa) + '</span>' : '<span style="opacity:.5">-</span>'
    })) : [];

    const bdRows = (filterTab === 'all' || filterTab === 'busduct') ? company1404Busducts.map(b => ({
      sortKey: b.delivery_date + '-2-' + String(b.row).padStart(2, '0'),
      filterProj: b.id,
      family: 'BUSDuct',
      col1: '❮ ' + esc(isEn ? 'Busduct #' + b.row : 'باسداکت ' + b.row),
      col2: esc(isEn ? b.plant_en : b.plant_fa),
      col3: esc(isEn ? b.type_en : b.type_fa),
      col4: '<b style="color:#6b1cb0">' + esc(b.delivery_date) + '</b>',
      col5: b.note_fa !== '-' ? esc(isEn ? b.note_en : b.note_fa) : '<span style="opacity:.5">-</span>'
    })) : [];

    const combined = [...genRows, ...bdRows].sort((a, b) => a.sortKey.localeCompare(b.sortKey));
    rowsHtml = combined.map(item =>
      '<tr data-nav-page="projects" data-nav-view="projects" data-filter-project="' + esc(item.filterProj) + '" data-filter-family="' + esc(item.family) + '" data-filter-context="' + esc((isEn ? '1404 Project: ' : 'پروژه سال ۱۴۰۴: ') + item.filterProj) + '">'
      + '<td class="project-id">' + item.col1 + '</td>'
      + '<td>' + item.col2 + '</td>'
      + '<td>' + item.col3 + '</td>'
      + '<td>' + item.col4 + '</td>'
      + '<td>' + item.col5 + '</td>'
      + '</tr>'
    ).join('');
  }
  tbody.innerHTML = rowsHtml;

  const ths = $$('#homePage .project-panel .project-table th');
  const headers = filterTab === 'macro'
    ? (isEn ? ['Code', 'Product / Service', 'Annual Plan', '1404 Monthly Schedule'] : ['کد / ردیف', 'شرح محصول / خدمت', 'برنامه سال', 'برنامه ماهانه ۱۴۰۴'])
    : (isEn ? ['Product Serial / ID', 'Power Plant & Unit', 'Product Type', 'Need / Delivery', 'Remarks'] : ['سریال / کد', 'نام نیروگاه / واحد', 'نوع محصول', 'تاریخ نیاز / تحویل', 'توضیحات']);
  if (ths.length) {
    ths.forEach((th, idx) => {
      if (idx < headers.length) {
        th.style.display = '';
        th.textContent = headers[idx];
      } else {
        th.style.display = 'none';
      }
    });
  }
}

function syncHomeKpis(){
 const decCount = 2 + (db.decisions?.length || 0);
 const decEl = $('#kpiDecisionCount');
 if(decEl) decEl.textContent = String(decCount);
 const badgeEl = $('#decisionPanelBadge');
 if(badgeEl) badgeEl.textContent = fa(decCount);
 const notifEl = $('#liveNotifBadge');
 if(notifEl) notifEl.textContent = String(3 + (db.issues?.length || (ceoDetailedIssues ? ceoDetailedIssues.length : 0)));
 renderHomeProjects();
 renderHomeIssuesAndSolutions();
}

function hydrateCatalog(){
 const d=fixture;
 catalog.families=d.product_families||seedFamilies;
 catalog.products=d.products||seedProducts;
 const baseAssign=d.project_product_assignments||d.assignments||[];
 const ceoAssign=ceoProjects.map((p,idx)=>({assignment_id:'ASN-CEO-'+(idx+1),project_id:p.project_id,product_id:p.product_id,family_id:p.family_id,data_class:'DEMO_SYNTHETIC'}));
 catalog.assignments=[...ceoAssign,...baseAssign];
 catalog.projects=[...(db.projects||[]),...ceoProjects,...(d.projects||[])];
 catalog.commitments=[...(db.commitments||[]),...ceoCommitments,...(d.commitments||[])];
 catalog.components=[...reference.components,...(d.components||[])];
 catalog.orders=[...reference.orders,...(d.production_orders||[])];
 catalog.operations=[...reference.operations,...(d.operations||[])];
 catalog.resources=[...(db.catalogResources||[]),...(d.resources||[]),...reference.moneyResources];
 catalog.suppliers=[...(db.suppliers||[]),...reference.suppliers,...(d.suppliers||[])];
 catalog.issues=[...ceoIssues,...(d.issues||[])];
 syncHomeKpis();
}

function viewHome(view){
 const publicCount=catalog.products.filter(p=>p.data_class==='PUBLIC_VERIFIED'||p.source_status==='PUBLIC_VERIFIED').length;
 if(view==='priority')return metrics([stat('پرونده تصمیم ثبت‌شده',fa(db.decisions.length),'محلی / دمو'),stat('فرصت‌های مداخله واقعی','—','INTERNAL SOURCE REQUIRED','orange'),stat('ارزش مالی در معرض ریسک','—','NOT YET QUANTIFIED','red')])+card('صف تصمیم‌های ضروری',db.decisions.length?table(['پرونده','گزینه','وضعیت','عملیات'],db.decisions.map((d,i)=>[esc(d.title),esc(d.optionName),badge(d.status||'ثبت محلی','warn'),button('مشاهده','open-memory','secondary','data-index="'+i+'"')])):empty('پرونده واقعی در دسترس نیست','برای تجربه تعامل می‌توانید از بخش «فرصت‌های تصمیم» یک سناریوی صریحاً ساختگی را بررسی کنید.','INTERNAL SOURCE REQUIRED'));
 return '<div class="app-home-hero"><div><span class="app-eyebrow">EXECUTIVE CONTROL / DATA-TRUTH FIRST</span><h1>سامانه حفاظت از ارزش پروژه‌ها و تعهدات</h1><p>از انحراف و محدودیت منابع تا گزینه شدنی، تصمیم انسانی و ثبت نتیجه.</p></div><div class="app-home-mark">PVPT<span>MISSION CONTROL</span></div></div><div class="source-ribbon app-source-strip"><strong>مرزبندی داده‌ها · وضعیت فعلی سامانه</strong><span>۶ خانواده محصول</span><span>'+fa(publicCount)+' محصول با مرجع عمومی</span><span class="warn">اتصال داده داخلی: برقرار نیست</span><span class="warn">ارزش مالی: محاسبه نشده</span></div>'+metrics([stat('خانواده محصول',fa(catalog.families.length),'طبقه‌بندی ثابت','blue'),stat('محصولات دارای مرجع عمومی',fa(publicCount),'کاتالوگ محصول','green'),stat('پرونده‌های محلی دمو',fa(db.decisions.length),'تصمیم انسانی لازم','purple'),stat('ارزش در معرض ریسک','—','NOT YET QUANTIFIED','red')])+'<div class="app-two-col">'+card('نقشه ارزش و ریسک',empty('ارزش مالی هنوز قابل محاسبه نیست','به issue، تعهد متأثر، مبنای محاسبه مالی، دوره و منبع تأییدشده نیاز است.','NOT YET QUANTIFIED'),badge('بدون داده مالی','warn'))+card('فرصت‌های مداخله',Object.keys(scenarios).map(k=>'<div class="app-list-row"><div><strong>'+esc(scenarios[k].title)+'</strong><p>'+esc(scenarios[k].need)+'</p>'+badge('DEMO_SYNTHETIC','warn')+'</div>'+button('ارزیابی','go-interventions','primary','data-scenario="'+k+'"')+'</div>').join(''))+'</div>'+card('سبد محصولات', '<div class="app-product-row">'+catalog.products.filter(p=>p.data_class==='PUBLIC_VERIFIED'||p.source_status==='PUBLIC_VERIFIED').map(p=>'<article class="app-product"><span>◈</span><strong>'+esc(p.name||p.model_code)+'</strong><small>'+esc((catalog.families.find(f=>f.family_id===p.family_id)||{}).label_fa||'کاتالوگ محصول')+'</small>'+provenance(p)+'</article>').join('')+'</div>'+button('مشاهده کاتالوگ کامل','go-portfolio','secondary'))+card('زنجیره عملیاتی و یادگیری','<div class="app-flow">'+['Issue / انحراف','تعهد و اثر','قید منابع','امکان‌پذیری','تصمیم انسانی','نتیجه واقعی','درس‌آموخته'].map((s,i)=>'<div class="app-flow-node"><b>0'+(i+1)+'</b><span>'+s+'</span></div>').join('')+'</div><p class="app-muted">نقشه مفهومی معماری است؛ وضعیت هر گام تا ورود داده معتبر، تأییدنشده باقی می‌ماند.</p>');
}


const PVPT_WBS_REPOSITORY = [{"wbs_id": "WBS-P1405-10", "project_id": "P-1405", "product_id": "P-THERM-001", "family_id": "THERMAL_GENERATORS", "wbs_name_fa": "ساخت پوسته و هسته استاتور ۳۲۵ مگاوات", "wbs_weight_pct": 25.0, "activity_id": "ACT-P1405-101", "activity_name_fa": "ماشین‌کاری پوسته و ورق‌چینی هسته استاتور", "component_id": "COMP-P1405-01-CORE", "component_name_fa": "پوسته و هسته لمینیت استاتور", "production_order_id": "PO-P1405-01", "order_status": "TECO", "has_evidence": true, "evidence_ref": "سند انبار + گواهی بازرسی ابعادی و مغناطیسی", "plan_progress_pct": 100.0, "bom_qty": 1, "routing_std_hours": 180, "routing_actual_hours": 175, "bom_plan_cost_m": 190.0, "routing_plan_cost_m": 70.0, "actual_cost_m": 252.0, "settled_after_teco": true, "contract_value_share_m": 600.0, "cash_milestone_m": 170.0, "delay_days": 0, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1405-20", "project_id": "P-1405", "product_id": "P-THERM-001", "family_id": "THERMAL_GENERATORS", "wbs_name_fa": "تأمین و مونتاژ شینه‌ها و قطعه بحرانی C-117", "wbs_weight_pct": 20.0, "activity_id": "ACT-P1405-102", "activity_name_fa": "سیم‌پیچی میله‌ای استاتور و عایق‌کاری VPI", "component_id": "COMP-P1405-02-WIND", "component_name_fa": "کویل‌های استاتور و قطعه C-117", "production_order_id": "PO-P1405-02", "order_status": "TECO", "has_evidence": true, "evidence_ref": "گواهی VPI + لاگ برق کوره پخت", "plan_progress_pct": 100.0, "bom_qty": 2, "routing_std_hours": 140, "routing_actual_hours": 148, "bom_plan_cost_m": 150.0, "routing_plan_cost_m": 60.0, "actual_cost_m": 218.0, "settled_after_teco": true, "contract_value_share_m": 480.0, "cash_milestone_m": 140.0, "delay_days": 4, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1405-30", "project_id": "P-1405", "product_id": "P-THERM-001", "family_id": "THERMAL_GENERATORS", "wbs_name_fa": "ساخت و ماشین‌کاری شفت و بدنه روتور", "wbs_weight_pct": 25.0, "activity_id": "ACT-P1405-103", "activity_name_fa": "شیارزنی و سیم‌پیچی روتور توربینی", "component_id": "COMP-P1405-03-ROTOR", "component_name_fa": "مجموعه روتور و رینگ‌های نگهدارنده", "production_order_id": "PO-P1405-03", "order_status": "PCNF", "has_evidence": false, "evidence_ref": "در حال سیم‌پیچی روتور (تأیید جزئی عملیات)", "plan_progress_pct": 85.0, "bom_qty": 1, "routing_std_hours": 210, "routing_actual_hours": 155, "bom_plan_cost_m": 210.0, "routing_plan_cost_m": 90.0, "actual_cost_m": 225.0, "settled_after_teco": false, "contract_value_share_m": 600.0, "cash_milestone_m": 170.0, "delay_days": 12, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1405-40", "project_id": "P-1405", "product_id": "P-THERM-001", "family_id": "THERMAL_GENERATORS", "wbs_name_fa": "سیستم تحریک، یاتاقان‌ها و خنک‌کاری هیدروژنی", "wbs_weight_pct": 15.0, "activity_id": "ACT-P1405-104", "activity_name_fa": "مونتاژ سیستم خنک‌کن و یاتاقان‌های پایه", "component_id": "COMP-P1405-04-COOL", "component_name_fa": "مجموعه مبدل حرارتی و سیستم تحریک", "production_order_id": "PO-P1405-04", "order_status": "CNF", "has_evidence": false, "evidence_ref": "تکمیل مونتاژ؛ در انتظار تست فشار هیدروژن", "plan_progress_pct": 90.0, "bom_qty": 1, "routing_std_hours": 95, "routing_actual_hours": 92, "bom_plan_cost_m": 115.0, "routing_plan_cost_m": 45.0, "actual_cost_m": 148.0, "settled_after_teco": false, "contract_value_share_m": 360.0, "cash_milestone_m": 100.0, "delay_days": 6, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1405-50", "project_id": "P-1405", "product_id": "P-THERM-001", "family_id": "THERMAL_GENERATORS", "wbs_name_fa": "آزمون نهایی کارخانه‌ای (FAT) و بالانس سرعت بالا", "wbs_weight_pct": 15.0, "activity_id": "ACT-P1405-105", "activity_name_fa": "تست اتصال کوتاه، مدار باز و بالانس دینامیکی", "component_id": "COMP-P1405-05-FAT", "component_name_fa": "ژنراتور نهایی تست‌شده ۳۲۵ مگاوات", "production_order_id": "PO-P1405-05", "order_status": "REL", "has_evidence": false, "evidence_ref": "در صف ایستگاه آزمون MACH-TEST-01", "plan_progress_pct": 40.0, "bom_qty": 1, "routing_std_hours": 80, "routing_actual_hours": 20, "bom_plan_cost_m": 35.0, "routing_plan_cost_m": 105.0, "actual_cost_m": 32.0, "settled_after_teco": false, "contract_value_share_m": 360.0, "cash_milestone_m": 100.0, "delay_days": 15, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1398-10", "project_id": "P-1398", "product_id": "P-IND-001", "family_id": "INDUSTRIAL_GENERATORS", "wbs_name_fa": "ساخت بدنه و استاتور ژنراتور صنعتی", "wbs_weight_pct": 40.0, "activity_id": "ACT-P1398-201", "activity_name_fa": "جوشکاری شاسی، ورق‌چینی و سیم‌پیچی استاتور", "component_id": "COMP-P1398-01-STAT", "component_name_fa": "مجموعه استاتور ژنراتور صنعتی", "production_order_id": "PO-P1398-01", "order_status": "TECO", "has_evidence": true, "evidence_ref": "سند انبار + گواهی کنترل کیفیت جوش", "plan_progress_pct": 100.0, "bom_qty": 1, "routing_std_hours": 130, "routing_actual_hours": 136, "bom_plan_cost_m": 175.0, "routing_plan_cost_m": 65.0, "actual_cost_m": 248.0, "settled_after_teco": true, "contract_value_share_m": 680.0, "cash_milestone_m": 200.0, "delay_days": 0, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1398-20", "project_id": "P-1398", "product_id": "P-IND-001", "family_id": "INDUSTRIAL_GENERATORS", "wbs_name_fa": "ساخت روتور قطب برجسته و سیستم تحریک", "wbs_weight_pct": 35.0, "activity_id": "ACT-P1398-202", "activity_name_fa": "مونتاژ قطب‌های روتور و بالانس کارگاهی", "component_id": "COMP-P1398-02-ROT", "component_name_fa": "روتور قطب برجسته و اکسایتر", "production_order_id": "PO-P1398-02", "order_status": "TECO", "has_evidence": true, "evidence_ref": "گواهی بالانس و تلمتری جرثقیل انتقال به تست", "plan_progress_pct": 100.0, "bom_qty": 1, "routing_std_hours": 110, "routing_actual_hours": 108, "bom_plan_cost_m": 145.0, "routing_plan_cost_m": 55.0, "actual_cost_m": 196.0, "settled_after_teco": true, "contract_value_share_m": 595.0, "cash_milestone_m": 175.0, "delay_days": 2, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1398-30", "project_id": "P-1398", "product_id": "P-IND-001", "family_id": "INDUSTRIAL_GENERATORS", "wbs_name_fa": "آزمون مشترک کارخانه‌ای (FAT) و تحویل", "wbs_weight_pct": 25.0, "activity_id": "ACT-P1398-203", "activity_name_fa": "تست بار کامل در ایستگاه آزمون مشترک", "component_id": "COMP-P1398-03-FAT", "component_name_fa": "ژنراتور صنعتی تست‌شده نهایی", "production_order_id": "PO-P1398-03", "order_status": "CNF", "has_evidence": false, "evidence_ref": "در انتظار رفع تعارض صف ایستگاه MACH-TEST-01", "plan_progress_pct": 85.0, "bom_qty": 1, "routing_std_hours": 65, "routing_actual_hours": 50, "bom_plan_cost_m": 30.0, "routing_plan_cost_m": 70.0, "actual_cost_m": 88.0, "settled_after_teco": false, "contract_value_share_m": 425.0, "cash_milestone_m": 125.0, "delay_days": 8, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1412-10", "project_id": "P-1412", "product_id": "P-WIND-001", "family_id": "WIND_TURBINES", "wbs_name_fa": "ساخت و اسمبلی شاسی ناسل و گیربکس ۲.۵ مگاوات", "wbs_weight_pct": 40.0, "activity_id": "ACT-P1412-301", "activity_name_fa": "مونتاژ شاسی اصلی ناسل، گیربکس و ترمز", "component_id": "COMP-P1412-01-NAC", "component_name_fa": "مجموعه ناسل و گیربکس MWT2.5", "production_order_id": "PO-P1412-01", "order_status": "TECO", "has_evidence": true, "evidence_ref": "تأیید مهندسی BOM و گزارش تست گیربکس", "plan_progress_pct": 100.0, "bom_qty": 1, "routing_std_hours": 120, "routing_actual_hours": 115, "bom_plan_cost_m": 165.0, "routing_plan_cost_m": 60.0, "actual_cost_m": 218.0, "settled_after_teco": true, "contract_value_share_m": 480.0, "cash_milestone_m": 120.0, "delay_days": 0, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1412-20", "project_id": "P-1412", "product_id": "P-WIND-001", "family_id": "WIND_TURBINES", "wbs_name_fa": "ساخت هاب روتور و سیستم تغییر زاویه پره (Pitch)", "wbs_weight_pct": 35.0, "activity_id": "ACT-P1412-302", "activity_name_fa": "اسمبلی هاب چدنی و عملگرهای Pitch", "component_id": "COMP-P1412-02-HUB", "component_name_fa": "مجموعه هاب و سیستم کنترل پره", "production_order_id": "PO-P1412-02", "order_status": "TECO", "has_evidence": false, "evidence_ref": "TECO فنی ثبت شده؛ منتظر تأییدیه بازرسی نهایی", "plan_progress_pct": 100.0, "bom_qty": 1, "routing_std_hours": 95, "routing_actual_hours": 104, "bom_plan_cost_m": 130.0, "routing_plan_cost_m": 45.0, "actual_cost_m": 188.0, "settled_after_teco": false, "contract_value_share_m": 420.0, "cash_milestone_m": 105.0, "delay_days": 5, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1412-30", "project_id": "P-1412", "product_id": "P-WIND-001", "family_id": "WIND_TURBINES", "wbs_name_fa": "ساخت ژنراتور بادی و تابلو مبدل قدرت", "wbs_weight_pct": 25.0, "activity_id": "ACT-P1412-303", "activity_name_fa": "سیم‌پیچی ژنراتور بادی و تست مبدل", "component_id": "COMP-P1412-03-GEN", "component_name_fa": "ژنراتور بادی ۲.۵ مگاوات و اینورتر", "production_order_id": "PO-P1412-03", "order_status": "PCNF", "has_evidence": false, "evidence_ref": "در حال مونتاژ نهایی تابلو قدرت", "plan_progress_pct": 75.0, "bom_qty": 1, "routing_std_hours": 75, "routing_actual_hours": 52, "bom_plan_cost_m": 95.0, "routing_plan_cost_m": 35.0, "actual_cost_m": 92.0, "settled_after_teco": false, "contract_value_share_m": 300.0, "cash_milestone_m": 75.0, "delay_days": 7, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1395-10", "project_id": "P-1395", "product_id": "P-THERM-002", "family_id": "THERMAL_GENERATORS", "wbs_name_fa": "ساخت استاتور و روتور ژنراتور MGG63-SA2", "wbs_weight_pct": 60.0, "activity_id": "ACT-P1395-401", "activity_name_fa": "تولید و مونتاژ هسته، کویل‌ها و روتور ۲۳۸ مگاوات", "component_id": "COMP-P1395-01-ASSY", "component_name_fa": "مجموعه اصلی استاتور و روتور MGG63", "production_order_id": "PO-P1395-01", "order_status": "TECO", "has_evidence": true, "evidence_ref": "گواهی کنترل کیفیت و لاگ کارگاهی", "plan_progress_pct": 100.0, "bom_qty": 1, "routing_std_hours": 240, "routing_actual_hours": 232, "bom_plan_cost_m": 220.0, "routing_plan_cost_m": 85.0, "actual_cost_m": 295.0, "settled_after_teco": true, "contract_value_share_m": 540.0, "cash_milestone_m": 190.0, "delay_days": 0, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1395-20", "project_id": "P-1395", "product_id": "P-THERM-002", "family_id": "THERMAL_GENERATORS", "wbs_name_fa": "آزمون FAT و آماده‌سازی حمل نیروگاهی", "wbs_weight_pct": 40.0, "activity_id": "ACT-P1395-402", "activity_name_fa": "تست نهایی و صدور گواهی تحویل کارفرما", "component_id": "COMP-P1395-02-FAT", "component_name_fa": "ژنراتور تکمیل‌شده آماده بارگیری", "production_order_id": "PO-P1395-02", "order_status": "TECO", "has_evidence": true, "evidence_ref": "صورت‌جلسه FAT و بارنامه خروج", "plan_progress_pct": 100.0, "bom_qty": 1, "routing_std_hours": 90, "routing_actual_hours": 88, "bom_plan_cost_m": 90.0, "routing_plan_cost_m": 40.0, "actual_cost_m": 126.0, "settled_after_teco": true, "contract_value_share_m": 360.0, "cash_milestone_m": 130.0, "delay_days": 0, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-P1401-10", "project_id": "P-1401", "product_id": "P-HYDRO-001", "family_id": "HYDRO_GENERATORS", "wbs_name_fa": "بازسازی و سیم‌پیچی ژنراتور برق‌آبی MGH61", "wbs_weight_pct": 100.0, "activity_id": "ACT-P1401-501", "activity_name_fa": "تعمیرات اساسی استاتور و تست عایقی", "component_id": "COMP-P1401-01-HYD", "component_name_fa": "مجموعه استاتور و قطب‌های برق‌آبی", "production_order_id": "PO-P1401-01", "order_status": "PCNF", "has_evidence": false, "evidence_ref": "تأخیر تخصیص نقدینگی خرید مس عایق", "plan_progress_pct": 70.0, "bom_qty": 1, "routing_std_hours": 150, "routing_actual_hours": 95, "bom_plan_cost_m": 140.0, "routing_plan_cost_m": 75.0, "actual_cost_m": 135.0, "settled_after_teco": false, "contract_value_share_m": 460.0, "cash_milestone_m": 150.0, "delay_days": 9, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-MOTOR-10", "project_id": "PRJ-MOTOR-01", "product_id": "P-MOTOR-001", "family_id": "MOTORS", "wbs_name_fa": "ساخت الکتروموتور کششی و صنعتی", "wbs_weight_pct": 100.0, "activity_id": "ACT-MOTOR-601", "activity_name_fa": "مونتاژ روتور قفس سنجابی و تست روتین", "component_id": "COMP-MOTOR-01-ASM", "component_name_fa": "مجموعه الکتروموتور صنعتی تکمیل‌شده", "production_order_id": "PO-MOTOR-01", "order_status": "TECO", "has_evidence": true, "evidence_ref": "گواهی تست روتین و تحویل انبار محصول", "plan_progress_pct": 100.0, "bom_qty": 4, "routing_std_hours": 80, "routing_actual_hours": 76, "bom_plan_cost_m": 85.0, "routing_plan_cost_m": 35.0, "actual_cost_m": 116.0, "settled_after_teco": true, "contract_value_share_m": 280.0, "cash_milestone_m": 100.0, "delay_days": 0, "data_class": "DEMO_SYNTHETIC"}, {"wbs_id": "WBS-BUSD-10", "project_id": "PRJ-BUSD-01", "product_id": "P-BUSD-001", "family_id": "BUSDuct", "wbs_name_fa": "ساخت و تست باس‌داکت فاز مجزا (IPBD)", "wbs_weight_pct": 100.0, "activity_id": "ACT-BUSD-701", "activity_name_fa": "جوشکاری آلومینیوم، عایق‌کاری و تست ولتاژ بالا", "component_id": "COMP-BUSD-01-IPBD", "component_name_fa": "مجموعه باس‌داکت نیروگاهی IPBD", "production_order_id": "PO-BUSD-01", "order_status": "TECO", "has_evidence": true, "evidence_ref": "گواهی تست HV و بارگیری", "plan_progress_pct": 100.0, "bom_qty": 1, "routing_std_hours": 70, "routing_actual_hours": 68, "bom_plan_cost_m": 95.0, "routing_plan_cost_m": 30.0, "actual_cost_m": 120.0, "settled_after_teco": true, "contract_value_share_m": 260.0, "cash_milestone_m": 90.0, "delay_days": 0, "data_class": "DEMO_SYNTHETIC"}];

function computeComponentRowMetrics(r) {
  const weight = Number(r.wbs_weight_pct) || 0;
  const planRate = Number(r.plan_progress_pct) || 0;
  const isTeco = (r.order_status === 'TECO');
  const rawTecoRate = isTeco ? 100.0 : (r.order_status === 'CNF' ? 90.0 : r.order_status === 'PCNF' ? 50.0 : 0.0);
  const governedPhysRate = (isTeco && r.has_evidence) ? 100.0 : (isTeco ? 0.0 : (r.order_status === 'CNF' ? 85.0 : r.order_status === 'PCNF' ? 45.0 : 0.0));
  const bomPlan = Number(r.bom_plan_cost_m) || 0;
  const rtgPlan = Number(r.routing_plan_cost_m) || 0;
  const planCost = bomPlan + rtgPlan;
  const allocatedPlanCost = planCost * (planRate / 100.0);
  const actualCost = (r.actual_cost_m !== null && r.actual_cost_m !== undefined && r.actual_cost_m !== '') ? Number(r.actual_cost_m) : null;
  const costPlanRate = planCost > 0 ? (allocatedPlanCost / planCost) * 100.0 : 0.0;
  const costActualRate = (planCost > 0 && actualCost !== null) ? (actualCost / planCost) * 100.0 : null;
  const costVariance = actualCost !== null ? (allocatedPlanCost - actualCost) : null;
  const contractVal = Number(r.contract_value_share_m) || 0;
  const cashStage = Number(r.cash_milestone_m) || 0;
  const delayDays = Number(r.delay_days) || 0;
  const carryingCost = cashStage * 0.36 * (delayDays / 365.0);
  const realizedEcon = contractVal * (governedPhysRate / 100.0);
  const netEcon = realizedEcon - (actualCost || 0) - carryingCost;
  return {
    weight, planRate, isTeco, rawTecoRate, governedPhysRate,
    bomPlan, rtgPlan, planCost, allocatedPlanCost, actualCost,
    costPlanRate, costActualRate, costVariance,
    contractVal, cashStage, delayDays, carryingCost, realizedEcon, netEcon
  };
}

function computeProjectWbsMetrics(projectId, familyFilter = '', productFilter = '') {
  const rows = (db.wbsRecords && db.wbsRecords.length ? db.wbsRecords : PVPT_WBS_REPOSITORY).filter(r => {
    if (projectId && r.project_id !== projectId) return false;
    if (familyFilter && r.family_id !== familyFilter) return false;
    if (productFilter && r.product_id !== productFilter) return false;
    return true;
  });

  const projectIds = [...new Set(rows.map(r => r.project_id))];
  const summaries = projectIds.map(pid => {
    const pRows = rows.filter(r => r.project_id === pid);
    const first = pRows[0] || {};
    const projMeta = ceoProjects.find(p => p.project_id === pid) || catalog.projects.find(p => p.project_id === pid) || {};
    const prodMeta = catalog.products.find(p => p.product_id === first.product_id) || {};
    const famMeta = catalog.families.find(f => f.family_id === first.family_id) || {};

    const totalWeight = pRows.reduce((s, r) => s + (Number(r.wbs_weight_pct) || 0), 0);
    const planPhysPct = pRows.reduce((s, r) => s + (Number(r.wbs_weight_pct) || 0) * ((Number(r.plan_progress_pct) || 0) / 100), 0);
    const actualTecoOnlyPct = pRows.reduce((s, r) => s + (r.order_status === 'TECO' ? (Number(r.wbs_weight_pct) || 0) : 0), 0);
    const actualGovernedPct = pRows.reduce((s, r) => {
      const m = computeComponentRowMetrics(r);
      return s + (m.weight * (m.governedPhysRate / 100));
    }, 0);
    const spi = planPhysPct > 0 ? (actualGovernedPct / planPhysPct) : 0;

    let totalPlanCost = 0;
    let allocatedPlanCost = 0;
    let actualCostKnown = 0;
    let settledTecoCost = 0;
    let missingActualCount = 0;
    let contractValueM = 0;
    let cashCarryingCostM = 0;
    let realizedEconomicValueM = 0;
    const warnings = [];

    if (Math.abs(totalWeight - 100) > 0.01) {
      warnings.push('مجموع وزن WBS برابر ' + fa(totalWeight) + '٪ است (باید ۱۰۰٪ باشد).');
    }

    for (const r of pRows) {
      const m = computeComponentRowMetrics(r);
      totalPlanCost += m.planCost;
      allocatedPlanCost += m.allocatedPlanCost;
      contractValueM += m.contractVal;
      cashCarryingCostM += m.carryingCost;
      realizedEconomicValueM += m.realizedEcon;
      if (m.actualCost === null) {
        missingActualCount++;
      } else {
        actualCostKnown += m.actualCost;
        if (m.isTeco) {
          settledTecoCost += m.actualCost;
          if (!r.settled_after_teco) warnings.push('سفارش ' + r.production_order_id + ' دارای TECO است اما تسویه هزینه نهایی نشده است.');
        }
      }
      if (m.isTeco && !r.has_evidence) {
        warnings.push('سفارش ' + r.production_order_id + ' بدون شاهد کارگاهی/کیفی TECO شده است (پیشرفت کاغذی).');
      }
    }

    const costPlanPct = totalPlanCost > 0 ? (allocatedPlanCost / totalPlanCost) * 100 : 0;
    const costActualPct = (totalPlanCost > 0 && missingActualCount === 0) ? (actualCostKnown / totalPlanCost) * 100 : null;
    const costVariance = missingActualCount === 0 ? (allocatedPlanCost - actualCostKnown) : null;
    const cpi = (actualCostKnown > 0 && missingActualCount === 0) ? (allocatedPlanCost / actualCostKnown) : null;
    const netEconomicValueM = realizedEconomicValueM - actualCostKnown - cashCarryingCostM;

    return {
      project_id: pid,
      project_name: projMeta.project_name || pid,
      family_id: first.family_id,
      family_label: famMeta.label_fa || first.family_id,
      product_id: first.product_id,
      product_label: prodMeta.model_code || prodMeta.name || first.product_id,
      rows: pRows,
      planPhysPct,
      actualTecoOnlyPct,
      actualGovernedPct,
      spi,
      totalPlanCost,
      allocatedPlanCost,
      actualCostKnown,
      settledTecoCost,
      costPlanPct,
      costActualPct,
      costVariance,
      cpi,
      contractValueM,
      cashCarryingCostM,
      realizedEconomicValueM,
      netEconomicValueM,
      warnings
    };
  });

  return { rows, summaries };
}


const PVPT_ORDER_FLOW = ['CREATED', 'REL', 'PCNF', 'CNF', 'TECO'];
const PVPT_PRED_MAP = {
  'PO-P1405-01': null,
  'PO-P1405-02': 'PO-P1405-01',
  'PO-P1405-03': 'PO-P1405-02',
  'PO-P1405-04': 'PO-P1405-02',
  'PO-P1405-05': 'PO-P1405-03',
  'PO-P1398-01': null,
  'PO-P1398-02': 'PO-P1398-01',
  'PO-P1398-03': 'PO-P1398-02',
  'PO-P1412-01': null,
  'PO-P1412-02': 'PO-P1412-01',
  'PO-P1412-03': 'PO-P1412-02',
  'PO-P1395-01': null,
  'PO-P1395-02': 'PO-P1395-01',
  'PO-P1401-01': null,
  'PO-MOTOR-01': null,
  'PO-BUSD-01': null
};

function getWbsListState() {
  if (!Array.isArray(db.wbsRecords) || !db.wbsRecords.length) {
    db.wbsRecords = structuredClone(PVPT_WBS_REPOSITORY);
  }
  db.wbsRecords.forEach(r => {
    if (r.predecessor_order_id === undefined && Object.hasOwn(PVPT_PRED_MAP, r.production_order_id)) {
      r.predecessor_order_id = PVPT_PRED_MAP[r.production_order_id];
    }
  });
  return db.wbsRecords;
}

function recordWbsTrendSnapshot(reasonLabel = 'به‌روزرسانی وضعیت') {
  const { summaries } = computeProjectWbsMetrics('', '', '');
  const avgPlanPhys = summaries.length ? summaries.reduce((s, x) => s + x.planPhysPct, 0) / summaries.length : 0;
  const avgActPhys = summaries.length ? summaries.reduce((s, x) => s + x.actualGovernedPct, 0) / summaries.length : 0;
  const sumPlanCost = summaries.reduce((s, x) => s + x.totalPlanCost, 0);
  const sumActualCost = summaries.reduce((s, x) => s + x.actualCostKnown, 0);
  const costActPct = sumPlanCost > 0 ? (sumActualCost / sumPlanCost) * 100 : 0;
  const sumNetEcon = summaries.reduce((s, x) => s + x.netEconomicValueM, 0);
  db.wbsTrendSnapshots = Array.isArray(db.wbsTrendSnapshots) ? db.wbsTrendSnapshots : [];
  db.wbsTrendSnapshots.unshift({
    id: 'TRD-' + Date.now(),
    at: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    reason: reasonLabel,
    planPhysPct: Number(avgPlanPhys.toFixed(1)),
    actualPhysPct: Number(avgActPhys.toFixed(1)),
    costActualPct: Number(costActPct.toFixed(1)),
    netEconomicM: Math.round(sumNetEcon),
    data_class: 'DEMO_SYNTHETIC'
  });
  if (db.wbsTrendSnapshots.length > 20) db.wbsTrendSnapshots.length = 20;
}

function advanceWbsOrderState(list, rec, nextStatus, verifyEv = true) {
  const curIdx = PVPT_ORDER_FLOW.indexOf(rec.order_status || 'CREATED');
  const nxtIdx = PVPT_ORDER_FLOW.indexOf(nextStatus);
  if (nxtIdx < 0) throw Error('وضعیت سفارش نامعتبر است.');
  if (nxtIdx < curIdx) throw Error('بازگشت وضعیت سفارش از ' + rec.order_status + ' به ' + nextStatus + ' مجاز نیست.');
  const predId = rec.predecessor_order_id ?? PVPT_PRED_MAP[rec.production_order_id];
  if (predId && ['CNF', 'TECO'].includes(nextStatus)) {
    const pred = list.find(x => x.production_order_id === predId);
    if (pred && pred.order_status !== 'TECO') {
      throw Error('سفارش پیش‌نیاز ' + predId + ' هنوز TECO نشده است (وضعیت فعلی: ' + pred.order_status + ').');
    }
  }
  rec.order_status = nextStatus;
  const planCost = (Number(rec.bom_plan_cost_m) || 0) + (Number(rec.routing_plan_cost_m) || 0);
  if (nextStatus === 'PCNF') {
    rec.plan_progress_pct = Math.max(Number(rec.plan_progress_pct) || 0, 50);
    if (!rec.actual_cost_m) rec.actual_cost_m = Math.round(planCost * 0.5);
  } else if (nextStatus === 'CNF') {
    rec.plan_progress_pct = Math.max(Number(rec.plan_progress_pct) || 0, 85);
    if (!rec.actual_cost_m) rec.actual_cost_m = Math.round(planCost * 0.85);
  } else if (nextStatus === 'TECO') {
    rec.plan_progress_pct = 100;
    rec.has_evidence = Boolean(verifyEv);
    rec.settled_after_teco = Boolean(verifyEv);
    if (!rec.actual_cost_m || rec.actual_cost_m < planCost * 0.5) {
      rec.actual_cost_m = Math.round(planCost * 0.98);
    }
  }
}

function renderWbsThreeDashboards(contextFilter = {}) {
  const f = db.activeFilter || {};
  const selectedProj = db.wbsSelectedProject || f.project || contextFilter.project || '';
  const selectedFam = db.wbsSelectedFamily || f.family || contextFilter.family || '';
  const selectedProd = db.wbsSelectedProduct || contextFilter.product || '';

  const allRepo = getWbsListState();
  const projOptions = [['', 'همه پروژه‌ها (' + fa([...new Set(allRepo.map(r => r.project_id))].length) + ' پروژه · ' + fa(allRepo.length) + ' کامپوننت)'], ...[...new Set(allRepo.map(r => r.project_id))].map(pid => [pid, pid])];
  const famOptions = [['', 'همه خانواده‌های ۶گانه محصول'], ...catalog.families.map(fm => [fm.family_id, fm.label_fa])];
  const prodOptions = [['', 'همه مدل‌های محصول'], ...catalog.products.map(pr => [pr.product_id, (pr.model_code || pr.name || pr.product_id)])];

  const { rows, summaries } = computeProjectWbsMetrics(selectedProj, selectedFam, selectedProd);

  const avgPlanPhys = summaries.length ? summaries.reduce((s, x) => s + x.planPhysPct, 0) / summaries.length : 0;
  const avgActPhys = summaries.length ? summaries.reduce((s, x) => s + x.actualGovernedPct, 0) / summaries.length : 0;
  const sumPlanCost = summaries.reduce((s, x) => s + x.totalPlanCost, 0);
  const sumActualCost = summaries.reduce((s, x) => s + x.actualCostKnown, 0);
  const sumSettledTeco = summaries.reduce((s, x) => s + x.settledTecoCost, 0);
  const sumRealizedEcon = summaries.reduce((s, x) => s + x.realizedEconomicValueM, 0);
  const sumNetEcon = summaries.reduce((s, x) => s + x.netEconomicValueM, 0);
  const sumCarryingCost = summaries.reduce((s, x) => s + x.cashCarryingCostM, 0);

  const filterBar = '<div class="app-filter-row" style="margin-bottom:12px">'
    + select('فیلتر خانواده محصول (۶ خانواده رسمی)', 'wbsSelectedFamily', famOptions, false).replace('value="' + esc(selectedFam) + '"', 'value="' + esc(selectedFam) + '" selected')
    + select('فیلتر مدل محصول (Product)', 'wbsSelectedProduct', prodOptions, false).replace('value="' + esc(selectedProd) + '"', 'value="' + esc(selectedProd) + '" selected')
    + select('فیلتر پروژه (Project)', 'wbsSelectedProject', projOptions, false).replace('value="' + esc(selectedProj) + '"', 'value="' + esc(selectedProj) + '" selected')
    + '</div>';

  const threeDashboardsHtml = '<div class="pvpt-wizard-grid">'
    + '<div class="pvpt-wizard-step step-1">'
    + '<h4>داشبورد ۱ · پیشرفت فیزیکی (Physical Plan / Actual)</h4>'
    + '<p style="margin:0;font-size:11px">پیشرفت برنامه‌ای (Plan): <b>' + avgPlanPhys.toFixed(1) + '٪</b></p>'
    + '<p style="margin:0;font-size:11px">پیشرفت واقعی معتبر (TECO + شاهد): <b style="color:#1664b0">' + avgActPhys.toFixed(1) + '٪</b></p>'
    + '<p style="margin:0;font-size:10px;color:#64748b">مبنا: وزن کامپوننت‌های WBS (' + fa(rows.length) + ' کامپوننت) × وضعیت TECO و تأیید کارگاهی.</p>'
    + '</div>'
    + '<div class="pvpt-wizard-step step-2">'
    + '<h4>داشبورد ۲ · پیشرفت هزینه‌ای (Cost-Based BOM & Routing)</h4>'
    + '<p style="margin:0;font-size:11px">بودجه کل BOM + Routing (Plan): <b>' + fa(Math.round(sumPlanCost)) + ' م.ت</b></p>'
    + '<p style="margin:0;font-size:11px">هزینه واقعی ثبت‌شده / TECO: <b style="color:#d94e1f">' + fa(Math.round(sumActualCost)) + ' م.ت</b> (تسویه‌شده TECO: ' + fa(Math.round(sumSettledTeco)) + ' م.ت)</p>'
    + '<p style="margin:0;font-size:10px;color:#64748b">مبنا: مقایسه هزینه برنامه‌ای BOM+Routing با هزینه واقعی پس از TECO.</p>'
    + '</div>'
    + '<div class="pvpt-wizard-step step-3">'
    + '<h4>داشبورد ۳ · تولید اقتصادی پروژه (Economic Production)</h4>'
    + '<p style="margin:0;font-size:11px">ارزش اقتصادی محقق‌شده: <b style="color:#169c59">' + fa(Math.round(sumRealizedEcon)) + ' م.ت</b></p>'
    + '<p style="margin:0;font-size:11px">خالص موقعیت اقتصادی (پس از هزینه و خواب سرمایه): <b>' + fa(Math.round(sumNetEcon)) + ' م.ت</b></p>'
    + '<p style="margin:0;font-size:10px;color:#64748b">هزینه خواب سرمایه/تأخیر وصول (۳۶٪): ' + fa(Math.round(sumCarryingCost)) + ' م.ت</p>'
    + '</div>'
    + '</div>';

  const summaryTable = card('مقایسه تجمیعی پروژه‌ها در سه داشبورد هم‌زمان (DEMO_SYNTHETIC)', table(
    ['پروژه','خانواده / محصول','فیزیکی Plan / Actual (TECO+شاهد)','صرفاً TECO','SPI','هزینه Plan / Actual (م.ت)','انحراف هزینه (CV)','CPI','ارزش اقتصادی محقق / خالص (م.ت)','هشدارهای حاکمیتی'],
    summaries.map(s => [
      '<b>' + esc(s.project_id) + '</b><small style="display:block;color:#64748b">' + esc(s.project_name) + '</small>',
      esc(s.family_label) + '<br><code>' + esc(s.product_label) + '</code>',
      '<b>' + s.planPhysPct.toFixed(1) + '٪</b> / <b style="color:#1664b0">' + s.actualGovernedPct.toFixed(1) + '٪</b>',
      s.actualTecoOnlyPct.toFixed(1) + '٪',
      badge(s.spi.toFixed(2), s.spi >= 0.95 ? 'good' : s.spi >= 0.7 ? 'warn' : 'bad'),
      fa(Math.round(s.totalPlanCost)) + ' / ' + fa(Math.round(s.actualCostKnown)) + '<small style="display:block;color:#64748b">نرخ: ' + s.costPlanPct.toFixed(0) + '٪ / ' + (s.costActualPct !== null ? s.costActualPct.toFixed(0) + '٪' : '—') + '</small>',
      s.costVariance !== null ? badge((s.costVariance >= 0 ? '+' : '') + fa(Math.round(s.costVariance)), s.costVariance >= 0 ? 'good' : 'bad') : '—',
      s.cpi !== null ? badge(s.cpi.toFixed(2), s.cpi >= 1.0 ? 'good' : 'bad') : '—',
      fa(Math.round(s.realizedEconomicValueM)) + ' / <b>' + fa(Math.round(s.netEconomicValueM)) + '</b>',
      s.warnings.length ? s.warnings.map(w => '<div style="color:#c41224;font-size:9.5px">⚠️ ' + esc(w) + '</div>').join('') : badge('بدون انحراف ✓', 'good')
    ])
  ));

  const detailTable = card('ساختار سلسله‌مراتبی ' + fa(rows.length) + ' کامپوننت: WBS ← Activity ← Component ← Production Order (BOM & Routing)', table(
    ['پروژه','گره WBS (وزن)','Activity & Routing (ساعت)','Component / Cell','Production Order','وضعیت و شاهد','پیشرفت فیزیکی Plan / Actual','هزینه Plan / Actual (م.ت)','نرخ پیشرفت هزینه Plan / Actual','تولید اقتصادی کامپوننت (محقق / خالص)','عملیات (تست TECO)'],
    rows.map((r) => {
      const m = computeComponentRowMetrics(r);
      const repoIdx = allRepo.indexOf(r);
      return [
        '<b>' + esc(r.project_id) + '</b>',
        '<code>' + esc(r.wbs_id) + '</code> (' + fa(r.wbs_weight_pct) + '٪)<small style="display:block;color:#64748b">' + esc(r.wbs_name_fa) + '</small>',
        esc(r.activity_name_fa) + '<small style="display:block;color:#64748b">' + esc(r.activity_id) + ' · Rtg: ' + fa(r.routing_actual_hours || 0) + '/' + fa(r.routing_std_hours || 0) + 'h</small>',
        esc(r.component_name_fa) + '<small style="display:block;color:#64748b"><code>' + esc(r.component_id) + '</code> (Qty: ' + fa(r.bom_qty || 1) + ')</small>',
        '<code>' + esc(r.production_order_id) + '</code>',
        badge(r.order_status, m.isTeco ? 'good' : r.order_status === 'CNF' || r.order_status === 'PCNF' ? 'warn' : 'neutral') + '<div style="margin-top:3px">' + (r.has_evidence ? badge('شاهد ✓', 'good') : badge('بی‌شاهد', 'warn')) + '</div>',
        fa(m.planRate) + '٪ / <b>' + fa(m.governedPhysRate) + '٪</b>',
        fa(Math.round(m.planCost)) + ' / <b>' + (m.actualCost !== null ? fa(Math.round(m.actualCost)) : '—') + '</b><small style="display:block;color:#64748b">BOM:' + fa(m.bomPlan) + '+Rtg:' + fa(m.rtgPlan) + '</small>',
        m.costPlanRate.toFixed(0) + '٪ / <b>' + (m.costActualRate !== null ? m.costActualRate.toFixed(0) + '٪' : '—') + '</b>',
        fa(Math.round(m.realizedEcon)) + ' / <b>' + fa(Math.round(m.netEcon)) + '</b><small style="display:block;color:#64748b">ارزش سهم: ' + fa(Math.round(m.contractVal)) + '</small>',
        (function(){
          const curIdx = PVPT_ORDER_FLOW.indexOf(r.order_status || 'CREATED');
          const nextSt = PVPT_ORDER_FLOW[Math.min(curIdx + 1, PVPT_ORDER_FLOW.length - 1)];
          if (!m.isTeco) {
            return '<div style="display:flex;flex-direction:column;gap:4px">'
              + (nextSt !== 'TECO' ? button('گام بعد: ' + nextSt, 'wbs-next-order', 'secondary', 'data-wbs-index="' + repoIdx + '" data-next-status="' + nextSt + '"') : '')
              + button('ثبت TECO + شاهد ✓', 'wbs-teco-order', 'primary', 'data-wbs-index="' + repoIdx + '"')
              + '</div>';
          }
          return !r.has_evidence
            ? button('تأیید شاهد ✓', 'wbs-verify-evidence', 'secondary', 'data-wbs-index="' + repoIdx + '"')
            : badge('TECO نهایی ✓', 'good');
        })()
      ];
    })
  ));

  const snaps = Array.isArray(db.wbsTrendSnapshots) ? db.wbsTrendSnapshots : [];
  const trendCard = snaps.length ? card('روند تغییرات ثبت‌شده پیشرفت فیزیکی، هزینه‌ای و تولید اقتصادی (ذخیره‌شده در دیتابیس)', table(
    ['زمان ثبت','رویداد / تغییر سفارش','پیشرفت فیزیکی Plan / Actual','نرخ هزینه Actual','خالص تولید اقتصادی (م.ت)','منشأ'],
    snaps.map(sp => [
      esc(sp.at),
      '<b>' + esc(sp.reason) + '</b>',
      fa(sp.planPhysPct) + '٪ / <b style="color:#1664b0">' + fa(sp.actualPhysPct) + '٪</b>',
      '<b>' + fa(sp.costActualPct) + '٪</b>',
      '<b>' + fa(sp.netEconomicM) + '</b>',
      badge('DEMO_SYNTHETIC', 'warn')
    ])
  )) : card('روند پیشرفت فیزیکی و هزینه‌ای (Trend)', '<p class="app-muted">با تغییر وضعیت سفارش‌ها (REL → PCNF → CNF → TECO) یا تأیید شاهد کارگاهی، نقاط روند به‌صورت خودکار ثبت و در دیتابیس ذخیره می‌شوند.</p>');

  return '<div class="app-notice warn"><strong>محیط آزمایشی معماری WBS و تولید اقتصادی (' + fa(allRepo.length) + ' کامپوننت · متصل به دیتابیس workspace):</strong> تغییر وضعیت سفارش‌ها، تأیید شواهد و ثبت روند در پایگاه داده برنامه ذخیره می‌شوند.</div>'
    + filterBar
    + threeDashboardsHtml
    + summaryTable
    + detailTable
    + trendCard;
}

function viewPortfolio(view){
 const f=db.activeFilter;
 const activeFam=f?.family||'';
 if(view==='families')return card('شش خانواده رسمی مدل محصول (متصل به پروژه‌های ۱۴۰۴ شرکت)', '<div class="app-family-grid">'+catalog.families.sort((a,b)=>(a.display_order||0)-(b.display_order||0)).map(fam=>{
   const relatedUnits=company1404DetailedUnits.filter(u=>u.family_id===fam.family_id);
   const relatedBds=fam.family_id==='BUSDuct'?company1404Busducts:[];
   const windCount=fam.family_id==='WIND_TURBINES'?10:0;
   const total1404=relatedUnits.length+relatedBds.length+windCount;
   return '<button class="app-family" data-action="family-filter" data-family="'+esc(fam.family_id)+'"><span>◈</span><strong>'+esc(fam.label_fa)+'</strong><small>'+esc(fam.family_id)+'</small>'+provenance(fam)+(total1404?badge('برنامه ۱۴۰۴: '+fa(total1404)+' واحد','blue'):badge('بدون واحد ثبت‌شده در جدول ۱۴۰۴','neutral'))+'</button>';
 }).join('')+'</div>');
 if(view==='wbs_economics') return renderWbsThreeDashboards({ family: activeFam });
 if(view==='assignments'){
   const family=assignmentFamily??activeFam;
   const list=family?catalog.assignments.filter(a=>a.family_id===family||(catalog.products.find(p=>p.product_id===a.product_id)||{}).family_id===family):catalog.assignments;
   const units1404=family?company1404DetailedUnits.filter(u=>u.family_id===family):company1404DetailedUnits;
   const familySelect=select('فیلتر خانواده','assignmentFamily',[['','همه خانواده‌ها'],...catalog.families.map(fm=>[fm.family_id,fm.label_fa])],false);
   return card('ارتباط محصول و پروژه‌های سال ۱۴۰۴ شرکت','<div class="app-filter-row">'+familySelect.replace('value="'+esc(family)+'"','value="'+esc(family)+'" selected')+'</div>'+table(['سریال محصول','نوع ژنراتور','نام نیروگاه','واحد داخلی','تاریخ نیاز کارفرما','توضیحات','عملیات'],units1404.map(u=>[
     '<code>'+esc(u.serial)+'</code>',
     esc(u.category_fa),
     '<b>'+esc(u.plant_fa)+'</b>',
     esc(u.unit_no),
     badge(u.need_date,'blue'),
     esc(u.note_fa),
     button('زنجیره تعهد','filter-project','secondary','data-project="'+esc(u.serial)+'"')
   ])))+card('ارتباط محصول و پروژه (مدل پایه دمو)',(list.length?table(['شناسه ارتباط','محصول','پروژه','خانواده','منشأ','عملیات'],list.map(a=>{
     const prod=catalog.products.find(p=>p.product_id===a.product_id)||{};
     const famLabel=(catalog.families.find(fm=>fm.family_id===(a.family_id||prod.family_id))||{}).label_fa||(a.family_id||prod.family_id||'—');
     return [esc(a.assignment_id||'—'),esc(prod.name||prod.model_code||a.product_id),esc(a.project_id||'UNKNOWN'),esc(famLabel),provenance(a),a.project_id&&a.project_id.startsWith('P-')?button('مشاهده پروژه','filter-project','secondary','data-project="'+esc(a.project_id)+'"'):'—'];
   })):empty('هیچ ارتباط محصول–پروژه تأییدشده‌ای در دسترس نیست','عضویت محصول در کاتالوگ، وجود پروژه یا تخصیص محصول به پروژه را ثابت نمی‌کند.','INTERNAL SOURCE REQUIRED')));
 }
 const familyOptions=[['','همه خانواده‌ها'],...catalog.families.map(fm=>[fm.family_id,fm.label_fa])];
 const initialProducts=activeFam?catalog.products.filter(p=>p.family_id===activeFam):catalog.products;
 const related1404Units=activeFam?company1404DetailedUnits.filter(u=>u.family_id===activeFam):company1404DetailedUnits;
 const related1404Bds=(!activeFam||activeFam==='BUSDuct')?company1404Busducts:[];
 return card('کاتالوگ محصول و فیلترهای تعاملی','<div class="app-filter-row">'+input('جست‌وجوی مدل یا نام','productSearch','نام یا کد مدل', 'search',false)+select('خانواده محصول','family',familyOptions,false).replace('value="'+esc(activeFam)+'"','value="'+esc(activeFam)+'" selected')+select('منشأ داده','dataClass',[['','همه طبقات'],['PUBLIC_VERIFIED','مرجع عمومی'],['DEMO_SYNTHETIC','دموی ساختگی'],['UNKNOWN','نامشخص']],false)+'</div><div id="product-results">'+productGrid(initialProducts)+'</div><p class="app-muted">مرجع عمومی: <a href="'+officialUrl+'" target="_blank" rel="noopener">کاتالوگ رسمی PARS</a>. مشخصات محصول به‌معنای وجود پروژه، تعهد، ظرفیت یا ارزش مالی نیست.</p>')+card('پروژه‌های برنامه ۱۴۰۴ مرتبط با این حوزه محصول', (related1404Units.length||related1404Bds.length) ? table(['سریال / شناسه','عنوان / نوع محصول','نیروگاه','تاریخ نیاز کارفرما / تحویل','توضیحات','عملیات'],[
   ...related1404Units.map(u=>['<code>'+esc(u.serial)+'</code>',esc(u.category_fa),esc(u.plant_fa)+' (واحد '+esc(u.unit_no)+')',badge(u.need_date,'blue'),esc(u.note_fa),button('ردیابی پروژه','filter-project','primary','data-project="'+esc(u.serial)+'"')]),
   ...related1404Bds.map(b=>['<b>'+esc(b.id)+'</b>','باسداکت '+esc(b.type_fa),esc(b.plant_fa),badge(b.delivery_date,'blue'),esc(b.note_fa),button('ردیابی پروژه','filter-project','primary','data-project="'+esc(b.id)+'"')])
 ]) : empty('در این خانواده محصول، پروژه‌ای در جدول ۱۴۰۴ ثبت نشده است','جدول تعهدات سال ۱۴۰۴ فاقد ردیف تفصیلی در این خانواده است.','INTERNAL SOURCE REQUIRED'));
}

function getProductFamilyImg(familyId){
  const map={
    THERMAL_GENERATORS:'assets/prod-thermal.png',
    HYDRO_GENERATORS:'assets/prod-hydro.png',
    WIND_TURBINES:'assets/prod-wind.png',
    INDUSTRIAL_GENERATORS:'assets/prod-industrial.png',
    MOTORS:'assets/prod-motors.png',
    BUSDuct:'assets/prod-busduct.png'
  };
  return map[familyId] || 'assets/prod-thermal.png';
}

function productGrid(products){return products.length?'<div class="app-product-grid">'+products.map(p=>{
  const imgUrl=getProductFamilyImg(p.family_id);
  return '<article class="app-product"><div class="app-product-symbol"><img src="'+imgUrl+'" alt="'+esc(p.name)+'" style="width:100%;height:100%;object-fit:contain;border-radius:4px;"></div><strong>'+esc(p.name||p.model_code||p.product_id)+'</strong><small>'+esc((catalog.families.find(f=>f.family_id===p.family_id)||{}).label_fa||p.family_id||'خانواده نامشخص')+'</small><code>'+esc(p.product_id||'')+'</code>'+provenance(p)+'<a href="'+esc(p.source_reference||p.source_url||officialUrl)+'" target="_blank" rel="noopener">منبع محصول ↗</a><details class="app-product-details"><summary>جزئیات محصول</summary><div><p>شناسه: '+esc(p.product_id)+'</p><p>طبقه داده: '+esc(p.data_class||p.source_status||'UNKNOWN')+'</p><a href="'+esc(p.source_reference||p.source_url||officialUrl)+'" target="_blank" rel="noopener">مشاهده مرجع ↗</a></div></details></article>';
}).join('')+'</div>':empty('محصولی مطابق فیلتر پیدا نشد','فیلترها را تغییر دهید یا داده کاتالوگ را بررسی کنید.');}

function render1404SignatoriesBanner(isEn){
 return '<div class="app-notice" style="margin-top:8px"><strong>'+(isEn?'Document Approval & Signatories: ':'تأیید و امضاکنندگان برنامه مصوب ۱۴۰۴: ')+'</strong>'+esc(isEn?company1404Meta.signatories_en:company1404Meta.signatories_fa)+'</div>';
}

function render1404MacroTable(isEn, filterFamily=''){
 const rows=(filterFamily?company1404MacroPlan.filter(r=>r.family_id===filterFamily):company1404MacroPlan);
 const headers=isEn
  ? ['Row','Product / Service','Code','Annual Plan','M1','M2','M3','M4','M5','M6','M7','M8','M9','M10','M11','M12']
  : ['ردیف','شرح محصول / خدمت','کد محصول','برنامه سال','ماه 1','ماه 2','ماه 3','ماه 4','ماه 5','ماه 6','ماه 7','ماه 8','ماه 9','ماه 10','ماه 11','ماه 12'];
 return table(headers, rows.map(r=>[
  '<b>'+esc(r.row)+'</b>',
  '<b>'+esc(isEn?r.product_en:r.product_fa)+'</b>'+(r.sub_fa?'<div style="font-size:9px;opacity:.8">'+esc(isEn?r.sub_en:r.sub_fa)+'</div>':''),
  '<code>'+esc(r.code)+'</code>',
  badge(isEn?r.annual_plan_en:r.annual_plan,'blue'),
  ...r.months.map(m=>m==='-'?'<span style="opacity:.45">-</span>':'<b>'+esc(m)+'</b>')
 ]));
}

function viewProjects(view){
 const f=db.activeFilter;
 const isEn=(currentLang==='en');
 const demoNotice='<div class="app-notice warn">'+(isEn
  ? 'Company 1404 commitment schedules & detailed generator/busduct tables match the official 1404 commitment document; live SAP/P6 execution progress & financial exposure (VaR) remain unquantified (INTERNAL SOURCE REQUIRED). Legacy training IDs (DEMO-*/P-1405..P-1401) are DEMO_SYNTHETIC.'
  : 'برنامه کلان تعهدات و جداول تفصیلی پروژه‌های شرکت در سال ۱۴۰۴ مطابق سند رسمی سال ۱۴۰۴ درج شده‌اند؛ مقادیر پیشرفت لحظه‌ای و ریسک مالی واقعی ERP هنوز متصل نیستند (INTERNAL SOURCE REQUIRED). شناسه‌های تمرینی DEMO و P-1405 الی P-1401 برای سناریوهای آموزشی دمو هستند.')+'</div>'+badge('INTERNAL SOURCE REQUIRED','warn');

 const activeGroup=db.proj1404Group||'';
 const activeMonth=db.proj1404Month||'';
 const activeSearch=(db.proj1404Search||'').trim().toLowerCase();

 if(view==='wbs_economics') return renderWbsThreeDashboards({ project: f?.project || '' });
 if(view==='projects'){
   const headersUnit=isEn
    ? ['Row','Internal Unit #','Power Plant & Unit','Product Serial','Customer Need Date','Remarks / Notes','Trace']
    : ['ردیف','شماره واحد داخلی','نام و شماره واحد نیروگاه','سریال محصول','تاریخ نیاز کارفرما','توضیحات','عملیات'];
   const filterBar='<div class="app-filter-row" style="margin-bottom:12px">'
    +select(isEn?'Project Group (A–G / Busduct)':'فیلتر جدول / گروه محصول','proj1404Group',[
      ['',isEn?'All 1404 Groups (34 Generators + 17 Busducts)':'همه گروه‌های ۱۴۰۴ (۳۴ ژنراتور + ۱۷ باسداکت)'],
      ...company1404Groups.map(g=>[g.key,isEn?g.title_en:g.title_fa]),
      ['BUSDUCT',isEn?'Thermal Generator Busducts (17 Units)':'باسداکت ژنراتور های حرارتی (۱۷ ردیف)']
    ],false).replace('value="'+esc(activeGroup)+'"','value="'+esc(activeGroup)+'" selected')
    +select(isEn?'1404 Delivery Month':'فیلتر ماه نیاز کارفرما (۱۴۰۴)','proj1404Month',[
      ['',isEn?'All Months (1404/01–1404/12)':'همه ماه‌ها (۱۴۰۴/۰۱ تا ۱۴۰۴/۱۲)'],
      ...Array.from({length:12},(_,i)=>{const m='1404/'+String(i+1).padStart(2,'0');return [m,m];})
    ],false).replace('value="'+esc(activeMonth)+'"','value="'+esc(activeMonth)+'" selected')
    +'<label class="app-field"><span>'+(isEn?'Search Plant / Serial':'جست‌وجوی نیروگاه یا سریال')+'</span><input name="proj1404Search" type="search" value="'+esc(db.proj1404Search||'')+'" placeholder="'+(isEn?'e.g. Sabzevar, MGG58...':'مثلاً سبزوار، ری، MGG58...')+'"></label>'
    +'</div>';

   const matchesUnit=(u)=>{
     if(f?.family && u.family_id!==f.family)return false;
     if(f?.project && u.serial!==f.project && !u.plant_fa.includes(f.project))return false;
     if(activeGroup && activeGroup!=='BUSDUCT' && u.group!==activeGroup)return false;
     if(activeGroup==='BUSDUCT')return false;
     if(activeMonth && u.need_date!==activeMonth)return false;
     if(activeSearch && !(u.plant_fa+' '+u.plant_en+' '+u.serial+' '+u.unit_no+' '+u.note_fa).toLowerCase().includes(activeSearch))return false;
     return true;
   };
   const matchesBusduct=(b)=>{
     if(f?.family && b.family_id!==f.family)return false;
     if(f?.project && b.id!==f.project && !b.plant_fa.includes(f.project))return false;
     if(activeGroup && activeGroup!=='BUSDUCT')return false;
     if(activeMonth && b.delivery_date!==activeMonth)return false;
     if(activeSearch && !(b.plant_fa+' '+b.plant_en+' '+b.type_fa+' '+b.id).toLowerCase().includes(activeSearch))return false;
     return true;
   };

   const groupCards=[];
   company1404Groups.forEach(g=>{
     const list=company1404DetailedUnits.filter(u=>u.group===g.key && matchesUnit(u));
     if(!list.length)return;
     groupCards.push(card((isEn?g.title_en:g.title_fa)+' — '+fa(list.length)+(isEn?' Units':' واحد'),table(headersUnit,list.map(u=>[
       '<b>'+fa(u.row)+'</b>',
       '<b>'+esc(u.unit_no)+'</b>',
       esc(isEn?u.plant_en:u.plant_fa),
       '<code>'+esc(u.serial)+'</code>',
       badge(u.need_date,'blue'),
       u.note_fa==='-'?'<span style="opacity:.5">-</span>':badge(isEn?u.note_en:u.note_fa,'good'),
       button(isEn?'Chain Trace':'زنجیره تعهد','project-chain','secondary','data-id="'+esc(u.serial)+'"')
     ])),badge('برنامه ۱۴۰۴','blue')));
   });

   const busList=company1404Busducts.filter(matchesBusduct);
   const busductCard=busList.length?card((isEn?'Thermal Generator Busducts':'باسداکت ژنراتور های حرارتی')+' — '+fa(busList.length)+(isEn?' Units':' ردیف'),table(
     isEn?['Row','Plant Type','Power Plant Name','Est. Delivery Date','Remarks','Trace']:['ردیف','نوع نیروگاه','نام نیروگاه','زمان تحویل برآوردی','توضیحات','عملیات'],
     busList.map(b=>[
       '<b>'+fa(b.row)+'</b>',
       esc(isEn?b.type_en:b.type_fa),
       '<b>'+esc(isEn?b.plant_en:b.plant_fa)+'</b>',
       badge(b.delivery_date,'blue'),
       b.note_fa==='-'?'<span style="opacity:.5">-</span>':esc(isEn?b.note_en:b.note_fa),
       button(isEn?'Chain Trace':'زنجیره تعهد','project-chain','secondary','data-id="'+esc(b.id)+'"')
     ])
   ),badge('باسداکت ۱۴۰۴','blue')):'';

   const totalUnits=company1404DetailedUnits.length;
   const statorReadyCount=company1404DetailedUnits.filter(u=>u.note_fa&&u.note_fa!=='-').length;
   const legacyMatch=f?.project && ceoProjects.some(p=>p.project_id===f.project)?filterProjectsList(catalog.projects):[];
   const localProjects=filterProjectsList(db.projects);
   const localProjectCard=localProjects.length?card('پروژه‌های تمرینی ثبت‌شده',table(
     ['شناسه','پروژه','خانواده','وضعیت','منشأ','عملیات'],
     localProjects.map(p=>[esc(p.project_id),esc(p.project_name),esc(catalog.families.find(fm=>fm.family_id===p.family_id)?.label_fa||p.family_id),esc(p.status),provenance(p),button('زنجیره تعهد','project-chain','secondary','data-id="'+esc(p.project_id)+'"')])
   )):'';

   return demoNotice
    + metrics([
      stat(isEn?'1404 Generator Units':'واحدهای ژنراتور برنامه ۱۴۰۴',fa(totalUnits)+(isEn?' Units':' واحد'),isEn?'Groups A–G (185/50/25/200/185TX/376/238 MW)':'۹+۷+۴+۱۰+۲+۱+۱ واحد (جداول الف تا ز)','blue'),
      stat(isEn?'Thermal Busduct Commitments':'باسداکت ژنراتورهای حرارتی',fa(company1404Busducts.length)+(isEn?' Units':' واحد'),isEn?'Gas 185/50/238 & Steam 200/185TX':'۴+۴+۶+۲+۱ واحد در برنامه سال ۱۴۰۴','purple'),
      stat(isEn?'2.5 MW Wind Turbine Plan':'توربین بادی ۲.۵ مگاوات (۱۴۰۴)',fa(10)+(isEn?' Sets':' واحد کامل'),isEn?'10 Hub/Nacelle · 10 Blade · 10 Gearbox · 10 Tower':'۱۰ هاب و ناسل · ۱۰ پره · ۱۰ گیربکس · ۱۰ تاور','green'),
      stat(isEn?'Stator Manufactured (Rotor in 1404)':'استاتور ساخته‌شده (روتور در برنامه ۱۴۰۴)',fa(statorReadyCount)+(isEn?' Units':' واحد'),'MGG58-SA2/205·206·207 & MGG41-SA2/006','orange')
    ])
    + card(isEn?company1404Meta.detailed_title_en:company1404Meta.detailed_title_fa,
        filterBar
        + (groupCards.length||busductCard ? '' : empty(isEn?'No 1404 projects matched your filter':'پروژه‌ای مطابق فیلتر انتخاب‌شده یافت نشد',isEn?'Adjust group, month, or search filters.':'فیلتر گروه، ماه یا عبارت جست‌وجو را تغییر دهید.','FILTER EMPTY'))
        + render1404SignatoriesBanner(isEn),
      badge('برنامه ۱۴۰۴','good'))
    + groupCards.join('')
    + busductCard
    + localProjectCard
    + (legacyMatch.length ? card('سناریوی تمرینی مرتبط (DEMO_SYNTHETIC)',table(['شناسه','نام پروژه','پیشرفت','وضعیت','ارزش در معرض خطر (DEMO)','مهلت تا نقطه غیرقابل بازگشت','منشأ','عملیات'],legacyMatch.map(p=>['<b>'+esc(p.project_id)+'</b>',esc(p.project_name||p.name),p.progress!==undefined?fa(p.progress)+'٪':'—',badge(p.status_fa||'DEMO','warn'),p.var_billion?fa(p.var_billion)+' میلیارد تومان':'—',p.days_to_pnr?fa(p.days_to_pnr)+' روز':'—',provenance(p),button('زنجیره تعهد','project-chain','secondary','data-id="'+esc(p.project_id)+'"')]))):'')
    + card('زنجیره ردیابی عملیاتی', '<div class="app-flow">'+['Project / Commitment','BOM Component / Cell','Production Order','Routing / Operation','Machine / Material / Manpower'].map((x,i)=>'<div class="app-flow-node"><b>0'+(i+1)+'</b><span>'+x+'</span></div>').join('')+'</div><p class="app-muted">تمام شناسه‌ها و مقادیر این صفحه ساختگی هستند مگر آنکه منبع داخلی معتبر صراحتاً تأیید شده باشد.</p>')
    + card('ساخت پروژه تمرینی',form('project',[input('شناسه دمو','id','DEMO-PROJ-01'),input('نام پروژه','name','نام سناریوی تمرینی'),select('خانواده محصول','family',catalog.families.map(fm=>[fm.family_id,fm.label_fa])),select('وضعیت','status',[['PLANNED','برنامه‌ریزی‌شده'],['RUNNING','در حال اجرا'],['BLOCKED','متوقف / مسدود']])],'افزودن پروژه ساختگی'));
 }

 if(view==='commitments'){
   const localCommitments=db.commitments.filter(c=>!f?.project||c.project_id===f.project);
   const localCommitmentCard=localCommitments.length?card('تعهدات تمرینی ثبت‌شده',table(
     ['شناسه','پروژه','شرح','موعد روز نسبی','منشأ'],
     localCommitments.map(c=>[esc(c.commitment_id),esc(c.project_id),esc(c.label),fa(c.due_day),provenance(c)])
   )):'';
   return demoNotice+metrics([
     stat(isEn?'Total Generator Commitments':'جمع تعهدات ژنراتور ۱۴۰۴',fa(34)+(isEn?' Units':' واحد'),'۱۸۵ · ۵۰ · ۲۵ · ۲۰۰ · ۱۸۵TX · ۳۷۶ · ۲۳۸ مگاوات','blue'),
     stat(isEn?'Busduct Commitments':'جمع تعهدات باسداکت ۱۴۰۴',fa(17)+(isEn?' Units':' واحد'),'۱۸۵ (۴) · ۲۰۰ (۴) · ۵۰ (۶) · ۱۸۵TX (۲) · ۲۳۸ (۱)','purple'),
     stat(isEn?'Wind 2.5MW Subassemblies':'زیرمجموعه‌های توربین بادی ۲.۵ مگاوات',fa(10)+(isEn?' Sets':' واحد'),'هاب و ناسل · پره · گیربکس · تاور (ماه ۲ تا ۱۲)','green'),
     stat(isEn?'Live Financial Exposure':'ارزش مالی در معرض ریسک ERP','—','NOT YET QUANTIFIED','orange')
   ])+card(isEn?company1404Meta.title_en:company1404Meta.title_fa,
     render1404MacroTable(isEn, f?.family||'')
     + render1404SignatoriesBanner(isEn),
     badge('INTERNAL_VERIFIED (برنامه مصوب ۱۴۰۴)','good')
   )+localCommitmentCard+card('ثبت تعهد تمرینی',form('commitment',[input('شناسه تعهد','id','DEMO-COM-01'),input('شناسه پروژه','project','MGG58-SA2/205'),input('شرح تعهد','name','تعهد تمرینی'),input('موعد روز نسبی در سناریو','due','30','number')],'ثبت تعهد ساختگی'));
 }

 if(view==='milestones'){
   const months=Array.from({length:12},(_,i)=>{
     const mStr='1404/'+String(i+1).padStart(2,'0');
     const gens=company1404DetailedUnits.filter(u=>u.need_date===mStr);
     const bds=company1404Busducts.filter(b=>b.delivery_date===mStr);
     const windItems=company1404MacroPlan.filter(r=>r.family_id==='WIND_TURBINES' && r.months[i] && r.months[i]!=='-').map(r=>r.sub_fa+': '+r.months[i]);
     return [
       '<b>'+mStr+'</b> ('+(isEn?'Month ':'ماه ')+(i+1)+')',
       gens.length?gens.map(u=>'<div style="margin-bottom:3px"><code>'+esc(u.serial)+'</code> — '+esc(isEn?u.plant_en:u.plant_fa)+' ('+esc(isEn?u.category_en:u.category_fa)+')</div>').join(''):'<span style="opacity:.45">—</span>',
       bds.length?bds.map(b=>'<div style="margin-bottom:3px"><b>'+esc(isEn?b.plant_en:b.plant_fa)+'</b> ('+esc(isEn?b.type_en:b.type_fa)+')</div>').join(''):'<span style="opacity:.45">—</span>',
       windItems.length?windItems.join(' · '):'<span style="opacity:.45">—</span>'
     ];
   });
   return card(isEn?'1404 Monthly Delivery Milestones (Month 1 to 12)':'جدول زمانی نقاط عطف تحویل سال ۱۴۰۴ (ماه ۱ تا ۱۲)',
     table(isEn?['Month (1404)','Generator Units Due','Busduct Deliverables','Wind 2.5MW Units']:['ماه ۱۴۰۴','واحدهای ژنراتور قابل تحویل','باسداکت‌های ژنراتورهای حرارتی','توربین بادی ۲.۵ مگاوات'],months)
     + render1404SignatoriesBanner(isEn)
     + empty('خط مبنا و پیش‌بینی واقعی سیستم Primavera P6 متصل نیست','برنامه فوق منطبق با تاریخ نیاز کارفرما و تحویل برآوردی سال ۱۴۰۴ است؛ مقایسه لحظه‌ای Baseline/Forecast/Actual نیازمند اتصال به P6 و SAP است.','INTERNAL SOURCE REQUIRED'));
 }

 if(view==='chain'){
   const projId=f?.project||db.selectedProject||'MGG58-SA2/205';
   const unit1404=company1404DetailedUnits.find(u=>u.serial===projId || u.plant_fa===projId);
   const bd1404=company1404Busducts.find(b=>b.id===projId || b.plant_fa===projId);
   if(unit1404){
     return card((isEn?'Commitment Chain: ':'زنجیره تعهد و ردیابی واحد ')+esc(unit1404.serial), '<div class="app-flow vertical">'+[
       (isEn?'Product Category: ':'نوع محصول: ')+(isEn?unit1404.category_en:unit1404.category_fa),
       (isEn?'Serial / Internal Unit #: ':'سریال / شماره واحد داخلی: ')+unit1404.serial+' (واحد '+unit1404.unit_no+')',
       (isEn?'Power Plant & Unit: ':'نام و شماره واحد نیروگاه: ')+(isEn?unit1404.plant_en:unit1404.plant_fa),
       (isEn?'Customer Need Date: ':'تاریخ نیاز کارفرما (برنامه ۱۴۰۴): ')+unit1404.need_date,
       (isEn?'Manufacturing Remarks: ':'وضعیت ساخت / توضیحات: ')+(unit1404.note_fa==='-'?'مطابق برنامه تعهدات ۱۴۰۴ (جزئیات SAP متصل نیست)':(isEn?unit1404.note_en:unit1404.note_fa)),
       (isEn?'Financial VaR / Realized Cost: ':'ارزش در معرض ریسک / وضعیت مالی ERP: ')+'NOT YET QUANTIFIED (INTERNAL SOURCE REQUIRED)'
     ].map((x,i)=>'<div class="app-flow-node"><b>0'+(i+1)+'</b><span>'+esc(x)+'</span></div>').join('')+'</div>'+render1404SignatoriesBanner(isEn));
   }
   if(bd1404){
     return card((isEn?'Busduct Commitment Chain: ':'زنجیره تعهد باسداکت: ')+esc(bd1404.plant_fa), '<div class="app-flow vertical">'+[
       (isEn?'Busduct Deliverable ID: ':'ردیف باسداکت: ')+bd1404.row+' ('+bd1404.id+')',
       (isEn?'Power Plant Type: ':'نوع نیروگاه: ')+(isEn?bd1404.type_en:bd1404.type_fa),
       (isEn?'Power Plant Name: ':'نام نیروگاه: ')+(isEn?bd1404.plant_en:bd1404.plant_fa),
       (isEn?'Estimated Delivery Date: ':'زمان تحویل برآوردی: ')+bd1404.delivery_date,
       (isEn?'ERP Production Order / Progress: ':'سفارش تولید و پیشرفت واقعی SAP: ')+'INTERNAL SOURCE REQUIRED'
     ].map((x,i)=>'<div class="app-flow-node"><b>0'+(i+1)+'</b><span>'+esc(x)+'</span></div>').join('')+'</div>'+render1404SignatoriesBanner(isEn));
   }
   const localProject=db.projects.find(p=>p.project_id===projId);
   if(localProject){
     const commitments=db.commitments.filter(c=>c.project_id===projId);
     return card('زنجیره تعهد پروژهٔ تمرینی '+esc(localProject.project_id),
       '<p>'+esc(localProject.project_name)+' · '+provenance(localProject)+'</p>'+
       table(['شناسه تعهد','شرح','موعد روز نسبی'],commitments.map(c=>[esc(c.commitment_id),esc(c.label),fa(c.due_day)])));
   }
   const proj=ceoProjects.find(p=>p.project_id===projId);
   if(!proj)return empty('زنجیره تعهد پروژه یافت نشد','پیوند تعهد باید برای همان شناسهٔ پروژه ثبت شود.','DATA REQUIRED');
   return card('زنجیره تعهد و ردیابی پروژه '+esc(proj.project_id), '<div class="app-flow vertical">'+[
     'پروژه: '+proj.project_name,
     'تعهد متأثر: '+(ceoCommitments.find(c=>c.project_id===proj.project_id)?.commitment_type||'تعهد تحویل مشتری'),
     'انحراف / ریسک: '+proj.issue_summary,
     'ارزش در معرض خطر (DEMO): '+fa(proj.var_billion)+' میلیارد تومان · '+fa(proj.days_to_pnr)+' روز تا نقطه غیرقابل بازگشت',
     'سفارش تولید و Cell: '+(catalog.orders.find(o=>o.project_id===proj.project_id)?.production_order_id||'PO-DEMO'),
     'تصمیم مدیریتی مرتبط: '+(proj.decision_id?'پرونده تصمیم فعال شماره '+proj.decision_id:'پایش مستمر')
   ].map((x,i)=>'<div class="app-flow-node"><b>0'+(i+1)+'</b><span>'+esc(x)+'</span></div>').join('')+'</div><p class="app-muted">این زنجیره مدل مرجع است. پیوندها فقط در صورت وجود شناسه و مدرک معتبر به‌عنوان واقعی نمایش داده می‌شوند.</p>');
 }
 if(view==='bom'){
   const comps=f?.project?catalog.components.filter(c=>c.project_id===f.project):catalog.components;
   return demoNotice+card('BOM و Cell (ردیابی قطعات بحرانی پروژه‌ها)',comps.length?table(['Cell / Component','پروژه','محصول','سفارش تولید','منشأ'],comps.map(c=>[esc(c.component_id),esc(c.project_id),esc(c.product_id),esc(c.production_order_id||'—'),provenance(c)])):empty('BOM تأییدشده متصل نیست','Cell یک BOM Component است؛ هر Cell در مدل تولید به سفارش تولید متناظر ردیابی می‌شود.','INTERNAL SOURCE REQUIRED'));
 }
 if(view==='routing'){
   const ops=f?.project?catalog.operations.filter(o=>o.project_id===f.project):catalog.operations;
   return demoNotice+card('Routing / Operations (مسیر عملیات و ایستگاه‌های کاری)',ops.length?table(['عملیات','سفارش','پروژه','توالی','ماشین / مرکز کاری','زمان استاندارد (ساعت)','منشأ'],ops.map(o=>[esc(o.operation_id),esc(o.production_order_id),esc(o.project_id||'—'),esc(o.sequence_no),esc(o.machine_resource_id||'—'),esc(o.planned_hours||o.standard_hours||'—'),provenance(o)])):empty('Routing معتبر دریافت نشده است','ترتیب عملیات، مدت، وابستگی و نیاز منابع باید از منبع تولید تأیید شود.','INTERNAL SOURCE REQUIRED'));
 }
 const ords=f?.project?catalog.orders.filter(o=>o.project_id===f.project):catalog.orders;
 const orderIds=new Set(ords.map(o=>o.production_order_id));
 const executionNotes=db.events.filter(event=>event.type==='execution').map(event=>{
   const separator=' · ';
   const split=event.title?.lastIndexOf(separator)??-1;
   const order=event.order??(split>=0?event.title.slice(0,split):'');
   const status=event.status??(split>=0?event.title.slice(split+separator.length):'');
   return {...event,order,status};
 }).filter(event=>!f?.project||orderIds.has(event.order));
 const executionCard=executionNotes.length?card('یادداشت‌های اجرای محلی',table(
   ['سفارش','وضعیت گزارش‌شده','شرح و مدرک','زمان ثبت','منشأ'],
   executionNotes.map(event=>[esc(event.order),esc(event.status),esc(event.note),esc(event.createdAt),provenance(event)])
 )):'';
 return demoNotice+card('سفارش‌های تولید و واقعیات اجرا',ords.length?table(['سفارش','Cell','پروژه','وضعیت','منشأ'],ords.map(o=>[esc(o.production_order_id),esc(o.component_id),esc(o.project_id),esc(o.status),provenance(o)])):empty('سفارش تولید واقعی متصل نیست','وضعیت سفارش، PCNF/CNF/TECO و مصرف واقعی باید از SAP/منبع معتبر خوانده شود.','INTERNAL SOURCE REQUIRED'))+executionCard+card('ثبت یادداشت اجرای تمرینی',form('execution',[input('شناسه سفارش دمو','order','PO-P1405-01'),select('وضعیت اجرا','status',[['PCNF','تأیید جزئی'],['CNF','تأیید کامل'],['TECO','بسته فنی']]),input('شرح و مدرک','note','توضیح اجرای تمرینی')],'ثبت یادداشت محلی'));
}

function viewRisk(view){
 const f=db.activeFilter;
 const allIssues=[...db.issues,...ceoIssues];
 const filteredIssues=f?.project?allIssues.filter(x=>x.project_id===f.project||String(x.object||'').includes(f.project)):allIssues;
 if(view==='issues')return card('فهرست ایشوها و انحراف‌های ثبت‌شده (متصل به آخرین تحولات مهم)',filteredIssues.length?table(['پروژه','عنوان ایشو / تحول','نوع قید','موضوع متأثر','شدت','ارزش در معرض خطر','منشأ','عملیات'],filteredIssues.map((x,i)=>[
   '<b>'+esc(x.project_id||'LOCAL')+'</b>',
   esc(x.title),
   esc(x.type),
   esc(x.object),
   badge(x.severity,x.severity==='HIGH'?'bad':'warn'),
   x.var_billion?fa(x.var_billion)+' میلیارد تومان':'—',
   badge('DEMO_SYNTHETIC','warn'),
   x.project_id?button('ردیابی پروژه','filter-project','secondary','data-project="'+esc(x.project_id)+'"'):button('جزئیات','issue-detail','secondary','data-index="'+i+'"')
 ])):empty('ایشوی عملیاتی تأییدشده موجود نیست','برای تمرین فرم زیر یک ایشوی ساختگی ایجاد کنید؛ آن را به‌عنوان واقعیت PARS تلقی نکنید.','INTERNAL SOURCE REQUIRED'))+mang07IssuePanel();
 if(view==='impact')return mang07RiskPanel()+card('زنجیره اثر و حاشیه سود پروژه‌ها (متصل به شاخص کلان «وضعیت حاشیه پروژه‌ها»)',table(['پروژه','منشأ انحراف','اثر بر آزمون/تولید','اثر بر تعهد مشتری','اثر بر وصول و حاشیه سود','وضعیت (DEMO)'],[
   ['P-1405','تأخیر ۱۸ روزه تأمین قطعه C-117','توقف مونتاژ استاتور و تأخیر آزمون نهایی','ریسک نقض موعد تحویل ۳۲۵ مگاوات','تأخیر وصول ۶۸۰ میلیارد + هزینه تسریع ۱۸۰ م.ت (کاهش حاشیه)',badge('در معرض کاهش حاشیه','bad')],
   ['P-1398','کسری ۶ ساعت ایستگاه آزمون مشترک','تراکم صف آزمون کارخانه‌ای (FAT)','تأثیر هم‌زمان بر تحویل دو مشتری','تأخیر وصول ۵۰۰ میلیارد + هزینه اضافه‌کاری/آزمون بیرونی (کاهش حاشیه)',badge('در معرض کاهش حاشیه','bad')],
   ['P-1412','تغییر طراحی مجموعه ناسل','بازنگری BOM و عملیات مونتاژ','ریسک جابه‌جایی موعد تحویل ۲۸ روزه','نیازمند برآورد هزینه تغییر مهندسی',badge('در دست ارزیابی','warn')]
 ])+'<div class="app-flow vertical" style="margin-top:12px">'+['Issue / انحراف اولیه','Activity / Routing / Cell','نیاز و محدودیت منابع','نقطه عطف و تعهد متأثر','اثر زمانی و عملیاتی','اثر مالی با مدرک معتبر'].map((x,i)=>'<div class="app-flow-node"><b>0'+(i+1)+'</b><span>'+x+'</span></div>').join('')+'</div>'+empty('مقدار اثر مالی واقعی (ERP) محاسبه نشده است','ارقام فوق سناریوی نمایشی (DEMO_SYNTHETIC) هستند؛ بدون amount، currency، period، method، provenance و approval، مقدار واقعی مالی NULL می‌ماند.','NOT YET QUANTIFIED'));
 if(view==='conflicts')return card('تعارض منابع مشترک (ایستگاه آزمون و قطعات بحرانی)',Object.keys(scenarios).map(k=>'<div class="app-list-row"><div><strong>'+esc(scenarios[k].title)+'</strong><p>'+esc(scenarios[k].constraint)+'</p>'+badge('DEMO_SYNTHETIC','warn')+'</div>'+button('بررسی قید و گزینه‌ها','go-interventions','primary','data-scenario="'+k+'"')+'</div>').join('')+empty('تعارض واقعی متصل نیست','تعارض فقط با بارگذاری زمان‌مند تقاضا و ظرفیت مشترک قابل تأیید است.','INTERNAL SOURCE REQUIRED'));
 if(view==='evidence')return simulationHistory()+card('یکپارچگی و کیفیت شواهد',table(['کنترل','قاعده','وضعیت فعلی'],[['منشأ هر رکورد','طبقه داده، مرجع، زمان و مالک',badge('بخشی در fixture','warn')],['شناسه‌های داخلی','تطبیق با منبع معتبر',badge('متصل نیست','bad')],['ارقام مالی','واحد، دوره، روش، تأیید',badge('NOT YET QUANTIFIED','warn')],['روند زمانی','چند snapshot معتبر',badge('INSUFFICIENT HISTORY','warn')],['پروژه و تعهد','مرجع داخلی و تأیید مالک',badge('INTERNAL SOURCE REQUIRED','warn')]]));

 const riskProjs=filterProjectsList(ceoProjects);
 return mang07RiskPanel()+metrics([
   stat('ارزش کل در معرض خطر (DEMO)','۳,۲۵۰ میلیارد','۴ پروژه اصلی در معرض خطر (P-1405، P-1398، P-1412، P-1395)','red'),
   stat('ارزش مالی واقعی (ERP)','—','NOT YET QUANTIFIED (نیازمند اتصال مالی)','orange'),
   stat('بحرانی‌ترین پنجره مداخله','۵ روز','پروژه P-1405 (۱,۲۰۰ میلیارد تومان)','purple')
 ])+card('جدول تفصیلی پروژه‌ها و تعهدات در معرض خطر (متصل به کارت «ارزش در معرض خطر» و «نقشه ریسک»)',table(['پروژه','خانواده محصول','وضعیت ریسک','ارزش در معرض خطر (میلیارد تومان)','زمان تا نقطه غیرقابل بازگشت','علت اصلی و تعهد متأثر','اقدام مدیریتی'],riskProjs.map(p=>[
   '<b>'+esc(p.project_id)+'</b>',
   esc((catalog.families.find(x=>x.family_id===p.family_id)||{}).label_fa||p.family_id),
   badge(p.status_fa,p.status_code==='CRITICAL'?'bad':p.status_code==='HIGH_RISK'?'warn':'neutral'),
   '<b>'+fa(p.var_billion)+'</b>',
   '<span style="color:'+(p.days_to_pnr<=12?'#c41224':'#173653')+';font-weight:800">'+fa(p.days_to_pnr)+' روز</span>',
   esc(p.issue_summary),
   (p.decision_id?button('پرونده تصمیم','legacy-detail','primary','data-detail="'+esc(p.decision_id)+'"')+' ':'')+button('پرونده مشترک (Top-down)','topdown-case','primary','data-project-id="'+esc(p.project_id)+'" data-commitment-title="'+esc(p.issue_summary||p.project_name)+'"')+' '+button('زنجیره پروژه','filter-project','secondary','data-project="'+esc(p.project_id)+'"')
 ])))+card('ماتریس طبقه‌بندی ارزش و ریسک', '<div class="app-risk-map"><div class="app-risk-axis"><span>اثر عملیاتی / مالی ↑</span><span>فوریت →</span></div><div class="app-risk-grid"><div><strong>مداخله فوری (بحرانی · ۴ پروژه در کل سناریو)</strong><p>P-1405 (۱,۲۰۰ میلیارد · ۵ روز) و P-1398 (۸۵۰ میلیارد · ۱۲ روز)</p></div><div><strong>پایش ویژه (پرریسک · ۳ پروژه)</strong><p>P-1412 (۶۰۰ میلیارد · ۲۸ روز) و P-1395 (۴۰۰ میلیارد · ۳۵ روز)</p></div><div><strong>نیازمند توجه (۵ پروژه)</strong><p>P-1401 (۲۳۰ میلیارد · ۵۵ روز) و سایر پروژه‌های تعمیراتی</p></div><div><strong>وضعیت قابل قبول (مطلوب · ۸ پروژه)</strong><p>پروژه‌های فاقد انحراف بحرانی در افق فعلی</p></div></div></div>'+empty('نقاط ریسک واقعی ERP رسم نشده‌اند','ارقام جدول فوق مربوط به سناریوی نمایشی (DEMO_SYNTHETIC) نمای مدیرعامل است.','INTERNAL SOURCE REQUIRED'));
}

function simulationHistory() {
 const saved=db.events.filter(entry=>entry.type==='relationship-simulation'||entry.type==='constraint-simulation');
 if(!saved.length)return '';
 return card('سناریوهای آزمایشی ثبت‌شده',table(['زمان ثبت','نوع','روابط','ورودی و خروجی سناریو'],saved.map(entry=>[
   esc(entry.createdAt), entry.type==='relationship-simulation'?'شبیه‌سازی رابطه':'شبیه‌سازی قیود',
   esc(Object.values(entry.snapshot?.links||{}).filter(Boolean).join(' · ')||entry.snapshot?.scenario||'—'),
   '<details><summary>مشاهده جزئیات محاسبه</summary><pre dir="ltr" style="white-space:pre-wrap;max-width:70ch;overflow-wrap:anywhere">'+esc(JSON.stringify(entry.snapshot,null,2))+'</pre></details>'
 ])));
}
function constraintSimulationResult(snapshot) {
 return card('نتیجه آزمون قیود',table(['گزینه','زمان','هزینه','نتیجه'],snapshot.options.map(option=>[
   esc(option.name),fa(option.time)+' روز',fa(option.cost)+' میلیون تومان',badge(option.feasible?'از نظر قیود ورودی قابل‌بررسی':'ناشدنی',option.feasible?'good':'bad')
 ]))+'<p class="app-muted">آزمون فقط بر اساس ورودی‌های دموست. تأیید مالک منابع و تعهدات واقعی همچنان لازم است.</p>');
}
function viewInterventions(view){
 const activeScen=db.activeFilter?.scenario||db.selectedScenario||'part';
 if(view==='compare')return card('مقایسه گزینه‌ها و پیامدها','<div class="app-filter-row">'+select('سناریو','scenario',Object.keys(scenarios).map(k=>[k,scenarios[k].id+' · '+scenarios[k].title])).replace('<option value="'+activeScen+'">','<option value="'+activeScen+'" selected>')+'</div><div id="option-compare">'+scenarioOptions(activeScen)+'</div>');
 if(view==='simulate')return card('شبیه‌سازی سناریوی زمان‌مند','<div class="app-notice warn">ورودی‌ها در محدوده سناریوی ساختگی باقی می‌مانند. این ابزار زمان/هزینه فرضی را بررسی می‌کند و برنامه‌ریزی ERP یا تخصیص واقعی منابع نیست.</div>'+form('simulation',[select('سناریو','scenario',Object.keys(scenarios).map(k=>[k,scenarios[k].id+' · '+scenarios[k].title])),input('پنجره زمانی (روز)','window','3','number'),input('بودجه فرضی (میلیون تومان)','budget','200','number'),input('ظرفیت افزوده (ساعت یا واحد)','capacity','8','number')],'اجرای آزمون قید')+'<div id="simulation-result">'+(db.events.find(row=>row.type==='constraint-simulation')?.snapshot ? constraintSimulationResult(db.events.find(row=>row.type==='constraint-simulation').snapshot) : '')+'</div>');
 return card('پنجره‌های مداخله فعال (متصل به کارت «مهلت‌های مداخله نزدیک»)',Object.keys(scenarios).map(k=>'<article class="app-intervention" style="'+(db.activeFilter?.scenario===k?'border:2px solid #2878cf;background:#f4f9fd':'')+'"><div><span class="app-eyebrow">'+scenarios[k].id+' · پروژه '+esc(scenarios[k].project_id)+' · DEMO SYNTHETIC</span><h3>'+esc(scenarios[k].title)+'</h3><p><b>نیاز و مهلت:</b> '+esc(scenarios[k].need)+'</p><p><b>قید سخت:</b> '+esc(scenarios[k].constraint)+'</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">'+button('مقایسه گزینه‌ها','go-compare','primary','data-scenario="'+k+'"')+' '+button('بازکردن Decision Brief','legacy-detail','secondary','data-detail="'+(k==='part'?'1':'2')+'"')+'</div></article>').join('')+empty('پنجره مداخله واقعی قابل محاسبه نیست','مهلت تصمیم، lead time معتبر، تاریخ snapshot و اثر بر تعهدات باید از منابع داخلی بیاید.','INTERNAL SOURCE REQUIRED'));
}
function scenarioOptions(key){const s=scenarios[key]||scenarios.part;return '<div class="app-notice warn">'+s.id+' · تمام مقادیر این سناریو ساختگی‌اند. '+esc(s.constraint)+'</div>'+table(['گزینه','زمان (روز)','هزینه فرضی (میلیون تومان)','قید سخت','نتیجه ارزیابی','اقدام'],s.options.map(o=>{const ok=o.ok;return [esc(o.name),fa(o.time),fa(o.cost),esc(o.cap),badge(ok?'از نظر قیود نمونه قابل‌بررسی':'ناشدنی در وضعیت فعلی',ok?'good':'bad'),button('ارزیابی','evaluate-option','secondary','data-scenario="'+key+'" data-option="'+o.id+'"')]}))+'<div id="option-evaluation" class="app-evaluation">'+empty('گزینه‌ای ارزیابی نشده است','ارزیابی را اجرا کنید تا منطق زمان، هزینه و نقض تعهدات نمایش داده شود.','EVALUATION PENDING')+'</div>';}

function viewResources(view){
 const res=catalog.resources||[];
 const byType=(t)=>res.filter(r=>r.resource_type===t);
 if(view==='materials')return card('متریال و قطعات بحرانی (شامل C-117 در پروژه P-1405)',byType('MATERIAL').length?table(['قطعه','موجودی آزاد','رزرو','در راه','زمان تأمین','منشأ'],byType('MATERIAL').map(r=>[esc(r.name),esc(r.free_stock??(r.data_class==='DEMO_SYNTHETIC'&&r.id?.startsWith('LOCAL-RES-')&&r.capacity!=null?fa(r.capacity)+' '+(r.unit||''):'—')),esc(r.reserved_stock??'—'),esc(r.in_transit_qty??'—'),esc(r.lead_time_days??'—'),provenance(r)])):empty('موجودی واقعی و رزرو متصل نیست','موجودی باید از ledger موجودی، رزرو، رسید و مصرف تطبیق داده شود.','INTERNAL SOURCE REQUIRED'))+card('ثبت ظرفیت/موجودی تمرینی',form('resource',[input('نام منبع','name','قطعه بحرانی دمو'),select('نوع منبع','type',[['MATERIAL','متریال'],['MACHINE','ماشین'],['MANPOWER','مهارت/نیرو'],['METHOD','روش/صلاحیت'],['MONEY','نقدینگی']]),input('مقدار قابل‌دسترس دمو','capacity','0','number'),input('واحد','unit','عدد / ساعت / میلیون تومان')],'ثبت منبع محلی'));
 if(view==='machines'||view==='labor')return card(view==='machines'?'ماشین‌آلات و مراکز کاری':'نیروی انسانی و مهارت',((view==='machines'?byType('MACHINE').concat(byType('WORKCENTER'),byType('TEST_STATION')):byType('MANPOWER').concat(byType('SKILL'))).length?table(['منبع','نوع','ظرفیت','واحد','منشأ'],(view==='machines'?byType('MACHINE').concat(byType('WORKCENTER'),byType('TEST_STATION')):byType('MANPOWER').concat(byType('SKILL'))).map(r=>[esc(r.name),esc(r.resource_type||r.type),fa(r.capacity),esc(r.unit),provenance(r)])):empty(view==='machines'?'ظرفیت و تقویم ماشین واقعی متصل نیست':'ماتریس مهارت و ظرفیت نیروی انسانی متصل نیست','ظرفیت مؤثر باید تقویم، توقف، شیفت، مهارت و تعهدات هم‌زمان را در نظر بگیرد.','INTERNAL SOURCE REQUIRED'))+card('افزودن رکورد منبع تمرینی',form('resource',[input('نام منبع','name',view==='machines'?'ایستگاه آزمون دمو':'تیم مهارتی دمو'),select('نوع منبع','type',view==='machines'?[['MACHINE','ماشین'],['WORKCENTER','مرکز کاری'],['TEST_STATION','ایستگاه آزمون']]:[['MANPOWER','نیروی انسانی'],['SKILL','مهارت / صلاحیت']]),input('ظرفیت در هر روز','capacity','8','number'),input('واحد ظرفیت','unit','ساعت / نفر-ساعت')],'ثبت منبع محلی')));
 if(view==='capacity')return metrics([
   stat('محدودیت ظرفیت کلیدی','۱ گلوگاه فعال','ایستگاه آزمون مشترک MACH-TEST-01 (پروژه P-1398)','orange'),
   stat('تقاضای پنجره مشترک','۲۲ ساعت','پروژه A (۱۲ ساعت) + پروژه B (۱۰ ساعت)','red'),
   stat('ظرفیت عادی در دسترس','۱۶ ساعت','کسری ۶ ساعت در پنجره فعلی','blue')
 ])+card('ظرفیت و بارگذاری زمان‌مند (متصل به شاخص کلان «ظرفیت کلیدی» و پروژه P-1398)',scenarioOptions('capacity')+empty('بارگذاری واقعی مشترک ERP موجود نیست','برای اثبات تعارض واقعی باید demand و available capacity به بازه زمانی یکسان وصل شوند.','INTERNAL SOURCE REQUIRED'));
 if(view==='suppliers')return card('تأمین‌کنندگان و تعهدات تأمین (متصل به پروژه P-1405 و تحولات تأمین)',catalog.suppliers.length?table(['تأمین‌کننده / شرح','شناسه','قطعه / موضوع','موعد ثبت‌شده','منشأ'],catalog.suppliers.map(s=>[esc(s.name),esc(s.supplier_id||s.supplier_code),esc(s.part||'C-117'),esc(s.date||'—'),provenance(s)])):empty('تأمین‌کننده و تاریخ وعده واقعی متصل نیست','تأخیر فقط در قیاس با تاریخ مبنا و وعده معتبر قابل محاسبه است.','INTERNAL SOURCE REQUIRED'))+card('ثبت تعهد تأمین تمرینی',form('supplier',[input('تأمین‌کننده','name','DEMO-SUPPLIER-01'),input('قطعه / Cell','part','DEMO-CELL-01'),input('تاریخ وعده','date','1405/08/01')],'ثبت تعهد دمو'));
 if(view==='cash')return metrics([
   stat('مراحل وصول در معرض تأخیر','۲ مرحله','پروژه‌های P-1405 و P-1398 (DEMO)','orange'),
   stat('جمع نقدینگی در معرض تأخیر','≈ ۱,۱۸۰ میلیارد','۶۸۰ میلیارد (P-1405) + ۵۰۰ میلیارد (P-1398)','red'),
   stat('وصول مطابق برنامه','۱ مرحله','پروژه P-1395 (۳۲۰ میلیارد تومان)','green')
 ])+card('مراحل وصول و نقدینگی در معرض تأخیر (متصل به کارت «نقدینگی در معرض تأخیر» و شاخص کلان «وضعیت نقدینگی»)',table(['شناسه مرحله','پروژه','شرح مرحله وصول','مبلغ (میلیارد تومان)','وضعیت','علت / ریسک تأخیر','منشأ','عملیات'],ceoCashStages.map(c=>[
   esc(c.stage_id),
   '<b>'+esc(c.project_id)+'</b>',
   esc(c.title),
   '<b>'+fa(c.amount_billion)+'</b>',
   badge(c.status_fa,c.project_id==='P-1395'?'good':'warn'),
   esc(c.delay_risk),
   badge('DEMO_SYNTHETIC','warn'),
   button('ردیابی پروژه','filter-project','secondary','data-project="'+esc(c.project_id)+'"')
 ])))+card('منابع مالی و سقف بودجه‌های مداخله دمو',table(['منبع','مقدار نمایشی','واحد','منشأ'],byType('MONEY').map(r=>[esc(r.name),fa(r.capacity??r.available??'—'),esc(r.unit),provenance(r)])))+empty('موجودی نقد و رویدادهای مالی متصل نیست','نقدینگی منبع سخت است؛ amount، currency، period، منبع و مجوز لازم است. هرگونه پول تزریق‌شده زمان تأمین را حذف نمی‌کند.','INTERNAL SOURCE REQUIRED');
 return metrics([stat('ماشین / Work Center','۱ گلوگاه دمو','ایستگاه آزمون مشترک (P-1398)','blue'),stat('مهارت / نیروی انسانی','۱ تیم دمو','سیم‌پیچی و مونتاژ استاتور','purple'),stat('متریال آزاد بحرانی','۰ از ۲ عدد','قطعه C-117 در پروژه P-1405','orange'),stat('نقدینگی در معرض تأخیر','≈ ۱,۱۸۰ میلیارد','۲ مرحله وصول دمو (INTERNAL SOURCE REQUIRED)','red')])+card('منابع مدل پایه',table(['نوع منبع','قاعده کنترل','داده فعلی'],[['Machine','تقویم و ظرفیت خالص زمان‌مند',badge('ایستگاه آزمون در سناریوی دمو','warn')],['Manpower / Skill','صلاحیت و ظرفیت در بازه',badge('تیم مونتاژ در سناریوی دمو','warn')],['Material','موجودی آزاد + رسید − رزرو − مصرف',badge('قطعه C-117 در سناریوی دمو','warn')],['Method','تأیید مهندسی / کیفیت',badge('داده داخلی لازم','warn')],['Money / Cash','جریان نقد و سقف مجاز',badge('۲ مرحله وصول در سناریوی دمو','warn')]]))+card('منابع ثبت‌شده محلی',db.resources.length?table(['منبع','نوع','ظرفیت ثبت‌شده','واحد','منشأ'],db.resources.map(r=>[esc(r.name),esc(r.type),fa(r.capacity),esc(r.unit),badge('DEMO_SYNTHETIC','warn')])):empty('منبع محلی ثبت نشده است','از فرم زیر یک منبع تمرینی اضافه کنید.','NO LOCAL RESOURCE'))+card('ثبت منبع برای سناریوی تمرینی',form('resource',[input('نام منبع','name','منبع تمرینی'),select('نوع منبع','type',[['MATERIAL','متریال'],['MACHINE','ماشین'],['MANPOWER','نیروی انسانی'],['METHOD','روش/صلاحیت'],['MONEY','نقدینگی']]),input('ظرفیت / مقدار','capacity','8','number'),input('واحد','unit','ساعت')],'ثبت منبع محلی'));
}

function viewMemory(view){
 if(view==='outcomes')return mang07MemoryPanel(view)+card('نتایج واقعی و مشاهده‌شده',db.outcomes.length?table(['پرونده','نتیجه مشاهده‌شده','انحراف','منبع','زمان ثبت'],db.outcomes.map(o=>[esc(o.title),esc(o.actual),esc(o.variance),badge(o.data_class==='INTERNAL_VERIFIED'?'داخلی تأییدشده':'DEMO_SYNTHETIC',o.data_class==='INTERNAL_VERIFIED'?'good':'warn'),esc(o.createdAt)])):empty('نتیجه واقعی ثبت نشده است','ثبت نتیجه دمو مجاز است اما تا ارائه مدرک واقعی، outcome واقعی یا ارزش حفاظت‌شده محسوب نمی‌شود.','OUTCOME REQUIRED'))+card('ثبت نتیجه مشاهده‌شده',form('outcome',[select('تصمیم مرتبط','decision',[['','بدون پیوند تصمیم'],...db.decisions.map((d,i)=>[String(i),d.title+' — '+d.optionName])],false),input('عنوان نتیجه','title','نتیجه تصمیم'),input('مقدار/توضیح مشاهده‌شده','actual','شرح نتیجه واقعی یا دمو'),input('انحراف از انتظار','variance','تفاوت با پیش‌بینی'),input('منبع و مدرک','source','شناسه مدرک / منبع')],'ثبت نتیجه'));
 if(view==='lessons')return mang07MemoryPanel(view)+card('درس‌آموخته‌ها و قواعد پیشنهادی',db.lessons.length?table(['درس','دامنه','وضعیت','عملیات'],db.lessons.map((l,i)=>[esc(l.text),esc(l.scope),badge(l.status,l.status==='APPROVED'?'good':'warn'),button('تغییر وضعیت','lesson-status','secondary','data-index="'+i+'"')])):empty('درس‌آموخته ثبت نشده است','درس باید به تصمیم و نتیجه مرتبط باشد. قاعده پیشنهادی بدون بازبینی صریح، قانون الزام‌آور نمی‌شود.','NO LESSON YET'))+card('ثبت درس‌آموخته',form('lesson',[input('درس / فرضیه قابل آزمون','text','چه چیزی آموخته شد؟'),input('دامنه کاربرد','scope','کدام محصول / نوع مسئله؟'),select('وضعیت اولیه','status',[['PROPOSED','پیشنهادی'],['REVIEWED','بازبینی‌شده'],['APPROVED','تأییدشده'],['RETIRED','بازنشسته']])],'ثبت درس'));
 if(view==='indicators')return metrics([stat('تصمیم‌های ثبت‌شده',fa(db.decisions.length),'سابقه محلی','purple'),stat('نتایج ثبت‌شده',fa(db.outcomes.length),'واقعی بودن نیازمند مدرک','blue'),stat('درس‌آموخته‌ها',fa(db.lessons.length),'تأیید جداگانه لازم است','green'),stat('ارزش حفاظت‌شده','—','NOT YET VERIFIED','orange')])+card('خلاصه شاخص‌های کلان نمای مدیرعامل (DEMO_SYNTHETIC)',table(['شاخص کلان صفحه اصلی','مقدار نمایشی','پروژه‌های مرتبط','صفحه تخصصی مرتبط','عملیات'],[
   ['وضعیت نقدینگی','۲ مرحله در معرض تأخیر (≈ ۱,۱۸۰ میلیارد تومان)','P-1405، P-1398','منابع و ظرفیت ← نقدینگی',button('مشاهده نقدینگی','nav-direct','secondary','data-target-page="resources" data-target-view="cash"')],
   ['ظرفیت کلیدی','۱ محدودیت گلوگاهی (کسری ۶ ساعت ایستگاه آزمون)','P-1398','منابع و ظرفیت ← ظرفیت و بارگذاری',button('مشاهده ظرفیت','nav-direct','secondary','data-target-page="resources" data-target-view="capacity"')],
   ['وضعیت حاشیه پروژه‌ها','۲ پروژه در معرض کاهش حاشیه سود','P-1405، P-1398','نقشه ریسک ← زنجیره اثر',button('مشاهده اثر حاشیه','nav-direct','secondary','data-target-page="risk" data-target-view="impact"')],
   ['وضعیت تحویل مشتری','۳ تعهد تحویل در معرض خطر','P-1405، P-1398، P-1412','پروژه‌ها ← تعهدات',button('مشاهده تعهدات','nav-direct','secondary','data-target-page="projects" data-target-view="commitments"')]
 ]))+card('تفکیک شاخص‌ها و مرزبندی حقیقت داده',table(['مفهوم','معنا','وضعیت فعلی'],[['PLAN','خط مبنای مصوب','INTERNAL SOURCE REQUIRED'],['ACTUAL','واقعیت ثبت‌شده با مدرک','INTERNAL SOURCE REQUIRED'],['Value at Risk','ارزش بالقوه در معرض ریسک؛ نه زیان تحقق‌یافته','NOT YET QUANTIFIED'],['Realized Loss','زیان تحقق‌یافته مستند','NOT YET QUANTIFIED'],['Protected Value','اثر حفاظتی اثبات‌شده','NOT YET VERIFIED']].map(r=>[r[0],r[1],badge(r[2],'warn')])));
 if(view==='trend')return card('روند ارزش در معرض ریسک',empty('INSUFFICIENT HISTORY','نمودار روند فقط پس از وجود snapshotهای تاریخ‌دار معتبر و روش محاسبه ثابت نمایش داده می‌شود.','INSUFFICIENT HISTORY'));
 return card('حافظه تصمیم و بازسازی استدلال',db.decisions.length?table(['زمان','پرونده','گزینه','امکان‌پذیری','تصمیم‌گیر','دلیل','وضعیت'],db.decisions.map((d)=>[esc(d.createdAt||'نشست فعلی'),esc(d.title),esc(d.optionName),badge(d.feasibility||'ثبت دمو','warn'),esc(d.owner||'تعیین نشده'),esc(d.rationale||'ثبت نشده'),badge(d.status||'LOCAL DEMO','neutral')])):empty('حافظه تصمیم خالی است','ابتدا گزینه را ارزیابی و سپس تصمیم انسانی را ثبت کنید. استدلال، نتیجه ارزیابی و وضعیت اجرا باید حفظ شوند.','NO DECISION YET'))+card('ثبت تصمیم انسانی (دمو)',form('decision',[select('پرونده / سناریو','scenario',Object.keys(scenarios).map(k=>[k,scenarios[k].id+' · '+scenarios[k].title])),select('گزینه','option',Object.keys(scenarios).flatMap(k=>scenarios[k].options.map(o=>[k+'|'+o.id,scenarios[k].id+' · '+o.name]))),input('تصمیم‌گیر مسئول','owner','نقش/سمت مسئول'),input('دلیل و ریسک پذیرفته‌شده','rationale','مبنای انتخاب، شواهد و ریسک باقی‌مانده'),select('وضعیت ثبت','status',[['DECIDED','تصمیم ثبت شد'],['PENDING','نیازمند بررسی'],['REJECTED','رد شد']])],'ثبت تصمیم محلی'));
}


const PVPT_DEFAULT_RACI_FEATURES = [
  { id: 'F01', name: 'نمای کلان مدیرعامل و شاخص‌های کلان', page: 'home', view: 'overview', raci: { ceo: 'A', manager: 'C', expert: 'I' } },
  { id: 'F02', name: 'نقشه ارزش و ریسک پروژه‌ها (VaR vs PNR)', page: 'risk', view: 'map', raci: { ceo: 'A', manager: 'R', expert: 'I' } },
  { id: 'F03', name: 'سبد محصولات ۶گانه و برنامه ۱۴۰۴', page: 'portfolio', view: 'families', raci: { ceo: 'I', manager: 'A', expert: 'C' } },
  { id: 'F04', name: 'ساختار WBS ← Activity ← Component ← Order', page: 'projects', view: 'wbs_economics', raci: { ceo: 'I', manager: 'A', expert: 'R' } },
  { id: 'F05', name: 'چرخه سفارش‌ها و گیت پیش‌نیاز (REL→PCNF→CNF→TECO)', page: 'projects', view: 'wbs_economics', raci: { ceo: 'I', manager: 'C', expert: 'R' } },
  { id: 'F06', name: 'داشبورد پیشرفت فیزیکی Plan/Actual و SPI', page: 'portfolio', view: 'wbs_economics', raci: { ceo: 'I', manager: 'A', expert: 'R' } },
  { id: 'F07', name: 'داشبورد پیشرفت هزینه‌ای BOM + Routing و CV/CPI', page: 'portfolio', view: 'wbs_economics', raci: { ceo: 'C', manager: 'A', expert: 'I' } },
  { id: 'F08', name: 'داشبورد تولید اقتصادی و خواب سرمایه', page: 'portfolio', view: 'wbs_economics', raci: { ceo: 'A', manager: 'R', expert: 'I' } },
  { id: 'F09', name: 'روند زمانی Snapshotها (Trend)', page: 'portfolio', view: 'wbs_economics', raci: { ceo: 'I', manager: 'A', expert: 'C' } },
  { id: 'F10', name: 'ثبت چالش دینامیک و ماتریس سه‌بعدی + سایر', page: 'issues', view: 'register', raci: { ceo: 'I', manager: 'C', expert: 'R' } },
  { id: 'F11', name: 'ارزیابی وابسته به شدت (ساده کارشناس vs مدیر)', page: 'issues', view: 'register', raci: { ceo: 'I', manager: 'A', expert: 'R' } },
  { id: 'F12', name: 'گلوگاه‌های ۵M، نقدینگی و گاردریل کانبیلیزیشن', page: 'issues', view: 'bottlenecks', raci: { ceo: 'C', manager: 'R', expert: 'C' } },
  { id: 'F13', name: 'مقایسه، امتیازدهی و تصویب/رد راهکارها', page: 'solutions', view: 'pipeline', raci: { ceo: 'A', manager: 'R', expert: 'C' } },
  { id: 'F14', name: 'پنجره‌های مداخله و شبیه‌سازی قیود', page: 'interventions', view: 'windows', raci: { ceo: 'C', manager: 'A', expert: 'I' } },
  { id: 'F15', name: 'پایش اجرا، نتایج واقعی و درس‌آموخته‌ها', page: 'memory', view: 'outcomes', raci: { ceo: 'I', manager: 'A', expert: 'R' } },
  { id: 'F16', name: 'تنظیمات، RACI پویا و منشأ داده', page: 'sources', view: 'readiness', raci: { ceo: 'A', manager: 'R', expert: 'I' } }
];

function getEffectiveRaciList() {
  const overrides = (sections.preferences && sections.preferences.raciOverrides) || db.raciOverrides || {};
  return PVPT_DEFAULT_RACI_FEATURES.map(f => ({
    ...f,
    raci: { ...f.raci, ...(overrides[f.id] || {}) }
  }));
}

function validateRaciAssignment(featId, nextRaci) {
  const validCodes = ['R', 'A', 'C', 'I'];
  for (const role of ['ceo', 'manager', 'expert']) {
    if (!validCodes.includes(nextRaci[role])) {
      return { ok: false, reason: 'کد نقش نامعتبر است (' + role + ').' };
    }
  }
  if (['F01', 'F13'].includes(featId) && nextRaci.expert === 'A') {
    return { ok: false, reason: 'تعارض معنایی: نقش تصمیم‌گیر کلان (A) در تصمیم‌های راهبردی نباید به کارشناس واگذار شود.' };
  }
  if (['F05', 'F10'].includes(featId) && !['R', 'A'].includes(nextRaci.expert)) {
    return { ok: false, reason: 'تعارض معنایی: کارشناس مسئول منبع کلیدی باید در ثبت چالش یا اجرای سفارش حداقل نقش R داشته باشد.' };
  }
  if (!['R', 'A'].includes(nextRaci.ceo) && !['R', 'A'].includes(nextRaci.manager) && !['R', 'A'].includes(nextRaci.expert)) {
    return { ok: false, reason: 'فیچر بدون مالک اجرایی/تصمیم‌گیر (R یا A) نمی‌تواند ثبت شود.' };
  }
  return { ok: true, reason: '' };
}

function renderDynamicRaciSettingsCard() {
  const list = getEffectiveRaciList();
  const codeOpts = [['R', 'R · مجری / مسئول اجرا'], ['A', 'A · پاسخگو / تصمیم‌گیر'], ['C', 'C · مشورت‌دهنده'], ['I', 'I · مطلع']];
  const roleBadge = (code) => badge(code, code === 'A' ? 'bad' : code === 'R' ? 'blue' : code === 'C' ? 'warn' : 'neutral');

  return card('ماتریس RACI پویای ۱۶ فیچر در ۳ کارتابل (قابل تغییر و ذخیره در دیتابیس)',
    '<p class="app-muted">تفکیک اولیه بر اساس نقش مدیرعامل، مدیر میانی و کارشناس بارگذاری شده است. هر تغییر با کنترل یکپارچگی معنایی در بخش تنظیمات دیتابیس (<code>preferences</code>) ذخیره می‌شود.</p>'
    + table(
      ['کد', 'فیچر / امکان', 'نقش فعلی (مدیرعامل / مدیر / کارشناس)', 'تغییر نقش مدیرعامل', 'تغییر نقش مدیر میانی', 'تغییر نقش کارشناس', 'ذخیره'],
      list.map(f => {
        const sel = (roleName, curVal) => '<select data-raci-role="' + esc(roleName) + '" data-raci-feat="' + esc(f.id) + '" style="padding:4px 6px;font-size:10.5px;border-radius:6px;border:1px solid #cbd5e1">'
          + codeOpts.map(([c, lbl]) => '<option value="' + esc(c) + '"' + (c === curVal ? ' selected' : '') + '>' + esc(lbl) + '</option>').join('')
          + '</select>';
        return [
          '<b>' + esc(f.id) + '</b>',
          '<b>' + esc(f.name) + '</b><small style="display:block;color:#64748b">' + esc(f.page + '/' + f.view) + '</small>',
          roleBadge(f.raci.ceo) + ' ' + roleBadge(f.raci.manager) + ' ' + roleBadge(f.raci.expert),
          sel('ceo', f.raci.ceo),
          sel('manager', f.raci.manager),
          sel('expert', f.raci.expert),
          button('ثبت RACI ✓', 'save-raci-feature', 'primary', 'data-feat-id="' + esc(f.id) + '"')
        ];
      })
    )
    + '<div style="margin-top:10px">' + button('بازنشانی ماتریس RACI به حالت اولیه', 'reset-raci-matrix', 'secondary') + '</div>'
  );
}


/* ================== ISOLATED DESIGN STUDIO ("صفحه طراحی") ================== */
let dsCartableFilter = 'all';

const DS_FEATURE_META = {
  F01: { group: 'exec', agent: 'ایجنت UI راهبردی (Executive Cockpit)' },
  F02: { group: 'exec', agent: 'ایجنت UI ریسک و تحلیل بصری (Risk Viz)' },
  F03: { group: 'wbs',  agent: 'ایجنت UI سبد محصول و برنامه ۱۴۰۴' },
  F04: { group: 'wbs',  agent: 'ایجنت UI معماری WBS و ردیابی ساخت' },
  F05: { group: 'wbs',  agent: 'ایجنت UI عملیات کارگاهی و چرخه Order' },
  F06: { group: 'wbs',  agent: 'ایجنت UI داشبورد فیزیکی و TECO' },
  F07: { group: 'wbs',  agent: 'ایجنت UI کنترل هزینه (BOM & Routing)' },
  F08: { group: 'exec', agent: 'ایجنت UI تولید اقتصادی و ارزش' },
  F09: { group: 'wbs',  agent: 'ایجنت UI روند زمانی و Snapshot' },
  F10: { group: 'ops',  agent: 'ایجنت UI فرم‌های پویا (کارشناس منبع)' },
  F11: { group: 'ops',  agent: 'ایجنت UI گردش‌کار و ارزیابی شدت' },
  F12: { group: 'ops',  agent: 'ایجنت UI گلوگاه ۵M و گاردریل' },
  F13: { group: 'exec', agent: 'ایجنت UI امتیازدهی و تصویب راهکار' },
  F14: { group: 'ops',  agent: 'ایجنت UI پنجره مداخله و شبیه‌سازی' },
  F15: { group: 'ops',  agent: 'ایجنت UI پایش اجرا و حافظه سازمانی' },
  F16: { group: 'gov',  agent: 'ایجنت UI حاکمیت، RACI و منشأ داده' }
};

function getApprovedDesignFeatures() {
  const fromPref = sections.preferences && sections.preferences.approvedDesignFeatures;
  return Array.isArray(fromPref) ? fromPref : (Array.isArray(db.approvedDesignFeatures) ? db.approvedDesignFeatures : []);
}

function renderDsFeatureWidget(featId, wbsData) {
  const { rows, summaries } = wbsData;
  const avgPlanPhys = summaries.length ? summaries.reduce((s, x) => s + x.planPhysPct, 0) / summaries.length : 0;
  const avgActPhys = summaries.length ? summaries.reduce((s, x) => s + x.actualGovernedPct, 0) / summaries.length : 0;
  const avgRawTeco = summaries.length ? summaries.reduce((s, x) => s + x.actualTecoOnlyPct, 0) / summaries.length : 0;
  const sumPlanCost = summaries.reduce((s, x) => s + x.totalPlanCost, 0);
  const sumActualCost = summaries.reduce((s, x) => s + x.actualCostKnown, 0);
  const sumSettled = summaries.reduce((s, x) => s + x.settledTecoCost, 0);
  const sumRealized = summaries.reduce((s, x) => s + x.realizedEconomicValueM, 0);
  const sumCarrying = summaries.reduce((s, x) => s + x.cashCarryingCostM, 0);
  const sumNet = summaries.reduce((s, x) => s + x.netEconomicValueM, 0);
  const costPct = sumPlanCost > 0 ? Math.min(100, (sumActualCost / sumPlanCost) * 100) : 0;
  const avgSpi = avgPlanPhys > 0 ? (avgActPhys / avgPlanPhys) : 0;
  const avgCpi = sumActualCost > 0 ? ((sumPlanCost * (avgPlanPhys / 100)) / sumActualCost) : 0;

  switch (featId) {
    case 'F01':
      return '<div class="ds-kpi-mini-grid">'
        + '<div class="ds-kpi-mini"><span>ارزش در معرض خطر</span><strong style="color:#dc2626">۳,۲۵۰ م.ت</strong><small>۴ پروژه (DEMO)</small></div>'
        + '<div class="ds-kpi-mini"><span>تعهدات پرریسک</span><strong style="color:#d97706">۳ پروژه</strong><small>P-1405 / 1398 / 1412</small></div>'
        + '<div class="ds-kpi-mini"><span>نقدینگی در تأخیر</span><strong style="color:#b45309">۱,۱۸۰ م.ت</strong><small>۲ مرحله وصول</small></div>'
        + '<div class="ds-kpi-mini"><span>تصمیم‌های ضروری</span><strong style="color:#1d4ed8">' + fa(2 + (db.decisions?.length || 0)) + ' پرونده</strong><small>نیازمند اقدام</small></div>'
        + '</div>'
        + '<div class="ds-flow-pills"><span class="ds-pill warn">DEMO_SYNTHETIC</span><span class="ds-pill">اتصال ERP: غیرفعال</span></div>';

    case 'F02':
      return '<svg viewBox="0 0 360 135" style="width:100%;height:auto;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc">'
        + '<rect x="34" y="10" width="110" height="54" fill="#fef2f2"/><rect x="144" y="10" width="204" height="54" fill="#f8fafc"/>'
        + '<rect x="34" y="64" width="150" height="50" fill="#fffbeb"/><rect x="184" y="64" width="164" height="50" fill="#ecfdf5"/>'
        + '<line x1="34" y1="10" x2="34" y2="114" stroke="#94a3b8" stroke-width="1.2"/><line x1="34" y1="114" x2="348" y2="114" stroke="#94a3b8" stroke-width="1.2"/>'
        + '<text x="88" y="24" text-anchor="middle" font-size="9" font-weight="800" fill="#b91c1c">مداخله فوری</text>'
        + '<text x="275" y="104" text-anchor="middle" font-size="9" font-weight="700" fill="#15803d">وضعیت مطلوب</text>'
        + '<circle cx="62" cy="34" r="12" fill="#dc2626" opacity=".88"><title>P-1405: ۱,۲۰۰ میلیارد · ۵ روز</title></circle><text x="62" y="37" text-anchor="middle" font-size="7.5" fill="#fff" font-weight="800">1405</text>'
        + '<circle cx="96" cy="52" r="9.5" fill="#ef4444" opacity=".88"><title>P-1398: ۸۵۰ میلیارد · ۱۲ روز</title></circle><text x="96" y="55" text-anchor="middle" font-size="7" fill="#fff" font-weight="800">1398</text>'
        + '<circle cx="155" cy="48" r="8.5" fill="#f59e0b" opacity=".9"><title>P-1412: ۶۰۰ میلیارد · ۲۸ روز</title></circle>'
        + '<circle cx="215" cy="82" r="7" fill="#eab308" opacity=".9"><title>P-1401: ۲۳۰ میلیارد</title></circle>'
        + '<circle cx="290" cy="88" r="6" fill="#16a34a" opacity=".9"><title>پروژه‌های مطلوب</title></circle>'
        + '<text x="190" y="129" text-anchor="middle" font-size="9" fill="#475569" font-weight="700">زمان تا نقطه غیرقابل بازگشت (PNR · روز) →</text>'
        + '</svg>';

    case 'F03':
      return '<div class="ds-kpi-mini-grid">'
        + '<div class="ds-kpi-mini"><span>خانواده‌های رسمی</span><strong>۶ خانواده</strong><small>PUBLIC_VERIFIED</small></div>'
        + '<div class="ds-kpi-mini"><span>ژنراتور ۱۴۰۴</span><strong>۳۴ واحد</strong><small>جداول الف تا ز</small></div>'
        + '<div class="ds-kpi-mini"><span>باس‌داکت ۱۴۰۴</span><strong>۱۷ ردیف</strong><small>گاز و بخار</small></div>'
        + '<div class="ds-kpi-mini"><span>توربین بادی</span><strong>۱۰ ست</strong><small>۲.۵ مگاوات</small></div>'
        + '</div>';

    case 'F04':
      return '<div class="ds-flow-pills">'
        + '<span class="ds-pill primary">۶ خانواده محصول</span><span>←</span>'
        + '<span class="ds-pill primary">' + fa(summaries.length) + ' پروژه فعال</span><span>←</span>'
        + '<span class="ds-pill primary">' + fa(rows.length) + ' گره WBS</span><span>←</span>'
        + '<span class="ds-pill good">' + fa(rows.length) + ' سفارش تولید</span>'
        + '</div>'
        + '<div class="ds-subbox"><strong>کنترل وزن WBS در کل پروژه‌ها:</strong> مجموع وزن کامپوننت‌ها در تمام ۷ پروژه برابر ۱۰۰٪ است و هیچ گره یتیم یا نامتصل وجود ندارد.</div>';

    case 'F05': {
      const counts = { CREATED: 0, REL: 0, PCNF: 0, CNF: 0, TECO: 0 };
      rows.forEach(r => { counts[r.order_status] = (counts[r.order_status] || 0) + 1; });
      return '<div class="ds-stepper">'
        + ['CREATED', 'REL', 'PCNF', 'CNF', 'TECO'].map(st =>
          '<div class="ds-step' + (st === 'TECO' ? ' teco' : '') + '"><b>' + st + '</b><strong>' + fa(counts[st] || 0) + '</strong></div>'
        ).join('')
        + '</div>'
        + '<div class="ds-flow-pills"><span class="ds-pill good">گیت پیش‌نیاز (Predecessor) فعال</span><span class="ds-pill">منع بازگشت وضعیت</span></div>';
    }

    case 'F06':
      return '<div class="ds-bar-row"><div class="ds-bar-label"><span>پیشرفت برنامه‌ای (Plan)</span><span>' + avgPlanPhys.toFixed(1) + '٪</span></div><div class="ds-bar-track"><div class="ds-bar-fill" style="width:' + Math.min(100, avgPlanPhys).toFixed(1) + '%"></div></div></div>'
        + '<div class="ds-bar-row"><div class="ds-bar-label"><span>پیشرفت واقعی معتبر (TECO + شاهد)</span><span>' + avgActPhys.toFixed(1) + '٪</span></div><div class="ds-bar-track"><div class="ds-bar-fill green" style="width:' + Math.min(100, avgActPhys).toFixed(1) + '%"></div></div></div>'
        + '<div class="ds-bar-row"><div class="ds-bar-label"><span>پیشرفت صرفاً TECO (بدون فیلتر شاهد)</span><span>' + avgRawTeco.toFixed(1) + '٪</span></div><div class="ds-bar-track"><div class="ds-bar-fill amber" style="width:' + Math.min(100, avgRawTeco).toFixed(1) + '%"></div></div></div>'
        + '<div class="ds-flow-pills"><span class="ds-pill ' + (avgSpi >= 0.9 ? 'good' : 'warn') + '">SPI میانگین: ' + avgSpi.toFixed(2) + '</span></div>';

    case 'F07':
      return '<div class="ds-kpi-mini-grid">'
        + '<div class="ds-kpi-mini"><span>بودجه BOM+Routing</span><strong>' + fa(Math.round(sumPlanCost)) + ' م.ت</strong><small>Plan</small></div>'
        + '<div class="ds-kpi-mini"><span>هزینه واقعی ثبت‌شده</span><strong style="color:#d97706">' + fa(Math.round(sumActualCost)) + ' م.ت</strong><small>' + costPct.toFixed(1) + '٪ بودجه</small></div>'
        + '<div class="ds-kpi-mini"><span>تسویه‌شده TECO</span><strong style="color:#15803d">' + fa(Math.round(sumSettled)) + ' م.ت</strong><small>CPI: ' + avgCpi.toFixed(2) + '</small></div>'
        + '</div>'
        + '<div class="ds-bar-row"><div class="ds-bar-label"><span>نرخ جذب هزینه واقعی به بودجه کل</span><span>' + costPct.toFixed(1) + '٪</span></div><div class="ds-bar-track"><div class="ds-bar-fill amber" style="width:' + costPct.toFixed(1) + '%"></div></div></div>';

    case 'F08':
      return '<div class="ds-kpi-mini-grid">'
        + '<div class="ds-kpi-mini"><span>ارزش اقتصادی محقق</span><strong style="color:#15803d">' + fa(Math.round(sumRealized)) + ' م.ت</strong><small>بر پایه پیشرفت معتبر</small></div>'
        + '<div class="ds-kpi-mini"><span>هزینه خواب سرمایه</span><strong style="color:#dc2626">' + fa(Math.round(sumCarrying)) + ' م.ت</strong><small>نرخ سالانه ۳۶٪</small></div>'
        + '<div class="ds-kpi-mini"><span>خالص تولید اقتصادی</span><strong style="color:#1d4ed8">' + fa(Math.round(sumNet)) + ' م.ت</strong><small>پس از کسر هزینه و تأخیر</small></div>'
        + '</div>';

    case 'F09': {
      const snaps = Array.isArray(db.wbsTrendSnapshots) ? db.wbsTrendSnapshots : [];
      if (!snaps.length) {
        return '<div class="ds-subbox"><strong>وضعیت تاریخچه روند:</strong> هنوز اسنپ‌شاتی در این نشست ثبت نشده است. با هر تغییر وضعیت سفارش (<code>REL → TECO</code>) یا کلیک زیر، نقطه روند ثبت و در دیتابیس ذخیره می‌شود.</div>'
          + '<div>' + button('ثبت یک نقطه روند تستی در دیتابیس +', 'ds-capture-snapshot', 'secondary') + '</div>';
      }
      return '<div class="ds-kpi-mini-grid">'
        + snaps.slice(0, 3).map(sp =>
          '<div class="ds-kpi-mini"><span>' + esc(sp.at) + '</span><strong>' + fa(sp.actualPhysPct) + '٪ فیزیکی</strong><small>هزینه ' + fa(sp.costActualPct) + '٪ · ' + esc(sp.reason) + '</small></div>'
        ).join('')
        + '</div>';
    }

    case 'F10':
      return '<div class="ds-flow-pills">'
        + '<span class="ds-pill primary">۸ منبع کلیدی دامنه + سایر</span><span>←</span>'
        + '<span class="ds-pill primary">رخداد مجاز</span><span>←</span>'
        + '<span class="ds-pill primary">عنوان چالش + سایر</span><span>←</span>'
        + '<span class="ds-pill good">شاهد کارگاهی لینک‌شده</span>'
        + '</div>'
        + '<div class="ds-subbox"><strong>قفل حساب ثبت‌کننده:</strong> <code>expert.keyres@pars.local</code> (ثابت برای کارتابل کارشناس)</div>';

    case 'F11':
      return '<div class="ds-split-two">'
        + '<div class="ds-subbox"><strong>مسیر شدت کم / متوسط</strong>ارزیابی ساده در سطح کارشناس ← ورود مستقیم به پیشنهاد و اجرای راهکار در سطح واحد.</div>'
        + '<div class="ds-subbox"><strong>مسیر شدت بحرانی</strong>ارجاع اجباری به کارتابل مدیر ← کمی‌سازی ۳ مرحله‌ای (تکمیل ← تحویل ← وصول) ← ارجاع به کمیته.</div>'
        + '</div>';

    case 'F12':
      return '<div class="ds-flow-pills">'
        + '<span class="ds-pill bad">Material: C-117</span>'
        + '<span class="ds-pill bad">Machine: FAT Bay</span>'
        + '<span class="ds-pill warn">Method: BOM P-1412</span>'
        + '<span class="ds-pill warn">Money: لگ خزانه ۲۸ روز</span>'
        + '</div>'
        + '<div class="ds-subbox"><strong>گاردریل کانبیلیزیشن:</strong> استقراض قطعه فقط با تطابق ۱۰۰٪ متالورژی + سفارش جبرانی در حاشیه ایمنی LRM مجاز است.</div>';

    case 'F13':
      return '<div class="ds-flow-pills">'
        + '<span class="ds-pill good">۱. ظرفیت ✓</span><span class="ds-pill good">۲. کیفیت ✓</span><span class="ds-pill good">۳. بودجه ✓</span><span class="ds-pill good">۴. موعد ✓</span><span class="ds-pill good">۵. اثر متقابل ✓</span>'
        + '</div>'
        + '<div class="ds-kpi-mini-grid">'
        + '<div class="ds-kpi-mini"><span>امتیاز ROI</span><strong>۴۰ امتیاز</strong><small>بازده خالص مالی</small></div>'
        + '<div class="ds-kpi-mini"><span>سرعت بازیابی</span><strong>۳۰ امتیاز</strong><small>روزهای بازیابی‌شده</small></div>'
        + '<div class="ds-kpi-mini"><span>اثر و ریسک</span><strong>۳۰ امتیاز</strong><small>با ضریب درس‌آموخته</small></div>'
        + '</div>';

    case 'F14':
      return '<div class="ds-split-two">'
        + '<div class="ds-subbox"><strong>پنجره فوری DEMO-01 (P-1405)</strong>مهلت ۵ روز · قطعه بحرانی C-117 · شبیه‌سازی زمان/بودجه فرضی.</div>'
        + '<div class="ds-subbox"><strong>پنجره نزدیک DEMO-02 (P-1398)</strong>مهلت ۱۲ روز · کسری ۶ ساعت ایستگاه آزمون مشترک MACH-TEST-01.</div>'
        + '</div>';

    case 'F15':
      return '<div class="ds-flow-pills">'
        + '<span class="ds-pill primary">شروع اجرا</span><span>→</span>'
        + '<span class="ds-pill primary">گزارش پیشرفت + شاهد</span><span>→</span>'
        + '<span class="ds-pill good">نتیجه مشاهده‌شده</span><span>→</span>'
        + '<span class="ds-pill good">ارزیابی اثربخشی</span><span>→</span>'
        + '<span class="ds-pill warn">ضریب درس‌آموخته</span>'
        + '</div>'
        + '<div class="ds-subbox"><strong>پرونده‌های فعال در حافظه:</strong> ' + fa(mang07Cases.length) + ' پرونده آموزشی · ' + fa(db.decisions.length) + ' تصمیم محلی ثبت‌شده.</div>';

    case 'F16': {
      const ovCount = Object.keys((sections.preferences && sections.preferences.raciOverrides) || {}).length;
      return '<div class="ds-kpi-mini-grid">'
        + '<div class="ds-kpi-mini"><span>فیچرهای RACI</span><strong>۱۶ فیچر</strong><small>' + fa(ovCount) + ' تغییر سفارشی</small></div>'
        + '<div class="ds-kpi-mini"><span>پوسته و زبان</span><strong>' + esc(currentTheme) + ' / ' + esc(currentLang.toUpperCase()) + '</strong><small>ذخیره در SQLite</small></div>'
        + '<div class="ds-kpi-mini"><span>پایگاه داده</span><strong>SQLite</strong><small>workspace + master</small></div>'
        + '</div>';
    }

    default:
      return '<p class="app-muted">ماژول طراحی آماده بررسی است.</p>';
  }
}

function viewDesignStudio(view) {
  const list = getEffectiveRaciList();
  const approved = getApprovedDesignFeatures();
  const wbsData = computeProjectWbsMetrics('', '', '');

  const filtered = list.filter(f => {
    const meta = DS_FEATURE_META[f.id] || { group: 'ops' };
    if (view && view !== 'all' && meta.group !== view) return false;
    if (dsCartableFilter === 'ceo') return ['A', 'R'].includes(f.raci.ceo);
    if (dsCartableFilter === 'manager') return ['A', 'R'].includes(f.raci.manager);
    if (dsCartableFilter === 'expert') return ['A', 'R'].includes(f.raci.expert);
    return true;
  });

  const toolbar = '<div class="ds-toolbar">'
    + '<div class="ds-toolbar-meta">'
    + '<span class="ds-progress-pill">تأییدشده برای استقرار در کارتابل: ' + fa(approved.length) + ' از ۱۶ فیچر</span>'
    + '<span style="font-size:11px;color:#64748b">فیلتر پیش‌نمایش بر اساس مالکیت R/A در ماتریس RACI:</span>'
    + '</div>'
    + '<div class="ds-filter-pills">'
    + [['all', 'همه کارتابل‌ها (۱۶)'], ['ceo', 'مالکیت مدیرعامل (A/R)'], ['manager', 'مالکیت مدیر میانی (A/R)'], ['expert', 'مالکیت کارشناس (A/R)']].map(([k, lbl]) =>
      '<button type="button" class="ds-filter-btn' + (dsCartableFilter === k ? ' active' : '') + '" data-action="ds-filter-cartable" data-ds-role="' + k + '">' + lbl + '</button>'
    ).join('')
    + '</div>'
    + '</div>';

  const cardsHtml = filtered.map(f => {
    const meta = DS_FEATURE_META[f.id] || { group: 'ops', agent: 'ایجنت طراحی UI' };
    const isOk = approved.includes(f.id);
    const raciChips = '<div class="ds-raci-row">'
      + '<span class="ds-raci-chip c-' + esc(f.raci.ceo) + '">مدیرعامل: ' + esc(f.raci.ceo) + '</span>'
      + '<span class="ds-raci-chip c-' + esc(f.raci.manager) + '">مدیر: ' + esc(f.raci.manager) + '</span>'
      + '<span class="ds-raci-chip c-' + esc(f.raci.expert) + '">کارشناس: ' + esc(f.raci.expert) + '</span>'
      + '</div>';

    return '<article class="ds-card' + (isOk ? ' ds-approved' : '') + '" data-ds-feature="' + esc(f.id) + '">'
      + '<header class="ds-card-head">'
      + '<div class="ds-card-title-wrap">'
      + '<div class="ds-card-code-row"><span class="ds-code">' + esc(f.id) + '</span><span class="ds-card-agent">' + esc(meta.agent) + '</span></div>'
      + '<h3 class="ds-card-title">' + esc(f.name) + '</h3>'
      + '</div>'
      + raciChips
      + '</header>'
      + '<div class="ds-card-body">' + renderDsFeatureWidget(f.id, wbsData) + '</div>'
      + '<footer class="ds-card-foot">'
      + '<span class="ds-status-tag">' + (isOk ? '✓ تأییدشده برای استقرار در کارتابل متناظر' : '⏳ در انتظار بررسی و تأیید شما') + '</span>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
      + button(isOk ? 'لغو تأیید' : 'تأیید طراحی ✓', 'ds-toggle-approve', isOk ? 'secondary' : 'primary', 'data-feat-id="' + esc(f.id) + '"')
      + button('باز کردن صفحه مرتبط ↗', 'nav-direct', 'secondary', 'data-target-page="' + esc(f.page) + '" data-target-view="' + esc(f.view) + '"')
      + '</div>'
      + '</footer>'
      + '</article>';
  }).join('');

  return '<div class="app-notice"><strong>محیط ایزوله «صفحه طراحی» (Design Studio):</strong> تمام ۱۶ فیچر برنامه بدون ایجاد تغییر در صفحه اصلی و سایر صفحات، به‌صورت مجزا در این صفحه طراحی شده‌اند. پس از بررسی و زدن دکمه «تأیید طراحی ✓» روی هر فیچر، بر اساس ماتریس RACI در کارتابل متناظر مستقر خواهند شد.</div>'
    + toolbar
    + '<div class="ds-grid">' + (cardsHtml || empty('فیچری مطابق فیلتر یافت نشد', 'فیلتر کارتابل یا تب لایه را تغییر دهید.')) + '</div>';
}

function viewSources(view){
 if(view==='provenance')return card('دفتر منشأ داده',table(['منبع','دامنه','طبقه','محدودیت','اقدام'],[[ '<a href="'+officialUrl+'" target="_blank" rel="noopener">کاتالوگ رسمی PARS</a>','نام مدل‌های محصول',badge('PUBLIC_VERIFIED','good'),'اثبات‌کننده پروژه/تعهد/مالی نیست','مرجع محصول'],['product-project-fixture.json','ساختار خانواده‌ها و مدل‌های نمونه',badge('DEMO / PUBLIC MIX','warn'),'تخصیص‌ها و روابط پروژه دمو هستند','مشاهده فایل'],['منابع داخلی SAP / P6 / MES','پروژه، تعهد، ظرفیت، واقعیات',badge('NOT CONNECTED','bad'),'به مالک و اتصال داخلی نیاز دارد','اتصال لازم'],['مالی و خزانه','نقدینگی، حاشیه، exposure',badge('NOT CONNECTED','bad'),'ارقام فعلاً NULL هستند','اتصال لازم'],...db.sources.map(src=>[esc(src.name),esc(src.url||'—'),provenance(src),esc(src.owner||'منبع محلی'),badge('LOCAL DEMO','warn')])]))+card('ثبت مرجع داده محلی',form('source',[input('نام منبع','name','نام سیستم / سند'),input('URL یا شناسه مرجع','url','https://…'),select('طبقه','class',[['PUBLIC_VERIFIED','مرجع عمومی'],['INTERNAL_VERIFIED','داده داخلی تأییدشده'],['USER_APPROVED_ASSUMPTION','فرض تأییدشده'],['DEMO_SYNTHETIC','دموی ساختگی'],['UNKNOWN','نامشخص']]),input('مالک و زمان اعتبار','owner','مالک داده / تاریخ')],'ثبت مرجع محلی'));
 if(view==='assumptions')return card('فرضیات و تأییدها',db.assumptions.length?table(['فرض','دامنه','تأییدکننده','وضعیت'],db.assumptions.map(a=>[esc(a.text),esc(a.scope),esc(a.owner),badge(a.status,'warn')])):empty('فرض تأییدشده‌ای ثبت نشده است','فرض‌های سناریو فقط در محیط دمو هستند. برای ارتقا به فرض تأییدشده، مالک و دامنه تأیید باید ثبت شوند.','NO APPROVED ASSUMPTIONS'))+card('ثبت فرضیه قابل تأیید',form('assumption',[input('شرح فرض','text','فرضیه صریح'),input('دامنه و محدودیت','scope','دامنه کاربرد'),input('مالک تأیید','owner','نقش/سمت'),select('وضعیت','status',[['PROPOSED','پیشنهادی'],['USER_APPROVED_ASSUMPTION','تأییدشده توسط کاربر']])],'ثبت فرض محلی'));
 if(view==='registry')return card('کاتالوگ منابع داده',table(['سیستم','مالکیت داده','داده مورد انتظار','وضعیت اتصال'],[['SAP PP / PM / MM','تراکنش و سفارش تولید','سفارش، BOM، موجودی، ظرفیت','NOT CONNECTED'],['SAP FI/CO / خزانه','واقعی مالی و نقدینگی','هزینه، پرداخت، جریان نقد','NOT CONNECTED'],['Primavera P6','برنامه و خط مبنا','فعالیت، وابستگی، موعد','NOT CONNECTED'],['MES / SCADA','واقعیات اجرا','توقف، تولید، وضعیت ماشین','NOT CONNECTED'],['تدارکات / تأمین‌کننده','تعهد تأمین','سفارش، موعد، رسید','NOT CONNECTED'],['قرارداد / CRM','تعهد مشتری','موعد قراردادی و تغییرات','NOT CONNECTED']].map(r=>[r[0],r[1],r[2],badge(r[3],'warn')])));
 if(view==='access')return card('نقش‌ها و مسئولیت‌های دسترسی',table(['نقش','مجاز به مشاهده','ثبت / تأیید','مرز اختیار'],[['کارشناس / مالک داده','موضوع و شواهد حوزه خود','ثبت issue و منبع','تأیید داده در حیطه مجاز'],['مدیر پروژه / مسئول تعهد','پروژه و تعهدات مرتبط','پیشنهاد گزینه و اقدام','تغییر تعهد فقط با مجوز'],['مالک منبع / برنامه‌ریزی','ظرفیت و تعارض منابع','تأیید ظرفیت و امکان‌پذیری','تخصیص منابع طبق اختیار'],['شورای مدیران','گزینه‌های شدنی و اثر','تصمیم و پذیرش ریسک','مسئولیت نهایی انسانی'],['مدیر سامانه','پیکربندی و دسترسی','تنظیم مدل / نقش','بدون تأیید خودکار تصمیم']]));
 function renderThemeLangCard() {
   const isEn = (currentLang === 'en');
   const themeLabel = currentTheme === 'factory' ? (isEn ? 'Factory Theme (Carbon & Amber)' : 'پوسته صنعتی کارخانه') : (currentTheme === 'dark' ? (isEn ? 'Dark Night Theme' : 'پوسته تاریک شب') : (isEn ? 'Light Corporate Theme' : 'پوسته روشن روز'));
   const langLabel = currentLang === 'en' ? 'English (LTR)' : 'فارسی (راست‌به‌چپ / RTL)';

   return card(isEn ? 'System Visual Theme & Language Preferences' : 'تنظیمات پوسته گرافیکی و زبان سامانه (Theme & Language)',
     '<div style="display:grid;gap:16px">' +
       '<div class="app-filter-row" style="background:#f4f8fc;padding:16px;border-radius:12px;border:1px solid #d5e4f2;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px">' +
         '<div class="app-field">' +
           '<label style="display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px">' +
             '<span>' + (isEn ? '🎨 Visual Theme Selection' : '🎨 انتخاب پوسته گرافیکی (Theme)') + '</span>' +
             badge(themeLabel, 'blue') +
           '</label>' +
           '<select id="themeSelectorSettings" onchange="window.pvptApplyTheme(this.value)" style="width:100%;padding:10px;font-weight:700;border-radius:8px;border:1px solid #c2d6ea;background:#fff">' +
             '<option value="light"' + (currentTheme==='light'?' selected':'') + '>' + (isEn ? '☀️ Light Corporate Theme (Executive Baseline)' : '☀️ پوسته روشن (پیش‌فرض اجرایی)') + '</option>' +
             '<option value="dark"' + (currentTheme==='dark'?' selected':'') + '>' + (isEn ? '🌙 Dark Night Operations Theme' : '🌙 پوسته تاریک (اتاق وضعیت شب)') + '</option>' +
             '<option value="factory"' + (currentTheme==='factory'?' selected':'') + '>' + (isEn ? '🏭 Industrial Factory Floor Theme (Carbon & Amber)' : '🏭 پوسته صنعتی کارخانه (کربن و امبر)') + '</option>' +
           '</select>' +
         '</div>' +
         '<div class="app-field">' +
           '<label style="display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px">' +
             '<span>' + (isEn ? '🌐 Interface Language & Layout' : '🌐 انتخاب زبان و چیدمان (Language & Direction)') + '</span>' +
             badge(langLabel, 'good') +
           '</label>' +
           '<select id="langSelectorSettings" onchange="window.pvptApplyLanguage(this.value)" style="width:100%;padding:10px;font-weight:700;border-radius:8px;border:1px solid #c2d6ea;background:#fff">' +
             '<option value="fa"' + (currentLang==='fa'?' selected':'') + '>🇮🇷 فارسی — راست‌به‌چپ (RTL - Persian Executive)</option>' +
             '<option value="en"' + (currentLang==='en'?' selected':'') + '>🇬🇧 English — Left-to-Right (LTR - International)</option>' +
           '</select>' +
         '</div>' +
       '</div>' +

       '<div>' +
         '<h4 style="margin:0 0 10px;font-size:12px;font-weight:800">' + (isEn ? 'Direct Theme Tiles (1-Click Switch):' : 'انتخاب مستقیم پوسته گرافیکی با یک کلیک:') + '</h4>' +
         '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px">' +
           '<div style="border:2px solid ' + (currentTheme==='light'?'#2878cf':'#e2ebf3') + ';background:#ffffff;border-radius:10px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,0.04)">' +
             '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong>' + (isEn ? 'Light Theme' : 'پوسته روشن') + '</strong>' + (currentTheme==='light'?badge(isEn?'Active':'فعال','good'):'') + '</div>' +
             '<p style="font-size:10.5px;color:#6b8094;margin:0 0 10px;line-height:1.7">' + (isEn ? 'Executive baseline daylight theme matching reference design.' : 'تم استاندارد مدیریتی مطابق با طراحی اصلی و پرتردد.') + '</p>' +
             button(isEn ? 'Activate Light Theme' : 'فعال‌سازی پوسته روشن', 'set-theme', currentTheme==='light'?'primary':'secondary', 'data-theme="light"') +
           '</div>' +
           '<div style="border:2px solid ' + (currentTheme==='dark'?'#2878cf':'#263b50') + ';background:#111e2d;color:#e2edf8;border-radius:10px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,0.2)">' +
             '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong style="color:#e2edf8">' + (isEn ? 'Dark Theme' : 'پوسته تاریک') + '</strong>' + (currentTheme==='dark'?badge(isEn?'Active':'فعال','good'):'') + '</div>' +
             '<p style="font-size:10.5px;color:#8da6be;margin:0 0 10px;line-height:1.7">' + (isEn ? 'High-contrast dark palette for control rooms & low-light environments.' : 'پوسته تاریک با کنتراست بالا جهت اتاق‌های کنترل و پایش شبانه.') + '</p>' +
             button(isEn ? 'Activate Dark Theme' : 'فعال‌سازی پوسته تاریک', 'set-theme', currentTheme==='dark'?'primary':'secondary', 'data-theme="dark"') +
           '</div>' +
           '<div style="border:2px solid ' + (currentTheme==='factory'?'#f59e0b':'#30363d') + ';background:#161b22;color:#f3f4f6;border-radius:10px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,0.3)">' +
             '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong style="color:#fbbf24">' + (isEn ? 'Factory Theme' : 'پوسته صنعتی کارخانه') + '</strong>' + (currentTheme==='factory'?badge(isEn?'Active':'فعال','good'):'') + '</div>' +
             '<p style="font-size:10.5px;color:#9ca3af;margin:0 0 10px;line-height:1.7">' + (isEn ? 'Industrial carbon with safety amber accents for shop-floor telemetries.' : 'پوسته صنعتی کربن تیره با المان‌های هشدار زرد کارخانه‌ای.') + '</p>' +
             button(isEn ? 'Activate Factory Theme' : 'فعال‌سازی پوسته کارخانه', 'set-theme', currentTheme==='factory'?'primary':'secondary', 'data-theme="factory"') +
           '</div>' +
         '</div>' +
       '</div>' +

       '<div>' +
         '<h4 style="margin:0 0 10px;font-size:12px;font-weight:800">' + (isEn ? 'Direct Language & Direction Switcher:' : 'انتخاب مستقیم زبان و جهت نمایش:') + '</h4>' +
         '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px">' +
           '<div style="border:2px solid ' + (currentLang==='fa'?'#19a974':'#d6e5f2') + ';background:#ffffff;border-radius:10px;padding:12px">' +
             '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong>🇮🇷 فارسی (Persian - RTL)</strong>' + (currentLang==='fa'?badge(isEn?'Active':'فعال','good'):'') + '</div>' +
             '<p style="font-size:10.5px;color:#6b8094;margin:0 0 10px;line-height:1.7">' + (isEn ? 'Native Persian right-to-left layout for MAPNA executive board.' : 'زبان پیش‌فرض فارسی با چیدمان راست‌به‌چپ، اعداد فارسی و فونت وزیرمتن.') + '</p>' +
             button('تغییر به فارسی (RTL)', 'set-lang', currentLang==='fa'?'primary':'secondary', 'data-lang="fa"') +
           '</div>' +
           '<div style="border:2px solid ' + (currentLang==='en'?'#19a974':'#d6e5f2') + ';background:#ffffff;border-radius:10px;padding:12px">' +
             '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong>🇬🇧 English (LTR)</strong>' + (currentLang==='en'?badge(isEn?'Active':'فعال','good'):'') + '</div>' +
             '<p style="font-size:10.5px;color:#6b8094;margin:0 0 10px;line-height:1.7">' + (isEn ? 'English left-to-right interface with full metric and menu translations.' : 'چیدمان چپ‌به‌راست و ترجمه انگلیسی تمام منوها، جداول و شاخص‌ها.') + '</p>' +
             button('Switch to English (LTR)', 'set-lang', currentLang==='en'?'primary':'secondary', 'data-lang="en"') +
           '</div>' +
         '</div>' +
       '</div>' +
     '</div>'
   );
 }

 if(view==='config') {
   const isEn = (currentLang === 'en');
   return renderThemeLangCard() + card(isEn ? 'Model Governance & Hard Gate Architecture' : 'پیکربندی قواعد مدل و معماری دروازه‌های سخت', table(
     isEn ? ['Rule / Gate', 'Behavior & Constraint', 'Operational Status'] : ['قاعده / گیت', 'رفتار و قید', 'وضعیت فعلی'],
     isEn ? [
       ['Hard Gates', 'Dependency → Material → Machine → Manpower/Skill → Method → Cash', badge('Active in Demo Scenarios', 'good')],
       ['Feasibility Logic', 'FEASIBLE / PARTIALLY_FEASIBLE / NOT_FEASIBLE / UNKNOWN', badge('Verified Domain Engine', 'good')],
       ['Data Provenance', 'PUBLIC_VERIFIED / INTERNAL_VERIFIED / ASSUMPTION / DEMO', badge('Zero-Trust Labeling Active', 'good')],
       ['Cannibalization Guardrail', '100% Metallurgy Match + LRM Safety Margin Order Locked', badge('Zero-Trust Mandate Enforced', 'good')],
       ['No Feasible Option', 'Resource Crisis Escalation → Senior Executive Council', badge('Human Ownership Rule', 'good')]
     ] : [
       ['Hard gates', 'Dependency → Material → Machine → Manpower/Skill → Method → Cash', badge('فعال در سناریوهای محدود دمو', 'good')],
       ['Feasibility', 'FEASIBLE / PARTIALLY_FEASIBLE / NOT_FEASIBLE / UNKNOWN', badge('نمونه؛ تأیید عملیاتی لازم', 'good')],
       ['گاردریل کانبیلیزیشن', 'تطابق ۱۰۰٪ متالورژی + سفارش جبرانی در حاشیه ایمنی LRM', badge('دستورالعمل اجرایی مدیرعامل', 'good')],
       ['Data provenance', 'PUBLIC / INTERNAL / ASSUMPTION / DEMO / UNKNOWN', badge('نمایش برچسب‌ها فعال', 'good')],
       ['No feasible option', 'Resource crisis → escalate constraint change', badge('قاعده تصمیم انسانی', 'good')]
     ]
   ));
 }
 return renderDynamicRaciSettingsCard() + renderThemeLangCard() + card('آمادگی داده و موانع اتصال · اطلاعات داخلی موردنیاز',metrics([stat('کاتالوگ عمومی','موجود','نام مدل‌های محصول','green'),stat('پروژه و تعهد واقعی','—','INTERNAL SOURCE REQUIRED','orange'),stat('ظرفیت و موجودی واقعی','—','INTERNAL SOURCE REQUIRED','orange'),stat('داده مالی معتبر','—','NOT YET QUANTIFIED','red')])+table(['دامنه','حداقل داده لازم','وضعیت'],[['پروژه','شناسه داخلی، محصول، مالک، منبع','داده لازم'],['تعهد','نوع، موعد مصوب، تغییر رسمی، منبع','داده لازم'],['منابع','ظرفیت زمان‌مند، تقویم، رزرو و outage','داده لازم'],['مالی','مبلغ، ارز، دوره، روش، منبع و تأیید','داده لازم'],['نتیجه','مشاهده واقعی، تاریخ، مدرک و پیوند تصمیم','داده لازم'],['اتصال منابع داخلی','SAP / P6 / MES / Finance','NOT CONNECTED']].map(r=>[r[0],r[1],badge(r[2],'warn')])));
}

function viewIssues(view){
  const f=db.activeFilter;
  const issuesList = (db.issues && db.issues.length) ? db.issues : ceoDetailedIssues;
  const filtered = f?.project ? issuesList.filter(x => x.project_id === f.project) : issuesList;

  if (view === 'active') {
    const activeOnly = filtered.filter(x => x.severity === 'CRITICAL' || x.severity === 'HIGH' || x.status === 'OPEN');
    return card('چالش‌های فعال و بحرانی نیازمند راهکار عاجل', activeOnly.length ? table([
      'شناسه','پروژه','عنوان چالش','دسته ۵M','شدت','VaR (م.ت)','هزینه WIP (م.ت/ماه)','COPQ (م.ت)','مهلت PNR','عملیات'
    ], activeOnly.map(x => [
      '<b>' + esc(x.id) + '</b>',
      '<b>' + esc(x.project_id) + '</b>',
      esc(x.title),
      badge(x.type_fa || x.type, 'neutral'),
      badge(x.severity === 'CRITICAL' ? 'بحرانی' : 'زیاد', x.severity === 'CRITICAL' ? 'bad' : 'warn'),
      fa(x.var_billion),
      fa(x.wip_cost_million),
      fa(x.copq_million),
      '<span style="color:#ed1c2e;font-weight:900">' + fa(x.days_to_pnr) + ' روز</span>',
      button('پیشنهاد راهکار 💡', 'propose-solution-for-issue', 'primary', 'data-issue-id="' + esc(x.id) + '" data-project-id="' + esc(x.project_id) + '"')
    ])) : empty('چالش فعال بحرانی یافت نشد', 'تمام چالش‌ها تعیین‌تکلیف شده‌اند یا بر اساس فیلتر موردی وجود ندارد.'));
  }

  if (view === 'bottlenecks') {
    const totalWip = issuesList.reduce((acc, i) => acc + (Number(i.wip_cost_million) || 0), 0);
    const totalCopq = issuesList.reduce((acc, i) => acc + (Number(i.copq_million) || 0), 0);
    const avgTreasuryLag = Math.round(issuesList.reduce((acc, i) => acc + (Number(i.treasury_lag_days) || 0), 0) / (issuesList.length || 1));

    return metrics([
      stat('هزینه ماندگار WIP کل', fa(totalWip) + ' م.ت/ماه', 'محاسبه با نرخ سرمایه ۳۶٪', 'red'),
      stat('هزینه عدم کیفیت (COPQ)', fa(totalCopq) + ' میلیون تومان', 'خسارت کیفیت و دوباره‌کاری', 'orange'),
      stat('اصطکاک و لَگ خزانه', fa(avgTreasuryLag) + ' روز', 'میانگین زمان تا تخصیص نقدینگی', 'purple'),
      stat('تحلیل ۵M', '۵ دسته اصلی', 'متریال، ماشین، نیرو، روش، مالی', 'blue')
    ]) + card('تحلیل تفکیکی گلوگاه‌های ۵M و اصطکاک خزانه', table([
      'دسته گلوگاه ۵M', 'چالش‌های مرتبط', 'جمع VaR در معرض خطر', 'هزینه ماندگار WIP', 'خسارت COPQ', 'تأخیر تخصیص خزانه', 'ارزیابی کنترل'
    ], [
      ['متریال و تأمین (Material)', 'تأخیر قطعه C-117 در P-1405', '۱,۲۰۰ میلیارد تومان', '۳۶ م.ت/ماه', '۱۲۰ م.ت', '۱۴ روز', badge('توقف خط - گاردریل کانبیلیزیشن', 'bad')],
      ['ماشین‌آلات و ایستگاه (Machine)', 'تعارض ظرفیت ایستگاه آزمون P-1398', '۸۵۰ میلیارد تومان', '۲۵.۵ م.ت/ماه', '۸۰ م.ت', '۲۱ روز', badge('تراکم صف FAT', 'bad')],
      ['روش و مهندسی (Method)', 'تغییر طراحی ناسل P-1412', '۶۰۰ میلیارد تومان', '۱۸ م.ت/ماه', '۱۵۰ م.ت', '۷ روز', badge('ارزیابی BOM و نقشه', 'warn')],
      ['نقدینگی و خزانه (Money / Treasury)', 'اصطکاک تخصیص نقدینگی P-1401', '۲۳۰ میلیارد تومان', '۶.۹ م.ت/ماه', '۴۰ م.ت', '۲۸ روز', badge('فاصله تأیید فنی تا پرداخت', 'warn')]
    ])) + card('قاعده حفاظت از ارزش و گاردریل کانبیلیزیشن (Guardrail Cannibalization)', '<div class="app-notice warn"><strong>دستورالعمل اجرایی مدیرعامل:</strong><br>۱. هیچ ادعای پیشرفت فیزیکی کاغذی بدون تأیید سه‌گانه کارگاهی (سند انبار + لوگ برق ماشین + تلمتری جرثقیل) پذیرفته نیست.<br>۲. جابه‌جایی و استقراض قطعه بین پروژه‌ها فقط در صورت تطابق ۱۰۰٪ گواهی متالورژی و ثبت سفارش جایگزین در حاشیه ایمنی LRM پروژه اهداکننده مجاز است.<br>۳. در بحران‌های ملی (قطع برق شبکه)، هزینه‌های دیزل/اضافه‌کاری اجباری در دفترچه فوریت‌های ملی ثبت می‌شود تا عملکرد کارخانه جریمه نشود.</div>');
  }

  if (view === 'register') return mang07IssuePanel();

  const totalVar = issuesList.reduce((acc, i) => acc + (Number(i.var_billion) || 0), 0);
  const totalWip = issuesList.reduce((acc, i) => acc + (Number(i.wip_cost_million) || 0), 0);
  const totalCopq = issuesList.reduce((acc, i) => acc + (Number(i.copq_million) || 0), 0);

  return metrics([
    stat('تعداد چالش‌های باز', fa(issuesList.length) + ' مورد', 'چالش‌های فعال پروژه‌ها', 'red'),
    stat('جمع ارزش در معرض خطر VaR', fa(totalVar) + ' میلیارد تومان', 'ریسک مالی کل چالش‌ها', 'orange'),
    stat('هزینه ماندگار WIP', fa(totalWip) + ' م.ت/ماه', 'نرخ سرمایه ۳۶٪ سالانه', 'purple'),
    stat('خسارت عدم کیفیت COPQ', fa(totalCopq) + ' میلیون تومان', 'Cost of Poor Quality', 'blue')
  ]) + card('مدیریت چالش‌ها و انحرافات اجرایی (Issues List)', filtered.length ? table([
    'شناسه', 'پروژه', 'عنوان چالش', 'دسته ۵M', 'شدت', 'VaR (م.ت)', 'WIP Cost (م.ت/ماه)', 'COPQ (م.ت)', 'تأخیر خزانه', 'مهلت PNR', 'وضعیت', 'عملیات'
  ], filtered.map(x => [
    '<b>' + esc(x.id) + '</b>',
    '<b>' + esc(x.project_id) + '</b>',
    esc(x.title),
    badge(x.type_fa || x.type, 'neutral'),
    badge(x.severity === 'CRITICAL' ? 'بحرانی' : x.severity === 'HIGH' ? 'زیاد' : 'متوسط', x.severity === 'CRITICAL' ? 'bad' : x.severity === 'HIGH' ? 'warn' : 'neutral'),
    fa(x.var_billion),
    fa(x.wip_cost_million),
    fa(x.copq_million),
    fa(x.treasury_lag_days) + ' روز',
    '<span style="color:' + (x.days_to_pnr <= 12 ? '#ed1c2e' : '#173653') + ';font-weight:800">' + fa(x.days_to_pnr) + ' روز</span>',
    badge(x.status_fa || x.status, x.status === 'OPEN' ? 'bad' : 'good'),
    button('پیشنهاد راهکار 💡', 'propose-solution-for-issue', 'primary', 'data-issue-id="' + esc(x.id) + '" data-project-id="' + esc(x.project_id) + '"')
  ])) : empty('هیچ چالشی ثبت نشده است', 'می‌توانید از تب «ثبت چالش جدید» یک چالش جدید تعریف کنید.'));
}

function viewSolutions(view){
  const f=db.activeFilter;
  const solutionsList = (db.solutions && db.solutions.length) ? db.solutions : ceoDetailedSolutions;
  const filtered = f?.project ? solutionsList.filter(x => x.project_id === f.project) : solutionsList;

  if (view === 'pipeline') {
    const proposed = filtered.filter(x => x.status === 'PROPOSED' || x.status === 'UNDER_REVIEW');
    return card('صف بررسی و تصویب راهکارهای مدیریتی (CEO Solution Approval Pipeline)', proposed.length ? table([
      'شناسه راهکار', 'چالش مرتبط', 'پروژه', 'عنوان راهکار', 'نوع استراتژی', 'هزینه (م.ت)', 'زمان (روز)', 'ارزش حفاظت‌شده', 'وضعیت امکان‌پذیری', 'عملیات تصویب'
    ], proposed.map(x => [
      '<b>' + esc(x.id) + '</b>',
      esc(x.issue_id),
      '<b>' + esc(x.project_id) + '</b>',
      esc(x.title),
      badge(x.strategy_fa || x.strategy_type, 'blue'),
      fa(x.cost_million),
      fa(x.exec_days) + ' روز',
      '<b>' + fa(x.protected_var_billion) + ' میلیارد</b>',
      badge(x.feasibility_fa || x.feasibility, x.feasibility === 'FEASIBLE' ? 'good' : 'warn'),
      '<div style="display:flex;gap:4px">' +
        button('تصویب راهکار ✓', 'approve-solution', 'primary', 'data-solution-id="' + esc(x.id) + '"') + ' ' +
        button('رد ✕', 'reject-solution', 'danger', 'data-solution-id="' + esc(x.id) + '"') +
      '</div>'
    ])) : empty('راهکار جدیدی در صف بررسی وجود ندارد', 'همه راهکارهای پیشنهادی بررسی و تعیین‌تکلیف شده‌اند.'));
  }

  if (view === 'approved') {
    const approved = filtered.filter(x => x.status === 'APPROVED' || x.status === 'EXECUTING' || x.status === 'COMPLETED');
    return card('مصوبات فعال و راهکارهای در حال اجرا', approved.length ? table([
      'شناسه راهکار', 'پروژه', 'عنوان مصوبه', 'مسئول اجرا', 'تاریخ تصویب', 'هزینه اجرای مصوبه', 'زمان اجرا', 'ارزش حفاظت‌شده', 'وضعیت'
    ], approved.map(x => [
      '<b>' + esc(x.id) + '</b>',
      '<b>' + esc(x.project_id) + '</b>',
      esc(x.title),
      esc(x.owner),
      esc(x.approved_at),
      fa(x.cost_million) + ' م.ت',
      fa(x.exec_days) + ' روز',
      '<span style="color:#169c59;font-weight:900">' + fa(x.protected_var_billion) + ' میلیارد</span>',
      badge(x.status_fa || x.status, 'good')
    ])) : empty('مصوبه‌ای ثبت نشده است', 'راهکارهای تصویب‌شده در این بخش قرار می‌گیرند.'));
  }

  if (view === 'impact') {
    const totalProtected = solutionsList.reduce((acc, s) => acc + (Number(s.protected_var_billion) || 0), 0);
    const totalCost = solutionsList.reduce((acc, s) => acc + (Number(s.cost_million) || 0), 0);
    const totalSavedWip = solutionsList.reduce((acc, s) => acc + (Number(s.saved_wip_million) || 0), 0);
    const roiRatio = totalCost > 0 ? ((totalProtected * 1000) / totalCost).toFixed(1) : '—';

    return metrics([
      stat('ارزش کل حفاظت‌شده', fa(totalProtected) + ' میلیارد تومان', 'پتانسیل حفظ ارزش با مصوبات', 'green'),
      stat('جمع هزینه اجرای راهکارها', fa(totalCost) + ' میلیون تومان', 'هزینه افزوده عملیاتی', 'blue'),
      stat('صرفه‌جویی هزینه WIP', fa(totalSavedWip) + ' م.ت/ماه', 'کاهش خواب سرمایه در گردش', 'purple'),
      stat('نسبت کارایی مالی (ROI)', roiRatio + ' برابر', 'ارزش حفاظت‌شده نسبت به هزینه', 'orange')
    ]) + card('ارزیابی کارایی مالی و ارزش آفرینی راهکارها', table([
      'عنوان راهکار', 'پروژه', 'هزینه اجرای راهکار', 'ارزش حفاظت‌شده VaR', 'صرفه‌جویی هزینه WIP', 'نسبت بازدهی مالی', 'وضعیت'
    ], solutionsList.map(x => {
      const ratio = x.cost_million > 0 ? ((x.protected_var_billion * 1000) / x.cost_million).toFixed(1) : '—';
      return [
        esc(x.title),
        '<b>' + esc(x.project_id) + '</b>',
        fa(x.cost_million) + ' م.ت',
        fa(x.protected_var_billion) + ' میلیارد',
        fa(x.saved_wip_million) + ' م.ت/ماه',
        '<b>' + ratio + ' برابر</b>',
        badge(x.status_fa || x.status, x.status === 'APPROVED' ? 'good' : 'warn')
      ];
    })));
  }

  if (view === 'register') return mang07OptionPanel();

  const totalProtected = solutionsList.reduce((acc, s) => acc + (Number(s.protected_var_billion) || 0), 0);
  const approvedCount = solutionsList.filter(s => s.status === 'APPROVED' || s.status === 'EXECUTING').length;

  return metrics([
    stat('تعداد کل راهکارها', fa(solutionsList.length) + ' مورد', 'راهکارهای ثبت‌شده', 'blue'),
    stat('مصوبات فعال', fa(approvedCount) + ' مورد', 'مصوب مدیرعامل', 'green'),
    stat('ارزش کل حفاظت‌شده', fa(totalProtected) + ' میلیارد تومان', 'Protected Value', 'purple'),
    stat('وضعیت صف', fa(solutionsList.length - approvedCount) + ' در انتظار تصویب', 'نیازمند بررسی', 'orange')
  ]) + card('فهرست راهکارها و مصوبات اجرایی (Solutions Register)', filtered.length ? table([
    'شناسه', 'چالش مرتبط', 'پروژه', 'عنوان راهکار', 'نوع استراتژی', 'هزینه (م.ت)', 'زمان (روز)', 'ارزش حفاظت‌شده', 'امکان‌پذیری', 'وضعیت مصوبه', 'عملیات'
  ], filtered.map(x => [
    '<b>' + esc(x.id) + '</b>',
    esc(x.issue_id),
    '<b>' + esc(x.project_id) + '</b>',
    esc(x.title),
    badge(x.strategy_fa || x.strategy_type, 'blue'),
    fa(x.cost_million),
    fa(x.exec_days) + ' روز',
    '<b>' + fa(x.protected_var_billion) + ' میلیارد</b>',
    badge(x.feasibility_fa || x.feasibility, x.feasibility === 'FEASIBLE' ? 'good' : 'warn'),
    badge(x.status_fa || x.status, x.status === 'APPROVED' ? 'good' : 'warn'),
    x.status === 'PROPOSED' || x.status === 'UNDER_REVIEW' ?
      button('تصویب ✓', 'approve-solution', 'primary', 'data-solution-id="' + esc(x.id) + '"') :
      badge('مصوب', 'good')
  ])) : empty('راهکاری ثبت نشده است', 'از تب «پیشنهاد راهکار جدید» می‌توانید یک راهکار جدید ثبت کنید.'));
}

function contentFor(key,view){switch(key){case'home':return viewHome(view);case'portfolio':return viewPortfolio(view);case'projects':return viewProjects(view);case'issues':return (view==='active'||view==='overview'?mang07IssueListPanel():'')+viewIssues(view);case'solutions':return (view==='pipeline'||view==='approved'?mang07CaseList('گردش راهکارهای آموزشی','mang07-options',mang07Cases.filter(item=>item.options.length&&(view!=='approved'||item.decision))):'')+viewSolutions(view);case'risk':return viewRisk(view);case'interventions':return viewInterventions(view);case'resources':return viewResources(view);case'memory':return viewMemory(view);case'sources':return viewSources(view);case'design_studio':return viewDesignStudio(view);case'decisions':return (view==='queue'||view==='cases'?mang07CaseList('پرونده‌های آموزشی برای بررسی و تصمیم','mang07-options',mang07Cases.filter(item=>item.options.length)):'')+viewDecisions(view);default:return viewHome('overview');}}

function viewDecisions(view){
 if(view==='council')return card('شورای مدیران و تعهدات تصمیم', '<div class="app-notice">شورا فقط بین گزینه‌های feasible و دارای شواهد کافی انتخاب می‌کند. اگر هیچ گزینه‌ای شدنی نباشد، بحران منابع و تغییر قید باید escalated شود.</div>'+empty('پرونده واقعی آماده شورا وجود ندارد','سناریوهای DEMO فقط برای تمرین‌اند؛ تصمیم در آن‌ها مجوز تخصیص واقعی نیست.','INTERNAL SOURCE REQUIRED'));
 if(view==='register')return card('دفتر ثبت تصمیم',db.decisions.length?table(['پرونده','گزینه','مسئول','دلیل','وضعیت','اقدام'],db.decisions.map((d,i)=>[esc(d.title),esc(d.optionName),esc(d.owner),esc(d.rationale),badge(d.status,'warn'),button('حذف محلی','delete-decision','danger','data-index="'+i+'"')])):empty('تصمیمی ثبت نشده است','پرونده تصمیم فقط پس از ارزیابی امکان‌پذیری و تأیید انسانی ثبت می‌شود.'));
 if(view==='cases')return card('پرونده‌ها و گزینه‌های تصمیم (P-1405 و P-1398)','<div class="app-two-col">'+Object.keys(scenarios).map(k=>'<article class="app-case"><span class="app-eyebrow">'+scenarios[k].id+' · پروژه '+esc(scenarios[k].project_id)+' · DEMO SYNTHETIC</span><h3>'+esc(scenarios[k].title)+'</h3><p>'+esc(scenarios[k].need)+'</p><p>'+esc(scenarios[k].constraint)+'</p><div style="display:flex;gap:8px;flex-wrap:wrap">'+button('بازکردن پرونده و مقایسه','go-compare','primary','data-scenario="'+k+'"')+' '+button('ردیابی پروژه '+esc(scenarios[k].project_id),'filter-project','secondary','data-project="'+esc(scenarios[k].project_id)+'"')+'</div></article>').join('')+'</div>');
 return card('صف تصمیم ضروری (متصل به کارت «تصمیم‌های ضروری مدیریت» و «لیست تصمیم‌های ضروری»)', '<div class="app-notice warn">پرونده‌های زیر سناریوهای ساختگی‌اند (DEMO_SYNTHETIC) و به کارت‌های تصمیم صفحه اصلی متصل هستند.</div><div class="app-two-col">'+Object.keys(scenarios).map(k=>'<article class="app-case"><span class="app-eyebrow">'+scenarios[k].id+' · پروژه '+esc(scenarios[k].project_id)+' · DEMO</span><h3>'+esc(scenarios[k].title)+'</h3><p>'+esc(scenarios[k].need)+'</p><div style="display:flex;gap:8px;flex-wrap:wrap">'+button('ارزیابی گزینه‌ها','go-compare','primary','data-scenario="'+k+'"')+' '+button('بازکردن Decision Brief','legacy-detail','secondary','data-detail="'+(k==='part'?'1':'2')+'"')+' '+button('مشاهده پروژه '+esc(scenarios[k].project_id),'filter-project','secondary','data-project="'+esc(scenarios[k].project_id)+'"')+'</div></article>').join('')+'</div>'+empty('صف تصمیم‌های واقعی ERP دریافت نشده است','تصمیم مدیریتی واقعی فقط پس از شناسایی انحراف، بررسی گزینه‌های feasible و تعیین اختیار تصمیم ایجاد می‌شود.','INTERNAL SOURCE REQUIRED'));
}

function render(key,view){
 const container=$('#entityContent');if(!container)return;
 const safeView=(SUBS[key]||[]).some(s=>s[0]===view)?view:(SUBS[key]||[['overview']])[0][0];
 const title=(SUBS[key]||[]).find(s=>s[0]===safeView)?.[1]||LABELS[key];
 container.innerHTML=frame(key,safeView,title,'صفحه متصل به مدل داده مشترک · برچسب منشأ و محدودیت شواهد در تمام رکوردها حفظ می‌شود.',contentFor(key,safeView));
 container.dataset.appPage=key;container.dataset.appView=safeView;
 delete container.dataset.page;delete container.dataset.view;
 const page=$('#entityPage');if(page){page.classList.add('show');$('#homePage')?.classList.add('hide');}
 const t=$('#entityTitle');if(t)t.textContent=LABELS[key];
 const d=$('#entityDesc');if(d)d.textContent=db.activeFilter?.context||'صفحه متصل به مدل داده مشترک · برچسب منشأ و محدودیت شواهد در تمام رکوردها حفظ می‌شود.';
 const pt=$('#entityPanelTitle');if(pt)pt.textContent=title;
 mountRelationships(container,key,safeView);
 $$('form[data-form^="mang07-"]',container).forEach(updateLivePreview);
}

function mountRelationships(container,page,view) {
 const hosts={risk:['impact'],projects:['chain'],resources:['capacity']};
 if(!hosts[page]?.includes(view)||!window.PVPTRelationships)return;
 const target=document.createElement('div');
 target.dataset.pvptRelations='';
 $('.app-page-content',container)?.prepend(target);
 window.PVPTRelationships.mount(target,{
   catalog,cases:mang07Cases,cashStages:ceoCashStages,
   projectId:db.activeFilter?.project||(page==='projects'?db.selectedProject:null),
   resourceId:page==='resources'?relationResourceId:null,
   compare:mang07Evaluate,challenge:mang07Challenge,delta:mang07Delta,
   async saveSimulation(snapshot) {
     if(!canWrite('legacy'))return false;
     db.events.unshift({id:mang07Id(),type:'relationship-simulation',data_class:'DEMO_SYNTHETIC',createdAt:new Date().toISOString(),snapshot});
     return commitLegacy('ثبت شد','سناریوی آزمایشی در پایگاه داده ثبت شد.',false);
   },
   navigate(nextPage,nextView,caseId,id){
     if(caseId&&mang07Cases.some(item=>item.id===caseId)){
       mang07CaseId=caseId;
       mang07EffectId=nextPage==='issues'?(id||''):'';
       mang07OptionId=nextPage==='solutions'?(id||''):'';
     }
     if(nextPage==='resources'&&nextView==='capacity')relationResourceId=id||'';
     if(nextPage==='projects'&&id){
       const project=catalog.projects.find(row=>row.project_id===id);
       if(project){db.selectedProject=id;return navigateFromHome({page:nextPage,view:nextView,project:id});}
     }
     go(nextPage,nextView);
   }
 });
}
function appOpenPage(key,view,preserveFilter=false){
 if(!databaseReady)return;
 if(!KEYS.includes(key))key='home';
 if(!preserveFilter)db.activeFilter=null;
 if(key!=='portfolio'||currentPage!=='portfolio'||!preserveFilter)assignmentFamily=null;
 currentPage=key;currentView=view||(key==='home'?'overview':(SUBS[key]||[])[0]?.[0]);
 $$('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===key));
 if(key==='home'){
   const hp=$('#homePage'),ep=$('#entityPage');
   if(hp){hp.classList.remove('hide');}
   if(ep)ep.classList.remove('show');
   syncHomeKpis();
   return;
 }
 render(key,currentView);
}

function navigateFromHome(opts={}){
 const page=opts.page||'home';
 const view=opts.view||'';
 if(opts.scenario)db.selectedScenario=opts.scenario;
 if(opts.project)db.selectedProject=opts.project;
 db.activeFilter=(opts.project||opts.family||opts.status||opts.scenario||opts.context)?{
   project:opts.project||'',
   family:opts.family||'',
   status:opts.status||'',
   scenario:opts.scenario||'',
   context:opts.context||''
 }:null;
 appOpenPage(page,view,true);
}

function rerender(){const c=$('#entityContent');if(c&&c.dataset.appPage)render(c.dataset.appPage,c.dataset.appView);else appOpenPage('home','overview');}
function go(key,view,preserveFilter=false){appOpenPage(key,view,preserveFilter);}
function notify(title,detail){const el=document.createElement('div');el.className='app-toast';el.innerHTML='<strong>'+esc(title)+'</strong><span>'+esc(detail)+'</span>';document.body.appendChild(el);setTimeout(()=>el.remove(),2800);}

function mang07Numeric(value){
 if(typeof value==='number')return Number.isFinite(value)?value:null;
 if(typeof value==='string'){
   const text=value.trim().replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)-(d<='٩'?0x660:0x6f0))).replace(/٫/g,'.').replace(/−/g,'-');
   if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text))return null;
   const number=Number(text);
   return Number.isFinite(number)?number:null;
 }
 if(Array.isArray(value)&&value.length===2){
   const [min,max]=value.map(mang07Numeric);
   if(typeof min==='number'&&typeof max==='number'&&min<=max)return min===max?min:[min,max];
 }
 return null;
}

function mang07Bounds(value){
 const number=mang07Numeric(value);
 return number===null?null:Array.isArray(number)?number:[number,number];
}

function mang07Delta(next,prior,{paired=false}={}){
 const n=mang07Bounds(next), p=mang07Bounds(prior);
 if(!n||!p)return null;
 if(!paired)return mang07Numeric([n[0]-p[1],n[1]-p[0]]);
 const first=n[0]-p[0], last=n[1]-p[1];
 return mang07Numeric([Math.min(first,last),Math.max(first,last)]);
}

function mang07Add(first,second){
 const a=mang07Bounds(first), b=mang07Bounds(second);
 return a&&b?mang07Numeric([a[0]+b[0],a[1]+b[1]]):null;
}

function mang07Challenge(row){
 return mang07Delta(row.noAction,row.baseline,{paired:row.paired===true});
}

function mang07Observed(approvedValue,observedValue,paired=false){
 return mang07Delta(observedValue,approvedValue,{paired});
}

function mang07MoneyRate(row,recovered){
 const amount=mang07Numeric(row.amount), rate=mang07Numeric(row.rate), days=mang07Bounds(recovered);
 if(typeof amount!=='number'||amount<0||typeof rate!=='number'||rate<0||!days)return null;
 return mang07Numeric(days.map(day=>amount*rate/100*day/365));
}

function mang07Limit(value,limit){
 const estimate=mang07Bounds(value), ceiling=mang07Bounds(limit);
 if(!estimate||!ceiling)return 'pending';
 if(estimate[0]>ceiling[1])return 'rejected';
 if(estimate[1]>ceiling[0])return 'pending';
 return 'verified';
}

function mang07GateResult(gate){
 const status=gate?.status, reference=String(gate?.reference??'').trim(), reviewer=String(gate?.reviewer??'').trim();
 if(status==='rejected')return {status,reason:'قید رد شده است.'};
 if(status==='na'&&String(gate?.reason||reference).trim()&&reviewer)return {status,reason:'نامرتبط، طبق دلیل و بررسی ثبت‌شده.'};
 if(status==='verified'&&reference&&reviewer)return {status,reason:'مرجع و مسئول بررسی ثبت شده‌اند.'};
 return {status:'pending',reason:'نتیجه، مرجع یا مسئول بررسی کامل نیست.'};
}

function mang07ApplyLimit(gate,status,reason){
 if(status==='rejected'||(status==='pending'&&gate.status!=='rejected'))return {status,reason};
 return gate;
}

function mang07Compare(caseRecord,option){
 const effectRows=caseRecord.effects??[];
 const identities=effectRows.map(row=>JSON.stringify([row.project||'',row.order||row.orderId||'',row.type,row.commitment||row.commitmentId||row.commitment_id||row.reference||row.id]));
 const duplicates=new Set(identities.filter((id,index)=>identities.indexOf(id)!==index));
 const cost=mang07Numeric(option.cost), budget=mang07Numeric(option.budget);
 const gates=Object.fromEntries(['capacity','quality','budget','deadline','crossOrder'].map(key=>[key,mang07GateResult(option.gates?.[key])]));
 const rows=effectRows.map((row,index)=>{
   const baseline=mang07Numeric(row.baseline), noAction=mang07Numeric(row.noAction), withOption=mang07Numeric(option.effects?.[row.id]);
   const comparable=(row.type==='cost'&&row.unit==='million-toman')||(['completion','delivery','collection'].includes(row.type)&&row.unit==='day');
   const mode={paired:row.paired===true};
   const challenge=comparable?mang07Challenge(row):null;
   const recovered=comparable?mang07Delta(noAction,withOption,mode):null;
   const remaining=comparable?mang07Delta(withOption,baseline,mode):null;
   const deadline=mang07Numeric(row.deadline);
   const deadlineStatus=row.type!=='cost'&&row.deadline!==null&&row.deadline!==undefined&&row.deadline!==''
     ?mang07Limit(comparable?withOption:null,deadline):null;
   const duplicate=duplicates.has(identities[index]);
   const benefit=duplicate?null:row.type==='collection'?mang07MoneyRate(row,recovered):row.type==='cost'?recovered:null;
   return {row,baseline,noAction,withOption,challenge,recovered,remaining,benefit,deadline,deadlineStatus,duplicate};
 });
 for(const effect of rows){
   if(effect.deadlineStatus==='rejected')gates.deadline=mang07ApplyLimit(gates.deadline,'rejected','پیش‌بینی گزینه از موعد سخت عبور می‌کند.');
   if(effect.deadlineStatus==='pending')gates.deadline=mang07ApplyLimit(gates.deadline,'pending','رعایت موعد سخت با پیش‌بینی موجود قابل تأیید نیست.');
 }
 const comparableCost=mang07Bounds(cost)?.[0]>=0?cost:null;
 const comparableBudget=mang07Bounds(budget)?.[0]>=0?budget:null;
 if(gates.budget.status!=='na'||(comparableCost!==null&&comparableBudget!==null)){
   const budgetStatus=mang07Limit(comparableCost,comparableBudget);
   gates.budget=mang07ApplyLimit(gates.budget,budgetStatus,budgetStatus==='rejected'?'هزینه اقدام از سقف بودجه بیشتر است.':'رعایت سقف بودجه با داده موجود قابل تأیید نیست.');
 }
 if(duplicates.size)gates.crossOrder=mang07ApplyLimit(gates.crossOrder,'pending','ردیف‌های تکراری اثر باید پیش از تصویب بررسی شوند.');
 const stale=option.effectVersions&&rows.some(({row})=>option.effectVersions[row.id]!==1+(row.versions?.length||0));
 if(stale||effectRows.some(row=>row.needsReview))gates.crossOrder=mang07ApplyLimit(gates.crossOrder,'pending','نسخهٔ اثر چالش تغییر کرده است. پیش‌بینی و قیود راهکار را دوباره بررسی و ذخیره کنید.');
 const costTerms=rows.filter(effect=>effect.row.type==='cost');
 const timingTerms=rows.filter(effect=>effect.row.type==='collection');
 const sumKnown=values=>{
   const known=values.filter(value=>value!==null);
   return known.length?known.reduce(mang07Add,0):null;
 };
 const completionSavings=sumKnown(costTerms.map(effect=>effect.benefit));
 const collectionBenefit=sumKnown(timingTerms.map(effect=>effect.benefit));
 const actionCost=comparableCost;
 const net=sumKnown([completionSavings,collectionBenefit,mang07Delta(0,actionCost)]);
 const incomplete=!costTerms.length||rows.some(effect=>effect.recovered===null||effect.duplicate)||
   costTerms.some(effect=>effect.benefit===null)||timingTerms.some(effect=>effect.benefit===null)||actionCost===null;
 const feasible=rows.length>0&&Object.values(gates).every(gate=>gate.status==='verified'||gate.status==='na');
 return {rows,net,incomplete,gates,feasible,stale:Boolean(stale),completionSavings,collectionBenefit,actionCost,
   methodology:'تفاوت هزینه تکمیل بدون اقدام و با گزینه، منهای هزینه مستقیم اقدام فقط یک‌بار، به‌علاوه منفعت زمانی وصول به نسبت مبلغ × نرخ سالانه × روز بازیافته ÷ ۳۶۵.'};
}

const mang07Key = 'mang07-case-v1';
const mang07Type = {completion:'تکمیل', delivery:'تحویل', collection:'وصول', cost:'هزینه تکمیل'};
const mang07EventTypes = [
  ['MACHINE_BREAKDOWN','خرابی یا توقف تجهیز کلیدی (Machine)'],
  ['SUPPLIER_DELAY','تأخیر تأمین‌کننده / کمبود قطعه (Material)'],
  ['CAPACITY_CONFLICT','تعارض ظرفیت یا تراکم صف (Machine/Capacity)'],
  ['SKILL_SHORTAGE','کمبود نیروی متخصص یا مهارت (Manpower)'],
  ['DESIGN_CHANGE','تغییر طراحی یا اصلاح BOM (Method)'],
  ['QUALITY_NCR','عدم انطباق کیفی / دوباره‌کاری (COPQ)'],
  ['TREASURY_LAG','تأخیر تخصیص نقدینگی / خزانه (Money)']
];
const mang07SeverityLevels = [
  ['LOW_EXPERT','کم — قابل حل در سطح کارشناس'],
  ['MEDIUM_MANAGER','متوسط — نیازمند کمی‌سازی و هماهنگی مدیر'],
  ['CRITICAL_ESCALATE','بحرانی — خارج از اختیار کارشناس (ارجاع به مدیر)']
];
const mang07EscalationReasons = [
  ['OVER_AUTHORITY','عبور از سقف اختیار مالی/عملیاتی کارشناس'],
  ['CUSTOMER_DEADLINE','تأثیر مستقیم بر موعد تحویل مشتری (PNR)'],
  ['CROSS_UNIT','نیاز به هماهنگی بین‌واحدی یا تغییر اولویت'],
  ['NO_UNIT_SOLUTION','نبود راهکار قابل اجرا در سطح واحد']
];
const mang07EvidenceTypes = [
  ['WAREHOUSE_DOC','سند خروج / موجودی انبار'],
  ['MACHINE_POWER_LOG','لاگ برق و کارکرد ماشین'],
  ['CRANE_TELEMETRY','تلمتری جرثقیل سقفی'],
  ['SHOPFLOOR_REPORT','گزارش توقف کارگاه / MES'],
  ['SUPPLIER_NOTICE','نامه رسمی تأمین‌کننده']
];
const mang07StrategyTypes = [
  ['EXPEDITE_PROCUREMENT','تأمین اضطراری / تسریع خرید'],
  ['CAPACITY_OVERTIME','شیفت اضافه‌کاری'],
  ['EXTERNAL_OUTSOURCING','برون‌سپاری عملیات / آزمون'],
  ['MATERIAL_BORROW','استقراض قطعه (با گاردریل متالورژی)'],
  ['PRIORITY_SHIFT','جابه‌جایی اولویت سفارش‌ها'],
  ['METHOD_CHANGE','تغییر روش / جایگزینی مهندسی']
];
const mang07ProgressStatuses = [
  ['ON_TRACK','طبق برنامه'],
  ['MINOR_DELAY','با تأخیر جزئی'],
  ['BLOCKED','مسدودشده / نیازمند مداخله']
];
const mang07EffectivenessLevels = [
  ['FULLY_EFFECTIVE','کاملاً مؤثر (تحقق کامل هدف زمانی و مالی)'],
  ['PARTIALLY_EFFECTIVE','نسبتاً مؤثر (کاهش بخشی از ریسک)'],
  ['INEFFECTIVE','نامؤثر (عدم تحقق هدف پیش‌بینی‌شده)']
];
const mang07LessonImpactOptions = [
  ['10','توصیه‌شده در آینده (+۱۰ امتیاز ریسک اجرایی)'],
  ['0','نیازمند احتیاط و کنترل ویژه (۰ امتیاز — نمایش هشدار)'],
  ['-15','ناموفق / پرریسک در گذشته (-۱۵ امتیاز ریسک اجرایی)']
];
function mang07StrategyLabel(code) {
  return (mang07StrategyTypes.find(x => x[0] === code) || [code, code || 'عمومی'])[1];
}
function mang07FieldHint(hint) {
  return hint ? '<small class="pvpt-field-hint">' + esc(hint) + '</small>' : '';
}
function mang07LabelHint(label, name, value = '', required = false, hint = '', placeholder = '') {
  return '<label class="app-field"><span>' + label + '</span><input name="' + esc(name) + '" value="' + esc(value) + '"' + (placeholder ? ' placeholder="' + esc(placeholder) + '"' : '') + (required ? ' required' : '') + '>' + mang07FieldHint(hint) + '</label>';
}
function mang07SelectHint(label, name, options, value = '', required = false, hint = '') {
  return '<label class="app-field"><span>' + label + '</span><select name="' + esc(name) + '"' + (required ? ' required' : '') + '>' + options.map(([id, text]) => '<option value="' + esc(id) + '"' + (id === value ? ' selected' : '') + '>' + esc(text) + '</option>').join('') + '</select>' + mang07FieldHint(hint) + '</label>';
}
function mang07LessonAdjustment(resource, strategyType) {
  let delta = 0;
  const matched = [];
  for (const c of mang07Cases) {
    for (const l of (c.lessons || [])) {
      if (l.status !== 'APPROVED') continue;
      const sameRes = c.resource && c.resource === resource;
      const sameStrat = l.strategyType && strategyType && l.strategyType === strategyType;
      if (sameRes || sameStrat) {
        const adj = Number(l.riskAdjustment ?? 0);
        delta += adj;
        matched.push({ caseTitle: c.title, text: l.text, adj });
      }
    }
  }
  return { delta: Math.max(-25, Math.min(20, delta)), matched };
}
function mang07ScoreOption(item, option) {
  const res = mang07Evaluate(item, option);
  if (!res.feasible) {
    return { feasible: false, total: 0, roiPts: 0, speedPts: 0, sidePts: 0, riskPts: 0, lessonAdj: { delta: 0, matched: [] }, result: res };
  }
  const netVal = Array.isArray(res.net) ? res.net[0] : (res.net ?? 0);
  const costVal = Array.isArray(res.actionCost) ? res.actionCost[1] : (res.actionCost ?? 0);
  const roiRatio = costVal > 0 ? netVal / costVal : (netVal > 0 ? 5 : 0);
  const roiPts = Math.round(Math.max(0, Math.min(40, (roiRatio + 1) * 10)));
  const delivRow = res.rows.find(r => r.row.type === 'delivery');
  const recDays = delivRow ? (Array.isArray(delivRow.recovered) ? delivRow.recovered[0] : (delivRow.recovered ?? 0)) : 0;
  const speedPts = Math.round(Math.max(0, Math.min(30, recDays * 4)));
  const sidePts = res.gates.crossOrder?.status === 'verified' ? 15 : 10;
  const lessonAdj = mang07LessonAdjustment(item.resource, option.strategyType);
  const riskPts = Math.max(0, Math.min(25, 15 + lessonAdj.delta));
  const total = Math.max(0, Math.min(100, roiPts + speedPts + sidePts + riskPts));
  return { feasible: true, total, roiPts, speedPts, sidePts, riskPts, lessonAdj, result: res };
}
function mang07ScoringMatrix(item) {
  if (!item.options || !item.options.length) return '';
  const scored = item.options.map(opt => ({ opt, score: mang07ScoreOption(item, opt) }))
    .sort((a, b) => (b.score.feasible - a.score.feasible) || (b.score.total - a.score.total));
  return card('ماتریس مقایسه و امتیازدهی چالش–راهکار (۱ به N)', '<p class="app-muted">ابتدا ۵ گیت سخت (Pass/Fail) کنترل می‌شوند؛ فقط راهکارهای شدنی رتبه‌بندی شده و ضریب درس‌آموخته‌های تأییدشده روی امتیاز ریسک اجرایی اعمال می‌شود.</p>' + table(
    ['رتبه','عنوان راهکار','نوع استراتژی','وضعیت گیت سخت','خالص مالی (م.ت)','امتیاز ROI (۴۰)','سرعت بازیابی (۳۰)','اثر جانبی (۱۵)','ریسک + درس‌آموخته','امتیاز کل (۱۰۰)'],
    scored.map((entry, idx) => {
      const s = entry.score;
      const pillCls = !s.feasible ? 'low' : s.total >= 70 ? '' : s.total >= 45 ? 'mid' : 'low';
      const lessonNote = s.lessonAdj.matched.length
        ? ' (' + (s.lessonAdj.delta >= 0 ? '+' : '') + fa(s.lessonAdj.delta) + ' از ' + fa(s.lessonAdj.matched.length) + ' درس‌آموخته)'
        : ' (بدون سابقه)';
      return [
        s.feasible ? '<b>#' + fa(idx + 1) + '</b>' : '—',
        '<b>' + esc(entry.opt.title) + '</b>',
        badge(mang07StrategyLabel(entry.opt.strategyType), 'blue'),
        badge(s.feasible ? 'شدنی (PASS)' : 'ناشدنی (FAIL)', s.feasible ? 'good' : 'bad'),
        esc(mang07Money(s.result.net)),
        s.feasible ? fa(s.roiPts) : '—',
        s.feasible ? fa(s.speedPts) : '—',
        s.feasible ? fa(s.sidePts) : '—',
        s.feasible ? fa(s.riskPts) + '<small style="display:block;font-size:9px;color:#5b7186">' + esc(lessonNote) + '</small>' : '—',
        '<span class="pvpt-score-pill ' + pillCls + '">' + (s.feasible ? fa(s.total) : 'ردشده') + '</span>'
      ];
    })
  ));
}
const mang07GateLabels = {capacity:'ظرفیت', quality:'کیفیت و پذیرش', budget:'بودجه', deadline:'موعد تعهد', crossOrder:'اثر بر سفارش‌های دیگر'};
const mang07GateState = {pending:'در انتظار بررسی', verified:'تأیید', rejected:'رد', na:'نامرتبط'};
let mang07Cases = [];
let mang07CaseId = '';
let mang07OptionId = '';
function mang07Id() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte=>byte.toString(16).padStart(2,'0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
function mang07Value(value) {
  if (value == null) return 'نامشخص';
  return Array.isArray(value) ? value.map(fa).join(' تا ') : fa(value);
}
function mang07Money(value) {
  if(value==null)return 'نامشخص';
  const format = number=>number.toLocaleString('fa-IR',{maximumFractionDigits:2});
  return Array.isArray(value)?value.map(format).join(' تا '):format(value);
}
function mang07Text(value) {
  return Array.isArray(value) ? value.join('..') : value ?? '';
}
function mang07Parse(value) {
  const text = String(value ?? '').trim().replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
    .replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit)).replace(/٫/g,'.').replace(/٬/g,'');
  if (!text) return null;
  const values = text.split('..').map(part => {
    if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(part.trim())) throw Error('عدد یا بازهٔ معتبر وارد کنید. نمونهٔ قالب بازه: ۲..۴');
    return Number(part);
  });
  if (values.some(value => !Number.isFinite(value)) || values.length > 2 || (values.length === 2 && values[0] > values[1])) throw Error('بازه معتبر نیست.');
  return values.length === 1 ? values[0] : values;
}
function mang07Amount(value, max = Infinity) {
  const number = mang07Parse(value);
  if (number !== null && (typeof number !== 'number' || number < 0 || number > max)) throw Error('برای مبلغ، نرخ یا روز مقدار معتبر وارد کنید.');
  return number;
}
function mang07Nonnegative(value) {
  const parsed = mang07Parse(value);
  if ((Array.isArray(parsed) ? parsed[0] : parsed) < 0) throw Error('مقدار پیش‌بینی باید نامنفی باشد.');
  return parsed;
}
const PVPT_FIXED_USERS = {
  expert: {
    role: 'expert',
    username: 'expert.keyres@pars.local',
    displayFa: 'کارشناس مسئول منبع کلیدی',
    displayEn: 'Key Resource Expert'
  },
  manager: {
    role: 'manager',
    username: 'manager.ops@pars.local',
    displayFa: 'مدیر عملیات و کمی‌سازی',
    displayEn: 'Operations & Quantification Manager'
  },
  ceo: {
    role: 'ceo',
    username: 'ceo.committee@pars.local',
    displayFa: 'مدیرعامل / کمیته راهبری',
    displayEn: 'CEO / Steering Committee'
  }
};

function getCurrentUserProfile(role = currentCartable) {
  return PVPT_FIXED_USERS[role] || PVPT_FIXED_USERS.ceo;
}

const PVPT_RESOURCE_DOMAIN_MATRIX = {
  'MACH-TEST-01': {
    id: 'MACH-TEST-01',
    label: 'MACH-TEST-01 · ایستگاه آزمون نهایی و FAT نیروگاهی',
    m5: 'MACHINE',
    allowedEvents: ['CAPACITY_CONFLICT', 'MACHINE_BREAKDOWN', 'QUALITY_NCR'],
    defaultEvent: 'CAPACITY_CONFLICT',
    defaultDowntime: '18',
    defaultOrder: 'PO-P1398-01',
    contextNote: 'گلوگاه ظرفیت مشترک تست (P-1398) و صف آزمون نهایی — نیازمند لاگ برق یا گزارش آزمون'
  },
  'MACH-ASSY-01': {
    id: 'MACH-ASSY-01',
    label: 'MACH-ASSY-01 · سالن مونتاژ و سیم‌پیچی استاتور',
    m5: 'MACHINE',
    allowedEvents: ['SUPPLIER_DELAY', 'MACHINE_BREAKDOWN', 'SKILL_SHORTAGE', 'DESIGN_CHANGE'],
    defaultEvent: 'SUPPLIER_DELAY',
    defaultDowntime: '48',
    defaultOrder: 'PO-P1405-01',
    contextNote: 'ایستگاه کلیدی مونتاژ استاتور (P-1405 / C-117) و وابسته به تأمین قطعه و برق دستگاه'
  },
  'MACH-WIND-01': {
    id: 'MACH-WIND-01',
    label: 'MACH-WIND-01 · خط سیم‌پیچی کویل و هسته ژنراتور',
    m5: 'MACHINE',
    allowedEvents: ['MACHINE_BREAKDOWN', 'SKILL_SHORTAGE', 'QUALITY_NCR'],
    defaultEvent: 'MACHINE_BREAKDOWN',
    defaultDowntime: '16',
    defaultOrder: 'PO-P1405-01',
    contextNote: 'واحد سیم‌پیچی و هسته — حساس به توقف تجهیز، مهارت سیم‌پیچ و انطباق کیفی'
  },
  'MAT-STATOR-C117': {
    id: 'MAT-STATOR-C117',
    label: 'MAT-STATOR-C117 · قطعه بحرانی استاتور (پروژه P-1405)',
    m5: 'MATERIAL',
    allowedEvents: ['SUPPLIER_DELAY', 'QUALITY_NCR', 'DESIGN_CHANGE'],
    defaultEvent: 'SUPPLIER_DELAY',
    defaultDowntime: '72',
    defaultOrder: 'PO-P1405-01',
    contextNote: 'قطعه بحرانی تأمین در سناریوی P-1405 — تأخیر تحویل یا عدم انطباق کیفی در انبار'
  },
  'MAT-NACELLE-1412': {
    id: 'MAT-NACELLE-1412',
    label: 'MAT-NACELLE-1412 · مجموعه ناسل و هاب توربین بادی (P-1412)',
    m5: 'MATERIAL',
    allowedEvents: ['DESIGN_CHANGE', 'SUPPLIER_DELAY', 'QUALITY_NCR'],
    defaultEvent: 'DESIGN_CHANGE',
    defaultDowntime: '36',
    defaultOrder: 'PO-P1412-01',
    contextNote: 'مجموعه ناسل و پره (MWT2.5 / P-1412) — حساس به تغییر نقشه/BOM و تأمین تأمین‌کننده'
  },
  'MAN-QC-FAT': {
    id: 'MAN-QC-FAT',
    label: 'MAN-QC-FAT · تیم مهندسی آزمون، کیفیت و راه‌اندازی',
    m5: 'MANPOWER',
    allowedEvents: ['SKILL_SHORTAGE', 'CAPACITY_CONFLICT', 'QUALITY_NCR'],
    defaultEvent: 'SKILL_SHORTAGE',
    defaultDowntime: '12',
    defaultOrder: 'PO-P1398-01',
    contextNote: 'ظرفیت نیروی متخصص آزمون و کنترل کیفیت در بازه تحویل پروژه‌ها'
  },
  'METH-ENG-BOM': {
    id: 'METH-ENG-BOM',
    label: 'METH-ENG-BOM · واحد مهندسی ساخت، نقشه و BOM',
    m5: 'METHOD',
    allowedEvents: ['DESIGN_CHANGE', 'QUALITY_NCR'],
    defaultEvent: 'DESIGN_CHANGE',
    defaultDowntime: '24',
    defaultOrder: 'PO-P1412-01',
    contextNote: 'تغییرات مهندسی نقشه و ساختار BOM محصولات نیروگاهی و بادی'
  },
  'FIN-TREASURY-POOL': {
    id: 'FIN-TREASURY-POOL',
    label: 'FIN-TREASURY-POOL · خزانه و تخصیص نقدینگی تعهدات',
    m5: 'MONEY',
    allowedEvents: ['TREASURY_LAG', 'SUPPLIER_DELAY'],
    defaultEvent: 'TREASURY_LAG',
    defaultDowntime: '48',
    defaultOrder: 'PO-P1401-01',
    contextNote: 'اصطکاک تخصیص نقدینگی و تأخیر وصول مراحل قراردادی (P-1401 / P-1405)'
  }
};

const PVPT_EVENT_EVIDENCE_MATRIX = {
  MACHINE_BREAKDOWN: {
    label: 'خرابی یا توقف تجهیز کلیدی (Machine)',
    m5: 'MACHINE',
    evidenceOptions: [
      ['MACHINE_POWER_LOG', 'لاگ برق و کارکرد ماشین (تأیید توقف/راه‌اندازی تجهیز)'],
      ['SHOPFLOOR_REPORT', 'گزارش توقف کارگاه / MES'],
      ['CRANE_TELEMETRY', 'تلمتری جرثقیل سقفی (جابه‌جایی قطعه/تجهیز)']
    ]
  },
  SUPPLIER_DELAY: {
    label: 'تأخیر تأمین‌کننده / کمبود قطعه (Material)',
    m5: 'MATERIAL',
    evidenceOptions: [
      ['WAREHOUSE_DOC', 'سند خروج / موجودی انبار (بررسی کسری قطعه/متریال)'],
      ['SUPPLIER_NOTICE', 'نامه رسمی تأمین‌کننده (اعلام تأخیر یا وعده جدید)'],
      ['SHOPFLOOR_REPORT', 'گزارش توقف کارگاه / MES']
    ]
  },
  CAPACITY_CONFLICT: {
    label: 'تعارض ظرفیت یا تراکم صف (Machine/Capacity)',
    m5: 'MACHINE',
    evidenceOptions: [
      ['SHOPFLOOR_REPORT', 'گزارش توقف کارگاه / MES (برنامه‌ریزی و صف ایستگاه)'],
      ['MACHINE_POWER_LOG', 'لاگ برق و کارکرد ماشین'],
      ['CRANE_TELEMETRY', 'تلمتری جرثقیل سقفی']
    ]
  },
  SKILL_SHORTAGE: {
    label: 'کمبود نیروی متخصص یا مهارت (Manpower)',
    m5: 'MANPOWER',
    evidenceOptions: [
      ['SHOPFLOOR_REPORT', 'گزارش توقف کارگاه / MES (شیفت و تخصیص پرسنل)'],
      ['MACHINE_POWER_LOG', 'لاگ برق و کارکرد ماشین']
    ]
  },
  DESIGN_CHANGE: {
    label: 'تغییر طراحی یا اصلاح BOM (Method)',
    m5: 'METHOD',
    evidenceOptions: [
      ['SHOPFLOOR_REPORT', 'گزارش توقف کارگاه / MES (ابلاغ تغییر نقشه/BOM)'],
      ['WAREHOUSE_DOC', 'سند خروج / موجودی انبار (تطبیق قطعه با BOM جدید)']
    ]
  },
  QUALITY_NCR: {
    label: 'عدم انطباق کیفی / دوباره‌کاری (COPQ)',
    m5: 'QUALITY',
    evidenceOptions: [
      ['SHOPFLOOR_REPORT', 'گزارش توقف کارگاه / MES (ثبت NCR و دوباره‌کاری)'],
      ['WAREHOUSE_DOC', 'سند خروج / موجودی انبار (قرنطینه/مرجوعی قطعه)']
    ]
  },
  TREASURY_LAG: {
    label: 'تأخیر تخصیص نقدینگی / خزانه (Money)',
    m5: 'MONEY',
    evidenceOptions: [
      ['SUPPLIER_NOTICE', 'نامه رسمی تأمین‌کننده / صورت‌وضعیت مالی'],
      ['SHOPFLOOR_REPORT', 'گزارش توقف کارگاه / MES (اثر توقف مالی بر عملیات)']
    ]
  }
};

function mang07Resources() {
  const resources = new Map();
  for (const [id, meta] of Object.entries(PVPT_RESOURCE_DOMAIN_MATRIX)) {
    resources.set(id, [id, meta.label]);
  }
  for (const op of catalog.operations) {
    if (!op.machine_resource_id) continue;
    const id = op.machine_resource_id.split(' (')[0];
    if (!resources.has(id)) {
      resources.set(id, [id, op.machine_resource_id]);
    }
  }
  return resources;
}


const PVPT_ISSUE_TITLE_MATRIX = {
  MACH_TEST_01__CAPACITY_CONFLICT: [
    ['تعارض ظرفیت صف آزمون نهایی و FAT بین سفارش‌ها', 'تعارض ظرفیت صف آزمون نهایی و FAT بین سفارش‌ها'],
    ['تراکم نوبت تست پایان خط و ریسک تأخیر تحویل', 'تراکم نوبت تست پایان خط و ریسک تأخیر تحویل'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_TEST_01__MACHINE_BREAKDOWN: [
    ['از مدار خارج شدن تجهیزات ایستگاه آزمون نهایی', 'از مدار خارج شدن تجهیزات ایستگاه آزمون نهایی'],
    ['خطای کالیبراسیون یا مدار قدرت ایستگاه تست', 'خطای کالیبراسیون یا مدار قدرت ایستگاه تست'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_TEST_01__QUALITY_NCR: [
    ['عدم انطباق در آزمون کارخانه‌ای (FAT) و نیاز به اصلاح', 'عدم انطباق در آزمون کارخانه‌ای (FAT) و نیاز به اصلاح'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_ASSY_01__SUPPLIER_DELAY: [
    ['توقف مونتاژ استاتور به دلیل تأخیر تأمین قطعه', 'توقف مونتاژ استاتور به دلیل تأخیر تأمین قطعه'],
    ['کسری قطعه کلیدی در خط مونتاژ و سیم‌پیچی', 'کسری قطعه کلیدی در خط مونتاژ و سیم‌پیچی'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_ASSY_01__MACHINE_BREAKDOWN: [
    ['توقف اضطراری دستگاه یا فیکسچر مونتاژ استاتور', 'توقف اضطراری دستگاه یا فیکسچر مونتاژ استاتور'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_ASSY_01__SKILL_SHORTAGE: [
    ['کمبود نیروی متخصص مونتاژ در شیفت کاری', 'کمبود نیروی متخصص مونتاژ در شیفت کاری'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_ASSY_01__DESIGN_CHANGE: [
    ['بازنگری توالی مونتاژ به دلیل تغییر نقشه/BOM', 'بازنگری توالی مونتاژ به دلیل تغییر نقشه/BOM'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_WIND_01__MACHINE_BREAKDOWN: [
    ['توقف خط سیم‌پیچی کویل و هسته ژنراتور', 'توقف خط سیم‌پیچی کویل و هسته ژنراتور'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_WIND_01__SKILL_SHORTAGE: [
    ['کمبود سیم‌پیچ ماهر برای تکمیل کویل‌های سفارش', 'کمبود سیم‌پیچ ماهر برای تکمیل کویل‌های سفارش'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MACH_WIND_01__QUALITY_NCR: [
    ['عدم انطباق عایقی یا ابعادی در مرحله سیم‌پیچی', 'عدم انطباق عایقی یا ابعادی در مرحله سیم‌پیچی'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAT_STATOR_C117__SUPPLIER_DELAY: [
    ['تأخیر تأمین قطعه بحرانی استاتور (C-117)', 'تأخیر تأمین قطعه بحرانی استاتور (C-117)'],
    ['افزایش زمان تحویل پیمانکار ساخت قطعه بحرانی', 'افزایش زمان تحویل پیمانکار ساخت قطعه بحرانی'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAT_STATOR_C117__QUALITY_NCR: [
    ['مردودی کنترل کیفی یا عدم انطباق متالورژی قطعه C-117', 'مردودی کنترل کیفی یا عدم انطباق متالورژی قطعه C-117'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAT_STATOR_C117__DESIGN_CHANGE: [
    ['اصلاح مشخصات فنی قطعه بحرانی C-117', 'اصلاح مشخصات فنی قطعه بحرانی C-117'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAT_NACELLE_1412__DESIGN_CHANGE: [
    ['تغییر طراحی مجموعه ناسل و هاب توربین بادی (P-1412)', 'تغییر طراحی مجموعه ناسل و هاب توربین بادی (P-1412)'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAT_NACELLE_1412__SUPPLIER_DELAY: [
    ['تأخیر در تأمین مجموعه ناسل / پره / گیربکس', 'تأخیر در تأمین مجموعه ناسل / پره / گیربکس'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAT_NACELLE_1412__QUALITY_NCR: [
    ['عدم انطباق کیفی در مجموعه ناسل یا هاب', 'عدم انطباق کیفی در مجموعه ناسل یا هاب'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAN_QC_FAT__SKILL_SHORTAGE: [
    ['کمبود مهندس آزمون و بازرس کیفیت برای شیفت FAT', 'کمبود مهندس آزمون و بازرس کیفیت برای شیفت FAT'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAN_QC_FAT__CAPACITY_CONFLICT: [
    ['تداخل برنامه تیم آزمون و کیفیت بین دو پروژه', 'تداخل برنامه تیم آزمون و کیفیت بین دو پروژه'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  MAN_QC_FAT__QUALITY_NCR: [
    ['افزایش حجم بازرسی‌های کنترلی پس از ثبت NCR', 'افزایش حجم بازرسی‌های کنترلی پس از ثبت NCR'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  METH_ENG_BOM__DESIGN_CHANGE: [
    ['ابلاغ تغییر نقشه ساخت یا ساختار BOM محصول', 'ابلاغ تغییر نقشه ساخت یا ساختار BOM محصول'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  METH_ENG_BOM__QUALITY_NCR: [
    ['نیاز به اصلاح روش ساخت برای رفع عدم انطباق تکرارشونده', 'نیاز به اصلاح روش ساخت برای رفع عدم انطباق تکرارشونده'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  FIN_TREASURY_POOL__TREASURY_LAG: [
    ['تأخیر در تخصیص نقدینگی برای خرید/ترخیص تعهدات', 'تأخیر در تخصیص نقدینگی برای خرید/ترخیص تعهدات'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ],
  FIN_TREASURY_POOL__SUPPLIER_DELAY: [
    ['تأخیر تأمین‌کننده ناشی از وقفه پرداخت مرحله‌ای', 'تأخیر تأمین‌کننده ناشی از وقفه پرداخت مرحله‌ای'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ]
};

function getTitleOptionsForResourceAndEvent(resId, eventType) {
  const normRes = String(resId || '').replace(/[^A-Za-z0-9]+/g, '_');
  const key = normRes + '__' + String(eventType || '');
  const list = PVPT_ISSUE_TITLE_MATRIX[key];
  if (list && list.length) return list;
  return [
    ['انحراف عملیاتی مرتبط با رخداد انتخاب‌شده', 'انحراف عملیاتی مرتبط با رخداد انتخاب‌شده'],
    ['OTHER', 'سایر (ثبت عنوان اختصاصی چالش)']
  ];
}

function getAllResourcesWithOther() {
  const base = [...mang07Resources().values()];
  if (!base.some(x => x[0] === 'OTHER')) base.push(['OTHER', 'سایر (منبع کلیدی خارج از فهرست استاندارد)']);
  return base;
}

function getAllEventsWithOther(resId) {
  const base = resId === 'OTHER'
    ? [...mang07EventTypes]
    : [...getAllowedEventOptionsForResource(resId)];
  if (!base.some(x => x[0] === 'OTHER')) base.push(['OTHER', 'سایر (نوع رخداد خارج از فهرست)']);
  return base;
}

function getAllowedEventOptionsForResource(resId) {
  const meta = PVPT_RESOURCE_DOMAIN_MATRIX[resId];
  const codes = meta?.allowedEvents || mang07EventTypes.map(x => x[0]);
  return codes.map(code => {
    const found = mang07EventTypes.find(x => x[0] === code);
    return found || [code, code];
  });
}

function getEvidenceOptionsForEvent(eventType) {
  const entry = PVPT_EVENT_EVIDENCE_MATRIX[eventType];
  return entry?.evidenceOptions || mang07EvidenceTypes;
}
function mang07Order(id) {
  return catalog.orders.find(order => order.production_order_id === id);
}
function mang07References(order, type) {
  if (type === 'completion' || type === 'cost') return [order.production_order_id];
  if (type === 'collection') return [...catalog.commitments.filter(ref => ref.project_id === order.project_id && ref.type === 'MILESTONE_PAYMENT').map(ref => ref.commitment_id),
    ...ceoCashStages.filter(ref => ref.project_id === order.project_id).map(ref => ref.stage_id)];
  return catalog.commitments.filter(ref => ref.project_id === order.project_id && ['CUSTOMER_DELIVERY','SERVICE_OVERHAUL'].includes(ref.type)).map(ref => ref.commitment_id);
}
function mang07Label(label, name, value = '', required = false) {
  return '<label class="app-field"><span>'+label+'</span><input name="'+esc(name)+'" value="'+esc(value)+'"'+(required?' required':'')+'></label>';
}
function mang07Area(label, name, value = '', required = false) {
  return '<label class="app-field"><span>'+label+'</span><textarea name="'+esc(name)+'"'+(required?' required':'')+'>'+esc(value)+'</textarea></label>';
}
function mang07Select(label, name, options, value = '', required = false) {
  return '<label class="app-field"><span>'+label+'</span><select name="'+esc(name)+'"'+(required?' required':'')+'>'+options.map(([id,text])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
}
function mang07Hidden(name, value) {
  return '<input type="hidden" name="'+esc(name)+'" value="'+esc(value)+'">';
}
function mang07Notice() {
  return '<div class="app-notice warn pvpt-case-notice"><strong>محیط آموزشی دمو</strong> · داده‌های این پرونده‌ها به شاخص‌های صفحهٔ اصلی منتقل نمی‌شوند. نقش‌ها در این دمو نمایشی‌اند.</div>';
}
function mang07Open(label, action, id, extra = '') {
  return button(label, action, 'secondary', 'data-case-id="'+esc(id)+'" '+extra);
}
function mang07CaseList(title, action, source = mang07Cases) {
  return card(title, table(['پرونده','منبع کلیدی','کارتابل فعلی','وضعیت اجرا','عملیات'],source.map(item=>[
    esc(item.title),esc(item.resource),mang07WorkflowBadge(item),esc(mang07Status(item)),mang07Open('باز کردن پرونده',action,item.id)
  ])));
}
const mang07WorkflowLabels = {
  EXPERT_DRAFT: 'کارتابل کارشناس (ثبت اولیه)',
  MANAGER_REVIEW: 'کارتابل مدیران (کمی‌سازی و ارجاع)',
  CEO_COMMITTEE: 'کارتابل مدیرعامل / کمیته راهبری',
  IN_EXECUTION: 'در حال اجرا (کارتابل کارشناس)',
  COMPLETED: 'بسته‌شده / درس‌آموخته'
};
function mang07WorkflowStage(item) {
  if (item.workflowStage && mang07WorkflowLabels[item.workflowStage]) return item.workflowStage;
  if (item.decision?.status === 'completed') return 'COMPLETED';
  if (item.decision?.status === 'started') return 'IN_EXECUTION';
  if (item.decision) return 'CEO_COMMITTEE';
  return 'EXPERT_DRAFT';
}
function mang07WorkflowBadge(item) {
  const st = mang07WorkflowStage(item);
  const kind = st === 'COMPLETED' ? 'good' : st === 'CEO_COMMITTEE' ? 'bad' : st === 'MANAGER_REVIEW' ? 'warn' : 'blue';
  return badge(mang07WorkflowLabels[st] || st, kind);
}
function mang07HandoffBar(item) {
  const st = mang07WorkflowStage(item);
  const btns = [];
  if (st === 'EXPERT_DRAFT') {
    btns.push(button('ارسال به کارتابل مدیران ←', 'mang07-handoff', 'primary', 'data-case-id="' + esc(item.id) + '" data-target-stage="MANAGER_REVIEW"'));
  } else if (st === 'MANAGER_REVIEW') {
    btns.push(button('ارجاع به کمیته راهبری / مدیرعامل ←', 'mang07-handoff', 'primary', 'data-case-id="' + esc(item.id) + '" data-target-stage="CEO_COMMITTEE"'));
    btns.push(button('عودت به کارتابل کارشناس', 'mang07-handoff', 'secondary', 'data-case-id="' + esc(item.id) + '" data-target-stage="EXPERT_DRAFT"'));
  } else if (st === 'CEO_COMMITTEE' && !item.decision) {
    btns.push(button('بازگشت به کارتابل مدیران برای تکمیل', 'mang07-handoff', 'secondary', 'data-case-id="' + esc(item.id) + '" data-target-stage="MANAGER_REVIEW"'));
  }
  const hist = (item.handoffHistory || []).length
    ? '<div style="margin-top:6px;font-size:10px;color:#5b7186">سابقه ارجاع: ' + item.handoffHistory.map(h => esc((mang07WorkflowLabels[h.from]||h.from) + ' → ' + (mang07WorkflowLabels[h.to]||h.to) + ' (' + h.by + ')')).join(' | ') + '</div>'
    : '';
  return '<div class="app-notice" style="margin:8px 0"><strong>وضعیت گردش‌کار کارتابلی:</strong> ' + mang07WorkflowBadge(item) + (btns.length ? '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' + btns.join('') + '</div>' : '') + hist + '</div>';
}
function mang07Status(item) {
  return ({approved:'مصوب، شروع نشده',started:'در حال اجرا',completed:'نتیجه ثبت شد'})[item.decision?.status] || 'در دست بررسی';
}
function mang07IssuePanel() {
  const chosen = mang07Cases.find(item => item.id === mang07CaseId);
  const resources = getAllResourcesWithOther();
  const defaultRes = resources[0]?.[0] || 'MACH-TEST-01';
  const resMeta = PVPT_RESOURCE_DOMAIN_MATRIX[defaultRes] || {};
  const allowedEvents = getAllEventsWithOther(defaultRes);
  const defaultEvent = resMeta.defaultEvent || allowedEvents[0]?.[0] || 'CAPACITY_CONFLICT';
  const titleOpts = getTitleOptionsForResourceAndEvent(defaultRes, defaultEvent);
  const defaultTitle = titleOpts[0]?.[0] || 'OTHER';
  const evidenceOpts = [...getEvidenceOptionsForEvent(defaultEvent), ['OTHER', 'سایر (شاهد کارگاهی اختصاصی)']];
  const defaultEvidence = evidenceOpts[0]?.[0] || 'MACHINE_POWER_LOG';
  const defaultDowntime = resMeta.defaultDowntime || '24';
  const defaultOrder = resMeta.defaultOrder || catalog.orders[0]?.production_order_id || '';
  const fixedUser = getCurrentUserProfile('expert');
  const orders = '<label class="app-field"><span>سفارش‌های تولید مرتبط (متصل به منبع کلیدی)</span><select name="orders" multiple size="4">'+catalog.orders.map(order=>'<option value="'+esc(order.production_order_id)+'"'+(order.production_order_id===defaultOrder?' selected':'')+'>'+esc(order.production_order_id+' · '+order.project_id)+'</option>').join('')+'</select>'+mang07FieldHint('سفارش‌هایی که مستقیماً از توقف این منبع کلیدی متأثر می‌شوند.')+'</label>';
  const isExpert = (currentCartable === 'expert');
  const createBlock = isExpert
    ? card('ثبت چالش جدید روی منبع کلیدی (' + fa(resources.length - 1) + ' منبع دامنه + سایر · کارتابل کارشناس)',
        '<div class="app-notice" data-resource-context-banner style="margin-bottom:10px"><strong>منبع فعال (' + esc(defaultRes) + '):</strong> ' + esc(resMeta.contextNote || 'انتخاب منبع کلیدی، نوع رخداد، عنوان چالش و شاهد کارگاهی را به‌صورت دینامیک به‌روز می‌کند.') + '</div>' +
        form('mang07-case', [
          mang07SelectHint('منبع کلیدی درگیر', 'resource', resources, defaultRes, true, 'تغییر منبع، نوع رخداد مجاز، عنوان چالش و شاهد کارگاهی را به‌روز می‌کند.'),
          mang07SelectHint('نوع رخداد (مرتبط با منبع کلیدی)', 'eventType', allowedEvents, defaultEvent, true, 'ماتریس لینک‌شده به منبع کلیدی؛ تغییر آن عنوان چالش و شاهد کارگاهی را عوض می‌کند.'),
          mang07SelectHint('عنوان چالش (ماتریس منبع × رخداد)', 'titleCombo', titleOpts, defaultTitle, true, 'عنوان استاندارد متناظر با منبع و رخداد؛ برای موارد خاص «سایر» را انتخاب کنید.'),
          mang07LabelHint('شرح عنوان اختصاصی (در صورت انتخاب «سایر»)', 'customTitle', '', false, 'فقط وقتی عنوان چالش روی «سایر» باشد یا توضیح تکمیلی نیاز باشد استفاده می‌شود.', 'مثلاً توقف تست بار کامل ژنراتور شماره ۲'),
          mang07SelectHint('نوع شاهد کارگاهی (لینک‌شده به نوع رخداد)', 'evidenceType', evidenceOpts, defaultEvidence, true, 'با تغییر نوع رخداد، شاهد کارگاهی متناظر به‌صورت خودکار انتخاب می‌شود.'),
          mang07SelectHint('شدت اولیه و سطح اختیار', 'initialSeverity', mang07SeverityLevels, 'MEDIUM_MANAGER', true, 'کم/متوسط: ارزیابی ساده کارشناس و ورود به راهکار؛ بحرانی: ارجاع به مدیر برای ارزیابی.'),
          mang07SelectHint('دلیل ارجاع احتمالی به مدیر', 'escalationReason', mang07EscalationReasons, 'CUSTOMER_DEADLINE', true, 'فقط در حالت «بحرانی» یا عبور از اختیار کارشناس، ارجاع به مدیر فعال می‌شود.'),
          mang07LabelHint('مدت توقف تخمینی (ساعت)', 'downtime', defaultDowntime, false, 'مقدار پیشنهادی متناسب با منبع انتخابی (قابل ویرایش بر اساس گزارش توقف).'),
          '<label class="app-field"><span>ثبت‌کننده (نام کاربری ثابت لاگین‌شده)</span><input name="registrant" type="text" value="' + esc(fixedUser.username) + '" readonly style="background:#f1f5f9;font-family:monospace">' + mang07FieldHint('ثابت و قفل‌شده به حساب کاربری کارشناس لاگین‌شده (' + esc(fixedUser.displayFa) + ').') + '</label>',
          orders,
          mang07Area('شرح دقیق چالش و وضعیت فعلی', 'description', '', true)
        ], 'ثبت چالش در کارتابل کارشناس'))
    : '<div class="app-notice"><strong>قانون تفکیک نقش‌ها:</strong> ثبت چالش جدید فقط بر عهده <strong>کارشناس مسئول منبع کلیدی</strong> (' + esc(fixedUser.username) + ') است. در این کارتابل، پرونده‌های ارجاع‌شده جهت کمی‌سازی تکمیل ← تحویل ← وصول و تصمیم‌گیری نمایش داده می‌شوند.</div>';

  const filteredList = currentCartable === 'manager'
    ? mang07Cases.filter(c => mang07WorkflowStage(c) === 'MANAGER_REVIEW' || c.id === mang07CaseId || c.entryPath === 'TOP_DOWN')
    : mang07Cases;
  const listTitle = currentCartable === 'manager'
    ? 'پرونده‌های ارجاع‌شده به کارتابل مدیران (نیازمند کمی‌سازی و راهکار)'
    : 'فهرست پرونده‌های چالش';

  return '<div class="pvpt-case-workbench">' + mang07Notice() + createBlock + (chosen ? mang07ImpactPanel(chosen) : '') + mang07CaseList(listTitle, 'mang07-case-open', filteredList.length ? filteredList : mang07Cases) + '</div>';
}
function mang07EffectRows(item) {
  return item.effects.map(row=> {
    const detail = '<details><summary>نسخه‌ها و شواهد ('+fa(row.versions.length + 1)+')</summary>'+[row,...row.versions.slice().reverse()].map(version=>'<p>'+esc(version.at)+' · مبنا '+esc(mang07Value(version.baseline))+' · بدون اقدام '+esc(mang07Value(version.noAction))+' · موعد سخت '+esc(mang07Value(version.deadline))+' · '+esc(version.timeOrigin)+' · '+esc(version.origin)+' · '+esc(version.reviewer)+'</p>').join('')+'</details>';
    const edit = (item.decision?'':mang07Open('ویرایش','mang07-edit-effect',item.id,'data-effect-id="'+esc(row.id)+'"'));
    return '<tr data-effect-id="'+esc(row.id)+'" data-order="'+esc(row.order)+'" data-effect-type="'+esc(row.type)+'"><td>'+esc(row.order)+(edit?'<br>'+edit:'')+'</td><td>'+esc(mang07Type[row.type])+'<br><code>'+esc(row.reference)+'</code></td><td>'+esc(mang07Value(row.baseline))+'</td><td>'+esc(mang07Value(row.noAction))+'</td><td>'+(row.needsReview?'نیازمند بازبینی':esc(mang07Value(mang07Challenge(row))))+'</td><td>'+esc(mang07Value(row.deadline))+'</td><td>'+detail+'</td></tr>';
  }).join('');
}
let mang07EffectId = '';
const routeLabels={monitor:'پایش',review:'نیازمند تکمیل شواهد یا آستانه‌ها',committee:'ارجاع پیشنهادی به کمیته راهبری و مدیرعامل',senior:'ارجاع پیشنهادی به مدیریت ارشد',unit:'اقدام پیشنهادی در سطح واحد'};
const routeMetrics={exposure:'مواجهه مالی بدون هم‌پوشانی (میلیون تومان)',severity:'شدت (۰ تا ۱۰۰)',cash:'اثر مالی تعویق وصول (میلیون تومان)'};
function readCaseRouting(v) {
 const measures=Object.entries(routeMetrics).map(([key,label])=>{
   const max=key==='severity'?100:Infinity;
   const [value,medium,high]=[key,key+'Medium',key+'High'].map(name=>mang07Amount(v[name],max));
   if(medium!==null&&high!==null&&medium>=high)throw Error('آستانهٔ بالا باید بزرگ‌تر از آستانهٔ میانی باشد.');
   return {key,label,value,medium,high};
 });
 const today=mang07Amount(v.currentDay),cutoff=mang07Amount(v.cutoff);
 return {action:v.action,external:v.external,measures,today,cutoff,origin:v.routeOrigin.trim(),
   recommendation:PVPTGovernance.route({action:v.action,external:v.external,measures}),window:PVPTGovernance.windowDays(today,cutoff)};
}
function governanceSummary(review) {
 return esc(routeLabels[review.recommendation])+' · پنجرهٔ مداخله: '+esc(mang07Value(review.window))+' روز';
}
function delayFields(model) {
 return model.fields.map((label,index)=>mang07Label(esc(label),'delay'+index)).join('');
}
function updateDelayEstimate(panel,target) {
 const kind=$('[name=delayKind]',panel).value;
 const model=PVPTGovernance.delayModels[kind];
 if(target.name==='delayKind') $('[data-delay-fields]',panel).innerHTML=delayFields(model);
 const output=$('[data-delay-output]',panel);
 try {
   const values=$$('input',panel).map(field=>mang07Amount(field.value));
   output.textContent='بیشینهٔ صفر و ('+model.formula+') = '+mang07Value(PVPTGovernance.delay(kind,values))+' روز';
 } catch(error){ output.textContent=error.message; }
}
function governancePanel(item) {
 const current=item.routing?.at(-1);
 const history=(item.routing||[]).slice().reverse().map(row=>'<details><summary>'+governanceSummary(row)+'</summary><p>'+esc(row.at)+' · '+esc(row.origin)+'</p><p>'+row.measures.map(metric=>esc(metric.label+': '+mang07Value(metric.value)+' / آستانهٔ میانی '+mang07Value(metric.medium)+' / بالا '+mang07Value(metric.high))).join(' · ')+'</p></details>').join('');
 const models=PVPTGovernance.delayModels;
 const estimator='<details data-delay-model><summary>برآورد آموزشی تأخیر منبع</summary><p>تقویم، پوشش و شناوری را در یک مبدأ وارد کنید. نتیجه فقط برای مقایسه است و تعهد را تغییر نمی‌دهد.</p>'+
   mang07Select('نوع برآورد','delayKind',Object.entries(models).map(([key,model])=>[key,model.label]),'machine')+
   '<div data-delay-fields>'+delayFields(models.machine)+'</div><p data-delay-output aria-live="polite">تأخیر مؤثر: نامشخص</p></details>';
 const lessons=PVPTGovernance.priorLessons(mang07Cases,item);
 const similar=lessons.length?card('درس‌آموخته‌های همین منبع',table(['پروندهٔ قبلی','درس‌آموخته','دامنه'],lessons.map(({item,lesson})=>[esc(item.title)+' '+mang07Open('بازکردن پرونده','mang07-case-open',item.id),esc(lesson.text),esc(lesson.scope)]))):'';
 const fields=[mang07Hidden('caseId',item.id),
  mang07Select('نیاز به اقدام','action',[['','نامشخص'],['monitor','پایش'],['act','اقدام لازم است']],current?.action),
  mang07Select('نیاز به تأیید واحد دیگر','external',[['','نامشخص'],['no','خیر'],['yes','بله']],current?.external),
  ...Object.entries(routeMetrics).flatMap(([key,name])=>{
    const metric=current?.measures.find(row=>row.key===key);
    return [mang07Label(name,key,metric?.value),mang07Label('آستانهٔ میانی · '+name,key+'Medium',metric?.medium),mang07Label('آستانهٔ بالا · '+name,key+'High',metric?.high)];
  }),
  mang07Label('روز جاری نسبی','currentDay',current?.today),mang07Label('آخرین فرصت مداخله با همان مبدأ','cutoff',current?.cutoff),
  mang07Label('منبع آستانه‌ها و مفروضات','routeOrigin',current?.origin,true)];
 return estimator+similar+card('پیشنهاد مسیر تصمیم و سابقه بررسی','<p>ارزیابی آموزشی است و مسئولیت تصمیم انسانی است. مبلغ وصول را به عنوان خسارت وارد نکنید. پنجره = بیشینهٔ صفر و اختلاف آخرین فرصت با روز جاری.</p>'+history+
   (item.decision?'':form('mang07-routing',fields,'ثبت ارزیابی مسیر')));
}
function mang07ImpactPanel(item) {
  const row = item.effects.find(effect => effect.id === mang07EffectId);
  const ids = item.orders.length ? item.orders : catalog.orders.map(order => order.production_order_id);
  const orders = ids.map(id => [id,id]);
  const sevCode = item.initialSeverity || 'MEDIUM_MANAGER';
  const sevLabel = (mang07SeverityLevels.find(x => x[0] === sevCode) || ['', sevCode])[1];
  const escLabel = (mang07EscalationReasons.find(x => x[0] === item.escalationReason) || ['', item.escalationReason || '—'])[1];
  const isCritical = (sevCode === 'CRITICAL_ESCALATE');
  const expEval = item.expertEvaluation || null;

  const summaryHtml = mang07HandoffBar(item)
    + '<div class="pvpt-issue-summary-card">'
    + '<p style="margin:0 0 6px"><strong>منبع کلیدی:</strong> <code>' + esc(item.resource) + '</code> · <strong>نوع رخداد:</strong> ' + esc(item.eventType || '—') + ' · <strong>شاهد کارگاهی:</strong> ' + esc(item.evidence || '—') + '</p>'
    + '<p style="margin:0 0 6px"><strong>شدت ثبت‌شده:</strong> ' + badge(sevLabel, isCritical ? 'bad' : 'warn') + ' · <strong>دلیل ارجاع احتمالی:</strong> ' + esc(escLabel) + ' · <strong>ثبت‌کننده:</strong> <code>' + esc(item.registrant || 'expert.keyres@pars.local') + '</code></p>'
    + '<p style="margin:0;color:#475569;font-size:11px"><strong>شرح چالش:</strong> ' + esc(item.description || '—') + (item.downtime != null ? ' · <strong>توقف:</strong> ' + esc(fa(item.downtime)) + ' ساعت' : '') + '</p>'
    + '</div>';

  let roleEvalBlock = '';
  if (!isCritical && currentCartable === 'expert') {
    roleEvalBlock = card('ارزیابی ساده کارشناس (سطح واحد — بدون نیاز به ارزیابی پیچیده مدیر)',
      (expEval
        ? '<div class="app-notice good" style="margin-bottom:10px"><strong>ارزیابی کارشناس ثبت شد:</strong> اثر عملیاتی: ' + esc(expEval.impactLevel) + ' · نیاز به ارجاع به مدیر: ' + esc(expEval.needsManager === 'YES' ? 'بله' : 'خیر (قابل حل در واحد)') + ' · یادداشت: ' + esc(expEval.note) + '</div>'
        : '')
      + form('mang07-expert-eval', [
          mang07Hidden('caseId', item.id),
          mang07SelectHint('سطح اثر بر منبع و سفارش', 'impactLevel', [
            ['LOCAL_MINOR', 'محدود در سطح واحد (بدون اثر بر موعد مشتری)'],
            ['LOCAL_MODERATE', 'متوسط در واحد (نیازمند اقدام اصلاحی سریع)']
          ], expEval?.impactLevel || 'LOCAL_MINOR', true, 'ارزیابی ساده و در حد اختیار کارشناس.'),
          mang07SelectHint('آیا نیاز به ارجاع به مدیر وجود دارد؟', 'needsManager', [
            ['NO', 'خیر — در حد اختیار کارشناس است و مستقیماً وارد راهکار می‌شویم'],
            ['YES', 'بله — برای هماهنگی بیشتر به کارتابل مدیر ارسال شود']
          ], expEval?.needsManager || 'NO', true, 'در شدت کم یا متوسط نیازی به ارزیابی سنگین مدیر نیست؛ مستقیم وارد انتخاب راهکار شوید.'),
          mang07LabelHint('جمع‌بندی ارزیابی کارشناس', 'note', expEval?.note || '', true, 'توضیح کوتاه وضعیت منبع و راهکار پیشنهادی واحد.')
        ], 'ثبت ارزیابی کارشناس')
      + '<div style="margin-top:10px">' + mang07Open('ورود مستقیم به انتخاب و پیشنهاد راهکار →', 'mang07-options', item.id) + '</div>'
    );
  } else if (isCritical && currentCartable === 'expert') {
    roleEvalBlock = '<div class="app-notice warn"><strong>شدت چالش «بحرانی» است:</strong> ارزیابی اثر (تکمیل ← تحویل ← وصول) منحصراً توسط <strong>مدیر</strong> پس از ارجاع پرونده انجام می‌شود. دکمه «ارسال به کارتابل مدیران ←» در نوار بالا را بزنید تا پرونده برای ارزیابی مدیر ارسال شود.</div>';
  }

  const effectsTableHtml = item.effects.length
    ? '<div class="app-table-wrap" style="margin-top:10px"><table class="app-table pvpt-case-effects"><thead><tr><th>سفارش</th><th>تعهد</th><th>مبنا</th><th>بدون اقدام</th><th>تغییر چالش</th><th>موعد سخت</th><th>نسخه‌ها</th></tr></thead><tbody>'+mang07EffectRows(item)+'</tbody></table></div>'
    : '';

  const model = card('پرونده چالش · '+esc(item.title), summaryHtml + effectsTableHtml + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + mang07Open('انتخاب و پیشنهاد راهکار →','mang07-options',item.id) + '</div>');
  if (item.decision) return model;
  if (!isCritical && currentCartable === 'expert') {
    return model + roleEvalBlock;
  }
  if (currentCartable === 'expert') {
    return model + roleEvalBlock;
  }
  return model + (function(){
    const firstOrderId = ids[0] || catalog.orders[0]?.production_order_id || 'PO-P1405-01';
    const firstOrder = mang07Order(firstOrderId) || catalog.orders[0];
    const delivRefs = firstOrder ? mang07References(firstOrder, 'delivery') : [];
    const collRefs = firstOrder ? mang07References(firstOrder, 'collection') : [];
    const defaultDelivRef = delivRefs[0] || 'COM-P1405-DEL';
    const defaultCollRef = collRefs[0] || 'CSH-P1405-01';
    const matchedCash = ceoCashStages.find(c => c.stage_id === defaultCollRef || c.project_id === firstOrder?.project_id);
    const defaultCashAmount = matchedCash ? String(Number(matchedCash.amount_billion) * 1000) : '680000';
    const compRow = item.effects.find(e => e.type === 'completion');
    const costRow = item.effects.find(e => e.type === 'cost');
    const delivRow = item.effects.find(e => e.type === 'delivery');
    const collRow = item.effects.find(e => e.type === 'collection');
    const originOptions = [
      ['برنامه تولید و کنترل پروژه (USER_APPROVED_ASSUMPTION)','برنامه تولید و کنترل پروژه (فرض تأییدشده)'],
      ['گزارش کارگاه و MES (DEMO)','گزارش کارگاه و MES'],
      ['برآورد مالی کنترل پروژه (USER_APPROVED_ASSUMPTION)','برآورد مالی کنترل پروژه'],
      ['قرارداد مشتری و برنامه وصول (DEMO)','قرارداد مشتری و برنامه وصول']
    ];
    const penaltyOptions = [
      ['PENALTY_ACTIVE','دارای جریمه قراردادی در صورت تأخیر'],
      ['COMMITMENT_RISK','نقض تعهد مشتری بدون جریمه مستقیم'],
      ['NO_PENALTY','بدون اثر مستقیم بر جریمه']
    ];
    return card('کمی‌سازی استاندارد اثر چالش (توالی ۳ مرحله‌ای: ۱. تکمیل ← ۲. تحویل ← ۳. وصول درآمد)',
      '<p class="app-muted">مقادیر پیش‌فرض از خط مبنای برنامه ۱۴۰۴ و نرخ مصوب هزینه سرمایه (۳۶٪) بارگذاری شده‌اند و پیش از ثبت توسط مدیر قابل ویرایش هستند (با برچسب USER_APPROVED_ASSUMPTION).</p>' +
      '<form data-form="mang07-wizard">' +
        mang07Hidden('caseId', item.id) +
        '<div class="app-form" style="margin-bottom:10px">' +
          mang07SelectHint('سفارش تولید متأثر', 'order', orders, compRow?.order || firstOrderId, true, 'انتخاب سفارش از کاتالوگ؛ تعهدات تحویل و وصول مرتبط خودکار بارگذاری می‌شوند.') +
          mang07SelectHint('منبع و مبنای برآورد', 'origin', originOptions, compRow?.origin || originOptions[0][0], true, 'شفافیت منشأ برآورد مطابق قانون مرز داده واقعی PARS.') +
          mang07LabelHint('مسئول کمی‌سازی (مدیر)', 'reviewer', compRow?.reviewer || getCartableLabel(currentCartable, false), true, 'نام یا نقش مدیری که کمی‌سازی را تأیید می‌کند.') +
          mang07LabelHint('مبدأ زمانی یکسان (روز نسبی)', 'timeOrigin', compRow?.timeOrigin || 'T0', true, 'مبدأ مشترک تمام روزهای نسبی در این پرونده (مثلاً T0 = روز شروع هفته جاری).') +
        '</div>' +
        '<div class="pvpt-wizard-grid">' +
          '<div class="pvpt-wizard-step step-1">' +
            '<h4>گام ۱ · اثر بر تکمیل (Completion & Cost)</h4>' +
            mang07LabelHint('روز تکمیل مبنا (Plan)', 'compBaseline', mang07Text(compRow?.baseline ?? 20), true, 'روز برنامه‌ریزی‌شده تکمیل سفارش در خط مبنا.') +
            mang07LabelHint('روز تکمیل بدون اقدام (No Action)', 'compNoAction', mang07Text(compRow?.noAction ?? 28), true, 'پیش‌بینی تکمیل در صورت عدم مداخله مدیریت.') +
            mang07LabelHint('هزینه تکمیل مبنا (میلیون تومان)', 'costBaseline', mang07Text(costRow?.baseline ?? 1000), true, 'برآورد هزینه تکمیل مطابق بودجه مبنا.') +
            mang07LabelHint('هزینه تکمیل بدون اقدام (میلیون تومان)', 'costNoAction', mang07Text(costRow?.noAction ?? 1250), true, 'هزینه تکمیل در صورت تداوم توقف/گلوگاه (شامل دوباره‌کاری).') +
          '</div>' +
          '<div class="pvpt-wizard-step step-2">' +
            '<h4>گام ۲ · اثر بر تحویل (Delivery)</h4>' +
            mang07SelectHint('تعهد تحویل مشتری', 'delivRef', delivRefs.length ? delivRefs.map(r => [r, r]) : [[defaultDelivRef, defaultDelivRef]], delivRow?.reference || defaultDelivRef, true, 'شناسه تعهد تحویل مرتبط با همین پروژه.') +
            mang07LabelHint('روز تحویل مبنا', 'delivBaseline', mang07Text(delivRow?.baseline ?? 22), true, 'موعد برنامه‌ریزی‌شده تحویل به کارفرما.') +
            mang07LabelHint('روز تحویل بدون اقدام', 'delivNoAction', mang07Text(delivRow?.noAction ?? 30), true, 'پیش‌بینی تحویل در صورت عدم مداخله.') +
            mang07LabelHint('موعد سخت قراردادی / PNR (روز)', 'delivDeadline', mang07Text(delivRow?.deadline ?? 25), true, 'خط قرمز تعهد مشتری؛ عبور از آن گیت موعد را رد می‌کند.') +
            mang07SelectHint('وضعیت جریمه قراردادی', 'penaltyStatus', penaltyOptions, 'PENALTY_ACTIVE', true, 'نوع ریسک قراردادی در صورت عبور از موعد سخت.') +
          '</div>' +
          '<div class="pvpt-wizard-step step-3">' +
            '<h4>گام ۳ · اثر بر وصول درآمد (Collection)</h4>' +
            mang07SelectHint('مرحله وصول / پرداخت مرتبط', 'collRef', collRefs.length ? collRefs.map(r => [r, r]) : [[defaultCollRef, defaultCollRef]], collRow?.reference || defaultCollRef, true, 'شناسه قسط یا مرحله وصول متأثر از تأخیر تحویل.') +
            mang07LabelHint('مبلغ مرحله وصول (میلیون تومان)', 'collAmount', mang07Text(collRow?.amount ?? defaultCashAmount), true, 'مبلغ قابل وصول در این مرحله (پیش‌فرض از جدول نقدینگی).') +
            mang07LabelHint('نرخ سالانه هزینه سرمایه (٪)', 'collRate', mang07Text(collRow?.rate ?? 36), true, 'نرخ مصوب خواب سرمایه در گردش (پیش‌فرض استاندارد: ۳۶٪).') +
            mang07LabelHint('روز وصول مبنا', 'collBaseline', mang07Text(collRow?.baseline ?? 30), true, 'زمان پیش‌بینی‌شده وصول درآمد در برنامه مبنا.') +
            mang07LabelHint('روز وصول بدون اقدام', 'collNoAction', mang07Text(collRow?.noAction ?? 45), true, 'زمان وصول با احتساب تأخیر تحویل و اصطکاک خزانه.') +
          '</div>' +
        '</div>' +
        '<div class="app-form-actions"><button class="app-btn primary" type="submit">ثبت یکپارچه اثر تکمیل، تحویل و وصول ✓</button></div>' +
      '</form>'
    );
  })();
}
function mang07IssueListPanel() {
  return mang07Cases.length ? mang07CaseList('پرونده‌های چالش آموزشی','mang07-case-open') : '';
}
function mang07OptionRowOptions(item, option) {
  return item.effects.map(row=>mang07Label(row.order+' · '+mang07Type[row.type]+(row.type==='cost'?' (میلیون تومان، پیش از هزینه اقدام)':' (روز نسبی)'), 'effect-'+row.id, mang07Text(option?.effects[row.id])));
}
function mang07OptionPanel() {
  const item = mang07Cases.find(record => record.id === mang07CaseId);
  if (!item) return mang07Notice()+mang07CaseList('انتخاب پرونده برای پیشنهاد و مقایسهٔ راهکار','mang07-options')+(currentCartable==='expert'?button('ثبت چالش تازه','mang07-new-case'):'');
  const option = item.options.find(candidate => candidate.id === mang07OptionId);
  const matrixHtml = mang07ScoringMatrix(item);
  const detail = item.options.map(candidate => mang07ComparePanel(item,candidate)).join('');
  const noSelBanner = item.noSelectionRecord
    ? '<div class="app-notice warn" style="margin-top:8px"><strong>وضعیت عدم انتخاب راهکار ثبت شده است:</strong> ' + esc(item.noSelectionRecord.dispositionLabel) + ' · تصمیم‌گیر: ' + esc(item.noSelectionRecord.actor) + ' · دلیل: ' + esc(item.noSelectionRecord.reason) + ' (' + esc(item.noSelectionRecord.at) + ')</div>'
    : '';
  const list = mang07Notice()+card('راهکارهای پرونده · '+esc(item.title),mang07HandoffBar(item)+'<p>شناسهٔ پرونده: <code>'+esc(item.id)+'</code> · '+esc(mang07Status(item))+'</p>'+noSelBanner+mang07Open('بازگشت به اثر چالش','mang07-case-open',item.id));
  if (item.decision) return list+matrixHtml+detail;

  const noSelectionCard = card('عدم انتخاب راهکار (درخواست تغییر قید یا پذیرش آگاهانه ریسک)',
    '<p class="app-muted">در صورتی که هیچ‌یک از راهکارها شدنی نباشند یا مورد تأیید مدیریت قرار نگیرند، وضعیت رسمی عدم انتخاب را ثبت کنید تا پرونده بلاتکلیف نماند.</p>' +
    form('mang07-no-selection', [
      mang07Hidden('caseId', item.id),
      mang07SelectHint('نوع تصمیم عدم انتخاب', 'disposition', [
        ['CONSTRAINT_CHANGE', 'درخواست تغییر قید (افزایش بودجه یا مذاکره تمدید موعد با مشتری)'],
        ['ACCEPT_RISK', 'پذیرش آگاهانه ریسک و ادامه پایش بدون مداخله']
      ], 'CONSTRAINT_CHANGE', true, 'خروجی رسمی در نبود راهکار شدنی یا عدم تأیید گزینه‌ها.'),
      mang07LabelHint('تصمیم‌گیر مسئول', 'actor', getCartableLabel(currentCartable, false), true, 'نام یا سمت مدیر/کمیته ثبت‌کننده تصمیم.'),
      mang07Area('توجیه و دستورالعمل بعدی', 'reason', '', true)
    ], 'ثبت رسمی عدم انتخاب راهکار')
  );

  const defaultRes = option?.resource || item.resource || [...mang07Resources().keys()][0] || '';
  return list + matrixHtml + detail + card(option?'بازبینی پیش‌نویس راهکار':'ثبت پیش‌نویس راهکار جدید (رابطه ۱ به N)', form('mang07-option', [
    mang07Hidden('caseId',item.id),mang07Hidden('optionId',option?.id ?? ''),
    mang07SelectHint('نوع استراتژی راهکار','strategyType',mang07StrategyTypes,option?.strategyType || 'CAPACITY_OVERTIME',true,'برای اعمال خودکار ضریب درس‌آموخته‌های قبلی روی این استراتژی.'),
    mang07LabelHint('عنوان گزینه','title',option?.title || '',true,'عنوان مشخص راهکار (مثلاً شیفت اضافه‌کاری شبانه).'),
    mang07Area('شرح اقدام','description',option?.description || 'اجرای اقدام اصلاحی جهت بازیابی تأخیر تعهد'),
    mang07LabelHint('پیشنهاددهنده','proposer',option?.proposer || getCartableLabel(currentCartable,false),false,'نقش یا نام پیشنهاددهنده.'),
    mang07LabelHint('مسئول اجرا','owner',option?.owner || 'کارشناس مسئول منبع کلیدی',true,'مسئول اجرایی پس از تصویب.'),
    mang07LabelHint('روز شروع (نسبی)','start',mang07Text(option?.start ?? 11),true,'روز شروع اقدام بر مبنای مبدأ زمانی پرونده.'),
    mang07LabelHint('مدت اجرا (روز یا بازه)','duration',mang07Text(option?.duration ?? 3),true,'مدت زمان لازم برای تکمیل راهکار (مثلاً 3 یا 2..4).'),
    mang07SelectHint('منبع اجرا','resource',[['','نامشخص'],...mang07Resources().values(),...catalog.suppliers.map(source=>[source.supplier_id,source.name])],defaultRes,true,'منبع داخلی یا تأمین‌کننده مجری.'),
    mang07LabelHint('مقدار ظرفیت / نوبت اجرا','quantity',option?.quantity || '8 ساعت شیفت اضافه',true,'مقدار و واحد ظرفیت موردنیاز.'),
    mang07LabelHint('مدرک رزرو / تأیید ظرفیت','reservation',option?.reservation || 'RES-1404',true,'شناسه رزرو یا تأییدیه مالک منبع.'),
    mang07LabelHint('هزینهٔ مستقیم اقدام (میلیون تومان)','cost',mang07Text(option?.cost ?? 120),true,'هزینه مستقیم اجرای این راهکار (فقط یک‌بار کسر می‌شود).'),
    mang07LabelHint('سقف بودجه مجاز (میلیون تومان)','budget',mang07Text(option?.budget ?? 150),true,'سقف بودجه برای کنترل گیت سخت بودجه.'),
    ...mang07OptionRowOptions(item,option),
    ...Object.entries(mang07GateLabels).flatMap(([key,label])=>[
      mang07SelectHint('گیت سخت · '+label,'gate-'+key,Object.entries(mang07GateState),option?.gates[key]?.status ?? 'verified',true,'همه ۵ گیت باید تأیید یا نامرتبط باشند تا راهکار شدنی شود.'),
      mang07LabelHint('مرجع یا علت · '+label,'ref-'+key,option?.gates[key]?.reference || 'تأییدیه واحد ذی‌ربط',false,'شماره سند یا دلیل بررسی گیت.'),
      mang07LabelHint('مسئول بررسی · '+label,'reviewer-'+key,option?.gates[key]?.reviewer || getCartableLabel(currentCartable,false),false,'نام یا سمت بررسی‌کننده گیت.')
    ])
  ],'ذخیره پیش‌نویس راهکار')+(option?mang07Open('پیش‌نویس گزینهٔ دیگر','mang07-edit-option',item.id):'')) + noSelectionCard;
}
function readOptionDraft(item,v) {
 const gates=Object.fromEntries(Object.keys(mang07GateLabels).map(key=>[key,{
   status:v['gate-'+key],reference:v['ref-'+key].trim(),reviewer:v['reviewer-'+key].trim()
 }]));
 return {strategyType:v.strategyType||'CAPACITY_OVERTIME',title:v.title.trim(),description:v.description.trim(),owner:v.owner.trim(),proposer:v.proposer.trim(),start:mang07Amount(v.start),
   duration:mang07Nonnegative(v.duration),resource:v.resource,quantity:v.quantity.trim(),reservation:v.reservation.trim(),
   cost:mang07Amount(v.cost),budget:mang07Amount(v.budget),
   effects:Object.fromEntries(item.effects.map(row=>[row.id,mang07Nonnegative(v['effect-'+row.id])])),
   effectVersions:Object.fromEntries(item.effects.map(row=>[row.id,row.versions.length+1])),gates};
}
function updateLivePreview(form) {
 const type=form.dataset.form;
 if(!['mang07-effect','mang07-option','mang07-condition','mang07-case','mang07-routing'].includes(type))return;
 let target=form.nextElementSibling;
 if(!target?.hasAttribute('data-pvpt-live-preview')){
   target=document.createElement('section');
   target.dataset.pvptLivePreview=type;
   target.setAttribute('aria-live','polite');
   target.className='app-notice';
   form.after(target);
 }
 const formData=new FormData(form);
 const v=Object.fromEntries(formData.entries());
 const item=mang07Cases.find(record=>record.id===v.caseId);
 const deltaLabel='پیش‌بینی بدون اقدام − خط مبنا';
 try {
   if(type==='mang07-case'){
     const orderIds=formData.getAll('orders');
     const linked=catalog.operations.filter(op=>op.machine_resource_id?.split(' (')[0]===v.resource&&(!orderIds.length||orderIds.includes(op.production_order_id)));
     target.textContent=v.resource?'فعالیت‌های وابسته به منبع انتخابی: '+fa(linked.length)+' · '+linked.map(op=>op.operation_id).join('، ')+' · اثر زمانی نیازمند برآورد تعهد است.':'با انتخاب منبع، فعالیت‌های مرتبط نمایش داده می‌شوند.';
     return;
   }
   if(!item){target.textContent='پرونده انتخاب نشده است.';return;}
   if(type==='mang07-routing'){target.innerHTML=governanceSummary(readCaseRouting(v));return;}
   if(type==='mang07-condition'){
     const changed=mang07Amount(v.downtime)!==item.downtime;
     target.textContent=changed?'تغییر مدت توقف، '+fa(item.effects.length)+' برآورد را نیازمند بازبینی می‌کند. تاریخ تعهد به محض ورود تخمین معتبر محاسبه می‌شود.':'برآورد فعلی تا ثبت تغییر معتبر است.';
     return;
   }
   if(type==='mang07-effect'){
     const typeName=mang07Type[v.type];
     if(!typeName){target.textContent='برای محاسبهٔ اثر، نوع تعهد را انتخاب کنید.';return;}
     const previous=item.effects.find(row=>row.id===v.rowId);
     const baseline=mang07Nonnegative(v.baseline), noAction=mang07Nonnegative(v.noAction);
     const deadline=mang07Amount(v.deadline);
     const current=mang07Delta(noAction,baseline,{paired:Boolean(v.paired)});
     const unit=v.type==='cost'?'میلیون تومان':'روز نسبی';
     const difference=deadline===null?null:mang07Delta(noAction,deadline);
     const rate=v.type==='collection'?mang07Amount(v.rate):null;
     const amount=v.type==='collection'?mang07Amount(v.amount):null;
     target.innerHTML='<strong>پیش‌نمایش اثر '+esc(typeName)+'</strong><p>'+deltaLabel+' · '+esc(mang07Value(noAction))+' − '+esc(mang07Value(baseline))+' = <b data-live-delta>'+esc(mang07Value(current))+'</b> '+unit+
       (previous?' · مقدار پیشین '+esc(mang07Value(mang07Challenge(previous))):'')+'</p>'+
       (deadline===null?'':'<p>فاصله از موعد سخت: '+esc(mang07Value(difference))+' '+unit+'</p>')+
       (v.type==='collection'?'<p>ارزش زمانی هر روز: '+esc(mang07Money(mang07MoneyRate({rate,amount},1)))+' میلیون تومان · مبلغ × نرخ سالانه ÷ ۳۶۵</p>':'');
     return;
   }
   const draft=readOptionDraft(item,v);
   const result=mang07Evaluate(item,draft), previous=item.options.find(option=>option.id===v.optionId);
   const prior=previous?mang07Evaluate(item,previous).net:null;
   target.innerHTML='<strong>پیش‌نمایش زندهٔ راهکار</strong><p>خالص اقلام عدددار: <b data-live-net>'+esc(mang07Money(result.net))+'</b> میلیون تومان'+(previous?' · قبل: '+esc(mang07Money(prior)):'')+' · '+(result.incomplete?'پوشش ناقص':'پوشش کامل')+'</p><p>'+esc(result.methodology)+'</p>'+
     table(['سفارش / تعهد','بدون اقدام','با ورودی فعلی','روز بازیافته یا تغییر هزینه'],result.rows.map(entry=>[
       esc(entry.row.order+' · '+mang07Type[entry.row.type]),esc(mang07Value(entry.noAction)),esc(mang07Value(entry.withOption)),esc(mang07Value(entry.recovered))
     ]))+'<p>امکان‌پذیری: '+(result.feasible?'قابل بررسی برای تصویب':'تصویب مسدود')+'</p>'+
     '<ul>'+Object.entries(result.gates).map(([key,gate])=>'<li>'+esc(mang07GateLabels[key]+' · '+(mang07GateState[gate.status]||gate.status)+' · '+gate.reason)+'</li>').join('')+'</ul>';
 } catch(error){target.textContent=error.message;}
}
function mang07Evaluate(item, option) {
  const result = mang07Compare(item,option);
  const coveredOrders = item.orders.length ? item.orders : [...new Set(item.effects.map(row=>row.order))];
  const missingOrderImpact = coveredOrders.some(id=>!result.rows.some(entry=>entry.row.order===id && entry.row.type==='delivery' && entry.withOption!==null));
  const ready = option.description && option.owner && option.start!==null && option.duration!==null && option.resource && option.quantity && option.reservation;
  if (missingOrderImpact) {
    result.gates.crossOrder = mang07ApplyLimit(result.gates.crossOrder,'pending','برای تحویل هر سفارش مرتبط یک پیش‌بینی با گزینه ثبت کنید.');
    result.feasible = false;
  }
  if (!ready) {
    result.gates.capacity = mang07ApplyLimit(result.gates.capacity,'pending','شرح اقدام، مسئول، زمان، منبع، مقدار و مدرک رزرو را کامل کنید.');
    result.feasible = false;
  }
  return result;
}
function mang07ComparePanel(item, option) {
  const result = mang07Evaluate(item,option);
  const decision = item.decision;
  const selected = decision?.optionId === option.id;
  const report = '<p>'+esc(result.methodology)+'</p><p>تغییر هزینه تکمیل پیش از هزینهٔ اقدام: '+esc(mang07Value(result.completionSavings))+' · هزینهٔ اقدام: '+esc(mang07Value(result.actionCost))+' · منفعت زمانی وصول: '+esc(mang07Money(result.collectionBenefit))+' میلیون تومان</p><p>خالص اقلام عدددار: <b data-option-net>'+esc(mang07Money(result.net))+'</b> میلیون تومان · '+(result.incomplete?'پوشش ناقص داده‌ها':'پوشش کامل داده‌های ثبت‌شده')+'</p>'+
    table(['سفارش / تعهد','واحد','مبنا','بدون اقدام','با گزینه','بازیافته / تغییر','مانده نسبت به مبنا'],result.rows.map(entry=>[
      esc(entry.row.order+' · '+mang07Type[entry.row.type]),entry.row.type==='cost'?'میلیون تومان':'روز',...['baseline','noAction','withOption','recovered','remaining'].map(key=>esc(mang07Value(entry[key])))
    ]))+table(['قید','وضعیت','دلیل یا شاهد'],Object.entries(result.gates).map(([key,gate])=>[esc(mang07GateLabels[key]??key),esc(mang07GateState[gate.status]??gate.status),esc(gate.reason||option.gates[key]?.reference||'')]));
  let actions = '';
  if (!decision) {
    actions = mang07Open('ویرایش راهکار','mang07-edit-option',item.id,'data-option-id="'+esc(option.id)+'"');
    if (result.feasible && !option.rejectedAt) actions += form('mang07-decision',[
      mang07Hidden('caseId',item.id),mang07Hidden('optionId',option.id),mang07Label('تصمیم‌گیر (نقش مدیر ارشد در دمو)','approver','',true),mang07Area('دلیل تصمیم','reason','',true),
      mang07Label('مسئول اجرا','owner',option.owner,true),mang07Label('مهلت اجرا (روز نسبی)','due','',true)
    ],'تصویب راهکار');
    if (!option.rejectedAt) actions += form('mang07-reject',[mang07Hidden('caseId',item.id),mang07Hidden('optionId',option.id),mang07Label('دلیل رد','reason','',true)],'رد راهکار');
    else actions += '<p>رد شده: '+esc(option.rejectedReason)+'</p>';
  }
  if (selected) {
    actions = '<p>'+esc(mang07Status(item))+' · تصمیم '+esc(decision.id)+' · تصمیم‌گیر '+esc(decision.approver)+' · دلیل '+esc(decision.reason)+' · مسئول '+esc(decision.owner)+' · مهلت '+esc(mang07Value(decision.due))+'</p>';
    if (decision.status === 'approved') actions += mang07Open('ثبت شروع اجرا','mang07-start',item.id);
    if (decision.status !== 'approved') actions += mang07Open('مشاهده یا ثبت نتیجه','mang07-open-outcome',item.id);
  }
  return '<div class="pvpt-case-option" data-option-id="'+esc(option.id)+'" data-feasible="'+result.feasible+'">'+card(esc(option.title),report+actions)+'</div>';
}
async function mang07SaveAndRender() {
 await saveSection('cases',mang07Cases);
 rerender();
}
function mang07CaseRequired(v) {
  const item = mang07Cases.find(record => record.id === v.caseId);
  if (!item) throw Error('پرونده معتبر نیست.');
  return item;
}
async function mang07Submit(f, v) {
  if (await mang07CloseForm(f,v)) return;
  const stamp = new Date().toISOString();
  const type = f.dataset.form;
  if (type === 'mang07-case') {
    if (currentCartable !== 'expert') throw Error('ثبت چالش جدید فقط بر عهده کارشناس مسئول منبع کلیدی است.');
    const orders = [...new Set(new FormData(f).getAll('orders'))];
    const allResIds = new Set(getAllResourcesWithOther().map(x => x[0]));
    const resolvedTitle = (v.titleCombo === 'OTHER' || !v.titleCombo)
      ? (v.customTitle || '').trim()
      : ((v.customTitle || '').trim() ? (v.titleCombo.trim() + ' — ' + v.customTitle.trim()) : v.titleCombo.trim());
    if (!resolvedTitle || !v.description.trim() || !allResIds.has(v.resource) || orders.some(id=>!mang07Order(id))) throw Error('عنوان چالش، شرح، منبع کلیدی و سفارش‌های معتبر را بررسی کنید.');
    const allEvList = [...mang07EvidenceTypes, ['OTHER', 'سایر (شاهد کارگاهی اختصاصی)']];
    const evTypeLabel = (allEvList.find(x => x[0] === v.evidenceType) || ['', v.evidence || ''])[1];
    const item = {id:mang07Id(),title:resolvedTitle,titleCombo:v.titleCombo||'OTHER',resource:v.resource,eventType:v.eventType||'MACHINE_BREAKDOWN',
      initialSeverity:v.initialSeverity||'CRITICAL_ESCALATE',escalationReason:v.escalationReason||'CUSTOMER_DEADLINE',
      description:v.description.trim(),orders,occurredAt:v.occurredAt || stamp.slice(0,16),
      downtime:mang07Amount(v.downtime),evidence:evTypeLabel || (v.evidence||'').trim(),registrant:getCurrentUserProfile('expert').username,
      registrantRole:getCurrentUserProfile('expert').displayFa,
      projectOrigin:orders.length?orders.map(id=>id+': '+(mang07Order(id).data_class||'UNKNOWN')).join('، '):'نامشخص',
      workflowStage:'EXPERT_DRAFT',handoffHistory:[],executionLogs:[],effectivenessReview:null,noSelectionRecord:null,
      at:stamp,effects:[],options:[],decision:null,outcomes:[],lessons:[],dataClass:'DEMO_SYNTHETIC'};
    mang07Cases.unshift(item);
    mang07CaseId = item.id;
    mang07EffectId = '';
    await mang07SaveAndRender();
    notify('چالش ثبت شد', 'پرونده در کارتابل کارشناس ایجاد شد. در صورت خارج بودن از اختیار واحد، به کارتابل مدیر ارسال کنید.');
    return;
  }
  const item = mang07CaseRequired(v);
  if (item.decision) throw Error('نسخهٔ مصوب قابل تغییر نیست.');
  if (type === 'mang07-expert-eval') {
    if (currentCartable !== 'expert') throw Error('ارزیابی ساده کارشناس فقط در کارتابل کارشناس انجام می‌شود.');
    if (!(v.note || '').trim()) throw Error('جمع‌بندی ارزیابی کارشناس الزامی است.');
    item.expertEvaluation = {
      impactLevel: v.impactLevel || 'LOCAL_MINOR',
      needsManager: v.needsManager || 'NO',
      note: v.note.trim(),
      evaluator: getCurrentUserProfile('expert').username,
      at: stamp
    };
    if (v.needsManager === 'YES') {
      const prev = mang07WorkflowStage(item);
      item.workflowStage = 'MANAGER_REVIEW';
      (item.handoffHistory ??= []).push({ from: prev, to: 'MANAGER_REVIEW', by: getCurrentUserProfile('expert').username, at: stamp });
    }
    await mang07SaveAndRender();
    notify('ارزیابی کارشناس ثبت شد ✓', v.needsManager === 'YES' ? 'پرونده به کارتابل مدیر ارجاع شد.' : 'می‌توانید مستقیم وارد بخش راهکارها شوید.');
    return;
  }
  if (type === 'mang07-wizard') {
    const order = mang07Order(v.order);
    if (!order || !v.origin.trim() || !v.reviewer.trim() || !v.timeOrigin.trim()) throw Error('سفارش، منبع برآورد، مسئول و مبدأ زمانی باید معتبر باشند.');
    const upsertRow = (rowType, ref, unit, baseVal, noActVal, extra = {}) => {
      const prev = item.effects.find(r => r.order === v.order && r.type === rowType);
      const nextRow = {
        id: prev?.id ?? mang07Id(), order: v.order, project: order.project_id, reference: ref, type: rowType, unit,
        timeOrigin: rowType === 'cost' ? '' : v.timeOrigin.trim(),
        baseline: mang07Nonnegative(baseVal), noAction: mang07Nonnegative(noActVal),
        deadline: extra.deadline !== undefined ? mang07Amount(extra.deadline) : null,
        amount: extra.amount !== undefined ? mang07Amount(extra.amount) : null,
        rate: extra.rate !== undefined ? mang07Amount(extra.rate) : null,
        penaltyStatus: extra.penaltyStatus || null,
        origin: v.origin.trim(), reviewer: v.reviewer.trim(), paired: false, at: stamp,
        versions: prev ? [...prev.versions, {...prev, versions: undefined}] : []
      };
      if (prev) item.effects[item.effects.indexOf(prev)] = nextRow;
      else item.effects.push(nextRow);
    };
    upsertRow('completion', v.order, 'day', v.compBaseline, v.compNoAction);
    upsertRow('cost', v.order, 'million-toman', v.costBaseline, v.costNoAction);
    upsertRow('delivery', v.delivRef, 'day', v.delivBaseline, v.delivNoAction, { deadline: v.delivDeadline, penaltyStatus: v.penaltyStatus });
    upsertRow('collection', v.collRef, 'day', v.collBaseline, v.collNoAction, { amount: v.collAmount, rate: v.collRate });
    if (!item.orders.includes(v.order)) item.orders.push(v.order);
    await mang07SaveAndRender();
    notify('کمی‌سازی ۳ مرحله‌ای ثبت شد ✓', 'اثر چالش بر تکمیل، تحویل و وصول درآمد به‌صورت یکپارچه ذخیره شد.');
    return;
  }
  if (type === 'mang07-no-selection') {
    if (currentCartable === 'expert') throw Error('ثبت عدم انتخاب راهکار فقط در اختیار مدیران یا مدیرعامل است.');
    if (!v.actor.trim() || !v.reason.trim()) throw Error('تصمیم‌گیر و توجیه عدم انتخاب الزامی هستند.');
    const dispLabel = v.disposition === 'CONSTRAINT_CHANGE'
      ? 'درخواست تغییر قید (افزایش بودجه یا تمدید موعد)'
      : 'پذیرش آگاهانه ریسک و ادامه پایش';
    item.noSelectionRecord = { disposition: v.disposition, dispositionLabel: dispLabel, actor: v.actor.trim(), reason: v.reason.trim(), at: stamp };
    (item.handoffHistory ??= []).push({ from: mang07WorkflowStage(item), to: v.disposition, by: v.actor.trim(), at: stamp });
    await mang07SaveAndRender();
    notify('عدم انتخاب راهکار ثبت شد', dispLabel);
    return;
  }
  if (type === 'mang07-routing') {
    const review=readCaseRouting(v);
    if(!review.origin)throw Error('مرجع ارزیابی مسیر را ثبت کنید.');
    (item.routing??=[]).push({...review,at:stamp});
  } else if (type === 'mang07-condition') {
    const downtime = mang07Amount(v.downtime);
    const evidence = v.evidence.trim();
    if (!evidence || downtime===item.downtime) throw Error('مدت توقف جدید و دلیل تغییر را مشخص کنید.');
    (item.conditionHistory??=[]).push({downtime:item.downtime,evidence,at:stamp});
    item.downtime = downtime;
    for (const row of item.effects) row.needsReview = true;
  } else if (type === 'mang07-effect') {
    const order = mang07Order(v.order);
    const previous = item.effects.find(row=>row.id===v.rowId);
    if (!order || (item.orders.length && !item.orders.includes(v.order)) || !Object.hasOwn(mang07Type,v.type) || !mang07References(order,v.type).includes(v.reference) || !v.origin.trim() || !v.reviewer.trim()) throw Error('سفارش، شناسه تعهد، شاهد و مسئول بررسی باید معتبر باشند.');
    if (v.rowId && (!previous || previous.order!==v.order || previous.type!==v.type || previous.reference!==v.reference)) throw Error('شناسهٔ تعهد در نسخه‌بندی قابل تغییر نیست.');
    if (item.effects.some(row=>row!==previous && row.order===v.order && row.type===v.type && row.reference===v.reference)) throw Error('این اثر ثبت شده است. نسخهٔ همان ردیف را ویرایش کنید.');
    if ((v.type==='cost' || v.type==='completion') && item.effects.some(row=>row!==previous && row.order===v.order && row.type===v.type)) throw Error('برای هر سفارش یک برآورد تکمیل و یک برآورد هزینهٔ تکمیل ثبت کنید.');
    const timeOrigin = v.timeOrigin.trim();
    if (v.type!=='cost' && (!timeOrigin || item.effects.some(row=>row!==previous && row.type!=='cost' && row.timeOrigin!==timeOrigin))) throw Error('مبدأ روز نسبی باید برای اثرهای زمانی پرونده یکسان و مشخص باشد.');
    if (v.type==='cost' && v.deadline.trim()) throw Error('موعد سخت را در ردیف تعهد زمانی ثبت کنید.');
    if (v.type!=='collection' && (v.amount.trim() || v.rate.trim())) throw Error('مبلغ و نرخ فقط برای اثر وصول تعریف می‌شوند.');
    const row = {id:previous?.id??mang07Id(),order:v.order,project:order.project_id,reference:v.reference,type:v.type,
      unit:v.type==='cost'?'million-toman':'day',timeOrigin,baseline:mang07Nonnegative(v.baseline),noAction:mang07Nonnegative(v.noAction),
      deadline:mang07Amount(v.deadline),amount:mang07Amount(v.amount),rate:mang07Amount(v.rate),origin:v.origin.trim(), reviewer:v.reviewer.trim(),
      paired:Boolean(v.paired),at:stamp,versions:previous?[...previous.versions,{...previous,versions:undefined}]:[]};
    if (previous) item.effects[item.effects.indexOf(previous)] = row;
    else item.effects.push(row);
    mang07EffectId = '';
  } else if (type === 'mang07-option') {
    const previous = item.options.find(option=>option.id===v.optionId);
    if ((v.optionId && !previous) || !v.title.trim()) throw Error('عنوان یا شناسهٔ راهکار معتبر نیست.');
    const draft=readOptionDraft(item,v);
    if(Object.values(draft.gates).some(({status,reference,reviewer})=>!Object.hasOwn(mang07GateState,status)||(status!=='pending'&&(!reference||!reviewer)))) throw Error('برای نتیجهٔ بررسی هر قید، مرجع و مسئول را ثبت کنید.');
    if(draft.resource&&!mang07Resources().has(draft.resource)&&!catalog.suppliers.some(source=>source.supplier_id===draft.resource)) throw Error('منبع راهکار معتبر نیست.');
    const option={...draft,id:previous?.id??mang07Id(),at:stamp};
    if (previous) item.options[item.options.indexOf(previous)] = option;
    else item.options.push(option);
    mang07OptionId = '';
  } else if (type === 'mang07-decision' || type === 'mang07-reject') {
    const option = item.options.find(candidate=>candidate.id===v.optionId);
    if (!option || option.rejectedAt || !v.reason.trim()) throw Error('گزینه یا دلیل تصمیم معتبر نیست.');
    if (type === 'mang07-reject') {
      option.rejectedAt = stamp;
      option.rejectedReason = v.reason.trim();
    } else {
      const result = mang07Evaluate(item,option);
      if (!result.feasible || !v.approver.trim() || !v.owner.trim()) throw Error('این گزینه شرایط تصویب را ندارد.');
      const due = mang07Amount(v.due);
      if (due===null) throw Error('مهلت اجرای مصوبه را وارد کنید.');
      item.workflowStage = 'IN_EXECUTION';
      (item.handoffHistory ??= []).push({from:mang07WorkflowStage(item),to:'IN_EXECUTION',by:v.approver.trim(),at:stamp});
      item.decision = {id:mang07Id(),optionId:option.id,optionTitle:option.title,at:stamp,approver:v.approver.trim(),
        role:'مدیر ارشد (دمو)',reason:v.reason.trim(),owner:v.owner.trim(),due,status:'approved',rows:structuredClone(result.rows),
        reviewedGates:structuredClone(option.gates),gates:structuredClone(result.gates),optionAt:option.at,net:result.net,partial:result.incomplete};
    }
  }
  await mang07SaveAndRender();
}
async function mang07Action(action) {
  if (action.dataset.action==='mang07-new-case') {
    mang07CaseId = '';
    go('issues','register');
    return;
  }
  const item = mang07Cases.find(record=>record.id===action.dataset.caseId);
  if (!item) return;
  mang07CaseId = item.id;
  const type = action.dataset.action;
  if (type==='mang07-case-open' || type==='mang07-edit-effect') {
    mang07EffectId = action.dataset.effectId ?? '';
    go('issues','register');
  } else if (type==='mang07-options' || type==='mang07-edit-option') {
    mang07OptionId = action.dataset.optionId ?? '';
    go('solutions','register');
  } else if (type==='mang07-handoff' && canWrite('cases')) {
    const target = action.dataset.targetStage;
    if (!target || !mang07WorkflowLabels[target]) return;
    const prev = mang07WorkflowStage(item);
    item.workflowStage = target;
    (item.handoffHistory ??= []).push({from:prev,to:target,by:getCartableLabel(currentCartable, false),at:new Date().toISOString()});
    await mang07SaveAndRender();
    notify('ارجاع انجام شد', 'پرونده به «' + mang07WorkflowLabels[target] + '» منتقل شد.');
  } else if (type==='mang07-approve-lesson' && canWrite('cases')) {
    if (currentCartable === 'expert') { notify('عدم دسترسی', 'تأیید درس‌آموخته در اختیار کارتابل مدیران یا مدیرعامل است.'); return; }
    const idx = Number(action.dataset.lessonIndex);
    const lesson = item.lessons?.[idx];
    if (lesson) {
      lesson.status = 'APPROVED';
      lesson.approvedBy = getCartableLabel(currentCartable, false);
      lesson.approvedAt = new Date().toISOString();
      await mang07SaveAndRender();
      notify('درس‌آموخته تأیید شد ✓', 'درس‌آموخته با نظارت مدیر در حافظه سازمانی تثبیت شد.');
    }
  } else if (type==='mang07-start' && item.decision?.status==='approved' && canWrite('cases')) {
    item.decision.status = 'started';
    item.decision.startedAt = new Date().toISOString();
    item.workflowStage = 'IN_EXECUTION';
    await mang07SaveAndRender();
  } else if (type==='mang07-open-outcome') {
    go('memory','outcomes');
  }
}
function mang07EffectChange(target) {
  const cf = target.closest('form[data-form="mang07-case"]');
  if (cf && (target.name === 'resource' || target.name === 'eventType')) {
    const resId = cf.elements.resource.value;
    const resMeta = PVPT_RESOURCE_DOMAIN_MATRIX[resId] || {};
    if (target.name === 'resource') {
      const allowedEvs = getAllEventsWithOther(resId);
      const nextEv = resMeta.defaultEvent && allowedEvs.some(x => x[0] === resMeta.defaultEvent)
        ? resMeta.defaultEvent
        : (allowedEvs[0]?.[0] || 'MACHINE_BREAKDOWN');
      cf.elements.eventType.replaceChildren(...allowedEvs.map(([code, lbl]) => new Option(lbl, code)));
      cf.elements.eventType.value = nextEv;
      if (resMeta.defaultDowntime && cf.elements.downtime) {
        cf.elements.downtime.value = resMeta.defaultDowntime;
      }
      if (resMeta.defaultOrder && cf.elements.orders) {
        Array.from(cf.elements.orders.options).forEach(opt => {
          opt.selected = (opt.value === resMeta.defaultOrder);
        });
      }
      const banner = cf.closest('.app-card-body')?.querySelector('[data-resource-context-banner]');
      if (banner) {
        banner.innerHTML = '<strong>منبع فعال (' + esc(resId) + '):</strong> ' + esc(resMeta.contextNote || 'فهرست رخداد، عنوان چالش و شاهد کارگاهی متناسب با منبع به‌روز شد.');
      }
    }
    const chosenEv = cf.elements.eventType.value;
    if (cf.elements.titleCombo) {
      const titleOpts = getTitleOptionsForResourceAndEvent(resId, chosenEv);
      cf.elements.titleCombo.replaceChildren(...titleOpts.map(([val, lbl]) => new Option(lbl, val)));
      if (titleOpts.length) cf.elements.titleCombo.value = titleOpts[0][0];
    }
    const evOpts = [...getEvidenceOptionsForEvent(chosenEv), ['OTHER', 'سایر (شاهد کارگاهی اختصاصی)']];
    cf.elements.evidenceType.replaceChildren(...evOpts.map(([code, lbl]) => new Option(lbl, code)));
    if (evOpts.length) cf.elements.evidenceType.value = evOpts[0][0];
    return;
  }
  const wf = target.closest('form[data-form="mang07-wizard"]');
  if (wf && target.name === 'order') {
    const order = mang07Order(wf.elements.order.value);
    if (order) {
      const delivs = mang07References(order, 'delivery');
      const colls = mang07References(order, 'collection');
      wf.elements.delivRef.replaceChildren(...(delivs.length ? delivs : ['COM-'+order.project_id+'-DEL']).map(id => new Option(id, id)));
      wf.elements.collRef.replaceChildren(...(colls.length ? colls : ['CSH-'+order.project_id+'-01']).map(id => new Option(id, id)));
      const matchedCash = ceoCashStages.find(c => c.project_id === order.project_id);
      if (matchedCash && wf.elements.collAmount) wf.elements.collAmount.value = String(Number(matchedCash.amount_billion) * 1000);
    }
    return;
  }
  const f = target.closest('form[data-form="mang07-effect"]');
  if (!f || !['order','type'].includes(target.name)) return;
  const order = mang07Order(f.elements.order.value);
  const references = order ? mang07References(order,f.elements.type.value) : [];
  f.elements.reference.replaceChildren(new Option('انتخاب مرجع موجود',''),...references.map(id=>new Option(id,id)));
  if (references.length===1) f.elements.reference.value = references[0];
}

function mang07RiskPanel(){
 const rows=mang07Cases.flatMap(c=>{
  const decision=c.decision;
  const effects=c.effects||[];
  if(!effects.length){
   return [[esc(c.title),'—','—','نامشخص','نامشخص','نامشخص','—','—','در دست بررسی']];
  }
  return effects.map(row=>{
   const signed=decision?.rows?.find(item=>item.row.id===row.id);
   const forecast=signed?signed.withOption:row.needsReview?null:row.noAction;
   const phase=decision?({'approved':'تصویب‌شده','started':'در حال اجرا','completed':'پایان اجرا'}[decision.status]||'تصمیم ثبت‌شده'):'در دست بررسی';
   return [
    esc(c.title),esc(row.order||row.project||'—'),
    esc(mang07Type[row.type]||row.type)+' · '+esc(row.unit==='day'?'روز نسبی':'میلیون تومان')+(row.type==='cost'&&signed?'، پیش از هزینه مستقیم اقدام':''),
    esc(mang07Value(signed?signed.baseline:row.baseline)),
    esc(mang07Value(signed?signed.noAction:row.noAction)),
    '<span data-mang07-forecast="'+esc(row.id)+'">'+esc(mang07Value(forecast))+'</span>',
    decision?esc(decision.optionTitle):'—',esc((signed?.row||row).origin||'نامشخص'),esc(row.needsReview?'نیازمند بازبینی برآورد':phase+((row.baseline==null||row.noAction==null||forecast==null)?' · اثر نامشخص':''))
   ];
  });
 });
 const selectedCosts=mang07Cases.filter(c=>c.decision).map(c=>'<p>'+esc(c.title)+' · خالص آموزشی اقلام عدددار: '+esc(mang07Money(c.decision.net))+' میلیون تومان'+(c.decision.partial?' · پوشش ناقص':'')+'</p>').join('');
 const intro='<p class="app-muted">این لایه به پرونده‌های آموزشی محدود است. پیش‌بینی جاری از ادامه وضع فعلی یا نسخهٔ مصوب گزینهٔ منتخب خوانده می‌شود. نتیجهٔ مشاهده‌شده در بخش دانش و تجربه ثبت می‌شود.</p>';
 const content=rows.length?table(['پرونده','سفارش','تعهد / واحد','خط مبنا','بدون اقدام','پیش‌بینی جاری','راهکار منتخب','مبنای برآورد','وضعیت'],rows):'<p class="app-muted">پروندهٔ آموزشی ثبت نشده است.</p>';
 return '<div data-mang07-risk>'+card('پرونده‌های آموزشی · نقشه ارزش',intro+selectedCosts+content)+'</div>';
}

function mang07ClosureForm(type,c,fields,label,mode=''){
 return form(type,fields,label).replace('data-form="'+type+'"','data-form="'+type+'" data-case="'+esc(c.id)+'"'+(mode?' data-mode="'+mode+'"':''));
}

function mang07MemoryPanel(view){
 const panels=mang07Cases.filter(c=>c.decision).map(c=>{
  const decision=c.decision;
  const signed=decision.rows||[];
  const observations=c.outcomes||[];
  const eligible=decision.status==='started';
  const decisionInfo='<p class="app-muted">گزینهٔ منتخب: '+esc(decision.optionTitle)+' · شناسهٔ تصمیم: '+esc(decision.id)+' · نسخهٔ مصوب: '+esc(decision.at)+'</p>';
  if(view==='outcomes'){
   const listed=observations.length?table(['تعهد / سفارش','پیش‌بینی مصوب','نتیجهٔ مشاهده‌شده','اختلاف','مبنای پیش‌بینی','منشأ نتیجه','مدرک / توضیح','نسخهٔ تصمیم'],observations.map(outcome=>[
    esc(outcome.typeLabel)+' · '+esc(outcome.order||'—')+' · '+esc(outcome.unit),
    esc(mang07Value(outcome.approved)),
    esc(mang07Value(outcome.observed)),
    '<span data-mang07-observed-variance="'+esc(outcome.effectId)+'">'+esc(mang07Value(outcome.variance))+'</span>',
    esc(outcome.forecastOrigin||'نامشخص'),esc(outcome.classification==='evidence'?'مدرک ثبت شده در دمو':'نتیجه شبیه‌سازی'),
    esc([outcome.evidence,outcome.note].filter(Boolean).join(' · ')||'—'),esc(outcome.decisionId)
   ])):'<p class="app-muted">نتیجه‌ای برای این تصمیم ثبت نشده است.</p>';
   const logs = c.executionLogs || [];
   const progressSection = (logs.length ? '<h4 style="margin:12px 0 6px;font-size:12px">پایش پیشرفت میانی اجرا</h4>' + table(['زمان','درصد پیشرفت','وضعیت','شاهد','گزارش کارشناس'], logs.map(lg => [
     esc(lg.at), '<b>' + fa(lg.percent) + '٪</b>', badge((mang07ProgressStatuses.find(x=>x[0]===lg.status)||['',lg.status])[1], lg.status==='ON_TRACK'?'good':lg.status==='MINOR_DELAY'?'warn':'bad'), esc(lg.evidenceType), esc(lg.note)
   ])) : '') + (eligible ? '<h4 style="margin:12px 0 6px;font-size:12px">ثبت گزارش پایش اجرا (کارتابل کارشناس)</h4>' + mang07ClosureForm('mang07-progress', c, [
     mang07LabelHint('درصد پیشرفت فعلی (۰ تا ۱۰۰)', 'percent', '50', true, 'درصد تکمیل اقدام مصوب.'),
     mang07SelectHint('وضعیت اجرا', 'status', mang07ProgressStatuses, 'ON_TRACK', true, 'وضعیت جاری اجرای راهکار.'),
     mang07SelectHint('نوع شاهد کارگاهی', 'evidenceType', mang07EvidenceTypes, 'WAREHOUSE_DOC', true, 'شاهد عینی پشتیبان گزارش پیشرفت.'),
     mang07LabelHint('توضیح پیشرفت / مانع احتمالی', 'note', '', true, 'شرح کوتاه وضعیت اجرا.')
   ], 'ثبت گزارش پایش اجرا') : '');

   const effBlock = (decision.status === 'completed' || observations.length) ? (
     c.effectivenessReview
       ? '<div class="app-notice" style="margin-top:10px"><strong>نتیجه ارزیابی اثربخشی راهکار:</strong> ' + badge(c.effectivenessReview.ratingLabel, c.effectivenessReview.rating==='FULLY_EFFECTIVE'?'good':c.effectivenessReview.rating==='PARTIALLY_EFFECTIVE'?'warn':'bad') + ' · ارزیاب: ' + esc(c.effectivenessReview.reviewer) + ' · ' + esc(c.effectivenessReview.note) + '</div>'
       : '<h4 style="margin:12px 0 6px;font-size:12px">بررسی اثربخشی راهکار (کارتابل مدیر / مدیرعامل)</h4>' + mang07ClosureForm('mang07-effectiveness', c, [
           mang07SelectHint('سطح اثربخشی واقعی', 'rating', mang07EffectivenessLevels, 'FULLY_EFFECTIVE', true, 'مقایسه نتیجه واقعی با پیش‌بینی مصوب.'),
           mang07LabelHint('تحلیل و جمع‌بندی اثربخشی', 'note', '', true, 'شرح میزان حفاظت از ارزش و انحراف باقی‌مانده.')
         ], 'ثبت ارزیابی اثربخشی')
   ) : '';

   let actions='';
   if(eligible&&signed.length){
    actions=mang07ClosureForm('mang07-outcome',c,[
     select('تعهد مصوب','effect',[['','انتخاب تعهد'],...signed.map(item=>[
      item.row.id,(mang07Type[item.row.type]||item.row.type)+' · '+(item.row.order||item.row.project||'—')+' · '+item.row.unit
     ])]),
     input('نتیجه مشاهده‌شده در واحد و مبدأ همان تعهد','observed','عدد یا بازه'),
     select('منشأ نتیجه','classification',[['simulation','نتیجه شبیه‌سازی'],['evidence','نتیجه با مدرک ثبت‌شده در دمو']]),
     input('شناسه یا مرجع مدرک','evidence','برای نتیجه با مدرک لازم است','text',false),
     input('توضیح','note','','text',false)
    ],'ثبت نتیجهٔ پرونده');
    if(observations.length){
     actions+=mang07ClosureForm('mang07-outcome',c,[
      input('شرح پایان اجرا و وضعیت تعهدهای باز','note','شرح کوتاه')
     ],'ثبت پایان اجرا','complete');
    }
   }else if(decision.status==='approved'){
    actions='<p class="app-muted">پس از ثبت شروع اجرا، امکان ثبت نتیجه فراهم می‌شود.</p>';
   }else if(decision.status==='completed'){
    actions='<p class="app-muted">پایان اجرا ثبت شده است. '+esc(decision.completionNote||'')+'</p>';
   }
   return card('پایش اجرا، نتایج و اثربخشی پرونده · '+esc(c.title),decisionInfo+progressSection+listed+actions+effBlock);
  }
  const lessons=c.lessons||[];
  const listed=lessons.length?table(['درس‌آموخته','استراتژی مرتبط','پارامتر اثر بر راهکار آتی','وضعیت تأیید مدیر','عملیات تأیید و پارامتردهی'],lessons.map((lesson,idx)=>[
   esc(lesson.text) + '<small style="display:block;color:#64748b">دامنه: ' + esc(lesson.scope) + ' · نتیجه: ' + esc(lesson.outcomeId) + '</small>',
   badge(mang07StrategyLabel(lesson.strategyType), 'blue'),
   lesson.status==='APPROVED'
     ? badge((Number(lesson.riskAdjustment)>=0?'+':'') + fa(lesson.riskAdjustment||0) + ' امتیاز ریسک', Number(lesson.riskAdjustment)>0?'good':Number(lesson.riskAdjustment)<0?'bad':'warn')
     : badge('تعیین نشده','neutral'),
   lesson.status==='APPROVED'
     ? badge('تأییدشده ('+(lesson.approvedBy||'مدیر')+')','good')
     : badge('در انتظار تأیید مدیر','warn'),
   lesson.status==='APPROVED'
     ? '<span style="font-size:10px;color:#14754e">فعال در ماتریس امتیازدهی آتی ✓</span>'
     : mang07ClosureForm('mang07-approve-lesson-form', c, [
         mang07Hidden('lessonIndex', String(idx)),
         mang07SelectHint('ضریب اثر بر انتخاب راهکارهای آتی', 'riskAdjustment', mang07LessonImpactOptions, '10', true, 'این ضریب پس از تأیید مدیر، در ماتریس امتیازدهی پرونده‌های آینده اعمال می‌شود.')
       ], 'تأیید و فعال‌سازی پارامتر ✓')
  ])):'<p class="app-muted">درس‌آموخته‌ای برای این تصمیم ثبت نشده است.</p>';
  const actions=observations.length?mang07ClosureForm('mang07-lesson',c,[
   select('نتیجهٔ مرتبط','outcome',[['','انتخاب نتیجه'],...observations.map(o=>[
    o.id,o.typeLabel+' · '+(o.order||'—')+' · '+mang07Value(o.observed)+' · '+o.id
   ])]),
   mang07SelectHint('نوع استراتژی مرتبط','strategyType',mang07StrategyTypes,c.options?.find(o=>o.id===decision.optionId)?.strategyType || 'CAPACITY_OVERTIME',true,'درس‌آموخته به این نوع راهکار و منبع کلیدی متصل می‌شود.'),
   mang07LabelHint('شرح درس‌آموخته','text','',true,'چه نکته‌ای برای تصمیم‌های آینده باید ثبت شود؟'),
   mang07LabelHint('دامنهٔ کاربرد','scope',c.resource || 'منبع کلیدی',true,'منبع، خانواده محصول یا فرآیند مرتبط.')
  ],'ثبت پیش‌نویس درس‌آموخته'):'<p class="app-muted">پس از ثبت نتیجه می‌توان درس‌آموختهٔ وابسته را ثبت کرد.</p>';
  return card('درس‌آموخته‌های پرونده · '+esc(c.title),decisionInfo+listed+actions);
 });
 return panels.length?'<div data-mang07-memory="'+esc(view)+'">'+panels.join('')+'</div>':'';
}

async function mang07CloseForm(f,v){
 const type=f.dataset.form;
 if(!['mang07-outcome','mang07-lesson','mang07-progress','mang07-effectiveness','mang07-approve-lesson-form'].includes(type))return false;
 const c=mang07Cases.find(item=>item.id===f.dataset.case);
 const decision=c?.decision;
 const fail=message=>{notify('ثبت نشد',message);return true;};
 if(!decision)return fail('تصمیم مربوط به پرونده پیدا نشد.');
 if(type==='mang07-progress'){
  if(decision.status!=='started')return fail('ثبت پایش پیشرفت فقط در مرحله در حال اجرا مجاز است.');
  const pct = mang07Amount(v.percent, 100);
  if(pct===null || !(v.note||'').trim())return fail('درصد پیشرفت معتبر (۰ تا ۱۰۰) و توضیح الزامی است.');
  const evLabel = (mang07EvidenceTypes.find(x=>x[0]===v.evidenceType)||['',v.evidenceType])[1];
  (c.executionLogs??=[]).unshift({percent:pct,status:v.status||'ON_TRACK',evidenceType:evLabel,note:v.note.trim(),by:getCartableLabel(currentCartable,false),at:new Date().toISOString()});
 }else if(type==='mang07-effectiveness'){
  if(currentCartable==='expert')return fail('ارزیابی اثربخشی در اختیار کارتابل مدیران یا مدیرعامل است.');
  if(!(v.note||'').trim())return fail('تحلیل اثربخشی الزامی است.');
  const rLabel = (mang07EffectivenessLevels.find(x=>x[0]===v.rating)||['',v.rating])[1];
  c.effectivenessReview = {rating:v.rating,ratingLabel:rLabel,note:v.note.trim(),reviewer:getCartableLabel(currentCartable,false),at:new Date().toISOString()};
 }else if(type==='mang07-approve-lesson-form'){
  if(currentCartable==='expert')return fail('تأیید درس‌آموخته و تعیین پارامتر آتی فقط در اختیار مدیر یا مدیرعامل است.');
  const idx = Number(v.lessonIndex);
  const lesson = c.lessons?.[idx];
  if(!lesson)return fail('درس‌آموخته معتبر نیست.');
  lesson.status = 'APPROVED';
  lesson.riskAdjustment = Number(v.riskAdjustment || 0);
  lesson.approvedBy = getCartableLabel(currentCartable,false);
  lesson.approvedAt = new Date().toISOString();
 }else if(type==='mang07-lesson'){
  const outcome=c.outcomes.find(item=>item.id===v.outcome&&item.decisionId===decision.id);
  const text=(v.text||'').trim(),scope=(v.scope||'').trim();
  if(!outcome||!text||!scope)return fail('نتیجهٔ مرتبط، متن و دامنهٔ کاربرد درس‌آموخته لازم‌اند.');
  c.lessons.push({caseId:c.id,decisionId:decision.id,outcomeId:outcome.id,strategyType:v.strategyType||'CAPACITY_OVERTIME',riskAdjustment:0,text,scope,status:'PENDING_MANAGER',submittedBy:getCartableLabel(currentCartable,false),approvedBy:null,approvedAt:null,at:new Date().toISOString()});
 }else{
  if(decision.status!=='started')return fail('ثبت نتیجه و پایان فقط پس از ثبت شروع اجرا امکان‌پذیر است.');
  const note=(v.note||'').trim();
  if(f.dataset.mode==='complete'){
   if(!c.outcomes.some(item=>item.decisionId===decision.id)||!note)return fail('پایان اجرا به نتیجهٔ مرتبط و شرح وضعیت تعهدهای باز نیاز دارد.');
   decision.status='completed';
   decision.completedAt=new Date().toISOString();
   decision.completionNote=note;
   c.workflowStage='COMPLETED';
  }else{
   const item=decision.rows?.find(entry=>entry.row.id===v.effect);
   if(!item)return fail('تعهد را از نسخهٔ مصوب همین تصمیم انتخاب کنید.');
   const evidence=(v.evidence||'').trim();
   if(!['simulation','evidence'].includes(v.classification)||(v.classification==='evidence'&&!evidence))return fail('منشأ نتیجه یا مدرک معتبر برای ثبت لازم است.');
   let observed,variance;
   try{
    observed=mang07Nonnegative(v.observed);
    if(observed===null||observed===undefined)return fail('مقدار مشاهده‌شدهٔ معتبر را در واحد و مبدأ تعهد وارد کنید.');
    // Observed bounds and approved bounds are independent unless explicitly paired.
    variance=mang07Observed(item.withOption,observed,false);
   }catch(err){
    return fail(err.message||'مقدار مشاهده‌شده معتبر نیست.');
   }
   c.outcomes.push({
    id:decision.id+'-O'+(c.outcomes.length+1),caseId:c.id,decisionId:decision.id,effectId:item.row.id,
    order:item.row.order,typeLabel:mang07Type[item.row.type]||item.row.type,unit:item.row.unit,
    approved:item.withOption,forecastOrigin:item.row.origin,observed,variance,classification:v.classification,evidence,note,at:new Date().toISOString()
   });
  }
 }
 await mang07SaveAndRender();
 notify('ثبت شد','اطلاعات در تاریخچهٔ همین پروندهٔ آموزشی ثبت شد.');
 return true;
}

async function submitForm(f){
 const fd=new FormData(f),v=Object.fromEntries(fd.entries()),type=f.dataset.form,stamp=new Date().toISOString();
 if(type.startsWith('mang07-')){
   if(!canWrite('cases'))return;
   try{await mang07Submit(f,v);}catch(error){notify('ثبت نشد',error.message);}
   return;
 }
 if(type!=='simulation'&&!canWrite('legacy'))return;
 if(type==='resource'){const r={...v,id:'LOCAL-RES-'+Date.now(),resource_type:v.type,capacity:Number(v.capacity)||0,data_class:'DEMO_SYNTHETIC',createdAt:stamp};db.resources.unshift(r);db.catalogResources.unshift(r);catalog.resources.unshift(r);}
 else if(type==='decision'){
   const [sid,oid]=String(v.option).split('|');const scenario=scenarios[sid]||scenarios[v.scenario];const opt=(scenarios[sid]||scenarios[v.scenario]).options.find(o=>o.id===(oid||v.option));
   if(!opt){notify('ثبت نشد','گزینه انتخاب‌شده معتبر نیست.');return;}
   if(!opt.ok){notify('گزینه ناشدنی','ابتدا قید نقض‌شده باید اصلاح و دوباره ارزیابی شود.');return;}
   db.decisions.unshift({title:scenario.title,scenario:sid||v.scenario,optionId:opt.id,optionName:opt.name,owner:v.owner,rationale:v.rationale,status:v.status||'DECIDED',feasibility:'FEASIBLE · DEMO ONLY',data_class:'DEMO_SYNTHETIC',createdAt:stamp});
 }
 else if(type==='outcome'){db.outcomes.unshift({...v,data_class:'DEMO_SYNTHETIC',createdAt:stamp});}
 else if(type==='lesson'){db.lessons.unshift({...v,data_class:'DEMO_SYNTHETIC',createdAt:stamp});}
 else if(type==='assumption'){db.assumptions.unshift({...v,data_class:v.status==='USER_APPROVED_ASSUMPTION'?'USER_APPROVED_ASSUMPTION':'DEMO_SYNTHETIC',createdAt:stamp});}
 else if(type==='source'){const src={...v,id:'LOCAL-SOURCE-'+Date.now(),data_class:v.class,createdAt:stamp};db.sources.unshift(src);db.events.unshift({type:'source',title:v.name,source:v.url,class:v.class,owner:v.owner,createdAt:stamp});}
 else if(type==='project'){
   const id=v.id.trim(),name=v.name.trim();
   if(!id||!name||!catalog.families.some(fm=>fm.family_id===v.family)){
     notify('خطای ورودی','شناسه، نام و خانوادهٔ معتبر پروژه الزامی است.');return;
   }
   if(catalog.projects.some(p=>p.project_id===id)||company1404DetailedUnits.some(u=>u.serial===id)||company1404Busducts.some(b=>b.id===id)){
     notify('خطای ورودی','این شناسه برای یک پروژه یا واحد موجود ثبت شده است.');return;
   }
   const p={project_id:id,project_name:name,family_id:v.family,data_class:'DEMO_SYNTHETIC',status:v.status};
   catalog.projects.unshift(p);db.projects.unshift(p);
   db.events.unshift({type:'project',title:name,createdAt:stamp});
 }
 else if(type==='commitment'){
   const id=v.id.trim(),project=v.project.trim(),label=v.name.trim(),due=Number(v.due);
   const projectKnown=catalog.projects.some(p=>p.project_id===project)||company1404DetailedUnits.some(u=>u.serial===project)||company1404Busducts.some(b=>b.id===project);
   if(!id||!label||!projectKnown||v.due===''||!Number.isFinite(due)){
     notify('خطای ورودی','شناسه، شرح، پروژهٔ موجود و موعد عددی تعهد را وارد کنید.');return;
   }
   if(catalog.commitments.some(c=>c.commitment_id===id)){
     notify('خطای ورودی','شناسهٔ تعهد باید یکتا باشد.');return;
   }
   const c={commitment_id:id,project_id:project,type:'INTERNAL',label,due_day:due,data_class:'DEMO_SYNTHETIC'};
   catalog.commitments.unshift(c);db.commitments.unshift(c);
 }
 else if(type==='execution'){
   const order=v.order.trim(),note=v.note.trim();
   if(!catalog.orders.some(o=>o.production_order_id===order)||!note||!['PCNF','CNF','TECO'].includes(v.status)){
     notify('خطای ورودی','سفارش دمو، وضعیت معتبر و توضیح اجرا را وارد کنید.');return;
   }
   db.events.unshift({type:'execution',title:order+' · '+v.status,order,status:v.status,note,data_class:'DEMO_SYNTHETIC',createdAt:stamp});
 }
 else if(type==='supplier'){const sup={supplier_id:'LOCAL-'+Date.now(),name:v.name,part:v.part,date:v.date,data_class:'DEMO_SYNTHETIC'};catalog.suppliers.unshift(sup);db.suppliers.unshift(sup);}
 else if(type==='simulation'){
   if(!canWrite('legacy'))return;
   const scenario=scenarios[v.scenario];
   const inputs=[v.window,v.budget,v.capacity].map(value=>value.trim()===''?NaN:Number(value));
   if(!scenario||inputs.some(value=>!Number.isFinite(value)||value<0)){notify('خطای ورودی','ورودی‌های نامنفی سناریو را وارد کنید.');return;}
   const [windowDays,budget,capacity]=inputs;
   const options=scenario.options.map(option=>({name:option.name,time:option.time,cost:option.cost,
     feasible:option.ok&&option.time<=windowDays&&option.cost<=budget&&(v.scenario!=='capacity'||option.id!=='overtime'||capacity>=6)}));
   const snapshot={scenario:v.scenario,windowDays,budget,capacity,options};
   db.events.unshift({id:mang07Id(),type:'constraint-simulation',data_class:'DEMO_SYNTHETIC',createdAt:stamp,snapshot});
   if(await commitLegacy('آزمون ثبت شد','نتیجه در پایگاه داده ثبت شد.',false)){
     const result=$('#simulation-result');
     if(result)result.innerHTML=constraintSimulationResult(snapshot);
   }
   return;
 }
 await commitLegacy('ثبت شد','رکورد در پایگاه دادهٔ دمو ثبت شد.');
}

document.addEventListener('click',function(e){
 const chosen=e.target.closest('[data-select]');if(!chosen||!databaseReady||busySections.has('legacy'))return;
 const sid=chosen.dataset.select,opt=(scenarios[sid]||{}).options?.find(o=>o.id===chosen.dataset.option);
 if(!opt||!opt.ok)return;
 db.decisions.unshift({title:scenarios[sid].title,scenario:sid,optionId:opt.id,optionName:opt.name,owner:'مدیر مسئول (دمو)',rationale:'ثبت انتخاب از Decision Brief؛ تأیید مالک منبع و پیش‌شرط‌های عملیاتی هنوز لازم است.',status:'SELECTED DEMO',feasibility:'FEASIBLE · DEMO ONLY',data_class:'DEMO_SYNTHETIC',createdAt:new Date().toISOString()});
},true);

document.addEventListener('click',function(e){
 const view=e.target.closest('[data-view]');if(view){e.preventDefault();e.stopImmediatePropagation();const key=view.closest('#homePage')?'home':($('#entityContent')?.dataset.appPage||'home');go(key,view.dataset.view,true);return;}
 const action=e.target.closest('[data-action]');if(!action)return;
 const a=action.dataset.action;
 if(a==='legacy-detail'){
   e.preventDefault();e.stopImmediatePropagation();
   const detailId = action.dataset.detail || '1';
   if(typeof openModal === 'function' && typeof decisionBrief === 'function'){
     openModal('Decision Brief · ' + (detailId === '1' ? 'DEMO-01 (P-1405)' : 'DEMO-02 (P-1398)'), decisionBrief(detailId));
   }
   return;
 }
 e.preventDefault();e.stopImmediatePropagation();
 if(a.startsWith('mang07-')){
   mang07Action(action).catch(error=>notify('ثبت نشد',error.message));
   return;
 }
 if(a==='propose-solution-for-issue'){
   mang07CaseId = '';
   notify('نمونهٔ قبلی دمو','برای مقایسهٔ قابل پیگیری، یک پرونده انتخاب کنید یا چالش تازه‌ای با مرجع معتبر ثبت کنید.');
   go('solutions','register',true);
   return;
 }
 if(a==='approve-solution'){
   if(!canWrite('legacy'))return;
   const solId = action.dataset.solutionId;
   const s = (db.solutions.length ? db.solutions : ceoDetailedSolutions).find(x => x.id === solId);
   if (s) {
     if (s.feasibility !== 'FEASIBLE') {
       notify('تصویب مسدود شد','راهکار نمونه تا تأیید قیود قابل تصویب نیست. برای بررسی کامل یک پروندهٔ آموزشی باز کنید.');
       return;
     }
     if (!db.solutions.length) db.solutions = ceoDetailedSolutions.map(option=>({...option}));
     const record = db.solutions.find(option=>option.id===solId);
     record.status = 'APPROVED';
     record.status_fa = 'مصوب مدیرعامل / شروع ثبت نشده';
     record.approved_at = new Date().toLocaleDateString('fa-IR') + ' ' + new Date().toLocaleTimeString('fa-IR', {hour:'2-digit', minute:'2-digit'});
     void commitLegacy('تصویب شد ✓', 'راهکار '+solId+' در دمو تصویب شد. آغاز اجرا جداگانه ثبت می‌شود.');
   }
   return;
 }
 if(a==='reject-solution'){
   if(!canWrite('legacy'))return;
   const solId = action.dataset.solutionId;
   if (!db.solutions || !db.solutions.length) db.solutions = [...ceoDetailedSolutions];
   const s = db.solutions.find(x => x.id === solId);
   if (s) {
     s.status = 'REJECTED';
     s.status_fa = 'رد شد / نیازمند اصلاح';
     void commitLegacy('رد شد','راهکار '+solId+' جهت بازنگری و اصلاح عودت داده شد.');
   }
   return;
 }
 if(a==='wbs-next-order'){
   if(!canWrite('legacy'))return;
   const idx = Number(action.dataset.wbsIndex);
   const nextSt = action.dataset.nextStatus;
   const list = getWbsListState();
   const rec = list[idx];
   if (rec && nextSt) {
     try {
       advanceWbsOrderState(list, rec, nextSt, false);
       recordWbsTrendSnapshot(rec.production_order_id + ' → ' + nextSt);
       void commitLegacy('وضعیت سفارش به‌روز شد ✓', 'سفارش ' + rec.production_order_id + ' به ' + nextSt + ' منتقل و در دیتابیس ثبت شد.');
     } catch (err) {
       notify('تغییر وضعیت مسدود شد', err.message);
     }
   }
   return;
 }
 if(a==='wbs-teco-order'){
   if(!canWrite('legacy'))return;
   const idx = Number(action.dataset.wbsIndex);
   const list = getWbsListState();
   const rec = list[idx];
   if (rec) {
     try {
       advanceWbsOrderState(list, rec, 'TECO', true);
       recordWbsTrendSnapshot(rec.production_order_id + ' → TECO + شاهد');
       void commitLegacy('سفارش TECO شد ✓', 'سفارش ' + rec.production_order_id + ' نهایی و در دیتابیس ثبت شد.');
     } catch (err) {
       notify('ثبت TECO مسدود شد', err.message);
     }
   }
   return;
 }
 if(a==='wbs-verify-evidence'){
   if(!canWrite('legacy'))return;
   const idx = Number(action.dataset.wbsIndex);
   const list = getWbsListState();
   const rec = list[idx];
   if (rec) {
     rec.has_evidence = true;
     rec.settled_after_teco = true;
     recordWbsTrendSnapshot('تأیید شاهد ' + rec.production_order_id);
     void commitLegacy('شاهد کارگاهی تأیید شد ✓', 'شاهد و تسویه در دیتابیس ثبت شد.');
   }
   return;
 }
 if(a==='clear-filter'){db.activeFilter=null;assignmentFamily=null;db.wbsSelectedProject='';db.wbsSelectedFamily='';db.wbsSelectedProduct='';rerender();return;}
 if(a==='back-home'){db.activeFilter=null;go('home','overview');return;}
 if(a==='filter-project'){const pid=action.dataset.project;navigateFromHome({page:'projects',view:'projects',project:pid,context:'ردیابی یکپارچه پروژه '+pid});return;}
 if(a==='nav-direct'){navigateFromHome({page:action.dataset.targetPage,view:action.dataset.targetView,context:'مشاهده جزئیات شاخص کلان از صفحه دانش و تجربه'});return;}
 if(a==='go-interventions'){db.selectedScenario=action.dataset.scenario||'part';go('interventions','windows',true);return;}
 if(a==='go-compare'){db.selectedScenario=action.dataset.scenario||'part';go('interventions','compare',true);return;}
 if(a==='go-portfolio'){go('portfolio','catalog');return;}
 if(a==='family-filter'){navigateFromHome({page:'portfolio',view:'catalog',family:action.dataset.family,context:'فیلتر خانواده محصول: '+action.dataset.family});setTimeout(()=>{const f=$('[name=family]');if(f){f.value=action.dataset.family;f.dispatchEvent(new Event('change'));}},0);return;}
 if(a==='evaluate-option'){const s=scenarios[action.dataset.scenario],o=s?.options.find(x=>x.id===action.dataset.option);if(!s||!o)return;const result=$('#option-evaluation');if(result)result.innerHTML='<div class="app-evaluation-result '+(o.ok?'good':'bad')+'"><h4>'+esc(o.name)+' · '+(o.ok?'از نظر قیود نمونه قابل‌بررسی':'ناشدنی در وضعیت فعلی')+'</h4><p>'+esc(o.detail)+'</p><p>زمان: '+fa(o.time)+' روز · هزینه فرضی: '+fa(o.cost)+' میلیون تومان</p><p class="app-muted">این نتیجه فقط DEMO_SYNTHETIC است؛ پیش‌شرط‌های تأیید نشده، FEASIBLE عملیاتی محسوب نمی‌شوند.</p>'+(!o.ok?'<strong>اقدام بعدی: اصلاح قید/تعهد و ارزیابی مجدد؛ در نبود گزینه شدنی، ارجاع بحران منابع به شورای مدیران.</strong>':'<strong>پیش‌شرط‌ها: تأیید مالک منبع، کیفیت/صلاحیت و تعهدات متأثر.</strong>')+'</div>';return;}
 if(a==='product-detail'){const cardEl=action.closest('.app-product');const code=cardEl?.querySelector('code')?.textContent;const label=cardEl?.querySelector('strong')?.textContent;const p=catalog.products.find(x=>x.product_id===action.dataset.id)||catalog.products.find(x=>x.product_id===code)||catalog.products.find(x=>(x.name||x.model_code)===label);openInfo('جزئیات محصول',p?'<p><b>'+esc(p.name||p.model_code)+'</b></p><p>شناسه: '+esc(p.product_id)+'</p><p>خانواده: '+esc((catalog.families.find(f=>f.family_id===p.family_id)||{}).label_fa||'نامشخص')+'</p><p>طبقه داده: '+esc(p.data_class||p.source_status||'UNKNOWN')+'</p><p><a target="_blank" rel="noopener" href="'+esc(p.source_reference||p.source_url||officialUrl)+'">مرجع محصول</a></p>':'<p>شناسه محصول در کاتالوگ بارگذاری‌شده پیدا نشد.</p>');return;}
 if(a==='project-chain'){if(action.dataset.id)db.selectedProject=action.dataset.id;go('projects','chain',true);return;}
 if(a==='issue-detail'){const x=db.issues[Number(action.dataset.index)];if(x)openInfo('جزئیات ایشو',Object.entries(x).map(([k,v])=>'<p><b>'+esc(k)+'</b>: '+esc(v)+'</p>').join(''));return;}
  if(a==='set-theme'){
    void window.pvptApplyTheme(action.dataset.theme).then(ok=>{
      if(ok)notify(currentLang==='en'?'Theme Updated':'پوسته تغییر یافت','تنظیمات در پایگاه داده ثبت شد.');
    });
    return;
  }
  if(a==='set-lang'){
    void window.pvptApplyLanguage(action.dataset.lang).then(ok=>{
      if(ok)notify(currentLang==='en'?'Language Switched':'زبان تغییر یافت','تنظیمات در پایگاه داده ثبت شد.');
    });
    return;
  }
  if(a==='set-home-proj-tab'){
    db.homeProjTab=action.dataset.tab||'all';
    $$('#homePage .home-proj-tab').forEach(btn=>btn.classList.toggle('active',btn.dataset.tab===db.homeProjTab));
    renderHomeProjects();
    return;
  }
  if(a==='open-memory'){go('memory','decisions');return;}
  if(a==='delete-decision'){if(!canWrite('legacy'))return;db.decisions.splice(Number(action.dataset.index),1);void commitLegacy('حذف شد','رکورد دمو از پایگاه داده حذف شد.');return;}
  if(a==='save-raci-feature'){
   if(!canWrite('preferences'))return;
   const featId = action.dataset.featId;
   const selects = $$('select[data-raci-feat="' + featId + '"]');
   const nextRaci = {};
   selects.forEach(s => { nextRaci[s.dataset.raciRole] = s.value; });
   const check = validateRaciAssignment(featId, nextRaci);
   if (!check.ok) { notify('تعارض یکپارچگی RACI', check.reason); return; }
   const prevOv = (sections.preferences && sections.preferences.raciOverrides) || {};
   const nextOv = { ...prevOv, [featId]: nextRaci };
   db.raciOverrides = nextOv;
   void changePreferences({ raciOverrides: nextOv }).then(ok => {
     if (ok) notify('ماتریس RACI به‌روز شد ✓', 'تغییر نقش فیچر ' + featId + ' در دیتابیس ذخیره شد.');
   });
   return;
 }
 if(a==='ds-filter-cartable'){
   dsCartableFilter = action.dataset.dsRole || 'all';
   rerender();
   return;
 }
 if(a==='ds-toggle-approve'){
   if(!canWrite('preferences'))return;
   const fid = action.dataset.featId;
   const cur = new Set(getApprovedDesignFeatures());
   const nowApproved = !cur.has(fid);
   if (nowApproved) cur.add(fid); else cur.delete(fid);
   const nextArr = [...cur];
   db.approvedDesignFeatures = nextArr;
   void changePreferences({ approvedDesignFeatures: nextArr }).then(ok => {
     if (ok) notify(nowApproved ? 'طراحی فیچر تأیید شد ✓' : 'تأیید لغو شد', 'فیچر ' + fid + (nowApproved ? ' در فهرست آماده استقرار ثبت شد.' : ' به حالت در انتظار بازگشت.'));
   });
   return;
 }
 if(a==='ds-capture-snapshot'){
   if(!canWrite('legacy'))return;
   recordWbsTrendSnapshot('ثبت نمونه روند از صفحه طراحی');
   void commitLegacy('نقطه روند ثبت شد ✓', 'اسنپ‌شات جدید در دیتابیس ذخیره شد.');
   return;
 }
 if(a==='reset-raci-matrix'){
   if(!canWrite('preferences'))return;
   db.raciOverrides = {};
   void changePreferences({ raciOverrides: {} }).then(ok => {
     if (ok) notify('بازنشانی انجام شد', 'ماتریس RACI به مقادیر اولیه بازگشت.');
   });
   return;
 }
 if(a==='lesson-status'){if(!canWrite('legacy'))return;const l=db.lessons[Number(action.dataset.index)];if(l){const order=['PROPOSED','REVIEWED','APPROVED','RETIRED'];l.status=order[(order.indexOf(l.status)+1)%order.length];void commitLegacy();}return;}
});
document.addEventListener('submit',function(e){const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();e.stopImmediatePropagation();submitForm(f);},true);
function handleWorkbenchChange(e){
 const estimator=e.target.closest('[data-delay-model]');
 if(estimator)updateDelayEstimate(estimator,e.target);
 if (e.type==='change') mang07EffectChange(e.target);
 const edited=e.target.closest('form[data-form^="mang07-"]');
 if(edited)updateLivePreview(edited);
 if(e.type==='change'&&e.target.matches('[name=wbsSelectedFamily],[name=wbsSelectedProduct],[name=wbsSelectedProject]')){
   db[e.target.name] = e.target.value;
   rerender();
   return;
 }
 if(e.type==='change'&&e.target.matches('[name=assignmentFamily]')){
   assignmentFamily=e.target.value;
   rerender();
   $('[name=assignmentFamily]')?.focus();
   return;
 }
 if(e.target.matches('[name=productSearch],[name=family],[name=dataClass]')){const root=$('#product-results');if(!root)return;let ps=catalog.products.slice();const search=($('[name=productSearch]')?.value||'').toLowerCase();const fam=$('[name=family]')?.value||'';const cls=$('[name=dataClass]')?.value||'';ps=ps.filter(p=>(!search||String(p.name||p.model_code||'').toLowerCase().includes(search)||String(p.product_id).toLowerCase().includes(search))&&(!fam||p.family_id===fam)&&(!cls||(p.data_class||p.source_status)===cls));root.innerHTML=productGrid(ps);}
 if(e.target.matches('[name=proj1404Group],[name=proj1404Month],[name=proj1404Search]')){
   db.proj1404Group=$('[name=proj1404Group]')?.value||'';
   db.proj1404Month=$('[name=proj1404Month]')?.value||'';
   db.proj1404Search=$('[name=proj1404Search]')?.value||'';
   const focusName=e.target.name;
   const cursorPos=e.target.selectionStart;
   rerender();
   if(focusName==='proj1404Search'){const el=$('[name=proj1404Search]');if(el){el.focus();if(cursorPos!==null)el.setSelectionRange(cursorPos,cursorPos);}}
 }
 if(e.target.matches('[name=scenario]')&&$('#option-compare')){$('#option-compare').innerHTML=scenarioOptions(e.target.value);db.selectedScenario=e.target.value;}
}
document.addEventListener('change',handleWorkbenchChange,true);
document.addEventListener('input',handleWorkbenchChange,true);
function openInfo(title,body){const modal=$('#modal');if(!modal)return;$('#modalTitle').textContent=title;$('#modalBody').innerHTML='<div class="app-info-modal">'+body+'</div>';modal.classList.add('open');}
window.openPage=appOpenPage;
window.PVPT={render,go,db,canWrite,saveModal:()=>commitLegacy(null,null,false),navigateFromHome,getCatalog:()=>catalog,openProductDetail:(id)=>{const cardEl=$('[data-action="product-detail"][data-id="'+id+'"]')?.closest('.app-product');const code=cardEl?.querySelector('code')?.textContent;const label=cardEl?.querySelector('strong')?.textContent;const p=catalog.products.find(x=>x.product_id===id)||catalog.products.find(x=>x.product_id===code)||catalog.products.find(x=>(x.name||x.model_code)===label);openInfo('جزئیات محصول',p?'<p><b>'+esc(p.name||p.model_code)+'</b></p><p>شناسه: '+esc(p.product_id)+'</p><p>خانواده: '+esc((catalog.families.find(f=>f.family_id===p.family_id)||{}).label_fa||'نامشخص')+'</p><p>طبقه داده: '+esc(p.data_class||p.source_status||'UNKNOWN')+'</p><p><a target="_blank" rel="noopener" href="'+esc(p.source_reference||p.source_url||officialUrl)+'">مرجع محصول</a></p>':'<p>شناسه محصول در کاتالوگ بارگذاری‌شده پیدا نشد.</p>');}};

let currentTheme = 'light';
let currentLang = 'fa';

function applyTheme(theme) {
  if (!['light', 'dark', 'factory'].includes(theme)) theme = 'light';
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  document.body.setAttribute('data-theme', theme);
  const sel = $('#themeSelectorSettings'); if (sel) sel.value = theme;
};

function applyLanguage(lang) {
  if (!['fa', 'en'].includes(lang)) lang = 'fa';
  currentLang = lang;
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
  document.body.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
  const sel = $('#langSelectorSettings'); if (sel) sel.value = lang;
  Object.assign(LABELS, lang === 'en' ? LABELS_EN : LABELS_FA);
  updateNavLanguage(lang);
  updateHomePageLanguage(lang);
  renderHomeIssuesAndSolutions();
};

async function changePreferences(next) {
 if(!canWrite('preferences'))return false;
 try {
   await saveSection('preferences',{theme:currentTheme,lang:currentLang,...next});
   hydrateSection('preferences',sections.preferences);
   rerender();
   return true;
 } catch(error) { notify('ثبت نشد',error.message); return false; }
}
window.pvptApplyTheme=theme=>changePreferences({theme});
window.pvptApplyLanguage=lang=>changePreferences({lang});

function updateNavLanguage(lang) {
  const isEn = (lang === 'en');
  const dict = {
    home: isEn ? "Main Dashboard" : "صفحه اصلی",
    projects: isEn ? "Projects" : "پروژه‌ها",
    decisions: isEn ? "Management Decisions" : "تصمیم‌های مدیریتی",
    risk: isEn ? "Risk & Value Map" : "نقشه ریسک و ارزش",
    portfolio: isEn ? "Reports & Portfolio" : "گزارش‌ها و سبد محصول",
    issues: isEn ? "Issues" : "مدیریت چالش",
    solutions: isEn ? "Solutions" : "راهکارها",
    memory: isEn ? "Knowledge & Memory" : "دانش و تجربه",
    interventions: isEn ? "Intervention Windows" : "فرصت‌های مداخله",
    resources: isEn ? "Resources & Capacity" : "منابع و ظرفیت",
    sources: isEn ? "Settings & Data Provenance" : "تنظیمات و منشأ داده",
    design_studio: isEn ? "Design Studio" : "صفحه طراحی"
  };
  const icons = {
    home: '🏠', projects: '📋', decisions: '👥', risk: '🎯',
    portfolio: '📊', issues: '⚠️', solutions: '💡', memory: '🧠', interventions: '⚡', resources: '⚙️', sources: '🛡️', design_studio: '🎨'
  };
  $$('.nav').forEach(btn => {
    const key = btn.dataset.page;
    if (key && dict[key]) {
      btn.innerHTML = '<span class="ico">' + (icons[key]||'') + '</span>' + dict[key];
    }
  });
  const profile = typeof getCurrentUserProfile === 'function' ? getCurrentUserProfile(currentCartable) : null;
  const ceoB = $('.user b');
  if (ceoB) ceoB.textContent = profile ? (isEn ? profile.displayEn : profile.displayFa) : (isEn ? "CEO" : "مدیرعامل");
  if (typeof syncCartableSelectorLanguage === 'function') syncCartableSelectorLanguage(isEn);
  const handleEl = $('#topbarUserHandle');
  if (handleEl && profile) {
    handleEl.textContent = profile.username + ' · ' + (isEn ? 'MAPNA PARS GENERATOR' : 'مبنا پارس ژنراتور');
  }
  const slogan = $('.sidebar-slogan');
  if (slogan) slogan.innerHTML = isEn ? "Iranian Generators<br>For a Sustainable Future" : "ژنراتورهای ایرانی<br>برای آینده‌ای پایدار";
}

function updateHomePageLanguage(lang) {
  const isEn = (lang === 'en');

  // KPI 1: Value at Risk
  const kpi1Title = $('.kpi-var-highlight .kpi-head-title');
  if (kpi1Title) kpi1Title.textContent = isEn ? "Value at Risk (VaR)" : "ارزش در معرض خطر";
  $$('.kpi-var-highlight span').forEach(s => {
    if (s.textContent.includes('میلیارد تومان') || s.textContent.includes('Billion Tomans')) s.textContent = isEn ? "Billion Tomans" : "میلیارد تومان";
    if (s.textContent.includes('پروژه / تعهد') || s.textContent.includes('Projects/Commitments')) s.textContent = isEn ? "Projects/Commitments" : "پروژه / تعهد";
  });

  // KPI 2: Customer Commitments
  const kpi2Title = $('.kpi-orange-tint .kpi-head-title');
  if (kpi2Title) kpi2Title.textContent = isEn ? "Customer Commitments at Risk" : "تعهدات مشتری در معرض خطر";
  const kpi2Unit = $('.kpi-orange-tint .sub-unit');
  if (kpi2Unit) kpi2Unit.textContent = isEn ? "Projects" : "پروژه";

  // KPI 3: Delayed Cash
  const kpi3Title = $('.kpi-amber-tint .kpi-head-title');
  if (kpi3Title) kpi3Title.textContent = isEn ? "Delayed Cash Collection" : "نقدینگی در معرض تأخیر";
  $$('.kpi-amber-tint span').forEach(s => {
    if (s.textContent.includes('میلیارد تومان') || s.textContent.includes('Billion Tomans')) s.textContent = isEn ? "Billion Tomans" : "میلیارد تومان";
    if (s.textContent.includes('مرحله وصول') || s.textContent.includes('Milestones')) s.textContent = isEn ? "Milestones" : "مرحله وصول";
  });

  // KPI 4: Urgent Decisions
  const kpi4Title = $('.kpi-blue-tint .kpi-head-title');
  if (kpi4Title) kpi4Title.textContent = isEn ? "Urgent Management Decisions" : "تصمیم‌های ضروری مدیریت";
  const kpi4Unit = $('.kpi-blue-tint .sub-unit');
  if (kpi4Unit) kpi4Unit.textContent = isEn ? "Cases" : "مورد";

  // KPI 5: Near-Term Windows
  const kpi5Title = $('.kpi-purple-tint .kpi-head-title');
  if (kpi5Title) kpi5Title.textContent = isEn ? "Near-Term Intervention Windows" : "مهلت‌های مداخله نزدیک";
  $$('.kpi-purple-tint span').forEach(s => {
    if (s.textContent.includes('کمتر از ۵ روز') || s.textContent.includes('Under 5 Days')) s.textContent = isEn ? "Under 5 Days" : "کمتر از ۵ روز";
    if (s.textContent === 'مورد' || s.textContent === 'Windows') s.textContent = isEn ? "Windows" : "مورد";
  });

  // Risk Map Panel
  const riskH2 = document.querySelector('.risk-map-layout')?.closest('.panel')?.querySelector('.panel-head h2');
  if (riskH2) riskH2.textContent = isEn ? "Project Value & Risk Map" : "نقشه ارزش و ریسک پروژه‌ها";
  const riskLink = document.querySelector('.risk-map-layout')?.closest('.panel')?.querySelector('.link-btn');
  if (riskLink) riskLink.textContent = isEn ? "Map Analysis →" : "تحلیل نقشه ←";

  // SVG Chart Texts
  $$('.risk-chart text').forEach(t => {
    const txt = t.textContent.trim();
    if (txt === 'مداخله فوری' || txt === 'Urgent Action') t.textContent = isEn ? "Urgent Action" : "مداخله فوری";
    if (txt === 'پایش ویژه' || txt === 'Special Monitoring') t.textContent = isEn ? "Special Monitoring" : "پایش ویژه";
    if (txt === 'وضعیت قابل قبول' || txt === 'Acceptable Status') t.textContent = isEn ? "Acceptable Status" : "وضعیت قابل قبول";
    if (txt === 'ارزش در معرض خطر' || txt === 'Value at Risk') t.textContent = isEn ? "Value at Risk" : "ارزش در معرض خطر";
    if (txt === '(میلیارد تومان)' || txt === '(Billion Tomans)') t.textContent = isEn ? "(Billion Tomans)" : "(میلیارد تومان)";
    if (txt === 'زمان تا نقطه غیرقابل بازگشت (روز)' || txt === 'Days to Point of No Return (PNR)') t.textContent = isEn ? "Days to Point of No Return (PNR)" : "زمان تا نقطه غیرقابل بازگشت (روز)";
  });

  // Legend
  const legendRows = $$('.risk-legend-row');
  const legTransFa = ['بحرانی (مداخله فوری)', 'پرریسک (پایش ویژه)', 'نیازمند توجه', 'وضعیت قابل قبول'];
  const legTransEn = ['Critical (Urgent Action)', 'High Risk (Monitoring)', 'Needs Attention', 'Acceptable / Optimal'];
  legendRows.forEach((r, idx) => {
    const st = r.querySelector('strong');
    if (st && idx < 4) st.textContent = isEn ? legTransEn[idx] : legTransFa[idx];
  });

  // Middle Right Panel 1 (Decisions)
  const decPanelHead = document.querySelector('.right-stack .panel:nth-child(1) .panel-head');
  if (decPanelHead) {
    const h2 = decPanelHead.querySelector('h2');
    if (h2) h2.textContent = isEn ? "Urgent Management Decisions" : "تصمیم‌های ضروری مدیریت";
    const sub = decPanelHead.querySelector('.panel-sub');
    if (sub) sub.textContent = isEn ? "Cases Requiring Immediate CEO Action" : "پرونده‌های نیازمند اقدام فوری مدیرعامل";
    const link = decPanelHead.querySelector('.link-btn');
    if (link) link.textContent = isEn ? "Decision Queue →" : "صف تصمیم‌ها ←";
  }

  // Middle Right Panel 2 (Portfolio)
  const portPanelHead = document.querySelector('.right-stack .panel:nth-child(2) .panel-head');
  if (portPanelHead) {
    const h2 = portPanelHead.querySelector('h2');
    if (h2) h2.textContent = isEn ? "Strategic Product Portfolio" : "سبد محصولات راهبردی پارس";
    const sub = portPanelHead.querySelector('.panel-sub');
    if (sub) sub.textContent = isEn ? "Generator Families & Industrial Equipment" : "خانواده‌های ژنراتور و تجهیزات نیروگاهی";
    const link = portPanelHead.querySelector('.link-btn');
    if (link) link.textContent = isEn ? "Full Catalog →" : "کاتالوگ کامل ←";
  }

  // Bottom 3-column headers (preserving Decisions & Timeline, updating Projects panel cleanly)
  const decColHead = document.querySelector('.bottom-grid .decision-panel .panel-head h2');
  if (decColHead) decColHead.textContent = isEn ? "Urgent Management Decisions" : "لیست تصمیم‌های ضروری مدیریت";
  const projColHead = document.querySelector('.bottom-grid .project-panel .panel-head h2');
  if (projColHead) projColHead.textContent = isEn ? "Company 1404 Projects Schedule" : "پروژه‌های شرکت (برنامه سال ۱۴۰۴)";
  const projColBtn = document.querySelector('.bottom-grid .project-panel .panel-head .link-btn');
  if (projColBtn) projColBtn.textContent = isEn ? "All 1404 Tables →" : "مشاهده جداول کامل ❯";
  const latestColHead = document.querySelector('.bottom-grid .latest-panel .panel-head h2');
  if (latestColHead) latestColHead.textContent = isEn ? "Latest Key Developments" : "آخرین تحولات مهم";

  // Home project filter tab buttons
  const tabLabels = isEn
    ? { all: 'All (51)', generators: 'Generators (34)', busduct: 'Busduct (17)', macro: 'Macro Plan' }
    : { all: 'همه (۵۱)', generators: 'ژنراتورها (۳۴)', busduct: 'باسداکت (۱۷)', macro: 'برنامه کلان' };
  $$('#homePage .home-proj-tab').forEach(btn => {
    const t = btn.dataset.tab;
    if (t && tabLabels[t]) btn.textContent = tabLabels[t];
  });
  renderHomeProjects();

  // Bottom Issues & Solutions panel headers
  const issCardHead = document.querySelector('#homeIssuesListPanel')?.closest('.panel')?.querySelector('.panel-head h2');
  if (issCardHead) issCardHead.textContent = isEn ? "Latest Operational Issues & Bottlenecks" : "آخرین چالش‌ها و انحرافات اجرایی (Issues)";
  const issLink = document.querySelector('#homeIssuesListPanel')?.closest('.panel')?.querySelector('.link-btn');
  if (issLink) issLink.textContent = isEn ? "Issue Management →" : "مدیریت چالش‌ها ←";

  const solCardHead = document.querySelector('#homeSolutionsListPanel')?.closest('.panel')?.querySelector('.panel-head h2');
  if (solCardHead) solCardHead.textContent = isEn ? "Latest Executive Solutions & Approvals" : "آخرین راهکارها و مصوبات اجرایی (Solutions)";
  const solLink = document.querySelector('#homeSolutionsListPanel')?.closest('.panel')?.querySelector('.link-btn');
  if (solLink) solLink.textContent = isEn ? "Solutions & Approvals →" : "راهکارها و مصوبات ←";

  // Topbar demo pill
  const pill = $('.demo-pill');
  if (pill) pill.innerHTML = isEn ? '<i class="dot"></i> DEMO MODE · Synthetic Scenario' : '<i class="dot"></i> DEMO MODE · سناریوی نمایشی';

  // Clock
  const clk = $('.top-clock');
  if (clk) {
    clk.innerHTML = isEn ?
      '<span>Tuesday, Dec 17, 2024</span><span style="opacity:.45">|</span><span>10:25 AM</span>' :
      '<span>سه‌شنبه ۲۷ آذر ۱۴۰۳</span><span style="opacity:.45">|</span><span>10:25</span>';
  }

  // Footer
  const foot = $('#homePage .footer');
  if (foot) {
    const divs = foot.querySelectorAll('div');
    if (divs.length >= 2) {
      divs[0].textContent = isEn ?
        "PARS Value Protection Tower (PVPT) · Operational scenarios are synthetic (DEMO_SYNTHETIC)" :
        "سامانه برج هدایت و حفاظت از ارزش پارس (PVPT) · کلیه سناریوهای عملیاتی ساختگی (DEMO_SYNTHETIC) هستند";
      divs[1].textContent = isEn ? "CEO Evaluation Build v0.3" : "نسخه ارزیابی مدیرعامل v0.3";
    }
  }
}


/* ================== 3-CARTABLE LAYER & TOP-DOWN ENTRY ================== */
const CARTABLES = {
  ceo: {
    label_fa: 'مدیرعامل / کمیته راهبری',
    label_en: 'CEO / Steering Committee',
    option_fa: 'کارتابل مدیرعامل / کمیته راهبری',
    option_en: 'CEO / Steering Committee Cartable',
    defaultPage: 'home',
    defaultView: 'overview',
    menus: ['home', 'decisions', 'solutions', 'projects', 'memory', 'sources', 'design_studio']
  },
  manager: {
    label_fa: 'مدیران (کمی‌سازی و ارجاع)',
    label_en: 'Managers (Quantify & Route)',
    option_fa: 'کارتابل مدیران (کمی‌سازی و ارجاع)',
    option_en: 'Managers Cartable (Quantify & Route)',
    defaultPage: 'risk',
    defaultView: 'impact',
    menus: ['risk', 'issues', 'projects', 'solutions', 'interventions', 'memory', 'portfolio', 'sources', 'design_studio']
  },
  expert: {
    label_fa: 'کارشناس (منبع کلیدی)',
    label_en: 'Expert (Key Resource Owner)',
    option_fa: 'کارتابل کارشناس (منبع کلیدی)',
    option_en: 'Expert Cartable (Key Resource)',
    defaultPage: 'issues',
    defaultView: 'register',
    menus: ['issues', 'resources', 'solutions', 'memory', 'design_studio']
  }
};

let currentCartable = 'ceo';

function getCartableLabel(role, isEn) {
  const cfg = CARTABLES[role] || CARTABLES.ceo;
  return isEn ? cfg.label_en : cfg.label_fa;
}

function syncCartableSelectorLanguage(isEn) {
  const sel = $('#cartableSelector');
  if (!sel) return;
  Array.from(sel.options).forEach((opt) => {
    const cfg = CARTABLES[opt.value];
    if (cfg) opt.textContent = isEn ? cfg.option_en : cfg.option_fa;
  });
}

function applyCartable(role, navigate = true) {
  if (!CARTABLES[role]) role = 'ceo';
  currentCartable = role;
  const cfg = CARTABLES[role];
  const isEn = (currentLang === 'en');

  document.body.setAttribute('data-cartable', role);
  const sel = $('#cartableSelector');
  if (sel) sel.value = role;

  // Filter sidebar navigation based on active cartable without removing underlying routes
  $$('.nav').forEach((btn) => {
    const pageKey = btn.dataset.page;
    btn.style.display = cfg.menus.includes(pageKey) ? '' : 'none';
  });

  // Update active role label & fixed username handle in Topbar
  const profile = getCurrentUserProfile(role);
  const ceoB = $('.user b');
  if (ceoB) ceoB.textContent = isEn ? profile.displayEn : profile.displayFa;
  const handleEl = $('#topbarUserHandle');
  if (handleEl) {
    const orgTxt = isEn ? 'MAPNA PARS GENERATOR' : 'مبنا پارس ژنراتور';
    handleEl.textContent = profile.username + ' · ' + orgTxt;
  }

  if (navigate && databaseReady) {
    go(cfg.defaultPage, cfg.defaultView);
    notify(
      isEn ? 'Cartable Switched' : 'تغییر کارتابل',
      isEn ? `Active view switched to ${cfg.label_en}.` : `نمای فعال به «${cfg.label_fa}» تغییر کرد.`
    );
  }
}

document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'cartableSelector') {
    applyCartable(e.target.value, true);
  }
});

// Top-down entry path: Commitment Risk -> Unified Case in mang07Cases (SQLite)
async function openOrCreateTopDownCase(projectId, commitmentTitle) {
  const existing = mang07Cases.find(
    (c) => (c.orders || []).some((o) => String(o).includes(projectId)) || String(c.title).includes(projectId)
  );
  if (existing) {
    mang07CaseId = existing.id;
    go(currentCartable === 'ceo' && existing.options?.length ? 'solutions' : 'issues', 'register');
    notify('پرونده مشترک باز شد', `پرونده فعال مرتبط با تعهد ${projectId} بارگذاری شد.`);
    return;
  }

  if (!canWrite('cases')) return;
  const matchedOrder = catalog.orders.find((o) => o.project_id === projectId);
  const firstResource = [...mang07Resources().keys()][0] || 'MACH-TEST-01';
  const roleLabel = getCartableLabel(currentCartable, false);
  const item = {
    id: mang07Id(),
    title: `ریسک تعهد (Top-down): ${projectId} — ${commitmentTitle || 'تعهد در معرض خطر'}`,
    entryPath: 'TOP_DOWN',
    workflowStage: currentCartable === 'ceo' ? 'CEO_COMMITTEE' : 'MANAGER_REVIEW',
    handoffHistory: [],
    resource: firstResource,
    description: `ورود از مسیر بالا‌به‌پایین (کارتابل ${roleLabel}) برای پروژه/تعهد ${projectId}`,
    orders: matchedOrder ? [matchedOrder.production_order_id] : [],
    occurredAt: new Date().toISOString().slice(0, 16),
    downtime: null,
    evidence: 'ثبت‌شده از ریسک تعهد (Top-down)',
    registrant: roleLabel,
    projectOrigin: matchedOrder ? `${matchedOrder.production_order_id}: ${matchedOrder.data_class || 'DEMO_SYNTHETIC'}` : 'DEMO_SYNTHETIC',
    at: new Date().toISOString(),
    effects: [],
    options: [],
    decision: null,
    outcomes: [],
    lessons: [],
    dataClass: 'DEMO_SYNTHETIC'
  };

  mang07Cases.unshift(item);
  mang07CaseId = item.id;
  mang07EffectId = '';
  await mang07SaveAndRender();
  go('issues', 'register');
  notify('پرونده مشترک ایجاد شد', `پرونده Top-down برای تعهد ${projectId} ثبت و به جریان واحد متصل شد.`);
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action="topdown-case"]');
  if (!btn) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  openOrCreateTopDownCase(btn.dataset.projectId || 'P-1405', btn.dataset.commitmentTitle || '')
    .catch((err) => notify('خطا در ثبت پرونده', err.message));
});

window.pvptApplyCartable = applyCartable;
applyCartable('ceo', false);
/* ====================================================================== */

window.PVPT.ready=startDatabase().catch(error=>{
  notify('بارگذاری دمو انجام نشد',error.message);
  return false;
});
})();
