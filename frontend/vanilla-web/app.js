'use strict';

/* ══ Auth Guard ══ */
const user = JSON.parse(sessionStorage.getItem('patm_user') || 'null');
if (!user) { location.href = 'login.html'; }

/* ══ State ══ */
let balance = 124500;
let rewardPoints = 2450;
const REWARD_HISTORY = [
  { id:1, icon:'📱', name:'QR Withdrawal Bonus',    pts:+10,  date:'16 May 2026', type:'earn' },
  { id:2, icon:'💵', name:'Cash Deposit Bonus',    pts:+25,  date:'15 May 2026', type:'earn' },
  { id:3, icon:'🎁', name:'Redeemed: ₹25 Cashback', pts:-500, date:'14 May 2026', type:'spend' },
  { id:4, icon:'🏧', name:'ATM Withdrawal Bonus',  pts:+3,   date:'13 May 2026', type:'earn' },
  { id:5, icon:'👥', name:'Referral Bonus',        pts:+100, date:'12 May 2026', type:'earn' },
  { id:6, icon:'📱', name:'QR Withdrawal Bonus',    pts:+10,  date:'11 May 2026', type:'earn' },
  { id:7, icon:'💵', name:'Cash Deposit Bonus',    pts:+15,  date:'10 May 2026', type:'earn' },
];
let rewardHistoryList = [...REWARD_HISTORY];
let txnList = [
  { id:1, name:'ATM Withdrawal – HDFC Koramangala', type:'debit',  amount:5000,  date:'16 May 2026', time:'09:14 AM', icon:'🏧', status:'success', atm:'HDFC00123', ref:'TXN20260001' },
  { id:2, name:'Cash Deposit – SBI Indiranagar',     type:'credit', amount:10000, date:'15 May 2026', time:'03:45 PM', icon:'💵', status:'success', atm:'SBI00456',  ref:'TXN20260002' },
  { id:3, name:'QR Withdrawal – ICICI MG Road',      type:'debit',  amount:2000,  date:'14 May 2026', time:'11:30 AM', icon:'📱', status:'success', atm:'ICICI0789', ref:'TXN20260003' },
  { id:4, name:'Cash Deposit – Axis Whitefield',     type:'credit', amount:15000, date:'13 May 2026', time:'02:10 PM', icon:'💵', status:'success', atm:'AXIS00321', ref:'TXN20260004' },
  { id:5, name:'ATM Withdrawal – Yes Bank HSR',      type:'debit',  amount:3000,  date:'12 May 2026', time:'08:55 AM', icon:'🏧', status:'success', atm:'YES00654',  ref:'TXN20260005' },
  { id:6, name:'QR Withdrawal – Kotak JP Nagar',    type:'debit',  amount:1500,  date:'11 May 2026', time:'06:22 PM', icon:'📱', status:'pending', atm:'KOT00987',  ref:'TXN20260006' },
  { id:7, name:'Cash Deposit – PNB Marathahalli',   type:'credit', amount:20200, date:'10 May 2026', time:'01:05 PM', icon:'💵', status:'success', atm:'PNB00111',  ref:'TXN20260007' },
  { id:8, name:'ATM Withdrawal – Canara Bellandur',  type:'debit',  amount:7250,  date:'09 May 2026', time:'10:40 AM', icon:'🏧', status:'success', atm:'CAN00222',  ref:'TXN20260008' },
];
let filteredTxns = [...txnList]; // for history page
let qrInterval = null, qrCountdown = 300;

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const fmt = n => '₹ ' + n.toLocaleString('en-IN');

/* ══ Navigation ══ */
const NAV_CONFIG = {
  'nav-dashboard': { page:'page-dashboard', title:'Dashboard',           sub:'Welcome back, '+user.name.split(' ')[0]+' 👋' },
  'nav-card':      { page:'page-card',      title:'My Card',             sub:'Manage your virtual ATM card' },
  'nav-qr':        { page:'page-qr',        title:'QR Withdraw',         sub:'Cardless ATM withdrawal via QR' },
  'nav-deposit':   { page:'page-deposit',   title:'Deposit Cash',        sub:'Deposit cash at any partner ATM' },
  'nav-history':   { page:'page-history',   title:'Transaction History', sub:'Complete record of your ATM activity' },
  'nav-rewards':   { page:'page-rewards',   title:'Rewards',             sub:'Earn PocketPoints on every action 🎁' },
  'nav-settings':  { page:'page-settings',  title:'Settings',            sub:'Account preferences & security' },
};

