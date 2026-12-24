// DOPPEL — Phase 1 prototype.
// One screen at a time, phone first. No router library, no framework.

import { QUESTIONS, BY_ID, TELLS } from './questions.js';
import * as S from './store.js';
import { twinAnswer, similarity, buildContext } from './twin.js';
import { makeT, LEVEL_NAMES } from './i18n.js';
import { field, sigil } from './viz.js';
import { buildRound, roundLink, verdictLink, readHash, realFirst } from './share.js';
import { escapeHtml } from './util.js';

const app = document.getElementById('app');
let t = makeT(S.get().lang);
let fieldViz = null;
let nav = { screen: 'home', data: {} };

const h = (strings, ...vals) => strings.reduce((a, s, i) => a + s + (vals[i] ?? ''), '');
const $ = (sel) => app.querySelector(sel);
const $$ = (sel) => [...app.querySelectorAll(sel)];
const on = (sel, ev, fn) => $$(sel).forEach(el => el.addEventListener(ev, fn));

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1900);
}

function go(screen, data = {}) {
  nav = { screen, data };
  if (fieldViz) { fieldViz.stop(); fieldViz = null; }
  render();
  window.scrollTo(0, 0);
}

function brand(right = '') {
  return h`<div class="brand">
    <canvas id="mark" width="26" height="26"></canvas>
    <b>Doppel</b>
    <span class="ver">${right || 'preview'}</span>
  </div>`;
}

function steps(active) {
  const s = ['teach', 'correct', 'test'];
  return h`<div class="steps">${s.map((k, i) => {
    const cls = i === active ? 'on' : (i < active ? 'done' : '');
    return `<span class="${cls}">${i + 1}. ${t('step_' + k)}</span>`;
  }).join('')}</div>`;
}

function paintMark() {
  const c = $('#mark');
  if (c) sigil(c, S.get().id || 'doppel', similarity(S.get()));
}

// ---------------------------------------------------------------- screens

function gate() {
  const s = S.get();
  app.innerHTML = h`
    ${brand()}
    <div class="field-wrap"><canvas id="field"></canvas></div>
    <h1>Doppel</h1>
    <p>${t('tagline')}</p>
    <div class="card tight">
      <ul class="list">
        <li>${t('gate_1')}</li>
        <li>${t('gate_2')}</li>
        <li>${t('gate_3')}</li>
      </ul>
    </div>
    <label class="card tight row" style="align-items:flex-start;gap:12px">
      <input type="checkbox" id="age" style="width:22px;height:22px;margin-top:2px;accent-color:#7df9d0">
      <span class="small" style="color:var(--text)">${t('gate_age')}</span>
    </label>
    <div class="spacer"></div>
    <button class="btn primary" id="start" disabled>${t('gate_start')}</button>
    <div class="row" style="justify-content:center;gap:18px">
      <button class="linkbtn" id="lang">${s.lang === 'nl' ? 'English' : 'Nederlands'}</button>
      <button class="linkbtn" id="priv">${t('gate_privacy')}</button>
    </div>`;
  paintMark();
  fieldViz = field($('#field'), { similarity: 0.12, seed: s.id, count: 80 });
  $('#age').addEventListener('change', e => { $('#start').disabled = !e.target.checked; });
  $('#start').addEventListener('click', () => {
    S.save(st => { st.consent = { adult: true, aiDisclosed: true, at: Date.now() }; st.seenIntro = true; });
    go('name');
  });
  $('#lang').addEventListener('click', toggleLang);
  $('#priv').addEventListener('click', () => go('privacy'));
}

function toggleLang() {
  S.save(st => { st.lang = st.lang === 'nl' ? 'en' : 'nl'; });
  t = makeT(S.get().lang);
  render();
}

function nameScreen() {
  const s = S.get();
  app.innerHTML = h`
    ${brand()}
    <h2>${t('name_title')}</h2>
    <p class="small">${t('name_hint')}</p>
    <input type="text" id="nm" maxlength="16" autocomplete="off" placeholder="${t('name_ph')}" value="${escapeHtml(s.name)}">
    <div class="spacer"></div>
    <button class="btn primary" id="go" ${s.name ? '' : 'disabled'}>${t('next')}</button>`;
  const input = $('#nm');
  input.addEventListener('input', () => { $('#go').disabled = input.value.trim().length < 2; });
  $('#go').addEventListener('click', () => {
    S.save(st => { st.name = input.value.trim().slice(0, 16); });
    go(S.get().answers.length < 5 ? 'onboard' : 'home');
  });
}

