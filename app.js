/* ============================================================
   D&D KIDS – DAS VERLORENE DRACHENEI
   Engine + Szenen
   ============================================================ */
const app = document.getElementById('app');
const SAVE_KEY = 'ddkids_drachenei_save_v1';

let state = null;

function freshState(){
  return {
    scene:'menu',
    playerCount:4,
    setupSlots:[0,1,2,3,4,5].map(()=>({name:'', archetypeId:null})),
    players:[], // filled on adventure start
    flags:{ fewerPlayers:false, regenstabUnlocked:false, regenstabUsedToday:false, swampAdvantage:false },
    temp:{},
    combat:null,
    actComplete:false
  };
}

function saveState(){
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }catch(e){ /* ignore */ }
}
function loadState(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(raw) return JSON.parse(raw);
  }catch(e){ /* ignore */ }
  return null;
}
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }

/* ---------- utilities ---------- */
function uid(){ return Math.random().toString(36).slice(2,9); }
function rollD20(){ return 1 + Math.floor(Math.random()*20); }
function clampNum(n,min,max){ return Math.max(min, Math.min(max,n)); }
function shuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function pickRandom(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function heartsMarkup(hearts,max){
  let out='';
  for(let i=0;i<max;i++){ out += i<hearts ? '❤️' : '🤍'; }
  return out;
}
function escapeHtml(s){ const d=document.createElement('div'); d.innerText=s; return d.innerHTML; }

/* ---------- generic small UI helpers ---------- */
function homeButton(){
  return `<button class="icon-btn" id="btn-home" title="Zum Hauptmenü">🏠</button>`;
}
function wireHomeButton(){
  const b = document.getElementById('btn-home');
  if(b) b.addEventListener('click', ()=> showConfirm('Zurück zum Hauptmenü? Der Fortschritt in diesem Abenteuer geht verloren.', ()=>{
    state = freshState(); clearSave(); saveState(); render();
  }));
}

let confirmResolver = null;
function showConfirm(message, onYes){
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);';
  modal.innerHTML = `
    <div class="scroll-card" style="max-width:420px;text-align:center;">
      <p style="font-size:17px;margin:0 0 18px;">${escapeHtml(message)}</p>
      <div class="btn-row" style="margin-top:0;">
        <button class="btn ghost" id="conf-no">Abbrechen</button>
        <button class="btn blood" id="conf-yes">Ja, zurück</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  modal.querySelector('#conf-no').addEventListener('click', ()=> modal.remove());
  modal.querySelector('#conf-yes').addEventListener('click', ()=>{ modal.remove(); onYes(); });
}

/* ============================================================
   RENDER DISPATCH
   ============================================================ */
function render(){
  saveState();
  switch(state.scene){
    case 'menu': return renderMenu();
    case 'setup': return renderSetup();
    case 'intro': return renderIntro();
    case 'midrolia_pick': return renderMidroliaPick();
    case 'midrolia_choice': return renderMidroliaChoice();
    case 'midrolia_result': return renderMidroliaResult();
    case 'travel_intro': return renderTravelIntro();
    case 'travel_pick': return renderTravelPick();
    case 'travel_result': return renderTravelResult();
    case 'travel_summary': return renderTravelSummary();
    case 'bugs_intro': return renderBugsIntro();
    case 'combat': return renderCombat();
    case 'reward': return renderReward();
    case 'act_end': return renderActEnd();
    default: return renderMenu();
  }
}

/* ============================================================
   MENU
   ============================================================ */
const ADVENTURES = [
  { id:'drachenei', title:'Das verlorene Drachenei', sub:'Ein Abenteuer im Stinkenden Sumpf', cover:'assets/tokens/token_midrolia.png', status:'ready' },
  { id:'soon1', title:'???', sub:'Bald verfügbar', cover:null, status:'soon' },
  { id:'soon2', title:'???', sub:'Bald verfügbar', cover:null, status:'soon' },
];

function renderMenu(){
  app.innerHTML = `
    <div class="screen bg-swamp">
      <div class="title-block">
        <div class="eyebrow">D&D Kids</div>
        <h1>Abenteuer wählen</h1>
        <div class="sub">Wählt eure Geschichte und taucht ein …</div>
      </div>
      <div class="adv-grid">
        ${ADVENTURES.map(a=>`
          <div class="adv-card ${a.status==='ready'?'ready':'locked'}" data-adv="${a.id}">
            ${a.status==='soon'?`<div class="badge">Bald verfügbar</div>`:''}
            <div class="cover" style="background-image:${a.cover?`url('${a.cover}')`:'none'};background-color:#1b2618;"></div>
            <div class="body">
              <h3>${a.title}</h3>
              <p>${a.sub}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  document.querySelectorAll('.adv-card.ready').forEach(el=>{
    el.addEventListener('click', ()=>{
      state = freshState();
      state.scene = 'setup';
      render();
    });
  });
}

/* ============================================================
   SETUP – Spieleranzahl + Charakterwahl
   ============================================================ */
function renderSetup(){
  const count = state.playerCount;
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="setup-wrap">
        <div class="title-block">
          <div class="eyebrow">Heldenrunde</div>
          <h2>Wie viele Abenteurer seid ihr?</h2>
        </div>
        <div class="count-row">
          ${[3,4,5,6].map(n=>`<button class="count-btn ${n===count?'active':''}" data-n="${n}">${n}</button>`).join('')}
        </div>
        <div class="slots" id="slots"></div>
        <div class="btn-row">
          <button class="btn gold" id="btn-start" disabled>Los geht's!</button>
        </div>
      </div>
    </div>
  `;
  wireHomeButton();
  document.querySelectorAll('.count-btn').forEach(b=>{
    b.addEventListener('click', ()=>{ state.playerCount = parseInt(b.dataset.n,10); renderSetup(); });
  });
  renderSlots();
  document.getElementById('btn-start').addEventListener('click', beginAdventure);
}

function renderSlots(){
  const wrap = document.getElementById('slots');
  const slots = state.setupSlots.slice(0, state.playerCount);
  wrap.innerHTML = slots.map((s,i)=>`
    <div class="slot" data-i="${i}">
      <div class="chosen-name">${s.archetypeId ? ARCHETYPES[s.archetypeId].className : 'Wählt eine Klasse'}</div>
      <div class="archetype-pick">
        ${Object.values(ARCHETYPES).map(a=>`
          <button class="pick-token ${s.archetypeId===a.id?'selected':''}" data-i="${i}" data-a="${a.id}"
            style="background-image:url('${a.token}')" title="${a.className}"></button>
        `).join('')}
      </div>
      <input type="text" maxlength="14" placeholder="Name des Helden" value="${escapeHtml(s.name)}" data-i="${i}">
      ${s.archetypeId ? `<div class="stat-line">Str <b>${ARCHETYPES[s.archetypeId].stats.str}</b> · Geschw <b>${ARCHETYPES[s.archetypeId].stats.spd}</b> · Verst <b>${ARCHETYPES[s.archetypeId].stats.wit}</b></div>` : ''}
    </div>
  `).join('');

  wrap.querySelectorAll('.pick-token').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const i = parseInt(btn.dataset.i,10);
      state.setupSlots[i].archetypeId = btn.dataset.a;
      if(!state.setupSlots[i].name) state.setupSlots[i].name = ARCHETYPES[btn.dataset.a].className;
      renderSlots();
      checkStartReady();
    });
  });
  wrap.querySelectorAll('input').forEach(inp=>{
    inp.addEventListener('input', ()=>{
      const i = parseInt(inp.dataset.i,10);
      state.setupSlots[i].name = inp.value;
    });
  });
  checkStartReady();
}