function navigate(navId) {
  $$('.nav-item').forEach(n => n.classList.remove('active'));
  const navEl = $('#' + navId);
  if (navEl) navEl.classList.add('active');
  $$('.page').forEach(p => p.classList.remove('active'));
  const cfg = NAV_CONFIG[navId];
  if (!cfg) return;
  const page = $('#' + cfg.page);
  if (page) page.classList.add('active');
  $('#pageTitle').textContent  = cfg.title;
  $('#pageSubtitle').textContent = cfg.sub;
  if (navId === 'nav-qr')      { generateRealQR('qrPageCanvas'); startQRCountdown('qrPageTimer'); }
  if (navId === 'nav-history') { updateHistoryCount(); }
  if (window.innerWidth < 900) $('#sidebar').classList.remove('open');
}

$$('.nav-item').forEach(item => {
  item.addEventListener('click', e => { e.preventDefault(); navigate(item.id); });
});

/* ══ Render Transactions ══ */
function renderTxns(list, containerId = 'transactionsList') {
  const c = $('#' + containerId);
  if (!c) return;
  if (!list.length) {
    c.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:2rem 0">No transactions found.</p>';
    return;
  }
  c.innerHTML = list.map(t => `
    <div class="txn-item">
      <div class="txn-icon" style="background:${t.type==='credit'?'rgba(16,185,129,.12)':'rgba(239,68,68,.12)'};font-size:1.2rem">${t.icon}</div>
      <div class="txn-info">
        <div class="txn-name">${t.name}</div>
        <div class="txn-meta">${t.date} · ${t.time} · Ref: ${t.ref}</div>
      </div>
      <span class="txn-badge ${t.status}">${t.status==='success'?'✓ Success':'⏳ Pending'}</span>
      <div class="txn-amount ${t.type}">${t.type==='credit'?'+':'−'}${fmt(t.amount)}</div>
    </div>`).join('');
}

function updateBalance() {
  $$('.balance-display').forEach(el => el.textContent = fmt(balance));
}

function updateHistoryCount() {
  const el = $('#txnCount');
  if (el) el.textContent = filteredTxns.length + ' transactions';
}

/* ══ Real QR Code Generation ══ */
function generateRealQR(canvasId = 'qrPageCanvas') {
  const container = $('#' + canvasId);
  if (!container) return;
  // Generate a secure token payload
  const payload = JSON.stringify({
    uid: user.email,
    ts:  Date.now(),
    exp: Date.now() + 300000,
    sig: btoa(user.email + Date.now()).slice(0, 16),
  });
  container.innerHTML = '';
  if (window.QRCode) {
    new QRCode(container, {
      text: payload,
      width: 180, height: 180,
      colorDark: '#000000', colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H,
    });
  } else {
    // Fallback: draw a pattern-based QR on canvas
    drawFallbackQR(canvasId, payload);
  }
}

function drawFallbackQR(canvasId, payload) {
  const el = $('#' + canvasId);
  if (!el) return;
  const canvas = document.createElement('canvas');
  canvas.width = 180; canvas.height = 180;
  el.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const size = 180, modules = 25, cell = size / modules;
  const hash = payload.split('').reduce((acc,c)=>acc+c.charCodeAt(0),0);
  ctx.fillStyle = '#fff'; ctx.fillRect(0,0,size,size);
  for (let r=0;r<modules;r++) {
    for (let c2=0;c2<modules;c2++) {
      const finder = (r<7&&c2<7)||(r<7&&c2>=modules-7)||(r>=modules-7&&c2<7);
      ctx.fillStyle = '#000';
      if (finder) {
        const lr=r<7?r:r-(modules-7), lc=c2<7?c2:c2-(modules-7);
        if(lr===0||lr===6||lc===0||lc===6||(lr>=2&&lr<=4&&lc>=2&&lc<=4)) ctx.fillRect(c2*cell,r*cell,cell,cell);
      } else {
        const mod=(hash*31+(r*modules+c2)*17)%100;
        if(mod>42) ctx.fillRect(c2*cell,r*cell,cell-.5,cell-.5);
      }
    }
  }
  // Center logo
  ctx.fillStyle='#fff'; ctx.fillRect(72,72,36,36);
  ctx.fillStyle='#7c3aed'; ctx.font='bold 9px sans-serif';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('ATM',90,90);
}

