(() => {
"use strict";

let game = null;
let pendingNext = null;
let allowedOptions = null;
let busy = false;
let soundEnabled = true;
let audioContext = null;

const ladder = [
  100, 200, 300, 500, 1000,
  2000, 4000, 8000, 16000, 32000,
  64000, 125000, 250000, 500000, 1000000
];

const $ = id => document.getElementById(id);
const money = n => Number(n || 0).toLocaleString("en-US");

// نظام الأصوات
function tone(freq, duration, delay = 0, type = "sine") {
  if (!soundEnabled) return;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioContext) audioContext = new AudioCtx();
    if (audioContext.state === "suspended") audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    const start = audioContext.currentTime + delay;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, start);

    volume.gain.setValueAtTime(0.001, start);
    volume.gain.exponentialRampToValueAtTime(0.07, start + 0.025);
    volume.gain.exponentialRampToValueAtTime(0.001, start + duration);

    oscillator.connect(volume);
    volume.connect(audioContext.destination);

    oscillator.start(start);
    oscillator.stop(start + duration);
  } catch (e) {
    console.warn("Sound unavailable", e);
  }
}

function playSound(type) {
  if (!soundEnabled) return;

  if (type === "question") {
    tone(440, 0.18);
    tone(554, 0.22, 0.16);
  }

  if (type === "correct") {
    tone(523, 0.16);
    tone(659, 0.18, 0.13);
    tone(784, 0.3, 0.27);
  }

  if (type === "wrong") {
    tone(330, 0.3, 0, "triangle");
    tone(220, 0.5, 0.22, "triangle");
  }

  if (type === "win") {
    tone(523, 0.25);
    tone(659, 0.25, 0.2);
    tone(784, 0.25, 0.4);
    tone(1046, 0.7, 0.65);
  }

  if (type === "lifeline") {
    tone(660, 0.12);
    tone(880, 0.2, 0.12);
  }

  if (type === "click") {
    tone(600, 0.09);
  }

  if (type === "start") {
    tone(392, 0.2);
    tone(523, 0.2, 0.2);
    tone(659, 0.35, 0.4);
  }
}

function addStyles() {
  if ($("millionaireStyles")) return;

  const style = document.createElement("style");
  style.id = "millionaireStyles";

  style.textContent = `
  #millionaireStart{
    background:linear-gradient(135deg,#9a6b19,#e6bd55);
    color:#17121a;
    margin-top:15px
  }

  #millionaireOverlay{
    display:none;
    position:fixed;
    inset:0;
    background:#030611ee;
    z-index:1000;
    align-items:center;
    justify-content:center;
    padding:12px
  }

  #millionaireBox{
    width:100%;
    max-width:560px;
    max-height:94vh;
    overflow:auto;
    background:#111a2d;
    border:1px solid #bd963e;
    border-radius:18px;
    padding:18px;
    color:white
  }

  #millionaireBox h2{
    text-align:center;
    color:#f3ca69;
    margin:5px 0 14px
  }

  #mlSound{
    background:#344766;
    color:white;
    margin-bottom:12px;
    font-size:12px
  }

  .ml-top{
    display:flex;
    justify-content:space-between;
    gap:8px;
    flex-wrap:wrap;
    color:#f3ca69;
    font-size:13px;
    margin-bottom:12px
  }

  .ml-question{
    background:#1b2941;
    border:1px solid #405477;
    border-radius:13px;
    padding:18px;
    text-align:center;
    font-size:17px;
    line-height:1.9;
    margin:14px 0
  }

  .ml-option{
    background:#1c2b45;
    border:1px solid #465b7d;
    text-align:right;
    margin:7px 0
  }

  .ml-option.selected{
    border-color:#f3ca69;
    background:#493b20
  }

  .ml-option:disabled{
    opacity:.55
  }

  .ml-tools{
    display:grid;
    grid-template-columns:repeat(3,1fr);
    gap:7px
  }

  .ml-tools button{
    font-size:12px;
    padding:11px 5px;
    background:#344766
  }

  .ml-tools button:disabled{
    opacity:.35
  }

  .ml-ladder{
    display:grid;
    grid-template-columns:repeat(3,1fr);
    gap:5px;
    margin:15px 0
  }

  .ml-step{
    background:#1b2941;
    border-radius:7px;
    padding:7px 3px;
    text-align:center;
    font-size:11px;
    color:#c5d2e8
  }

  .ml-step.current{
    background:#8a641f;
    color:white;
    border:1px solid #f3ca69
  }

  .ml-step.safe{
    border:1px solid #4da77d
  }

  .ml-message{
    text-align:center;
    line-height:1.9;
    color:#f3ca69;
    margin:12px 0;
    font-size:14px
  }

  .ml-poll{
    display:flex;
    gap:7px;
    align-items:end;
    height:115px;
    margin:15px 0
  }

  .ml-poll div{
    flex:1;
    text-align:center;
    font-size:12px
  }

  .ml-poll i{
    display:block;
    background:#d6a83e;
    border-radius:6px 6px 0 0;
    min-height:4px;
    margin-bottom:5px
  }

  @media(max-width:380px){
    .ml-ladder{
      grid-template-columns:repeat(2,1fr)
    }
  }
  `;

  document.head.appendChild(style);
}