function nextUnanswered(s) {
  const done = new Set(s.answers.map(a => a.qid));
  return QUESTIONS.find(q => !done.has(q.id)) || QUESTIONS[s.answers.length % QUESTIONS.length];
}

function askScreen({ q, index, total, title, sub, onSave, holdout, stepIdx }) {
  const s = S.get();
  app.innerHTML = h`
    ${brand()}
    ${stepIdx != null ? steps(stepIdx) : ''}
    ${total ? `<div class="stepper">${Array.from({ length: total }, (_, i) =>
      `<div class="${i < index ? 'done' : (i === index ? 'on' : '')}"></div>`).join('')}</div>` : ''}
    <div class="row" style="align-items:center;justify-content:space-between">
      <span class="label">${title}${total ? ' · ' + t('q_of', { a: index + 1, b: total }) : ''}</span>
      ${holdout ? `<span class="badge hold">${t('teach_holdout_short')}</span>` : ''}
    </div>
    <h2 style="margin-top:10px">${escapeHtml(q[s.lang].q)}</h2>
    ${sub ? `<p class="small">${sub}</p>` : ''}
    ${holdout ? `<p class="small" style="color:var(--warn)">${t('teach_holdout')}</p>` : ''}
    <textarea id="ans" placeholder="${t('answer_ph')}" autocapitalize="sentences"></textarea>
    <div class="spacer"></div>
    <button class="btn primary" id="save" disabled>${t('next')}</button>`;
  paintMark();
  const ta = $('#ans');
  ta.addEventListener('input', () => { $('#save').disabled = ta.value.trim().length < 2; });
  $('#save').addEventListener('click', () => onSave(ta.value.trim()));
  setTimeout(() => ta.focus(), 120);
}

function onboard() {
  const s = S.get();
  const q = nextUnanswered(s);
  const holdout = S.isHoldout(s);
  askScreen({
    q, index: s.answers.length, total: 5,
    title: t('onboard_title'), sub: t('onboard_sub'), holdout,
    onSave: (text) => {
      S.save(st => { st.answers.push({ qid: q.id, text, at: Date.now(), trainable: !holdout }); });
      if (S.get().answers.length >= 5) { S.save(st => { st.lessons = Math.max(st.lessons, 1); }); go('home'); }
      else go('onboard');
    }
  });
}

function home() {
  const s = S.get();
  const fr = S.foolRate(s);
  const lv = S.level(s);
  const names = LEVEL_NAMES[s.lang];
  const sim = similarity(s);
  const rateTxt = (fr.n >= S.MIN_GUESSES && fr.rate != null)
    ? Math.round(fr.rate * 100) + '%'
    : '—';
  app.innerHTML = h`
    ${brand(s.name ? escapeHtml(s.name) : '')}
    <div class="field-wrap">
      <canvas id="field"></canvas>
    </div>
    <div class="tiles">
      <div class="tile">
        <div class="label">${t('home_foolrate')}</div>
        <div class="v num ${fr.n >= S.MIN_GUESSES ? 'you' : 'dim'}">${rateTxt}</div>
        <div class="sub">${fr.n >= S.MIN_GUESSES ? fr.fooled + '/' + fr.n : t('home_locked', { n: S.MIN_GUESSES - fr.n })}</div>
      </div>
      <div class="tile">
        <div class="label">${t('home_level')}</div>
        <div class="v" style="font-size:19px;line-height:1.5">${names[lv.current.id]}</div>
        <div class="sub">${lv.next ? t('home_nextlevel', { level: names[lv.next.id], n: lv.next.minGuesses }) : '—'}</div>
      </div>
      <div class="tile">
        <div class="label">${t('home_lessons')}</div>
        <div class="v num">${s.lessons}</div>
        <div class="sub">${t('home_sub', { a: s.answers.length, b: s.corrections.length })}</div>
      </div>
      <div class="tile">
        <div class="label">${t('home_guesses')}</div>
        <div class="v num">${fr.n}</div>
        <div class="sub">${t('home_tells', { n: (s.tells || []).length })}</div>
      </div>
    </div>
    <button class="btn primary" id="loop">${S.loopDoneToday(s) ? t('home_cta_done') : t('home_cta')}</button>
    <div class="row" style="margin-top:10px">
      <button class="btn sm grow" id="share">${t('home_share')}</button>
      <button class="btn sm grow" id="check">${t('home_check')}</button>
    </div>
    <div class="card tight" style="margin-top:14px">
      <div class="label">${t('couples_title')}</div>
      <p class="small" style="margin:6px 0 10px">${t('couples_sub')}</p>
      <button class="btn sm" id="couples">${t('couples_cta')}</button>
    </div>
    <div class="row" style="justify-content:center"><button class="linkbtn" id="set">${t('home_settings')}</button></div>`;
  paintMark();
  fieldViz = field($('#field'), { similarity: sim, seed: s.id, count: 100 });
  $('#loop').addEventListener('click', () => go('teach'));
  $('#share').addEventListener('click', () => go('share'));
  $('#check').addEventListener('click', () => go('check'));
  $('#couples').addEventListener('click', () => go('couples'));
  $('#set').addEventListener('click', () => go('settings'));
}