/* ══ QR Countdown Timer ══ */
function startQRCountdown(timerId = 'qrPageTimer') {
  clearInterval(qrInterval);
  qrCountdown = 300;
  const tick = () => {
    const el = $('#' + timerId);
    if (!el) { clearInterval(qrInterval); return; }
    const m = String(Math.floor(qrCountdown/60)).padStart(2,'0');
    const s = String(qrCountdown%60).padStart(2,'0');
    el.textContent = `${m}:${s}`;
    if (qrCountdown <= 0) { generateRealQR('qrPageCanvas'); qrCountdown = 300; }
    qrCountdown--;
  };
  tick();
  qrInterval = setInterval(tick, 1000);
}

/* ══ Toast ══ */
function showToast(msg, err=false) {
  const t=$('#toast'), m=$('#toastMsg'), ic=t.querySelector('.toast-icon');
  m.textContent = msg;
  t.style.borderColor = err ? 'var(--red)' : 'var(--green)';
  ic.style.background  = err ? 'var(--red)' : 'var(--green)';
  ic.textContent = err ? '✕' : '✓';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

/* ══ Card Flip ══ */
function setupCardFlip(cardId='atmCard', btnId='flipCardBtn') {
  const card=$('#'+cardId), btn=$('#'+btnId);
  if(!card||!btn) return;
  const wrap=card.closest('.card-3d-wrapper');
  const toggle=()=>{ card.classList.toggle('flipped'); btn.textContent=card.classList.contains('flipped')?'Show Front':'Flip Card'; };
  btn.addEventListener('click', toggle);
  card.addEventListener('click', toggle);
  if(wrap){
    wrap.addEventListener('mousemove', e=>{
      if(card.classList.contains('flipped')) return;
      const rect=wrap.getBoundingClientRect();
      const rx=((e.clientY-rect.top-rect.height/2)/rect.height)*-10;
      const ry=((e.clientX-rect.left-rect.width/2)/rect.width)*12;
      card.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    wrap.addEventListener('mouseleave',()=>{ if(!card.classList.contains('flipped')) card.style.transform=''; });
  }
}

/* ══ PIN Auto-advance ══ */
function setupPins() {
  const pins = $$('.pin-input');
  pins.forEach((inp,i)=>{
    inp.addEventListener('input',()=>{ if(inp.value.length===1&&i<pins.length-1) pins[i+1].focus(); });
    inp.addEventListener('keydown',e=>{ if(e.key==='Backspace'&&!inp.value&&i>0) pins[i-1].focus(); });
  });
}

/* ══ Deposit ══ */
function setupDeposit() {
  $$('.preset-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      $$('.preset-btn').forEach(b=>b.classList.remove('selected'));
      btn.classList.add('selected');
      const f=$('#depositAmountField');
      if(f) f.value=btn.dataset.amount;
    });
  });
  $('#confirmDepositBtn')?.addEventListener('click',()=>{
    const f=$('#depositAmountField');
    const amt=parseInt(f?.value||'0',10);
    const pins=$$('.pin-input').map(i=>i.value);
    if(!amt||amt<100){ showToast('Enter a valid amount (min ₹100).', true); return; }
    if(!pins.every(p=>p.length===1)){ showToast('Enter your 4-digit PIN.', true); return; }
    balance+=amt;
    updateBalance();
    const now=new Date();
    const newTxn={
      id:txnList.length+1,
      name:'Cash Deposit – PocketATM Kiosk',
      type:'credit', amount:amt,
      date:now.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}),
      time:now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),
      icon:'💵', status:'success', atm:'POC00001',
      ref:'TXN'+Date.now().toString().slice(-8),
    };
    txnList.unshift(newTxn);
    filteredTxns = [...txnList];
    renderTxns(txnList);
    renderTxns(filteredTxns,'historyList');
    updateHistoryCount();
    if(f) f.value='';
    $$('.pin-input').forEach(i=>i.value='');
    $$('.preset-btn').forEach(b=>b.classList.remove('selected'));
    // Award reward points: 5 pts per ₹1,000 deposited
    const earnedPts = Math.floor(amt/1000)*5;
    if(earnedPts>0) setTimeout(()=>addPoints(earnedPts,'Cash Deposit Bonus','💵'), 500);
    showToast('₹'+amt.toLocaleString('en-IN')+' deposited! +'+earnedPts+' pts earned 🎉');
  });
}