function checkStartReady(){
  const slots = state.setupSlots.slice(0, state.playerCount);
  const ready = slots.every(s=>s.archetypeId);
  const btn = document.getElementById('btn-start');
  if(btn) btn.disabled = !ready;
}

function beginAdventure(){
  const slots = state.setupSlots.slice(0, state.playerCount);
  state.players = slots.map(s=>{
    const arche = ARCHETYPES[s.archetypeId];
    const maxHearts = heartsForStr(arche.stats.str);
    return {
      id: uid(),
      name: s.name || arche.className,
      archetypeId: arche.id,
      className: arche.className,
      token: arche.token,
      stats: {...arche.stats},
      maxHearts, hearts: maxHearts,
      ko:false,
      uses:{ spezial:0, ultimate:0 },
      items:{ heiltrank:0 }
    };
  });
  state.flags.fewerPlayers = state.playerCount <= 3;
  state.scene = 'intro';
  render();
}

/* ============================================================
   AKT 1 – EINLEITUNG (Handout 1: Brief aus Nolia)
   ============================================================ */
function renderIntro(){
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="scroll-card">
        <div class="story-text">
          <p style="text-align:center;"><span class="speaker">Die Bewohner von Nolia schreiben</span></p>
          <p><i>Große Helden!</i></p>
          <p>Der blaue Drache Midrolia hat sein Ei verloren, das von Kobolden gestohlen wurde! Sie ist nun traurig und untröstlich – bitte helft ihr.</p>
          <p>Midrolia glaubt zu wissen, wohin die Kobolde verschwunden sind: Begebt euch zu ihrem Versteck und befragt sie. Sobald sie euch verraten hat, wo sich die Kobolde aufhalten, macht euch auf die Suche nach ihnen und holt das Ei zurück.</p>
          <p>Wir wären euch sehr dankbar, wenn ihr uns helfen würdet.</p>
          <p style="text-align:right;"><i>— Unterzeichnet, die Bewohner von Nolia</i></p>
        </div>
      </div>
      <div class="btn-row"><button class="btn gold" id="btn-next">Zur Höhle des Drachen</button></div>
    </div>
  `;
  wireHomeButton();
  document.getElementById('btn-next').addEventListener('click', ()=>{ state.scene='midrolia_pick'; render(); });
}

/* ============================================================
   MIDROLIA – Begegnung
   ============================================================ */
function renderMidroliaPick(){
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="portrait-flex">
        <div class="portrait" style="background-image:url('assets/tokens/token_midrolia.png')"></div>
      </div>
      <div class="scroll-card">
        <div class="story-text">
          <p><span class="speaker">Midrolia</span>„Oh tapfere Abenteurer, bitte helft mir, mein Ei zu finden! Diese hinterhältigen Goblins haben es gestohlen! Wenn ich doch nur vorsichtiger gewesen wäre …“</p>
          <p>Die riesige blaue Drachendame weint leise. Sie weiß, dass Goblins ihr Ei gestohlen haben und in den Stinkenden Sumpf geflohen sind – Fußspuren und Sumpfranken verraten sie.</p>
        </div>
      </div>
      <h3 style="margin-top:18px;">Wer versucht, Midrolia zu trösten?</h3>
      <div class="choice-row" id="picker"></div>
      <div class="btn-row"><button class="btn ghost" id="btn-skip">Niemand versucht es</button></div>
    </div>
  `;
  wireHomeButton();
  const picker = document.getElementById('picker');
  picker.innerHTML = state.players.map(p=>`
    <button class="choice-card" data-p="${p.id}" style="cursor:pointer;">
      <div class="portrait" style="width:64px;height:64px;background-image:url('${p.token}');margin-bottom:8px;"></div>
      <h4>${escapeHtml(p.name)}</h4>
      <p>${p.className} · Verstand ${p.stats.wit}</p>
    </button>
  `).join('');
  picker.querySelectorAll('.choice-card').forEach(el=>{
    el.addEventListener('click', ()=>{
      state.temp.comforter = el.dataset.p;
      state.scene = 'midrolia_choice';
      render();
    });
  });
  document.getElementById('btn-skip').addEventListener('click', ()=>{
    state.temp.comforter = null;
    state.scene = 'midrolia_result';
    state.temp.midroliaSuccess = false;
    render();
  });
}