function teach() {
  const s = S.get();
  const q = nextUnanswered(s);
  const holdout = S.isHoldout(s);
  askScreen({
    q, title: t('teach_title'), holdout, stepIdx: 0,
    onSave: (text) => {
      S.save(st => { st.answers.push({ qid: q.id, text, at: Date.now(), trainable: !holdout }); });
      go('correct');
    }
  });
}

// Two fresh twin answers to judge.
function correctScreen() {
  const s = S.get();
  let pair = nav.data.pair;
  if (!pair) {
    const answered = new Set(s.answers.map(a => a.qid));
    const fresh = QUESTIONS.filter(q => !answered.has(q.id));
    const chosen = (fresh.length >= 2 ? fresh : QUESTIONS).slice(0, 2);
    pair = chosen.map(q => ({ qid: q.id, text: twinAnswer(s, q.id, 'c' + s.lessons).text }));
    nav.data.pair = pair;
    nav.data.verdicts = {};
  }
  const verdicts = nav.data.verdicts;
  const allJudged = pair.every(p => verdicts[p.qid]);
  app.innerHTML = h`
    ${brand()}
    ${steps(1)}
    <h2>${t('correct_title')}</h2>
    <p class="small">${t('correct_sub')}</p>
    ${pair.map((p, i) => {
      const v = verdicts[p.qid];
      return h`<div class="card">
        <span class="qtext" style="margin-bottom:10px">${escapeHtml(BY_ID[p.qid][s.lang].q)}</span>
        <div class="answer ${v === 'me' ? 'sel-you' : (v === 'never' ? 'sel-twin' : '')}">${escapeHtml(p.text)}</div>
        <div class="row" style="margin-top:10px">
          <button class="btn sm grow ${v === 'me' ? 'primary' : ''}" data-me="${i}">${t('correct_me')}</button>
          <button class="btn sm grow" data-never="${i}">${t('correct_never')}</button>
        </div>
        ${v === 'never' ? h`<div style="margin-top:10px">
            <span class="label">${t('correct_rewrite')}</span>
            <textarea data-rw="${i}" style="min-height:84px;margin-top:8px" placeholder="${t('answer_ph')}">${escapeHtml(nav.data['rw' + i] || '')}</textarea>
            <p class="small" style="margin:6px 0 0">${t('correct_rewrite_hint')}</p>
          </div>` : ''}
        <details class="ctx">
          <summary class="label">${t('correct_why')}</summary>
          <pre>${escapeHtml(JSON.stringify(buildContext(s, p.qid), null, 1))}</pre>
        </details>
      </div>`;
    }).join('')}
    <button class="btn primary" id="next" ${allJudged ? '' : 'disabled'}>${t('next')}</button>`;
  paintMark();
  on('[data-me]', 'click', e => { verdicts[pair[+e.currentTarget.dataset.me].qid] = 'me'; render(); });
  on('[data-never]', 'click', e => { verdicts[pair[+e.currentTarget.dataset.never].qid] = 'never'; render(); });
  on('[data-rw]', 'input', e => { nav.data['rw' + e.target.dataset.rw] = e.target.value; });
  $('#next').addEventListener('click', () => {
    S.save(st => {
      pair.forEach((p, i) => {
        const rewrite = (nav.data['rw' + i] || '').trim();
        st.corrections.push({ qid: p.qid, twin: p.text, verdict: verdicts[p.qid], rewrite: rewrite || null, at: Date.now() });
        if (rewrite) st.answers.push({ qid: p.qid, text: rewrite, at: Date.now(), trainable: true });
      });
      st.lessons += 1;
      st.loopDay = S.todayKey();
    });
    go('share');
  });
}