/* ══ History: Search + Filter ══ */
function applyHistoryFilter(type='all', query='') {
  filteredTxns = txnList.filter(t=>{
    const matchType = type==='all' ? true : type==='pending' ? t.status==='pending' : t.type===type;
    const q = query.toLowerCase();
    const matchQ = !q || t.name.toLowerCase().includes(q) || t.date.toLowerCase().includes(q) || t.ref.toLowerCase().includes(q);
    return matchType && matchQ;
  });
  renderTxns(filteredTxns,'historyList');
  updateHistoryCount();
}

let historyFilter='all', historyQuery='';

function setupHistoryFilters() {
  const search=$('#historySearch');
  if(search){
    search.addEventListener('input',e=>{
      historyQuery=e.target.value;
      applyHistoryFilter(historyFilter, historyQuery);
    });
  }
  $$('.filter-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      $$('.filter-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      historyFilter=btn.dataset.filter;
      applyHistoryFilter(historyFilter, historyQuery);
    });
  });
}

/* ══ PDF Export ══ */
function exportPDF() {
  if(window.jspdf){
    const {jsPDF}=window.jspdf;
    const doc=new jsPDF();
    doc.setFont('helvetica','bold');
    doc.setFontSize(18);
    doc.setTextColor(124,58,237);
    doc.text('PocketATM — Transaction Statement',14,20);
    doc.setFontSize(10);
    doc.setTextColor(100,100,100);
    doc.text('Account Holder: '+user.name,14,30);
    doc.text('Email: '+user.email,14,36);
    doc.text('Generated: '+new Date().toLocaleString('en-IN'),14,42);
    doc.setDrawColor(124,58,237);
    doc.line(14,46,196,46);
    let y=54;
    doc.setFontSize(9);
    doc.setFont('helvetica','bold');
    doc.setTextColor(0,0,0);
    doc.text('Date',14,y);doc.text('Description',45,y);doc.text('Ref',115,y);doc.text('Type',155,y);doc.text('Amount',175,y);
    y+=6;doc.line(14,y,196,y);y+=5;
    doc.setFont('helvetica','normal');
    filteredTxns.forEach(t=>{
      if(y>270){doc.addPage();y=20;}
      doc.setTextColor(t.type==='credit'?0:200,t.type==='credit'?150:0,0);
      doc.text(t.date.slice(0,11),14,y);
      doc.setTextColor(0,0,0);
      doc.text(t.name.slice(0,38),45,y);
      doc.text(t.ref,115,y);
      doc.text(t.type==='credit'?'Credit':'Debit',155,y);
      doc.setTextColor(t.type==='credit'?16:239,t.type==='credit'?185:68,t.type==='credit'?129:68);
      doc.text((t.type==='credit'?'+':'-')+'Rs.'+t.amount.toLocaleString('en-IN'),175,y);
      doc.setTextColor(0,0,0);
      y+=7;
    });
    doc.save('PocketATM_Statement_'+Date.now()+'.pdf');
    showToast('PDF statement downloaded!');
  } else {
    // Fallback: print
    window.print();
  }
}

/* ══ Settings ══ */
function setupSettings() {
  const nameEl=$('#settingName'), emailEl=$('#settingEmail');
  if(nameEl) nameEl.value=user.name;
  if(emailEl) emailEl.value=user.email;
  $('#saveProfileBtn')?.addEventListener('click',()=>{
    const n=nameEl?.value.trim();
    if(!n){showToast('Name cannot be empty.',true);return;}
    user.name=n;
    sessionStorage.setItem('patm_user',JSON.stringify(user));
    $$('.user-name').forEach(el=>el.textContent=n);
    showToast('Profile updated!');
  });
  $('#savePasswordBtn')?.addEventListener('click',()=>{
    const cur=$('#currentPw')?.value, nw=$('#newPw')?.value, cf=$('#confirmPw')?.value;
    if(!cur||!nw||!cf){showToast('Fill all password fields.',true);return;}
    if(nw!==cf){showToast('New passwords do not match.',true);return;}
    if(nw.length<6){showToast('Min 6 characters required.',true);return;}
    showToast('Password updated successfully!');
    ['currentPw','newPw','confirmPw'].forEach(id=>{const el=$('#'+id);if(el)el.value='';});
  });
  $('#logoutBtn')?.addEventListener('click',()=>{
    sessionStorage.removeItem('patm_user');
    location.href='login.html';
  });
}



