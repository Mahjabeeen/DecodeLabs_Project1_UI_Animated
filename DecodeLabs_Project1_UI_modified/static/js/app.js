// ═══════════════════════════════════════════════════════
//  DecodeLabs | Project 1 — App Controller
//  Boot → Chat → IPO Animation → Test → Stats → KB
// ═══════════════════════════════════════════════════════
(function(){
"use strict";

// ── DOM refs ────────────────────────────────────────────
const bootOverlay  = document.getElementById('bootOverlay');
const bootSteps    = document.getElementById('bootSteps');
const bootBarFill  = document.getElementById('bootBarFill');
const bootStatus   = document.getElementById('bootStatus');
const app          = document.getElementById('app');
const messages     = document.getElementById('messages');
const msgInput     = document.getElementById('msgInput');
const sendBtn      = document.getElementById('sendBtn');
const btnClear     = document.getElementById('btnClear');
const btnTest      = document.getElementById('btnTest');
const btnStats     = document.getElementById('btnStats');
const btnKB        = document.getElementById('btnKB');
const typingWrap   = document.getElementById('typingWrap');
const botStatus    = document.getElementById('botStatus');
const ipoIn        = document.getElementById('ipoIn');
const ipoProc      = document.getElementById('ipoProc');
const ipoOut       = document.getElementById('ipoOut');
const kbList       = document.getElementById('kbList');
const kbFilter     = document.getElementById('kbFilter');
const testModal    = document.getElementById('testModal');
const testBody     = document.getElementById('testBody');
const statsModal   = document.getElementById('statsModal');
const statsBody    = document.getElementById('statsBody');
const kbModal      = document.getElementById('kbModal');
const kbModalBody  = document.getElementById('kbModalBody');

const chks = [0,1,2,3,4].map(i => document.getElementById('chk'+i));
const statEls = {
  msgs : document.getElementById('statMsgs'),
  match: document.getElementById('statMatch'),
  fall : document.getElementById('statFall'),
  acc  : document.getElementById('statAcc'),
};

let sessionEnded = false;
let kbData       = [];

// ════════════════════════════════════════
//  BOOT SEQUENCE
// ════════════════════════════════════════
const BOOT_STEPS = [
  'Initializing Logic Engine',
  'Loading Knowledge Base (30+ intents)',
  'Sanitization Module',
  'IPO Pipeline ready',
  'Hash Map O(1) system online',
  'Fallback handler loaded',
  'Exit strategy configured',
  'DecoBot UI ready',
];

async function runBoot(){
  // Create step elements
  BOOT_STEPS.forEach(s => {
    const d = document.createElement('div');
    d.className = 'boot-step';
    d.innerHTML = `▶ ${s} <span class="ok-mark"></span>`;
    bootSteps.appendChild(d);
  });

  const stepEls = bootSteps.querySelectorAll('.boot-step');
  const pct = 100 / BOOT_STEPS.length;

  for(let i=0; i<BOOT_STEPS.length; i++){
    await delay(280 + i * 60);
    stepEls[i].classList.add('show');
    await delay(180);
    stepEls[i].querySelector('.ok-mark').textContent = ' ✓';
    stepEls[i].classList.add('ok');
    bootBarFill.style.width = ((i+1)*pct) + '%';
    bootStatus.textContent = BOOT_STEPS[i] + '...';
  }

  await delay(300);
  bootStatus.textContent = '✓ ALL SYSTEMS ONLINE — DECOBOT READY';
  await delay(500);

  // Hide boot, show app
  bootOverlay.classList.add('done');
  app.classList.remove('app-hidden');
  setTimeout(()=>{ app.classList.add('visible'); },50);

  // Post-boot init
  await delay(700);
  loadKB();
  animateChecklist();
  showWelcome();
  msgInput.focus();
}

// ════════════════════════════════════════
//  CHECKLIST ANIMATE
// ════════════════════════════════════════
async function animateChecklist(){
  await delay(400);
  for(let i=0;i<chks.length;i++){
    await delay(250);
    chks[i].classList.add('done');
    chks[i].querySelector('.chk-icon').textContent = '✓';
  }
}

// ════════════════════════════════════════
//  WELCOME
// ════════════════════════════════════════
function showWelcome(){
  appendSystem('▶ Session started — DecoBot Online');
  setTimeout(()=>{
    appendBot(
      `Welcome to <strong>DecodeLabs Project 1</strong>! 🤖\n\n` +
      `I am <strong>DecoBot</strong> — a Rule-Based AI Chatbot.\n` +
      `Architecture: <code>IPO Model</code> · Lookup: <code>O(1) Hash Map</code> · Mode: <code>Deterministic ⬜</code>\n\n` +
      `Type a message or tap a quick chip below!\nTry <code>hello</code>, <code>what is ai</code>, or <code>help</code>.`,
      'System', false
    );
  }, 400);
}

// ════════════════════════════════════════
//  SEND MESSAGE
// ════════════════════════════════════════
async function sendMessage(raw){
  raw = raw.trim();
  if(!raw || sessionEnded) return;

  appendUser(raw);
  msgInput.value = '';

  // Show typing
  typingWrap.classList.remove('hidden');
  botStatus.textContent = '⟳ Processing via IPO pipeline...';

  // IPO animation
  await animateIPO();

  // Call Python backend
  let result;
  try{
    const res = await fetch('/chat', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({message: raw})
    });
    result = await res.json();
  } catch(e){
    result = {reply:'⚠ Server error. Is app.py running?', type:'reply', category:'Error', matched:false};
  }

  typingWrap.classList.add('hidden');

  // Highlight KB entry
  highlightKB(result.clean_input);

  // Output
  if(result.type === 'exit'){
    appendBot(result.reply, 'System', false);
    appendSystem('▶ Session terminated — Kill Command received');
    botStatus.textContent = '● Offline';
    botStatus.style.color = 'var(--orange)';
    msgInput.disabled = true;
    sendBtn.disabled  = true;
    sessionEnded      = true;
  } else {
    appendBot(result.reply, result.category, !result.matched);
    botStatus.textContent = '● Online — Deterministic Mode';
    botStatus.style.color = 'var(--green)';
  }

  updateStats();
}

// ════════════════════════════════════════
//  IPO PIPELINE ANIMATION
// ════════════════════════════════════════
async function animateIPO(){
  // Phase 1: INPUT
  ipoIn.classList.add('active');
  await delay(350);
  ipoIn.classList.remove('active');

  // Phase 2: PROCESS
  ipoProc.classList.add('active');
  await delay(350);
  ipoProc.classList.remove('active');

  // Phase 3: OUTPUT
  ipoOut.classList.add('active');
  await delay(350);
  ipoOut.classList.remove('active');
}

// ════════════════════════════════════════
//  MESSAGES
// ════════════════════════════════════════
function appendBot(html, category, isFallback){
  const div = document.createElement('div');
  div.className = 'msg bot';
  const catHtml = category ? `<div class="msg-cat">${category}</div>` : '';
  div.innerHTML = `
    <div class="msg-ava">🤖</div>
    <div>
      ${catHtml}
      <div class="msg-bubble">${html.replace(/\n/g,'<br>')}</div>
      <div class="msg-meta">DecoBot · ${now()}</div>
    </div>`;
  messages.appendChild(div);
  scroll();
}

function appendUser(text){
  const div = document.createElement('div');
  div.className = 'msg user';
  div.innerHTML = `
    <div class="msg-ava">👤</div>
    <div>
      <div class="msg-bubble">${esc(text)}</div>
      <div class="msg-meta">${now()}</div>
    </div>`;
  messages.appendChild(div);
  scroll();
}

function appendSystem(text){
  const div = document.createElement('div');
  div.className = 'msg-system';
  div.textContent = text;
  messages.appendChild(div);
  scroll();
}

// ════════════════════════════════════════
//  KNOWLEDGE BASE
// ════════════════════════════════════════
async function loadKB(){
  try{
    const res = await fetch('/kb');
    kbData = await res.json();
    renderKB('');
  } catch(e){}
}

function renderKB(filter){
  kbList.innerHTML = '';
  kbData
    .filter(e => !filter || e.key.includes(filter))
    .forEach(e => {
      const d = document.createElement('div');
      d.className = 'kb-entry';
      d.dataset.key = e.key;
      d.innerHTML = `<div class="kb-key">${e.key}</div><div class="kb-cat">${e.category}</div>`;
      d.addEventListener('click', ()=>{ msgInput.value = e.key; msgInput.focus(); });
      kbList.appendChild(d);
    });
}

function highlightKB(key){
  document.querySelectorAll('.kb-entry').forEach(el => el.classList.remove('lit'));
  const t = kbList.querySelector(`[data-key="${key}"]`);
  if(t){ t.classList.add('lit'); t.scrollIntoView({behavior:'smooth',block:'nearest'}); }
}

kbFilter.addEventListener('input', ()=> renderKB(kbFilter.value.toLowerCase().trim()));

// ════════════════════════════════════════
//  STATS
// ════════════════════════════════════════
async function updateStats(){
  try{
    const res = await fetch('/stats');
    const s   = await res.json();
    animateStat(statEls.msgs,  s.messages);
    animateStat(statEls.match, s.matched);
    animateStat(statEls.fall,  s.fallbacks);
    animateStat(statEls.acc,   s.accuracy + '%');
  } catch(e){}
}

function animateStat(el, val){
  el.textContent = val;
  el.closest('.stat-card').classList.remove('updated');
  void el.closest('.stat-card').offsetWidth;
  el.closest('.stat-card').classList.add('updated');
}

// ════════════════════════════════════════
//  TEST MODAL
// ════════════════════════════════════════
async function openTestModal(){
  testModal.classList.remove('hidden');
  testBody.innerHTML = '<div style="color:var(--cyan);font-family:var(--font-mono);font-size:.7rem">Running tests...</div>';

  let data;
  try{
    const res = await fetch('/test');
    data = await res.json();
  } catch(e){
    testBody.innerHTML = '<div style="color:var(--orange)">⚠ Could not reach server.</div>';
    return;
  }

  testBody.innerHTML = '';
  let passed = 0, failed = 0;

  for(let i=0; i<data.length; i++){
    await delay(60);
    const t = data[i];
    if(t.passed) passed++; else failed++;
    const row = document.createElement('div');
    row.className = `test-row ${t.passed?'pass':'fail'}`;
    row.style.animationDelay = (i*0.04)+'s';
    row.innerHTML = `
      <span class="test-status ${t.passed?'pass':'fail'}">${t.passed?'✓ PASS':'✗ FAIL'}</span>
      <span class="test-input">${esc(t.input)}</span>
      <span style="flex:1">${esc(t.name)}</span>
      <span class="test-type">[${t.type}]</span>`;
    testBody.appendChild(row);
  }

  const summary = document.createElement('div');
  summary.className = 'test-summary';
  summary.style.color = failed===0 ? 'var(--green)' : 'var(--orange)';
  summary.innerHTML = `✓ PASSED: <strong>${passed}</strong> &nbsp; ✗ FAILED: <strong>${failed}</strong> &nbsp; TOTAL: <strong>${data.length}</strong><br>
    ${failed===0 ? '🎉 ALL TESTS PASSED — 100% ACCURACY' : `⚠ ${failed} test(s) failed`}`;
  testBody.appendChild(summary);
}

// ════════════════════════════════════════
//  STATS MODAL
// ════════════════════════════════════════
async function openStatsModal(){
  statsModal.classList.remove('hidden');
  let s;
  try{
    const res = await fetch('/stats');
    s = await res.json();
  } catch(e){
    statsBody.innerHTML = '<div style="color:var(--orange)">⚠ Server not reachable.</div>';
    return;
  }

  const mins = Math.floor(s.elapsed_sec/60);
  const secs = s.elapsed_sec % 60;

  statsBody.innerHTML = `
    <div class="stats-modal-grid">
      <div class="stat-modal-card"><div class="stat-modal-val">${s.messages}</div><div class="stat-modal-lbl">Total Messages</div></div>
      <div class="stat-modal-card"><div class="stat-modal-val" style="color:var(--green)">${s.matched}</div><div class="stat-modal-lbl">Matched Intents</div></div>
      <div class="stat-modal-card"><div class="stat-modal-val" style="color:var(--orange)">${s.fallbacks}</div><div class="stat-modal-lbl">Fallbacks</div></div>
      <div class="stat-modal-card"><div class="stat-modal-val" style="color:var(--green)">${s.accuracy}%</div><div class="stat-modal-lbl">Accuracy</div></div>
      <div class="stat-modal-card"><div class="stat-modal-val">${s.intents}+</div><div class="stat-modal-lbl">Intents Loaded</div></div>
      <div class="stat-modal-card"><div class="stat-modal-val">${mins}m ${secs}s</div><div class="stat-modal-lbl">Session Time</div></div>
    </div>
    <div style="margin-top:12px;padding:10px;background:var(--bg3);border-radius:8px;font-family:var(--font-mono);font-size:.62rem;color:var(--muted);text-align:center">
      Architecture: IPO Model · Lookup: O(1) Hash Map · Mode: Deterministic ⬜
    </div>`;
}

// ════════════════════════════════════════
//  KB MODAL
// ════════════════════════════════════════
async function openKBModal(){
  kbModal.classList.remove('hidden');
  if(!kbData.length){
    kbModalBody.innerHTML='<div style="color:var(--orange)">⚠ KB not loaded.</div>';
    return;
  }
  kbModalBody.innerHTML = `
    <table class="kb-table">
      <thead><tr><th>#</th><th>Intent / Key</th><th>Category</th></tr></thead>
      <tbody>
        ${kbData.map((e,i)=>`
          <tr>
            <td style="color:var(--muted)">${i+1}</td>
            <td>${esc(e.key)}</td>
            <td class="cat">${esc(e.category)}</td>
          </tr>`).join('')}
      </tbody>
    </table>
    <div style="margin-top:10px;font-family:var(--font-mono);font-size:.62rem;color:var(--green);text-align:center">
      Total Intents: ${kbData.length} · Lookup: O(1) Hash Map
    </div>`;
}

// ════════════════════════════════════════
//  EVENTS
// ════════════════════════════════════════
sendBtn.addEventListener('click', ()=> sendMessage(msgInput.value));
msgInput.addEventListener('keydown', e=>{
  if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); sendMessage(msgInput.value); }
});