function shareScreen() {
  const s = S.get();
  const round = nav.data.round || buildRound(s, 3);
  nav.data.round = round;
  if (!round) {
    app.innerHTML = h`${brand()}<h2>${t('share_title')}</h2><p>${t('empty_round')}</p>
      <button class="btn" id="home">${t('back')}</button>`;
    $('#home').addEventListener('click', () => go('home'));
    return;
  }
  const link = roundLink(round);
  const msg = s.lang === 'nl'
    ? `Welke ben ik echt? Eén antwoord is mijn AI-tweeling. ${link}`
    : `Which one is really me? One answer is my AI twin. ${link}`;
  app.innerHTML = h`
    ${brand()}
    ${steps(2)}
    <h2>${t('share_title')}</h2>
    <p class="small">${t('share_sub')}</p>
    <div class="card tight">
      ${round.i.map(it => h`<div style="margin-bottom:12px">
        <span class="label q">${escapeHtml(it.q)}</span>
        <div class="small num" style="color:#5b6472;word-break:break-word">${escapeHtml(it.r.slice(0, 40))}… / ${escapeHtml(it.t.slice(0, 40))}…</div>
      </div>`).join('')}
      <p class="small" style="margin:0">${t('share_note')}</p>
    </div>
    <a class="btn primary" id="wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${t('share_wa')}</a>
    <div class="row" style="margin-top:10px">
      <button class="btn sm grow" id="copy">${t('share_copy')}</button>
      <button class="btn sm grow" id="prev">${t('guess_a')}</button>
    </div>
    <div class="row" style="justify-content:center"><button class="linkbtn" id="home">${t('done')}</button></div>`;
  paintMark();
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(link); toast(t('share_copied')); }
    catch (e) { prompt(t('share_copy'), link); }
  });
  $('#prev').addEventListener('click', () => { location.hash = 'g=' + roundLink(round).split('#g=')[1]; });
  $('#home').addEventListener('click', () => go('home'));
}

// ------------------------------------------------- friend side (no account)

function guessFlow(round) {
  const g = nav.data.guess || (nav.data.guess = { i: 0, picks: [], tells: [], revealed: false });
  const lang = round.l === 'nl' ? 'nl' : 'en';
  const ft = makeT(lang);
  const item = round.i[g.i];

  if (g.i >= round.i.length) return guessDone(round, ft);

  const rf = realFirst(round.rid, item.k);
  const left = rf ? item.r : item.t;
  const right = rf ? item.t : item.r;
  const leftIsReal = rf;

  app.innerHTML = h`
    ${brand(escapeHtml(round.n))}
    <div class="stepper">${round.i.map((_, i) =>
      `<div class="${i < g.i ? 'done' : (i === g.i ? 'on' : '')}"></div>`).join('')}</div>
    <h2>${ft('guess_title', { name: escapeHtml(round.n) })}</h2>
    <p class="small">${ft('guess_sub')}</p>
    <div class="card tight"><span class="qtext">${escapeHtml(item.q)}</span></div>
    ${[['L', left, leftIsReal], ['R', right, !leftIsReal]].map(([side, text, isReal]) => h`
      <button class="answer ${g.revealed ? (isReal ? 'sel-you locked' : 'sel-twin locked') : ''}" data-pick="${side}">
        ${escapeHtml(text)}
        ${g.revealed ? h`<span class="who">
          <span class="badge ${isReal ? 'real' : 'ai'}">${isReal ? ft('reveal_real') : ft('reveal_which')}</span>
          ${g.lastPick === side ? `<span class="pick">${ft('picked')}</span>` : ''}
        </span>` : ''}
      </button>`).join('')}
    ${g.revealed ? h`<div class="card fade" style="margin-top:12px">
        <h3 style="margin:0">${g.lastRight ? ft('guess_reveal_right', { name: escapeHtml(round.n) }) : ft('guess_reveal_wrong')}</h3>
        <button class="btn primary sm" id="nx" style="margin-top:14px">${ft('next')}</button>
      </div>` : ''}`;
  paintMark();
  if (!g.revealed) {
    on('[data-pick]', 'click', e => {
      const pickedLeft = e.currentTarget.dataset.pick === 'L';
      const spotted = pickedLeft === leftIsReal;
      g.lastRight = spotted;
      g.lastPick = e.currentTarget.dataset.pick;
      g.picks.push({ k: item.k, twin: spotted ? 0 : 1 });
      g.revealed = true;
      render();
    });
  } else {
    $('#nx').addEventListener('click', () => { g.i += 1; g.revealed = false; render(); });
  }
}