/* ══ Notification Panel ══ */
const NOTIFICATIONS = [
  { id:1, icon:'💰', title:'Deposit Successful', body:'₹10,000 deposited at SBI Indiranagar ATM', time:'2 hrs ago', read:false },
  { id:2, icon:'📱', title:'QR Code Expiring', body:'Your QR code expires in 2 minutes', time:'5 hrs ago', read:false },
  { id:3, icon:'🎁', title:'Reward Earned!', body:'You earned +10 PocketPoints on QR withdrawal', time:'Yesterday', read:false },
  { id:4, icon:'🔒', title:'Security Alert', body:'New login detected from Chrome on Windows', time:'2 days ago', read:true },
  { id:5, icon:'🎟️', title:'Offer Available', body:'Redeem 500 pts for ₹25 cashback — expires soon!', time:'3 days ago', read:true },
];
let notifPanel = null;

function createNotifPanel() {
  const el = document.createElement('div');
  el.id = 'notifPanel';
  el.style.cssText = `
    position:fixed;top:4.5rem;right:1rem;width:340px;max-height:460px;overflow-y:auto;
    background:rgba(13,14,26,.97);border:1px solid rgba(255,255,255,.12);border-radius:16px;
    z-index:500;box-shadow:0 16px 48px rgba(0,0,0,.5);backdrop-filter:blur(20px);
    animation:modalIn .25s ease;`;
  const unread = NOTIFICATIONS.filter(n=>!n.read).length;
  el.innerHTML = `
    <div style="padding:1rem 1.25rem;border-bottom:1px solid rgba(255,255,255,.08);display:flex;align-items:center;justify-content:space-between">
      <span style="font-weight:700;font-size:.95rem">Notifications ${unread?`<span style="background:#7c3aed;color:#fff;border-radius:10px;padding:.1rem .5rem;font-size:.7rem;margin-left:.4rem">${unread}</span>`:'&nbsp;'}</span>
      <button onclick="markAllRead()" style="background:none;border:none;color:#7c3aed;font-size:.75rem;font-weight:600;cursor:pointer;font-family:inherit">Mark all read</button>
    </div>
    <div id="notifItems">
      ${NOTIFICATIONS.map(n=>`
        <div class="notif-item${n.read?'':' unread'}" data-id="${n.id}" onclick="readNotif(${n.id})">
          <div class="notif-icon">${n.icon}</div>
          <div class="notif-body">
            <div class="notif-title">${n.title}</div>
            <div class="notif-text">${n.body}</div>
            <div class="notif-time">${n.time}</div>
          </div>
          ${!n.read?'<div class="notif-dot"></div>':''}
        </div>`).join('')}
    </div>
    <div style="padding:.75rem 1.25rem;border-top:1px solid rgba(255,255,255,.08);text-align:center">
      <button onclick="closeNotifPanel()" style="background:none;border:none;color:#4b5280;font-size:.78rem;cursor:pointer;font-family:inherit">Close</button>
    </div>`;
  // Styles for notif items
  if (!document.getElementById('notif-styles')) {
    const s = document.createElement('style'); s.id='notif-styles';
    s.textContent = `
      .notif-item{display:flex;align-items:flex-start;gap:.85rem;padding:.85rem 1.25rem;cursor:pointer;transition:background .2s;position:relative;}
      .notif-item:hover{background:rgba(255,255,255,.04);}
      .notif-item.unread{background:rgba(124,58,237,.06);}
      .notif-icon{font-size:1.4rem;flex-shrink:0;margin-top:.1rem;}
      .notif-body{flex:1;}
      .notif-title{font-size:.84rem;font-weight:700;margin-bottom:.2rem;}
      .notif-text{font-size:.75rem;color:#8b92b8;line-height:1.4;}
      .notif-time{font-size:.68rem;color:#4b5280;margin-top:.3rem;}
      .notif-dot{width:8px;height:8px;border-radius:50%;background:#7c3aed;flex-shrink:0;margin-top:.35rem;}`;
    document.head.appendChild(s);
  }
  return el;
}