function renderMidroliaChoice(){
  const p = state.players.find(pl=>pl.id===state.temp.comforter);
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <h2>${escapeHtml(p.name)} versucht, Midrolia zu trösten</h2>
      <p style="color:var(--mist);max-width:520px;text-align:center;">Wie geht ${escapeHtml(p.name)} vor?</p>
      <div class="choice-row">
        <button class="choice-card" id="c-easy">
          <h4>🕊️ Einfühlsam trösten</h4>
          <p>Ruhig zuhören und mitfühlen. Leichter Verstandswurf (mind. 5).</p>
        </button>
        <button class="choice-card" id="c-hard">
          <h4>⚡ Schnell aufmuntern</h4>
          <p>Sie schnell zum Handeln bewegen. Mittlerer Verstandswurf (mind. 10).</p>
        </button>
      </div>
    </div>
  `;
  wireHomeButton();
  document.getElementById('c-easy').addEventListener('click', ()=> resolveMidrolia(p, DIFFICULTY.leicht));
  document.getElementById('c-hard').addEventListener('click', ()=> resolveMidrolia(p, DIFFICULTY.mittel));
}

function resolveMidrolia(p, dc){
  const roll = rollD20();
  const total = roll + p.stats.wit;
  const success = total >= dc;
  state.temp.midroliaRoll = {roll, total, dc, success, name:p.name};
  state.temp.midroliaSuccess = success;
  if(success) state.flags.regenstabUnlocked = true;
  state.scene = 'midrolia_result';
  render();
}

function renderMidroliaResult(){
  const r = state.temp.midroliaRoll;
  let rollLine = '';
  if(r){
    rollLine = `<p style="text-align:center;font-family:'Nunito';font-weight:800;color:${r.success?'var(--moss)':'var(--blood)'};">
      🎲 ${r.roll} + ${STAT_LABEL.wit} → ${r.total} (Ziel: ${r.dc}) — ${r.success?'Erfolg!':'Kein Erfolg'}
    </p>`;
  }
  const success = state.temp.midroliaSuccess;
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="portrait-flex">
        <div class="portrait" style="background-image:url('assets/tokens/token_midrolia.png')"></div>
      </div>
      ${rollLine}
      <div class="scroll-card">
        <div class="story-text">
          ${success ? `
            <p><span class="speaker">Midrolia</span>Eure Worte tun ihr sichtlich gut. Midrolia wischt sich die Tränen ab und lächelt schwach.</p>
            <p>„Danke … Nehmt das hier“, sagt sie und schiebt euch mit ihrer riesigen Klaue einen alten Zauberstab zu, dessen Spitze wie ein Regentropfen glitzert.</p>
          ` : `
            <p>Midrolia bleibt untröstlich. Sie schluchzt weiter, kann euch aber immerhin die Grundlagen erklären: Die Goblins sind Richtung Stinkender Sumpf geflohen.</p>
          `}
          <p>„Bitte … bringt mir mein Ei zurück“, sagt sie leise.</p>
        </div>
      </div>
      ${success ? `<div class="portrait-flex"><img class="item-card-img" src="assets/items/item_regenstab.jpg" alt="Regenstab"></div>` : ''}
      <div class="btn-row"><button class="btn gold" id="btn-next">Auf in den Sumpf</button></div>
    </div>
  `;
  wireHomeButton();
  document.getElementById('btn-next').addEventListener('click', ()=>{ state.scene='travel_intro'; render(); });
}

/* ============================================================
   SUMPF – Reise & Skill-Challenge
   ============================================================ */
const TRAVEL_APPROACHES = [
  { id:'spuren', name:'Nach Spuren suchen', stat:'wit', icon:'👣',
    failText:'Ihr verlauft euch eine ganze Weile im Sumpf und dreht euch im Kreis. Als ihr schließlich den richtigen Weg findet, seid ihr etwas erschöpft – und alle wissen, dass ihr da seid, weil ihr viel Lärm gemacht habt.' },
  { id:'baeume', name:'Sich durch die Bäume schlagen', stat:'str', icon:'🌳',
    failText:'Ihr müsst euren Weg ändern, weil ihr durch dichtes Gestrüpp nicht weiterkommt. Ihr braucht länger durch den Sumpf und macht dabei mehr Lärm.' },
  { id:'wasser', name:'Durch Wasser & Pflanzen waten', stat:'spd', icon:'💧',
    failText:'Ihr bleibt eine Weile stecken. Als ihr euch schließlich befreit, seid ihr etwas erschöpft und habt viel Lärm gemacht.' }
];
const TRAVEL_SUCCESS_TEXT = 'Euer Ansatz funktioniert gut – ihr kommt zügig und ohne große Probleme voran.';