function guessDone(round, ft) {
  const g = nav.data.guess;
  const fooled = g.picks.filter(p => p.twin).length;
  const right = g.picks.length - fooled;
  const v = { v: 1, rid: round.rid, p: g.picks.map(p => p.twin), t: g.tells, ls: round.ls || 0 };
  const link = verdictLink(v);
  const msg = (round.l === 'nl' ? 'Resultaat van je tweeling: ' : 'Your twin results: ') + link;
  app.innerHTML = h`
    ${brand(escapeHtml(round.n))}
    <h2 class="num">${right}/${g.picks.length}</h2>
    <p>${ft('guess_score', { a: right, b: g.picks.length })}</p>
    ${fooled ? h`
      <div class="card">
        <h3>${ft('tells_title')}</h3>
        <p class="small">${ft('tells_sub', { name: escapeHtml(round.n) })}</p>
        <div class="chips">${TELLS.map(x =>
          `<button class="chip ${g.tells.includes(x.id) ? 'on' : ''}" data-tell="${x.id}">${x[round.l === 'nl' ? 'nl' : 'en']}</button>`).join('')}</div>
      </div>` : ''}
    <a class="btn primary" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ft('verdict_send', { name: escapeHtml(round.n) })}</a>
    <p class="small center" style="margin-top:8px">${ft('verdict_sub')}</p>
    <div class="hr"></div>
    <button class="btn" id="mine">${ft('make_yours')}</button>`;
  paintMark();
  on('[data-tell]', 'click', e => {
    const id = e.currentTarget.dataset.tell;
    const i = g.tells.indexOf(id);
    if (i >= 0) g.tells.splice(i, 1);
    else if (g.tells.length < 2) g.tells.push(id);
    render();
  });
  $('#mine').addEventListener('click', () => {
    nav.data = {};
    location.hash = '';
    go(S.get().consent ? 'home' : 'gate');
  });
}

function verdictInbox(v) {
  const s = S.get();
  const already = s.guesses.some(x => x.rid === v.rid);
  const fooled = (v.p || []).filter(Boolean).length;
  app.innerHTML = h`
    ${brand()}
    <h2>${t('inbox_title')}</h2>
    <p>${t('inbox_body', { n: (v.p || []).length, f: fooled })}</p>
    ${(v.t || []).length ? h`<div class="card tight">
      <div class="label">${t('inbox_tells')}</div>
      <div class="chips" style="margin-top:8px">${(v.t || []).map(id => {
        const x = TELLS.find(y => y.id === id);
        return x ? `<span class="chip on">${x[s.lang]}</span>` : '';
      }).join('')}</div></div>` : ''}
    <div class="spacer"></div>
    <button class="btn primary" id="apply" ${already ? 'disabled' : ''}>${already ? t('done') : t('inbox_apply')}</button>`;
  paintMark();
  $('#apply').addEventListener('click', () => {
    S.save(st => {
      (v.p || []).forEach((twin, i) => st.guesses.push({
        rid: v.rid, i, choseTwin: !!twin, lessonsAt: v.ls || st.lessons, at: Date.now()
      }));
      (v.t || []).forEach(id => { if (TELLS.some(x => x.id === id)) st.tells.push(id); });
    });
    location.hash = '';
    go('home');
  });
}

// ------------------------------------------------------------ other screens

function checkScreen() {
  const s = S.get();
  const era = S.foolRateByEra(s);
  const holds = s.answers.filter(a => a.trainable === false).length;
  const cell = (label, f) => h`<div class="tile">
    <div class="label">${label}</div>
    <div class="v num ${f.n >= 5 ? '' : 'dim'}">${f.n >= 5 ? Math.round(f.rate * 100) + '%' : '—'}</div>
    <div class="sub">${f.n} ${t('home_guesses').toLowerCase()}</div>
  </div>`;
  app.innerHTML = h`
    ${brand()}
    <h2>${t('check_title')}</h2>
    <p class="small">${t('check_sub')}</p>
    <div class="tiles">${cell(t('check_early'), era.early)}${cell(t('check_late'), era.late)}</div>
    <div class="card tight">
      <div class="label">${t('check_holdouts', { n: holds })}</div>
      <div class="meter" style="margin-top:10px"><i style="width:${Math.round(similarity(s) * 100)}%"></i></div>
    </div>
    <div class="spacer"></div>
    <button class="btn" id="home">${t('back')}</button>`;
  paintMark();
  $('#home').addEventListener('click', () => go('home'));
}