function openNotifPanel() {
  if (notifPanel) { closeNotifPanel(); return; }
  notifPanel = createNotifPanel();
  document.body.appendChild(notifPanel);
  setTimeout(()=>document.addEventListener('click', outsideNotifClick), 10);
}
function closeNotifPanel() {
  if (notifPanel) { notifPanel.remove(); notifPanel=null; }
  document.removeEventListener('click', outsideNotifClick);
}
function outsideNotifClick(e) {
  const btn = document.getElementById('notifBtn');
  if (notifPanel && !notifPanel.contains(e.target) && e.target !== btn && !btn?.contains(e.target)) closeNotifPanel();
}
function readNotif(id) {
  const n = NOTIFICATIONS.find(n=>n.id===id);
  if (n) { n.read = true; }
  updateNotifBadge();
  if (notifPanel) {
    const item = notifPanel.querySelector(`[data-id="${id}"]`);
    if (item) { item.classList.remove('unread'); const dot=item.querySelector('.notif-dot'); if(dot)dot.remove(); }
  }
}
function markAllRead() {
  NOTIFICATIONS.forEach(n=>n.read=true);
  updateNotifBadge();
  closeNotifPanel();
  openNotifPanel();
}
function updateNotifBadge() {
  const badge = document.querySelector('.notif-badge');
  const unread = NOTIFICATIONS.filter(n=>!n.read).length;
  if (badge) { badge.textContent = unread; badge.style.display = unread ? 'flex' : 'none'; }
}

/* ══ Init ══ */
function init() {
  $$('.user-name').forEach(el=>el.textContent=user.name);
  $$('.user-avatar').forEach(el=>el.textContent=user.name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2));
  updateBalance();
  renderTxns(txnList);
  renderTxns(txnList,'historyList');
  updateHistoryCount();
  setupCardFlip('atmCard','flipCardBtn');
  setupCardFlip('atmCard2','flipCardBtn2');
  setupPins();
  setupDeposit();
  setupHistoryFilters();
  setupRewards();
  setupSettings();

  // Dashboard search
  $('#searchInput')?.addEventListener('input', e=>{
    const q=e.target.value.toLowerCase();
    renderTxns(txnList.filter(t=>t.name.toLowerCase().includes(q)||t.date.toLowerCase().includes(q)||t.ref.toLowerCase().includes(q)));
  });

  // Mobile sidebar
  $('#menuToggle')?.addEventListener('click', ()=>$('#sidebar').classList.toggle('open'));
  document.addEventListener('click', e=>{
    const s=$('#sidebar'), mg=$('#menuToggle');
    if(window.innerWidth<900&&s&&!s.contains(e.target)&&e.target!==mg&&!mg?.contains(e.target)) s.classList.remove('open');
  });

  // Quick actions
  $('#actionQR')?.addEventListener('click', ()=>navigate('nav-qr'));
  $('#actionDeposit')?.addEventListener('click', ()=>navigate('nav-deposit'));
  $('#actionTransfer')?.addEventListener('click', ()=>showToast('Transfer feature coming soon! 🚀'));
  $('#actionBalance')?.addEventListener('click', ()=>navigate('nav-history'));
  $('#viewAllTxns')?.addEventListener('click', ()=>navigate('nav-history'));

  // Notifications
  $('#notifBtn')?.addEventListener('click', e=>{ e.stopPropagation(); openNotifPanel(); });
  updateNotifBadge();

  // QR buttons
  $('#qrPageRegenerate')?.addEventListener('click', ()=>{
    clearInterval(qrInterval);
    generateRealQR('qrPageCanvas');
    startQRCountdown('qrPageTimer');
    setTimeout(()=>addPoints(10,'QR Withdrawal Bonus','📱'), 600);
    showToast('QR Code regenerated! +10 pts earned 🎉');
  });
  $('#qrSaveBtn')?.addEventListener('click', ()=>{
    const canvas=$('#qrPageCanvas canvas');
    if(canvas){
      const link=document.createElement('a');
      link.download='PocketATM_QR_'+Date.now()+'.png';
      link.href=canvas.toDataURL();
      link.click();
      showToast('QR Code saved!');
    } else showToast('QR image not ready yet.',true);
  });

  // PDF export
  $('#exportPdfBtn')?.addEventListener('click', exportPDF);
}

document.addEventListener('DOMContentLoaded', init);