btnClear.addEventListener('click', ()=>{
  messages.innerHTML = '';
  sessionEnded       = false;
  msgInput.disabled  = false;
  sendBtn.disabled   = false;
  botStatus.textContent = '● Online — Deterministic Mode';
  botStatus.style.color = 'var(--green)';
  showWelcome();
});

btnTest.addEventListener('click',  openTestModal);
btnStats.addEventListener('click', openStatsModal);
btnKB.addEventListener('click',    openKBModal);

document.querySelectorAll('.chip').forEach(c=>{
  c.addEventListener('click', ()=> sendMessage(c.dataset.msg));
});

document.querySelectorAll('.modal-close').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.getElementById(btn.dataset.close).classList.add('hidden');
  });
});
document.querySelectorAll('.modal-bg').forEach(bg=>{
  bg.addEventListener('click', e=>{ if(e.target===bg) bg.classList.add('hidden'); });
});

// ════════════════════════════════════════
//  UTILS
// ════════════════════════════════════════
function delay(ms){ return new Promise(r=>setTimeout(r,ms)); }
function now(){ return new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}); }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function scroll(){ setTimeout(()=>{ messages.scrollTop = messages.scrollHeight; },50); }

// ════════════════════════════════════════
//  START
// ════════════════════════════════════════
runBoot();

})();
