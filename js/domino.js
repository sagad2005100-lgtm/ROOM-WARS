(() => {
  "use strict";

  const page = document.getElementById("rwPage_arcade");
  const grid = document.getElementById("rwArcadeGrid");
  const play = document.getElementById("rwArcadePlay");
  const stage = document.getElementById("rwArcadeStage");
  const title = document.getElementById("rwArcadeTitle");
  const result = document.getElementById("rwArcadeResult");

  if (!page || !grid || !play || !stage || !title || !result) return;
  if (document.getElementById("rwDominoCard")) return;

  const card = document.createElement("button");
  card.type = "button";
  card.id = "rwDominoCard";
  card.className = "rw-game-card";
  card.dataset.game = "domino";
  card.innerHTML = "🁫<b>الدومنة</b><small>1 ضد 1 أو 2 ضد 2 • أونلاين</small>";
  grid.appendChild(card);

  const style = document.createElement("style");
  style.textContent = `
    #rwDominoCard {
      background:linear-gradient(145deg,#263d55,#14243a);
      border-color:#c49a45
    }
    .rw-domino-menu {
      display:grid;
      grid-template-columns:1fr 1fr;
      gap:10px;
      margin:15px 0
    }
    .rw-domino-mode {
      min-height:115px;
      background:linear-gradient(145deg,#1b3150,#111d32);
      border:1px solid #405b7c;
      border-radius:15px;
      padding:12px
    }
    .rw-domino-mode strong {
      display:block;
      font-size:17px;
      margin:9px 0;
      color:#f3ca69
    }
    .rw-domino-mode small {
      color:#a9bad3;
      font-size:11px
    }
    .rw-domino-info {
      background:#0b1425;
      border:1px solid #293b5a;
      border-radius:12px;
      padding:13px;
      line-height:1.9;
      color:#b9c9e2;
      font-size:12px
    }
    .rw-domino-actions {
      display:grid;
      gap:8px;
      margin-top:14px
    }
    @media(max-width:380px) {
      .rw-domino-menu {grid-template-columns:1fr}
    }
  `;
  document.head.appendChild(style);

  function showMenu() {
    title.textContent = "🁫 الدومنة";
    result.textContent = "";

    stage.innerHTML = `
      <p class="muted">اختار طريقة اللعب:</p>

      <div class="rw-domino-menu">
        <button type="button" class="rw-domino-mode" data-mode="1v1">
          👤 ⚔️ 👤
          <strong>لاعب ضد لاعب</strong>
          <small>لاعبان • مواجهة مباشرة</small>
        </button>

        <button type="button" class="rw-domino-mode" data-mode="2v2">
          👥 ⚔️ 👥
          <strong>2 ضد 2</strong>
          <small>أربعة لاعبين • فريقان</small>
        </button>
      </div>

      <div class="rw-domino-info">
        🎯 طاولات أونلاين ودعوة الأصدقاء برمز خاص.
      </div>

      <div class="rw-domino-actions">
        <button type="button" id="rwDominoCreate">
          ＋ إنشاء طاولة
        </button>
        <button type="button" id="rwDominoJoin" class="secondary">
          ↗ الانضمام إلى طاولة
        </button>
      </div>

      <p class="muted" id="rwDominoHint">
        اختار نمط اللعب أولاً.
      </p>
    `;

    let mode = "";
    const hint = stage.querySelector("#rwDominoHint");

    stage.querySelectorAll("[data-mode]").forEach(button => {
      button.onclick = () => {
        mode = button.dataset.mode;

        stage.querySelectorAll("[data-mode]").forEach(item => {
          item.style.borderColor =
            item === button ? "#f3ca69" : "#405b7c";
          item.style.background =
            item === button ? "#493b20" : "";
        });

        hint.textContent = mode === "1v1"
          ? "تم اختيار لاعب ضد لاعب."
          : "تم اختيار فريق ضد فريق 2 ضد 2.";
      };
    });

    stage.querySelector("#rwDominoCreate").onclick = () => {
      hint.textContent = mode
        ? "تم اختيار نمط الطاولة. سنربط إنشاء الطاولات أونلاين بالخطوة التالية."
        : "اختار نمط اللعب أولاً.";
    };

    stage.querySelector("#rwDominoJoin").onclick = () => {
      hint.textContent = mode
        ? "تم اختيار نمط الانضمام. سنربط الطاولات أونلاين بالخطوة التالية."
        : "اختار نمط اللعب أولاً.";
    };
  }

  card.addEventListener("click", () => {
    grid.classList.add("hidden");
    play.classList.remove("hidden");
    showMenu();
  });

  console.log("ROOM WARS domino menu initialized.");
})();