function couples() {
  const s = S.get();
  const tapped = nav.data.tapped;
  app.innerHTML = h`
    ${brand()}
    <h2>${t('couples_title')}</h2>
    <p>${t('couples_sub')}</p>
    ${tapped ? h`<div class="card fade">
        <h3>${t('couples_soon_title')}</h3>
        <p class="small">${t('couples_soon')}</p>
        <div class="label">${t('couples_counted', { n: s.interest.couples })}</div>
      </div>` : h`<button class="btn primary" id="buy">${t('couples_cta')}</button>`}
    <div class="spacer"></div>
    <button class="btn ghost" id="home">${t('back')}</button>`;
  paintMark();
  if (!tapped) $('#buy').addEventListener('click', () => {
    S.save(st => { st.interest.couples = (st.interest.couples || 0) + 1; });
    nav.data.tapped = true; render();
  });
  $('#home').addEventListener('click', () => go('home'));
}

function privacy(backTo) {
  app.innerHTML = h`
    ${brand()}
    <h2>${t('set_privacy')}</h2>
    <p>${t('set_privacy_body')}</p>
    <div class="spacer"></div>
    <button class="btn" id="home">${t('back')}</button>`;
  paintMark();
  $('#home').addEventListener('click', () => go(backTo || (S.get().consent ? 'home' : 'gate')));
}

function settings() {
  const s = S.get();
  app.innerHTML = h`
    ${brand()}
    <h2>${t('set_title')}</h2>
    <div class="card tight">
      <div class="label">${t('set_lang')}</div>
      <div class="row" style="margin-top:10px">
        <button class="btn sm grow ${s.lang === 'nl' ? 'primary' : ''}" data-lang="nl">Nederlands</button>
        <button class="btn sm grow ${s.lang === 'en' ? 'primary' : ''}" data-lang="en">English</button>
      </div>
    </div>
    <div class="card tight">
      <div class="label">${t('set_name')}</div>
      <input type="text" id="nm" maxlength="16" style="margin-top:10px" value="${escapeHtml(s.name)}">
      <button class="btn sm" id="savename" style="margin-top:10px">${t('save')}</button>
    </div>
    <button class="btn ghost" id="priv">${t('set_privacy')}</button>
    <div class="hr"></div>
    ${nav.data.confirm ? h`<div class="card fade">
        <p class="small">${t('set_delete_confirm')}</p>
        <button class="btn danger" id="wipe">${t('set_delete_yes')}</button>
      </div>` : `<button class="btn danger" id="del">${t('set_delete')}</button>`}
    <div class="spacer"></div>
    <button class="btn ghost" id="home">${t('back')}</button>`;
  paintMark();
  on('[data-lang]', 'click', e => {
    S.save(st => { st.lang = e.currentTarget.dataset.lang; });
    t = makeT(S.get().lang); render();
  });
  $('#savename').addEventListener('click', () => {
    S.save(st => { st.name = $('#nm').value.trim().slice(0, 16); });
    toast(t('save'));
  });
  $('#priv').addEventListener('click', () => go('privacy'));
  if (nav.data.confirm) $('#wipe').addEventListener('click', () => {
    S.wipe(); t = makeT(S.get().lang); nav.data = {};
    toast(t('set_deleted')); go('gate');
  });
  else $('#del').addEventListener('click', () => { nav.data.confirm = true; render(); });
  $('#home').addEventListener('click', () => go('home'));
}

// ------------------------------------------------------------------ router

function render() {
  const hash = readHash();
  const s = S.get();
  if (hash && hash.kind === 'g' && hash.data && hash.data.i) return guessFlow(hash.data);
  if (hash && hash.kind === 'v' && hash.data) {
    if (!s.consent) return gate();
    return verdictInbox(hash.data);
  }
  if (nav.screen === 'privacy') return privacy();
  if (!s.consent) return gate();
  if (!s.name) return nameScreen();
  if (s.answers.length < 5) return onboard();
  switch (nav.screen) {
    case 'teach': return teach();
    case 'correct': return correctScreen();
    case 'share': return shareScreen();
    case 'check': return checkScreen();
    case 'couples': return couples();
    case 'settings': return settings();
    default: return home();
  }
}

window.addEventListener('hashchange', () => { nav.data = {}; render(); });
render();