function renderTravelIntro(){
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="scroll-card">
        <div class="story-text">
          <p>Ihr lasst Midrolias Höhle hinter euch und macht euch auf den Weg in den Stinkenden Sumpf. Schon bald wird die Luft um euch herum unangenehm, und Wasser steht euch bis an die Beine, während die Bäume hoch und etwas unheimlich wirken.</p>
          <p>Es gibt hier keinen richtigen Weg … wie wollt ihr weitergehen?</p>
        </div>
      </div>
      <div class="btn-row"><button class="btn gold" id="btn-next">Jeder Held wählt einen Weg</button></div>
    </div>
  `;
  wireHomeButton();
  state.temp.travelQueue = state.players.map(p=>p.id);
  state.temp.travelResults = [];
  document.getElementById('btn-next').addEventListener('click', ()=>{ state.scene='travel_pick'; render(); });
}

function renderTravelPick(){
  if(state.temp.travelQueue.length===0){ state.scene='travel_summary'; render(); return; }
  const pid = state.temp.travelQueue[0];
  const p = state.players.find(pl=>pl.id===pid);
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="portrait-flex">
        <div class="portrait" style="background-image:url('${p.token}')"></div>
      </div>
      <h2>${escapeHtml(p.name)} sucht einen Weg</h2>
      <div class="choice-row">
        ${TRAVEL_APPROACHES.map(a=>`
          <button class="choice-card" data-a="${a.id}">
            <h4>${a.icon} ${a.name}</h4>
            <p>Mittlerer Wurf mit ${STAT_LABEL[a.stat]} (mind. 10)</p>
          </button>
        `).join('')}
      </div>
    </div>
  `;
  wireHomeButton();
  document.querySelectorAll('#app .choice-card').forEach(el=>{
    el.addEventListener('click', ()=>{
      const approach = TRAVEL_APPROACHES.find(a=>a.id===el.dataset.a);
      const roll = rollD20();
      const total = roll + p.stats[approach.stat];
      const success = total >= DIFFICULTY.mittel;
      state.temp.travelResults.push({name:p.name, success});
      state.temp.lastTravel = {p, approach, roll, total, success};
      state.temp.travelQueue.shift();
      state.scene = 'travel_result';
      render();
    });
  });
}

function renderTravelResult(){
  const {p, approach, roll, total, success} = state.temp.lastTravel;
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="portrait-flex">
        <div class="portrait" style="background-image:url('${p.token}')"></div>
      </div>
      <p style="text-align:center;font-family:'Nunito';font-weight:800;color:${success?'var(--moss)':'var(--blood)'};">
        🎲 ${roll} + ${STAT_LABEL[approach.stat]} → ${total} (Ziel: 10) — ${success?'Erfolg!':'Kein Erfolg'}
      </p>
      <div class="scroll-card">
        <div class="story-text">
          <p>${success ? TRAVEL_SUCCESS_TEXT : approach.failText}</p>
        </div>
      </div>
      <div class="btn-row"><button class="btn gold" id="btn-next">Weiter</button></div>
    </div>
  `;
  wireHomeButton();
  document.getElementById('btn-next').addEventListener('click', ()=>{ state.scene='travel_pick'; render(); });
}

function renderTravelSummary(){
  const results = state.temp.travelResults;
  const successCount = results.filter(r=>r.success).length;
  const advantage = successCount > results.length/2;
  state.flags.swampAdvantage = advantage;
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="scroll-card">
        <div class="story-text">
          <p>${advantage
            ? 'Gemeinsam findet ihr einen guten Weg durch den Sumpf. Ihr seid vorsichtig und leise – das wird euch gleich zugutekommen.'
            : 'Der Weg durch den Sumpf war mühsam und laut. Ihr seid etwas erschöpft, als ihr endlich festeren Boden erreicht.'}</p>
        </div>
      </div>
      <div class="btn-row"><button class="btn gold" id="btn-next">Weiter durch den Sumpf</button></div>
    </div>
  `;
  wireHomeButton();
  document.getElementById('btn-next').addEventListener('click', ()=>{ state.scene='bugs_intro'; render(); });
}

