
(() => {
  "use strict";

  const main = document.querySelector("main.container");
  const pages = document.getElementById("rwAppPages");
  const nav = document.getElementById("rwBottomNav");

  if (!main || !pages || !nav || document.getElementById("rwPage_arcade")) return;

  const page = document.createElement("section");
  page.className = "rw-page";
  page.id = "rwPage_arcade";

  page.innerHTML = `
    <h2 id="rwPageTitle">🎮 ساحة الألعاب</h2>
    <p class="muted">ألعاب سريعة وممتعة. اختار لعبتك!</p>

    <div class="rw-arcade-grid" id="rwArcadeGrid">
      <button class="rw-game-card" data-game="penalty">⚽<b>ضربات الجزاء</b><small>سجّل الأهداف</small></button>
      <button class="rw-game-card" data-game="reaction">⚡<b>سرعة رد الفعل</b><small>اختبر سرعتك</small></button>
      <button class="rw-game-card" data-game="rps">✊<b>حجر ورقة مقص</b><small>اربح 5 جولات</small></button>
      <button class="rw-game-card" data-game="tap">🔥<b>سباق النقر</b><small>10 ثوانٍ من السرعة</small></button>
    </div>

    <div id="rwArcadePlay" class="rw-arcade-play hidden">
      <button class="secondary" id="rwArcadeBack">← العودة للألعاب</button>
      <h3 id="rwArcadeTitle"></h3>
      <div id="rwArcadeStage"></div>
      <div id="rwArcadeResult" class="message"></div>
    </div>
  `;

  pages.appendChild(page);

  const style = document.createElement("style");
  style.textContent = `
    #rwBottomNav{grid-template-columns:repeat(7,minmax(0,1fr))}
    .rw-arcade-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}
    .rw-game-card{min-height:125px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;background:linear-gradient(145deg,#1b3150,#111d32);border:1px solid #344d70;border-radius:17px;font-size:27px}
    .rw-game-card b{font-size:14px;color:#fff}
    .rw-game-card small{font-size:11px;color:#a9bad3}
    .rw-arcade-play{margin-top:15px;padding:16px;background:#111d31;border:1px solid #344664;border-radius:18px}
    .rw-arcade-play h3{color:#f2c66d}
    #rwArcadeStage{display:grid;gap:9px}
    .rw-arcade-big{text-align:center;font-size:35px;padding:20px;color:#f2c66d}
    .rw-arcade-actions{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
    .rw-arcade-actions button{font-size:18px;padding:16px 4px}
    .rw-target{min-height:110px;font-size:23px;background:#263b59}
    .rw-target.ready{background:#16865b}
  `;
  document.head.appendChild(style);

  const navButton = document.createElement("button");
  navButton.type = "button";
  navButton.dataset.page = "arcade";
  navButton.innerHTML = '<span class="rw-nav-icon">🕹️</span><span>الألعاب</span>';
  nav.insertBefore(navButton, nav.querySelector('[data-page="challenges"]'));

    function navigate() {
    pages.querySelectorAll(".rw-page").forEach(p => {
      const selected = p === page;
      p.classList.toggle("active", selected);
      p.style.display = selected ? "block" : "none";
    });

    page.style.display = "block";

    nav.querySelectorAll("button").forEach(b => {
      b.classList.toggle("active", b === navButton);
    });

    history.replaceState(null, "", "#arcade");
    window.scrollTo({top:0,behavior:"smooth"});
    }
  navButton.addEventListener("click", navigate);

  const grid = page.querySelector("#rwArcadeGrid");
  const play = page.querySelector("#rwArcadePlay");
  const stage = page.querySelector("#rwArcadeStage");
  const result = page.querySelector("#rwArcadeResult");
  const title = page.querySelector("#rwArcadeTitle");

  let timer = null;
  let locked = false;

  function stopTimer() {
    if (timer) clearTimeout(timer);
    timer = null;
  }

  function openGame(name) {
    stopTimer();
    locked = false;
    grid.classList.add("hidden");
    play.classList.remove("hidden");
    title.textContent = name;
    stage.innerHTML = "";
    result.textContent = "";
  }

  page.querySelector("#rwArcadeBack").onclick = () => {
    stopTimer();
    play.classList.add("hidden");
    grid.classList.remove("hidden");
    stage.innerHTML = "";
    result.textContent = "";
  };

  grid.onclick = event => {
    const card = event.target.closest("[data-game]");
    if (!card) return;

    if (card.dataset.game === "penalty") penalty();
    if (card.dataset.game === "reaction") reaction();
    if (card.dataset.game === "rps") rps();
    if (card.dataset.game === "tap") tapRace();
  };

  function penalty() {
    openGame("⚽ ضربات الجزاء");

    let shot = 0;
    let goals = 0;

    function render() {
      stage.innerHTML = `
        <div class="rw-arcade-big">⚽ ${shot + 1} / 3</div>
        <p class="muted">اختار جهة التسديد وحاول تتغلب على الحارس.</p>
        <div class="rw-arcade-actions">
          <button data-dir="left">⬅️</button>
          <button data-dir="center">⬆️</button>
          <button data-dir="right">➡️</button>
        </div>
      `;
    }

    render();

    stage.onclick = event => {
      const btn = event.target.closest("[data-dir]");
      if (!btn || locked) return;

      locked = true;
      const keeper = ["left","center","right"][Math.floor(Math.random()*3)];
      const goal = btn.dataset.dir !== keeper;

      if (goal) goals++;

      result.textContent = goal ? "🥅 هدف!" : "🧤 الحارس صدّ الكرة!";
      shot++;

      timer = setTimeout(() => {
        locked = false;

        if (shot < 3) {
          render();
        } else {
          stage.innerHTML = `
            <div class="rw-arcade-big">⚽ ${goals} / 3</div>
            <p class="muted">انتهت ضربات الجزاء!</p>
            <button id="rwAgain">العب مرة ثانية</button>
          `;
          stage.querySelector("#rwAgain").onclick = penalty;
          result.textContent = goals === 3 ? "🔥 ثلاثية رائعة!" : "نتيجتك: " + goals + " أهداف";
        }
      },850);
    };
  }

  function reaction() {
    openGame("⚡ سرعة رد الفعل");

    stage.innerHTML = `
      <p class="muted">اضغط ابدأ وانتظر اللون الأخضر، ثم اضغط بسرعة!</p>
      <button id="rwReactStart">ابدأ الاختبار</button>
      <button id="rwReactTarget" class="rw-target" disabled>انتظر الإشارة...</button>
    `;

    const start = stage.querySelector("#rwReactStart");
    const target = stage.querySelector("#rwReactTarget");

    let began = 0;
    let ready = false;

    start.onclick = () => {
      stopTimer();
      ready = false;
      target.disabled = true;
      target.classList.remove("ready");
      target.textContent = "انتظر...";

      timer = setTimeout(() => {
        ready = true;
        began = Date.now();
        target.disabled = false;
        target.classList.add("ready");
        target.textContent = "اضغط الآن!";
      },1200 + Math.random()*3500);
    };

    target.onclick = () => {
      if (!ready) {
        stopTimer();
        target.disabled = true;
        result.textContent = "😅 استعجلت! حاول مرة ثانية.";
        return;
      }

      const ms = Date.now() - began;
      ready = false;
      target.disabled = true;
      target.classList.remove("ready");
      target.textContent = "تم!";
      result.textContent = "⚡ زمن استجابتك " + ms + " مللي ثانية!";
    };
  }

  function rps() {
    openGame("✊ حجر ورقة مقص");

    let wins = 0;
    let round = 0;

    const icons = {
      rock:"✊",
      paper:"✋",
      scissors:"✌️"
    };

    stage.innerHTML = `
      <div class="rw-arcade-big">اختار حركتك</div>
      <div class="rw-arcade-actions">
        <button data-move="rock">✊</button>
        <button data-move="paper">✋</button>
        <button data-move="scissors">✌️</button>
      </div>
      <p id="rwRpsScore" class="muted">الجولات: 0 / 5 • فوزك: 0</p>
    `;

    stage.onclick = event => {
      const btn = event.target.closest("[data-move]");
      if (!btn || locked || round >= 5) return;

      const yours = btn.dataset.move;
      const keys = Object.keys(icons);
      const cpu = keys[Math.floor(Math.random()*3)];

      round++;

      const won = yours !== cpu && (
        (yours==="rock" && cpu==="scissors") ||
        (yours==="paper" && cpu==="rock") ||
        (yours==="scissors" && cpu==="paper")
      );

      if (won) wins++;

      result.textContent = yours === cpu
        ? "🤝 تعادل!"
        : won ? "🏆 فزت بالجولة!" : "🤖 الكمبيوتر فاز!";

      stage.querySelector("#rwRpsScore").textContent =
        "أنت "+icons[yours]+" مقابل "+icons[cpu]+" الكمبيوتر • الجولات: "+round+" / 5 • فوزك: "+wins;

      if (round === 5) {
        result.textContent += " النتيجة النهائية: "+wins+" من 5";
        const again = document.createElement("button");
        again.textContent = "العب من جديد";
        again.onclick = rps;
        stage.appendChild(again);
      }
    };
  }

  function tapRace() {
    openGame("🔥 سباق النقر");

    let count = 0;
    let left = 10;
    let active = false;

    stage.innerHTML = `
      <div class="rw-arcade-big" id="rwTapCount">0</div>
      <p class="muted" id="rwTapTime">عندك 10 ثوانٍ. اضغط بأسرع ما تقدر!</p>
      <button id="rwTapStart">ابدأ السباق</button>
      <button id="rwTapButton" class="rw-target" disabled>اضغط هنا!</button>
    `;

    const countEl = stage.querySelector("#rwTapCount");
    const timeEl = stage.querySelector("#rwTapTime");
    const start = stage.querySelector("#rwTapStart");
    const tap = stage.querySelector("#rwTapButton");

    start.onclick = () => {
      stopTimer();
      count = 0;
      left = 10;
      active = true;
      countEl.textContent = "0";
      tap.disabled = false;
      start.disabled = true;

      function tick() {
        left--;
        timeEl.textContent = "باقي " + left + " ثوانٍ";

        if (left <= 0) {
          active = false;
          tap.disabled = true;
          start.disabled = false;
          result.textContent = "🔥 نتيجتك: " + count + " نقرة!";
          return;
        }

        timer = setTimeout(tick,1000);
      }

      timer = setTimeout(tick,1000);
    };

    tap.onclick = () => {
      if (!active) return;
      count++;
      countEl.textContent = String(count);
    };
  }

  console.log("ROOM WARS arcade initialized.");
})();