function createInterface() {
  addStyles();

  const panel = $("rwPage_arcade");
  const grid = $("rwArcadeGrid");

  if (!panel || !grid || $("millionaireStart")) return;

  const button = document.createElement("button");

  button.id = "millionaireStart";
  button.className = "rw-game-card";
  button.dataset.game = "millionaire";

  button.innerHTML = `
    <b>💰</b>
    <b>من سيربح المليون</b>
    <small>15 سؤالاً • جائزة تصل إلى 1000 نقطة</small>
  `;

  button.onclick = startGame;
  grid.appendChild(button);

  const overlay = document.createElement("div");
  overlay.id = "millionaireOverlay";
  const overlay = document.createElement("div");
  overlay.id = "millionaireOverlay";

  overlay.innerHTML = `
    <div id="millionaireBox">
      <h2>💰 من سيربح المليون؟</h2>
      <button id="mlSound">🔊 الصوت: يعمل</button>
      <div id="mlContent"></div>
      <button class="secondary" id="mlClose">إغلاق اللعبة</button>
    </div>
  `;

  document.body.appendChild(overlay);

  $("mlClose").onclick = closeGame;

  $("mlSound").onclick = () => {
    soundEnabled = !soundEnabled;

    $("mlSound").textContent = soundEnabled
      ? "🔊 الصوت: يعمل"
      : "🔇 الصوت: متوقف";

    if (soundEnabled) playSound("click");
  };
}

function show() {
  $("millionaireOverlay").style.display = "flex";
}

function hide() {
  $("millionaireOverlay").style.display = "none";
}

function renderLadder() {
  return ladder.map((points, index) => {
    const number = index + 1;
    const current = game && number === game.question_number;
    const safe = number === 5 || number === 10;

    return `
      <div class="ml-step ${current ? "current" : ""} ${safe ? "safe" : ""}">
        ${number}. ${money(points)}
      </div>
    `;
  }).reverse().join("");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  })[c]);
}

function renderQuestion(data) {
  game = data;
  pendingNext = null;
  allowedOptions = null;

  playSound("question");

  const options = Array.isArray(data.options)
    ? data.options
    : [];

  $("mlContent").innerHTML = `
    <div class="ml-top">
      <span>السؤال ${data.question_number} من 15</span>
      <span>الجائزة: ${money(data.question_points)} نقطة</span>
    </div>

    <div class="ml-top">
      <span>نقاط الأمان: ${money(data.guaranteed_points)}</span>
      <span>رصيد اللعبة: ${money(data.earned_points)}</span>
    </div>

    <div class="ml-question">
      ${escapeHTML(data.prompt)}
    </div>

    <div id="mlOptions"></div>
    <div class="ml-message" id="mlMessage"></div>
    <div class="ml-tools" id="mlTools"></div>
    <div class="ml-ladder">${renderLadder()}</div>
  `;

  renderOptions(options);
  renderTools();
}

function renderOptions(options) {
  const area = $("mlOptions");
  area.innerHTML = "";

  options.forEach((option, index) => {
    const btn = document.createElement("button");

    btn.className = "ml-option";
    btn.textContent =
      String.fromCharCode(65 + index) + " — " + option;

    btn.disabled =
      allowedOptions !== null &&
      !allowedOptions.includes(index);

    btn.onclick = () => answerQuestion(index);

    area.appendChild(btn);
  });
}

function renderTools() {
  if (!$("mlTools")) return;

  const used = game.used_lifelines || [];

  const tools = [
    ["fifty_fifty", "50:50"],
    ["audience", "رأي الجمهور"],
    ["skip", "تجاوز السؤال"]
  ];

  $("mlTools").innerHTML = "";

  tools.forEach(([key, label]) => {
    const btn = document.createElement("button");

    btn.textContent = label;
    btn.disabled = used.includes(key) || busy;
    btn.onclick = () => useLifeline(key);

    $("mlTools").appendChild(btn);
  });
}