/* ══ Rewards Logic ══ */
function addPoints(pts, reason, icon='🌟') {
  rewardPoints += pts;
  rewardHistoryList.unshift({ id: rewardHistoryList.length+1, icon, name: reason, pts: +pts, date: new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}), type:'earn' });
  updateRewardsDisplay();
  renderRewardHistory();
  // Floating points popup
  const pop = document.createElement('div');
  pop.className = 'pts-popup';
  pop.textContent = '+'+pts+' pts!';
  pop.style.cssText='position:fixed;bottom:5rem;right:2rem;background:linear-gradient(135deg,#7c3aed,#f59e0b);color:#fff;font-weight:800;font-size:1rem;padding:.5rem 1.2rem;border-radius:20px;z-index:400;animation:ptsFloat 2s ease forwards;pointer-events:none';
  document.body.appendChild(pop);
  setTimeout(()=>pop.remove(), 2100);
  const style = document.getElementById('pts-anim');
  if(!style){
    const s=document.createElement('style'); s.id='pts-anim';
    s.textContent='@keyframes ptsFloat{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-60px)}}';
    document.head.appendChild(s);
  }
}

function updateRewardsDisplay() {
  const el = document.getElementById('rewardPointsDisplay');
  if(el) el.textContent = rewardPoints.toLocaleString('en-IN') + ' pts';
  // Tier logic
  let tier='bronze', badge='🥉', cls='bronze';
  if(rewardPoints>=20000){tier='platinum';badge='💎';cls='platinum';}
  else if(rewardPoints>=5000){tier='gold';badge='🥇';cls='gold';}
  else if(rewardPoints>=1000){tier='silver';badge='🥈';cls='silver';}
  const tb=document.getElementById('tierBadge');
  if(tb){tb.textContent=badge+' '+tier.charAt(0).toUpperCase()+tier.slice(1); tb.className='tier-badge '+cls;}
  // Progress bar (to next tier)
  const tiers=[{min:0,max:999,next:1000},{min:1000,max:4999,next:5000},{min:5000,max:19999,next:20000},{min:20000,max:Infinity,next:null}];
  const cur=tiers.find(t=>rewardPoints>=t.min&&rewardPoints<=t.max)||tiers[3];
  const pct=cur.next?Math.min(100,((rewardPoints-cur.min)/(cur.next-cur.min))*100):100;
  const fill=document.getElementById('tierFill');
  if(fill) fill.style.width=pct+'%';
  const prog=document.getElementById('tierProgress');
  if(prog) prog.textContent=rewardPoints.toLocaleString('en-IN')+(cur.next?' / '+cur.next.toLocaleString('en-IN'):' (Max)')+ ' pts';
}

function renderRewardHistory(){
  const c=document.getElementById('rewardHistoryList');
  if(!c)return;
  c.innerHTML=rewardHistoryList.map(r=>`
    <div class="pts-item">
      <div class="pts-icon" style="background:${r.type==='earn'?'rgba(251,191,36,.15)':'rgba(239,68,68,.12)'}">${r.icon}</div>
      <div class="pts-info"><div class="pts-name">${r.name}</div><div class="pts-date">${r.date}</div></div>
      <div class="pts-val ${r.type}">${r.pts>0?'+':''}${r.pts} pts</div>
    </div>`).join('');
}

function setupRewards(){
  updateRewardsDisplay();
  renderRewardHistory();
  document.getElementById('redeemBtn')?.addEventListener('click',()=>{
    if(rewardPoints<500){showToast('You need at least 500 pts to redeem.',true);return;}
    navigate('nav-rewards');
    document.querySelector('.offers-list')?.scrollIntoView({behavior:'smooth'});
  });
  document.querySelectorAll('.offer-redeem-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const cost=parseInt(btn.dataset.cost,10);
      const reward=btn.dataset.reward;
      if(rewardPoints<cost){showToast('Not enough points! Need '+cost.toLocaleString('en-IN')+' pts.',true);return;}
      rewardPoints-=cost;
      rewardHistoryList.unshift({id:rewardHistoryList.length+1,icon:'🎁',name:'Redeemed: '+reward,pts:-cost,date:new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}),type:'spend'});
      updateRewardsDisplay();
      renderRewardHistory();
      showToast('🎉 Redeemed: '+reward+'!');
    });
  });
}