function renderBugsIntro(){
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="scroll-card">
        <div class="story-text">
          <p>Während ihr euch durch den Sumpf bewegt, hört ihr überall um euch herum ein Rascheln und Zirpen.</p>
          <p><b>Plötzlich tauchen riesige Insekten auf!</b></p>
        </div>
      </div>
      <div class="btn-row"><button class="btn blood" id="btn-fight">Zum Kampf!</button></div>
    </div>
  `;
  wireHomeButton();
  document.getElementById('btn-fight').addEventListener('click', ()=>{
    let count = 4;
    if(state.flags.fewerPlayers) count -= 1;
    if(state.flags.swampAdvantage) count -= 1;
    count = clampNum(count, 2, 4);
    initCombat('spider', count, 'assets/maps/map_act1_grid.jpg');
  });
}

/* ============================================================
   KAMPF-ENGINE
   ============================================================ */
function wait(ms){ return new Promise(res=>setTimeout(res, ms)); }

function initCombat(monsterKey, count, mapImg){
  const m = MONSTERS[monsterKey];
  const enemies = [];
  for(let i=0;i<count;i++){
    enemies.push({
      uid: uid(), monsterId: monsterKey,
      name: count>1 ? `${m.name} ${i+1}` : m.name,
      token: m.token, maxHits: m.maxHits, hitsTaken:0, ruestung:m.ruestung,
      stats:{...m.stats}, abilities:m.abilities,
      usedToday:{ spezial:0, ultimate:0 }, fled:false, atkDebuff:0
    });
  }
  state.combat = {
    mapImg, enemies, log:[], round:1, turnIndex:0, order:[],
    positions:{}, pendingAbility:null, locked:false
  };
  layoutPositions();
  rollInitiative();
  addLog('⚔️ Der Kampf beginnt! Die Initiative wird gewürfelt …');
  state.scene = 'combat';
  processTurnLoop();
}

function layoutPositions(){
  const pos = {};
  state.players.forEach((p,i)=>{
    pos[p.id] = { x: 10 + (i%2)*11, y: 16 + Math.floor(i/2)*24 };
  });
  state.combat.enemies.forEach((e,i)=>{
    pos[e.uid] = { x: 66 + (i%2)*13, y: 14 + Math.floor(i/2)*24 };
  });
  state.combat.positions = pos;
}

function rollInitiative(){
  const combatants = [];
  state.players.forEach(p=> combatants.push({type:'pc', id:p.id, init: rollD20()+p.stats.spd+Math.random()*0.01}));
  state.combat.enemies.forEach(e=> combatants.push({type:'enemy', id:e.uid, init: rollD20()+e.stats.spd+Math.random()*0.01}));
  combatants.sort((a,b)=> b.init - a.init);
  state.combat.order = combatants;
  state.combat.turnIndex = 0;
}

function currentCombatant(){
  const order = state.combat.order;
  if(!order.length) return null;
  return order[state.combat.turnIndex % order.length];
}
function addLog(text, cls){
  state.combat.log.push({text, cls:cls||''});
  if(state.combat.log.length>50) state.combat.log.shift();
}
function renderLogEntries(){
  return state.combat.log.slice(-30).map(e=>`<div class="entry ${e.cls}">${e.text}</div>`).join('');
}
function getLivingEnemies(){ return state.combat.enemies.filter(e=>!e.fled && e.hitsTaken < e.maxHits); }
function getLivingPlayers(){ return state.players.filter(p=>p.hearts>0); }
function effectiveMaxUses(ability){ if(!ability.maxUses) return Infinity; return state.flags.fewerPlayers ? ability.maxUses*2 : ability.maxUses; }

function advanceIndexOnly(){
  state.combat.turnIndex++;
  if(state.combat.turnIndex >= state.combat.order.length){
    state.combat.turnIndex = 0;
    state.combat.round++;
    if(getLivingPlayers().length===0){
      state.players.forEach(p=>{ p.hearts = Math.ceil(p.maxHearts/2); p.ko=false; });
      addLog('🌿 Erschöpft, aber entschlossen rappelt sich die ganze Gruppe wieder auf.');
    }
  }
}

function checkCombatEnd(){
  if(getLivingEnemies().length===0){
    render();
    setTimeout(()=>{ state.scene='reward'; render(); }, 1300);
    return true;
  }
  return false;
}

async function processTurnLoop(){
  while(true){
    if(checkCombatEnd()) return;
    const cur = currentCombatant();
    if(!cur) return;
    if(cur.type==='pc'){
      const p = state.players.find(pl=>pl.id===cur.id);
      if(!p || p.hearts<=0){ advanceIndexOnly(); continue; }
      state.combat.locked = false;
      render();
      return; // warten auf Spieler-Eingabe
    } else {
      const e = state.combat.enemies.find(en=>en.uid===cur.id);
      if(!e || e.fled || e.hitsTaken>=e.maxHits){ advanceIndexOnly(); continue; }
      render();
      await wait(600);
      await enemyTurn(e);
      render();
      await wait(500);
      advanceIndexOnly();
    }
  }
}

function statVal(entity, statKey){ return entity.stats[statKey]; }

async function showDiceOverlay(finalRoll){
  const mapArea = document.getElementById('map-area') || app;
  const overlay = document.createElement('div');
  overlay.className='dice-overlay';
  overlay.innerHTML = `<div class="d20">${finalRoll}</div>`;
  mapArea.appendChild(overlay);
  await wait(700);
  overlay.remove();
}

function applyDamage(target, dmg, isPlayerAttack){
  if(isPlayerAttack){
    target.hitsTaken = Math.min(target.maxHits, target.hitsTaken+dmg);
    if(target.hitsTaken>=target.maxHits && !target.fled){
      target.fled = true;
      addLog(`🏃 <b>${target.name}</b> ist besiegt und flieht ins Dickicht!`);
    }
  } else {
    target.hearts = Math.max(0, target.hearts-dmg);
    if(target.hearts<=0 && !target.ko){
      target.ko = true;
      addLog(`😵 <b>${target.name}</b> hat alle Herzen verloren und muss sich ausruhen.`);
    }
  }
}

async function resolveAbility(casterType, caster, ability, chosenTargetIds){
  const isPlayerAttack = casterType==='pc';
  const roll = rollD20();
  const crit = roll===20;
  const debuff = casterType==='enemy' ? (caster.atkDebuff||0) : 0;
  const total = roll + statVal(caster, ability.stat) - debuff;

  await showDiceOverlay(roll);

  let targets = [];
  if(ability.targeting==='single' || ability.targeting==='mainPlusSplash'){
    targets = chosenTargetIds;
  } else if(ability.targeting==='multi3'){
    const pool = isPlayerAttack ? getLivingEnemies().map(e=>e.uid) : getLivingPlayers().map(p=>p.id);
    targets = shuffle(pool).slice(0,3);
  } else if(ability.targeting==='all'){
    targets = isPlayerAttack ? getLivingEnemies().map(e=>e.uid) : getLivingPlayers().map(p=>p.id);
  }

  addLog(`<b>${caster.name}</b> setzt <b>${ability.name}</b> ein — 🎲 ${roll}${crit?' (Perfekter Treffer!)':''} + ${STAT_LABEL[ability.stat]} = <b>${total}</b>`, crit?'crit':'');

  for(const tid of targets){
    const target = isPlayerAttack ? state.combat.enemies.find(e=>e.uid===tid) : state.players.find(p=>p.id===tid);
    if(!target) continue;
    const defense = isPlayerAttack ? target.ruestung : 15;
    const hit = total >= defense;
    if(hit){
      const dmg = crit ? Math.max(ability.hits,3) : ability.hits;
      applyDamage(target, dmg, isPlayerAttack);
      addLog(`💥 <b>${target.name}</b> wird getroffen (${dmg} ${isPlayerAttack?'Treffer':'Herz(en)'}).`, 'hit');
    } else {
      addLog(`💨 <b>${target.name}</b> weicht aus — kein Treffer.`, 'miss');
    }
  }

  if(ability.targeting==='mainPlusSplash' && targets.length){
    const mainId = targets[0];
    const mainTarget = isPlayerAttack ? state.combat.enemies.find(e=>e.uid===mainId) : state.players.find(p=>p.id===mainId);
    const mainHit = mainTarget && total >= (isPlayerAttack? mainTarget.ruestung : 15);
    if(mainHit){
      const pool = (isPlayerAttack? getLivingEnemies() : getLivingPlayers()).filter(x=> (isPlayerAttack? x.uid : x.id) !== mainId);
      const splashTargets = shuffle(pool).slice(0,2);
      splashTargets.forEach(t=>{
        const dmg = crit ? Math.max(ability.splashHits,3) : ability.splashHits;
        applyDamage(t, dmg, isPlayerAttack);
        addLog(`💥 Auch <b>${t.name}</b> bekommt ${dmg} ab!`, 'hit');
      });
    }
  }
}

async function enemyTurn(enemy){
  const ab = enemy.abilities;
  let chosen = ab.haupt, tier = null;
  if(ab.ultimate && enemy.usedToday.ultimate < (ab.ultimate.maxUses||1) && Math.random()<0.45){ chosen=ab.ultimate; tier='ultimate'; }
  else if(ab.spezial && enemy.usedToday.spezial < (ab.spezial.maxUses||3) && Math.random()<0.4){ chosen=ab.spezial; tier='spezial'; }
  if(tier) enemy.usedToday[tier]++;

  const living = getLivingPlayers();
  if(!living.length) return;
  let targets = [];
  if(chosen.targeting==='single') targets = [pickRandom(living).id];
  else if(chosen.targeting==='multi3') targets = shuffle(living).slice(0,3).map(p=>p.id);
  else if(chosen.targeting==='all') targets = living.map(p=>p.id);

  await resolveAbility('enemy', enemy, chosen, targets);
}

function triggerAbility(p, ability, tier){
  if(state.combat.locked || state.combat.pendingAbility) return;
  if(ability.targeting==='single' || ability.targeting==='mainPlusSplash'){
    state.combat.pendingAbility = { ability, casterId:p.id, tier };
    render();
    return;
  }
  performPlayerAbility(p, ability, [], tier);
}

async function performPlayerAbility(caster, ability, chosenTargetIds, tier){
  if(state.combat.locked) return;
  state.combat.locked = true;
  if(tier) caster.uses[tier]++;
  await resolveAbility('pc', caster, ability, chosenTargetIds);
  render();
  await wait(500);
  advanceIndexOnly();
  processTurnLoop();
}

function useRegenstab(p){
  if(state.combat.locked) return;
  state.combat.locked = true;
  state.flags.regenstabUsedToday = true;
  state.combat.enemies.forEach(e=>{ if(!e.fled) e.atkDebuff = (e.atkDebuff||0)+3; });
  addLog(`🌧️ <b>${p.name}</b> schwingt den Regenstab. Eine dunkle Wolke zieht auf — der Boden wird rutschig, die Gegner treffen schwerer!`);
  render();
  setTimeout(()=>{ advanceIndexOnly(); processTurnLoop(); }, 900);
}

function usePotion(p){
  if(state.combat.locked) return;
  state.combat.locked = true;
  p.items.heiltrank--;
  const before = p.hearts;
  p.hearts = Math.min(p.maxHearts, p.hearts+2);
  addLog(`🧪 <b>${p.name}</b> trinkt einen Heiltrank und heilt ${p.hearts-before} Herz(en).`);
  render();
  setTimeout(()=>{ advanceIndexOnly(); processTurnLoop(); }, 700);
}

function wakeAlly(p, allyId){
  if(state.combat.locked) return;
  state.combat.locked = true;
  const ally = state.players.find(pl=>pl.id===allyId);
  ally.hearts = Math.ceil(ally.maxHearts/2);
  ally.ko = false;
  addLog(`🌿 <b>${p.name}</b> weckt <b>${ally.name}</b> wieder auf.`);
  render();
  setTimeout(()=>{ advanceIndexOnly(); processTurnLoop(); }, 700);
}

function tokenHtml(entity, kind, cur, pos){
  const isPc = kind==='pc';
  const idAttr = isPc ? entity.id : entity.uid;
  const dead = isPc ? false : (entity.fled || entity.hitsTaken>=entity.maxHits);
  const ko = isPc ? entity.hearts<=0 : false;
  const acting = cur && ((cur.type==='pc'&&isPc&&cur.id===entity.id) || (cur.type==='enemy'&&!isPc&&cur.uid===entity.id));
  const targetable = !isPc && !!state.combat.pendingAbility && !dead;
  let inner = '';
  if(isPc){
    inner = `<div class="hearts-row">${heartsMarkup(entity.hearts, entity.maxHearts)}</div>`;
  } else {
    let pips=''; for(let i=0;i<entity.maxHits;i++){ pips += `<span class="hit-pip ${i<entity.hitsTaken?'filled':''}"></span>`; }
    inner = `<div class="hit-pips">${pips}</div>`;
  }
  return `<div class="token ${isPc?'pc':'enemy'} ${acting?'acting':''} ${ko?'ko':''} ${dead?'dead':''} ${targetable?'targetable':''}"
    data-id="${idAttr}" data-kind="${isPc?'pc':'enemy'}"
    style="width:72px;height:72px;background-image:url('${entity.token}');position:absolute;left:${pos.x}%;top:${pos.y}%;">
    ${inner}<div class="token-label">${escapeHtml(entity.name)}</div>
  </div>`;
}

function wireTokenDrag(){
  const mapArea = document.getElementById('map-area');
  if(!mapArea) return;
  document.querySelectorAll('.token').forEach(tok=>{
    let dragging=false, moved=false;
    tok.addEventListener('pointerdown', (e)=>{
      dragging = true; moved=false;
      try{ tok.setPointerCapture(e.pointerId); }catch(err){}
    });
    tok.addEventListener('pointermove', (e)=>{
      if(!dragging) return;
      moved = true;
      const r = mapArea.getBoundingClientRect();
      let x = ((e.clientX - r.left)/r.width)*100;
      let y = ((e.clientY - r.top)/r.height)*100;
      x = clampNum(x,2,92); y = clampNum(y,4,86);
      tok.style.left = x+'%'; tok.style.top = y+'%';
    });
    tok.addEventListener('pointerup', ()=>{
      if(!dragging) return;
      dragging = false;
      if(moved){
        const id = tok.dataset.id;
        state.combat.positions[id] = { x: parseFloat(tok.style.left), y: parseFloat(tok.style.top) };
      }
    });
  });
}

function wireTargetClicks(){
  document.querySelectorAll('.token.enemy').forEach(tok=>{
    tok.addEventListener('click', ()=>{
      if(!state.combat.pendingAbility) return;
      const enemy = state.combat.enemies.find(e=>e.uid===tok.dataset.id);
      if(!enemy || enemy.fled || enemy.hitsTaken>=enemy.maxHits) return;
      const {ability, casterId, tier} = state.combat.pendingAbility;
      state.combat.pendingAbility = null;
      const caster = state.players.find(p=>p.id===casterId);
      performPlayerAbility(caster, ability, [enemy.uid], tier);
    });
  });
}

function renderCombat(){
  const c = state.combat;
  const cur = currentCombatant();
  const currentPlayer = (cur && cur.type==='pc') ? state.players.find(p=>p.id===cur.id) : null;
  const isPlayerTurn = !!(currentPlayer && currentPlayer.hearts>0);

  const turnName = cur ? (cur.type==='pc' ? (state.players.find(p=>p.id===cur.id)||{}).name : (c.enemies.find(e=>e.uid===cur.id)||{}).name) : '';

  const tokensHtml = [
    ...state.players.map(p=> tokenHtml(p,'pc',cur,c.positions[p.id]||{x:10,y:10})),
    ...c.enemies.map(e=> tokenHtml(e,'enemy',cur,c.positions[e.uid]||{x:70,y:10}))
  ].join('');

  app.innerHTML = `
    <div class="combat-wrap">
      <div class="map-area" id="map-area">
        <img class="map-img" src="${c.mapImg}" alt="Kampfkarte">
        ${homeButton()}
        <div class="turn-banner">Runde ${c.round} — ${escapeHtml(turnName||'')} ist dran</div>
        ${tokensHtml}
      </div>
      <div class="action-panel" id="action-panel"></div>
    </div>
  `;
  wireHomeButton();
  wireTokenDrag();
  wireTargetClicks();
  renderActionPanel(isPlayerTurn, currentPlayer);
}

function renderActionPanel(isPlayerTurn, p){
  const panel = document.getElementById('action-panel');
  if(state.combat.pendingAbility){
    panel.innerHTML = `
      <div class="ability-row">
        <div class="ability-btn" style="flex:none;"><span class="a-name">🎯 Wählt ein Ziel</span><span class="a-meta">Tippt auf einen leuchtenden Gegner auf der Karte.</span></div>
        <button class="btn ghost small" id="btn-cancel-target">Abbrechen</button>
      </div>
      <div class="log-feed">${renderLogEntries()}</div>`;
    document.getElementById('btn-cancel-target').addEventListener('click', ()=>{ state.combat.pendingAbility=null; render(); });
    scrollLogToBottom();
    return;
  }
  if(!isPlayerTurn || state.combat.locked){
    panel.innerHTML = `
      <div class="ability-row"><div class="ability-btn" style="flex:none;"><span class="a-name">⏳ Der Gegner ist am Zug …</span></div></div>
      <div class="log-feed">${renderLogEntries()}</div>`;
    scrollLogToBottom();
    return;
  }

  const arche = ARCHETYPES[p.archetypeId];
  const ab = arche.abilities;
  const spezialLeft = effectiveMaxUses(ab.spezial) - p.uses.spezial;
  const ultimateLeft = effectiveMaxUses(ab.ultimate) - p.uses.ultimate;
  const koAllies = state.players.filter(pl=>pl.hearts<=0 && pl.id!==p.id);

  panel.innerHTML = `
    <div class="ability-row">
      <button class="ability-btn" id="ab-haupt">
        <span class="a-name">⚔️ ${ab.haupt.name}</span>
        <span class="a-meta">${ab.haupt.desc}</span>
      </button>
      <button class="ability-btn" id="ab-spezial" ${spezialLeft<=0?'disabled':''}>
        <span class="a-name">✨ ${ab.spezial.name} (${Math.max(spezialLeft,0)}×)</span>
        <span class="a-meta">${ab.spezial.desc}</span>
      </button>
      <button class="ability-btn" id="ab-ultimate" ${ultimateLeft<=0?'disabled':''}>
        <span class="a-name">🌟 ${ab.ultimate.name} (${Math.max(ultimateLeft,0)}×)</span>
        <span class="a-meta">${ab.ultimate.desc}</span>
      </button>
      ${state.flags.regenstabUnlocked && !state.flags.regenstabUsedToday ? `
      <button class="ability-btn item-btn" id="ab-regenstab">
        <span class="a-name">🌧️ Regenstab (1×)</span>
        <span class="a-meta">Boden wird rutschig — Gegner treffen schwerer.</span>
      </button>` : ''}
      ${p.items.heiltrank>0 ? `
      <button class="ability-btn item-btn" id="ab-potion">
        <span class="a-name">🧪 Heiltrank (${p.items.heiltrank}×)</span>
        <span class="a-meta">Heilt 2 Herzen.</span>
      </button>` : ''}
      ${koAllies.map(a=>`
      <button class="ability-btn item-btn" data-wake="${a.id}">
        <span class="a-name">🌿 ${escapeHtml(a.name)} wecken</span>
        <span class="a-meta">Weckt einen bewusstlosen Helden auf.</span>
      </button>`).join('')}
    </div>
    <div class="log-feed">${renderLogEntries()}</div>
  `;
  document.getElementById('ab-haupt').addEventListener('click', ()=> triggerAbility(p, ab.haupt, null));
  const sp = document.getElementById('ab-spezial'); if(sp) sp.addEventListener('click', ()=> triggerAbility(p, ab.spezial, 'spezial'));
  const ul = document.getElementById('ab-ultimate'); if(ul) ul.addEventListener('click', ()=> triggerAbility(p, ab.ultimate, 'ultimate'));
  const rg = document.getElementById('ab-regenstab'); if(rg) rg.addEventListener('click', ()=> useRegenstab(p));
  const pot = document.getElementById('ab-potion'); if(pot) pot.addEventListener('click', ()=> usePotion(p));
  panel.querySelectorAll('[data-wake]').forEach(btn=> btn.addEventListener('click', ()=> wakeAlly(p, btn.dataset.wake)));
  scrollLogToBottom();
}

function scrollLogToBottom(){
  const feed = document.querySelector('.log-feed');
  if(feed) feed.scrollTop = feed.scrollHeight;
}

/* ============================================================
   BELOHNUNG & AKT-ENDE
   ============================================================ */
function renderReward(){
  if(!state.temp.potionsGiven){
    state.players.forEach(p=> p.items.heiltrank = (p.items.heiltrank||0)+1);
    state.temp.potionsGiven = true;
  }
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="scroll-card">
        <div class="story-text">
          <p>Nachdem die letzten Riesenspinnen geflohen sind, entdeckt ihr in einem hohlen Baum ein kleines verstecktes Lager: mehrere Fläschchen mit einer sanft leuchtenden Flüssigkeit.</p>
          <p><b>Jeder Held findet einen Heiltrank!</b> Er heilt 2 Herzen und kann jederzeit eingesetzt werden.</p>
        </div>
      </div>
      <div class="btn-row"><button class="btn gold" id="btn-next">Weiter durch den Sumpf</button></div>
    </div>
  `;
  wireHomeButton();
  document.getElementById('btn-next').addEventListener('click', ()=>{ state.scene='act_end'; render(); });
}

function renderActEnd(){
  state.actComplete = true;
  app.innerHTML = `
    <div class="screen bg-swamp">
      ${homeButton()}
      <div class="title-block">
        <div class="eyebrow">Akt 1 — geschafft!</div>
        <h1>Die Spinnen sind besiegt</h1>
      </div>
      <div class="scroll-card">
        <div class="story-text">
          <p>Ihr habt euch tapfer durch den ersten Teil des Stinkenden Sumpfes gekämpft. Bald hört ihr Stimmen zwischen den Bäumen … doch das ist eine Geschichte für ein andermal.</p>
          <p><i>Akt 2 (die Goblins &amp; Bob der Troll) und Akt 3 (das Goblin-Lager) folgen in Kürze!</i></p>
        </div>
      </div>
      <div class="btn-row"><button class="btn gold" id="btn-menu">Zurück zum Hauptmenü</button></div>
    </div>
  `;
  wireHomeButton();
  document.getElementById('btn-menu').addEventListener('click', ()=>{ clearSave(); state=freshState(); render(); });
}

/* ============================================================
   BOOT
   ============================================================ */
state = loadState() || freshState();
render();