async function startGame() {
  if (!currentSession) {
    alert("سجّل الدخول أولاً.");
    return;
  }

  if (!getMyPlayer()) {
    alert("انضم إلى غرفة أولاً.");
    return;
  }

  const button = $("millionaireStart");
  button.disabled = true;
  button.textContent = "جارٍ تجهيز اللعبة...";

  try {
    const { data, error } =
      await client.rpc("start_millionaire_game");

    if (error) throw error;

    renderQuestion(data);
    show();
    playSound("start");

  } catch (error) {
    alert(error.message || "تعذر بدء اللعبة.");
  } finally {
    button.disabled = false;
    button.innerHTML = '<b>💰</b><b>من سيربح المليون</b><small>15 سؤالاً • جائزة تصل إلى 1000 نقطة</small>';
}

async function answerQuestion(index) {
  if (busy || !game || game.status !== "active") return;

  busy = true;

  document.querySelectorAll(".ml-option")
    .forEach(b => b.disabled = true);

  renderTools();

  $("mlMessage").textContent =
    "جارٍ التحقق من إجابتك...";

  try {
    const { data, error } =
      await client.rpc("answer_millionaire_question", {
        p_session_id: game.session_id,
        p_selected_option: index
      });

    if (error) throw error;

    if (data.status === "active") {
      playSound("correct");

      $("mlMessage").textContent =
        "✅ إجابة صحيحة! " + (data.explanation || "");

      pendingNext = data.next_question;

      const next = document.createElement("button");
      next.textContent = "انتقل إلى السؤال التالي";

      next.onclick = () => {
        renderQuestion(pendingNext);
      };

      $("mlContent").insertBefore(next, $("mlTools"));

    } else {
      finishGame(data);
    }

  } catch (error) {
    $("mlMessage").textContent =
      error.message || "حدث خطأ.";

    document.querySelectorAll(".ml-option")
      .forEach(b => b.disabled = false);

  } finally {
    busy = false;
    renderTools();
  }
}

async function useLifeline(key) {
  if (busy || !game || game.status !== "active") return;

  busy = true;
  renderTools();

  try {
    const { data, error } =
      await client.rpc("use_millionaire_lifeline", {
        p_session_id: game.session_id,
        p_lifeline: key
      });

    if (error) throw error;

    playSound("lifeline");

    if (key === "fifty_fifty") {
      allowedOptions = data.remaining_options;

      renderOptions(game.options);

      $("mlMessage").textContent =
        "تم حذف إجابتين خاطئتين.";

    } else if (key === "audience") {
      const percentages =
        data.audience_percentages || [];

      $("mlMessage").innerHTML =
        "📊 تصويت الجمهور:<div class='ml-poll'>" +
        percentages.map((n, i) =>
          `<div>
            <i style="height:${Math.max(4, n)}px"></i>
            ${n}%<br>
            ${String.fromCharCode(65+i)}
          </div>`
        ).join("") +
        "</div>";

    } else if (key === "skip") {
      if (data.status === "quit") {
        finishGame(data);
      } else {
        renderQuestion(data.next_question);
        $("mlMessage").textContent =
          "تم تجاوز السؤال بنجاح.";
      }
    }

    if (game && game.status === "active") {
      game.used_lifelines = [
        ...(game.used_lifelines || []),
        key
      ];
    }

  } catch (error) {
    $("mlMessage").textContent =
      error.message || "تعذر استخدام المساعدة.";

  } finally {
    busy = false;
    renderTools();
  }
}

function finishGame(data) {
  if (game) game.status = data.status;

  const won = data.status === "won";
  const points = Number(data.awarded_points || 0);

  if (won) {
    playSound("win");
  } else if (data.status !== "quit") {
    playSound("wrong");
  }

  $("mlContent").innerHTML = `
    <div class="ml-question">
      ${
        won
          ? "🏆 مبروك! ربحت المليون نقطة!"
          : data.status === "quit"
            ? "انتهت اللعبة بالانسحاب."
            : "انتهت اللعبة!"
      }

      <p>${escapeHTML(data.message || "")}</p>

      <h2>⭐ ${money(points)} نقطة</h2>

      <p>تمت إضافة النقاط إلى رصيدك.</p>
      <p>هذه كانت فرصتك الوحيدة في اللعبة.</p>
    </div>

    <button onclick="
      document.getElementById('millionaireOverlay').style.display='none';
      if(typeof loadData==='function')loadData();
    ">
      العودة إلى اللعبة
    </button>
  `;

  if (typeof loadData === "function") loadData();
}

async function closeGame() {
  if (!game || game.status !== "active") {
    hide();

    if (typeof loadData === "function") loadData();
    return;
  }

  if (!confirm(
    "هل تريد الانسحاب؟ ستحصل على نقاط الأمان فقط، ولن تستطيع إعادة اللعبة."
  )) return;

  try {
    const { data, error } =
      await client.rpc("quit_millionaire_game", {
        p_session_id: game.session_id
      });

    if (error) throw error;

    finishGame(data);

  } catch (error) {
    alert(error.message || "تعذر إنهاء اللعبة.");
  }
}

function initMillionaire() {
  createInterface();
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initMillionaire
  );
} else {
  initMillionaire();
}

})();
