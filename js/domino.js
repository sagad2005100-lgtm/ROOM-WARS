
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

  const db = client;
  let selectedMode = "1v1";
  let currentGame = null;
  let channel = null;

  const card = document.createElement("button");
  card.type = "button";
  card.id = "rwDominoCard";
  card.className = "rw-game-card";
  card.dataset.game = "domino";
  card.innerHTML = "🁫<b>الدومنة</b><small>1 ضد 1 أو 2 ضد 2 • أونلاين</small>";
  grid.appendChild(card);

  const style = document.createElement("style");
  style.textContent = `
    .rw-domino-menu{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}
    .rw-domino-mode{padding:18px 8px;min-height:115px;border:1px solid #405b7c;border-radius:16px;background:#14243a;color:white}
    .rw-domino-mode strong{display:block;color:#f3ca69;font-size:17px;margin:9px 0}
    .rw-domino-mode small{color:#b9c9e2}
    .rw-domino-mode.active{border:2px solid #f3ca69;background:#493b20}
    .rw-domino-box{background:#0b1425;border:1px solid #293b5a;border-radius:15px;padding:15px;margin:12px 0;color:#dce7f7}
    .rw-domino-box input{width:100%;box-sizing:border-box;padding:13px;border-radius:10px;border:1px solid #405b7c;background:#101d30;color:white;margin:8px 0}
    .rw-domino-btn{width:100%;padding:13px;border:0;border-radius:11px;background:#d5a943;color:#111827;font-weight:bold;margin:6px 0}
    .rw-domino-btn.secondary{background:#263b57;color:white}
    .rw-domino-player{padding:12px;margin:7px 0;border-radius:10px;background:#172840;display:flex;justify-content:space-between}
    .rw-domino-code{font-size:30px;letter-spacing:7px;color:#f3ca69;text-align:center;font-weight:bold;padding:12px}
    .rw-domino-hand{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0}
    .rw-domino-tile{min-width:48px;padding:10px 6px;border-radius:10px;background:#f4f0df;color:#172033;text-align:center;font-weight:900;font-size:18px;border:2px solid #d0c8ae;box-shadow:0 3px 0 #8d846d}
    .rw-domino-board{min-height:70px;display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;padding:12px;background:#123b32;border-radius:12px;color:#fff}
    .rw-domino-muted{color:#a9bad3;font-size:13px;line-height:1.8}
    @media(max-width:380px){.rw-domino-menu{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  function message(text) {
    result.textContent = text || "";
  }

  async function getPlayerName() {
    const { data: { user }, error } = await db.auth.getUser();
    if (error || !user) throw new Error("سجّل دخولك أولاً.");

    const { data, error: playerError } = await db
      .from("players")
      .select("player_name")
      .eq("user_id", user.id)
      .maybeSingle();

    if (playerError) throw playerError;

    return {
      user,
      name: data?.player_name || user.email?.split("@")[0] || "لاعب"
    };
  }

  function stopRealtime() {
    if (channel) {
      db.removeChannel(channel);
      channel = null;
    }
  }

  function showMenu() {
    stopRealtime();
    currentGame = null;
    selectedMode = "1v1";

    title.textContent = "🁫 الدومنة أونلاين";
    message("");

    stage.innerHTML = `
      <p class="rw-domino-muted">اختار نمط اللعب:</p>

      <div class="rw-domino-menu">
        <button class="rw-domino-mode active" data-mode="1v1">
          👤 ⚔️ 👤
          <strong>لاعب ضد لاعب</strong>
          <small>مواجهة بين لاعبين</small>
        </button>

        <button class="rw-domino-mode" data-mode="2v2">
          👥 ⚔️ 👥
          <strong>2 ضد 2</strong>
          <small>فريقان • أربعة لاعبين</small>
        </button>
      </div>
<div class="rw-domino-box">
  <button class="rw-domino-btn" id="rwDominoRobot">
    🤖 العب ضد الروبوت
  </button>
  <p class="rw-domino-muted">تدريب فردي بدون انتظار لاعب آخر.</p>
</div>
      <div class="rw-domino-box">
        <button class="rw-domino-btn" id="rwDominoCreate">＋ إنشاء طاولة جديدة</button>
        <p class="rw-domino-muted">أنشئ طاولة وشارك رمزها مع أصدقائك.</p>
      </div>

      <div class="rw-domino-box">
        <input id="rwDominoCode" maxlength="6" placeholder="اكتب رمز الطاولة">
        <button class="rw-domino-btn secondary" id="rwDominoJoin">الانضمام إلى طاولة</button>
      </div>

      <p class="rw-domino-muted">تحتاج إلى حساب مسجل للدخول واللعب.</p>
    `;

    stage.querySelectorAll("[data-mode]").forEach(button => {
      button.onclick = () => {
        selectedMode = button.dataset.mode;
        stage.querySelectorAll("[data-mode]").forEach(item => {
          item.classList.toggle("active", item === button);
        });
      };
    });

    stage.querySelector("#rwDominoCreate").onclick = createGame;
    stage.querySelector("#rwDominoRobot").onclick = () => alert("زر الروبوت يعمل");
  try {
    startRobotGame();
  } catch (error) {
    console.error(error);
    message("خطأ في تشغيل الروبوت: " + error.message);
  }
};
    stage.querySelector("#rwDominoJoin").onclick = () => {
      const code = stage.querySelector("#rwDominoCode").value.trim().toUpperCase();
      if (code.length !== 6) {
        message("اكتب الرمز المكوّن من 6 أحرف.");
        return;
      }
      joinGame(code);
    };
  }
  function startRobotGame() {
    stopRealtime();
    currentGame = null;

    const allTiles = [];
    for (let a = 0; a <= 6; a++) {
      for (let b = a; b <= 6; b++) {
        allTiles.push({ a, b });
      }
    }

    allTiles.sort(() => Math.random() - 0.5);

    const myHand = allTiles.slice(0, 7);
    const botHand = allTiles.slice(7, 14);
    const stock = allTiles.slice(14);

    let board = [];
    let myTurn = true;
    let passes = 0;
    let finished = false;

    title.textContent = "🁫 الدومنة ضد الروبوت";
    message("بدأت المباراة! أنت تبدأ اللعب.");

    function canPlay(tile) {
      if (board.length === 0) return true;

      const left = board[0].a;
      const right = board[board.length - 1].b;

      return tile.a === left || tile.b === left ||
             tile.a === right || tile.b === right;
    }

    function playTile(hand, index, side) {
      const tile = hand[index];

      if (board.length === 0) {
        board.push({ ...tile });
      } else if (side === "left") {
        if (tile.b === board[0].a) {
          board.unshift({ ...tile });
        } else if (tile.a === board[0].a) {
          board.unshift({ a: tile.b, b: tile.a });
        } else {
          return false;
        }
      } else {
        if (tile.a === board[board.length - 1].b) {
          board.push({ ...tile });
        } else if (tile.b === board[board.length - 1].b) {
          board.push({ a: tile.b, b: tile.a });
        } else {
          return false;
        }
      }

      hand.splice(index, 1);
      passes = 0;
      return true;
    }

    function finish(winner) {
      finished = true;
      render();

      message(
        winner === "you"
          ? "🏆 مبروك! فزت على الروبوت."
          : winner === "bot"
            ? "🤖 الروبوت فاز هذه المرة!"
            : "🤝 انتهت المباراة بالتعادل."
      );
    }

    function botTurn() {
      if (finished) return;

      const options = [];

      botHand.forEach((tile, index) => {
        if (canPlay(tile)) options.push(index);
      });

      if (options.length) {
        const index = options[Math.floor(Math.random() * options.length)];
        const tile = botHand[index];

        let side = "right";

        if (board.length && tile.a !== board[board.length - 1].b &&
            (tile.a === board[0].a || tile.b === board[0].a)) {
          side = "left";
        }

        playTile(botHand, index, side);

        if (botHand.length === 0) {
          finish("bot");
          return;
        }

        myTurn = true;
        message("دورك الآن.");
        render();
        return;
      }

      if (stock.length) {
        botHand.push(stock.pop());
        message("الروبوت يسحب حجراً...");
        render();
        setTimeout(botTurn, 700);
        return;
      }

      passes++;
      if (passes >= 2) {
        finish("draw");
        return;
      }

      myTurn = true;
      message("الروبوت لا يملك حركة. دورك الآن.");
      render();
    }

    function render() {
      const tileHTML = tile => `
        <div class="rw-domino-tile" style="
          width:54px;min-width:54px;height:88px;
          box-sizing:border-box;display:flex;
          flex-direction:column;justify-content:space-evenly;
          align-items:center;padding:3px;
          background:linear-gradient(145deg,#fffef8,#e9e3d5);
          border:2px solid #c5b99f;border-radius:9px;
          box-shadow:0 3px 7px #0006;color:#171717;
        ">
          <span>${tile.a}</span>
          <span style="width:80%;height:2px;background:#8e826c"></span>
          <span>${tile.b}</span>
        </div>
      `;

      stage.innerHTML = `
        <div class="rw-domino-box">
          <h3>🤖 الروبوت</h3>
          <p>الأحجار المتبقية: <b>${botHand.length}</b></p>
          <p class="rw-domino-muted">أحجار الروبوت مخفية.</p>
        </div>

        <div class="rw-domino-box">
          <h3>🏁 طاولة اللعب</h3>
          <div class="rw-domino-board" style="min-height:110px;gap:6px;">
            ${board.length
              ? board.map(tileHTML).join("")
              : "ابدأ بوضع أول حجر"}
          </div>
          <p class="rw-domino-muted">الأحجار المتبقية للسحب: ${stock.length}</p>
        </div>

        <div class="rw-domino-box">
          <h3>🁫 أحجارك (${myHand.length})</h3>
          <div class="rw-domino-hand">
            ${myHand.map((tile, index) => `
              <button class="rw-domino-tile"
                data-tile="${index}"
                style="width:55px;min-width:55px;height:90px;display:flex;
                flex-direction:column;justify-content:space-evenly;
                align-items:center;padding:3px;">
                <span>${tile.a}</span>
                <span style="width:80%;height:2px;background:#8e826c"></span>
                <span>${tile.b}</span>
              </button>
            `).join("")}
          </div>
          <p class="rw-domino-muted">اضغط على الحجر المناسب لوضعه على الطاولة.</p>
        </div>

        <button class="rw-domino-btn secondary" id="rwRobotDraw"
          ${!myTurn || finished || !stock.length ? "disabled" : ""}>
          سحب حجر
        </button>

        <button class="rw-domino-btn secondary" id="rwRobotBack">
          العودة للقائمة
        </button>
      `;

      stage.querySelectorAll("[data-tile]").forEach(button => {
        button.onclick = () => {
          if (!myTurn || finished) return;

          const index = Number(button.dataset.tile);
          const tile = myHand[index];

          if (!canPlay(tile)) {
            message("هذا الحجر لا يناسب أطراف الساحة.");
            return;
          }

          let side = "right";

          if (board.length &&
              tile.a !== board[board.length - 1].b &&
              (tile.a === board[0].a || tile.b === board[0].a)) {
            side = "left";
          }

          if (!playTile(myHand, index, side)) return;

          if (myHand.length === 0) {
            finish("you");
            return;
          }

          myTurn = false;
          message("الروبوت يفكر...");
          render();
          setTimeout(botTurn, 900);
        };
      });

      stage.querySelector("#rwRobotDraw").onclick = () => {
        if (!myTurn || finished || !stock.length) return;

        myHand.push(stock.pop());
        render();

        if (!myHand.some(canPlay)) {
          message("سحبت حجراً. لا يوجد حجر مناسب حالياً.");
        } else {
          message("سحبت حجراً. اختر حركتك.");
        }
      };

      stage.querySelector("#rwRobotBack").onclick = showMenu;
    }

    render();
  }
  async function createGame() {
    try {
      message("جاري إنشاء الطاولة...");
      const player = await getPlayerName();

      const { data, error } = await db.rpc("create_domino_game", {
        p_mode: selectedMode,
        p_display_name: player.name
      });

      if (error) throw error;

      const game = Array.isArray(data) ? data[0] : data;
      if (!game?.game_id) throw new Error("لم يتم إنشاء الطاولة.");

      await openLobby(game.game_id, game.game_code);
    } catch (error) {
      message(error.message || "تعذر إنشاء الطاولة.");
    }
  }

  async function joinGame(code) {
    try {
      message("جاري البحث عن الطاولة...");
      const player = await getPlayerName();

      const { data, error } = await db.rpc("join_domino_game", {
        p_code: code,
        p_display_name: player.name
      });

      if (error) throw error;

      const game = Array.isArray(data) ? data[0] : data;
      if (!game?.game_id) throw new Error("تعذر الانضمام إلى الطاولة.");

      await openLobby(game.game_id, code);
    } catch (error) {
      message(error.message || "تعذر الانضمام إلى الطاولة.");
    }
  }

  async function openLobby(gameId, code) {
    currentGame = gameId;
    stopRealtime();

    const { data: game, error } = await db
      .from("domino_games")
      .select("*")
      .eq("id", gameId)
      .single();

    if (error) throw error;

    const { data: players, error: playersError } = await db
      .from("domino_game_players")
      .select("seat,display_name,user_id")
      .eq("game_id", gameId)
      .order("seat");

    if (playersError) throw playersError;

    if (game.status === "playing") {
      await renderStartedGame(game, players || []);
    } else {
      renderLobby(game, players || [], code);
    }

    channel = db.channel("domino-" + gameId)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "domino_game_players",
        filter: "game_id=eq." + gameId
      }, refreshLobby)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "domino_games",
        filter: "id=eq." + gameId
      }, refreshLobby)
      .subscribe();
  }

  async function refreshLobby() {
    if (!currentGame) return;

    const { data: game, error } = await db
      .from("domino_games")
      .select("*")
      .eq("id", currentGame)
      .single();

    if (error) return;

    const { data: players, error: playersError } = await db
      .from("domino_game_players")
      .select("seat,display_name,user_id")
      .eq("game_id", currentGame)
      .order("seat");

    if (playersError) return;

    const code = stage.dataset.gameCode || "";

    if (game.status === "playing") {
      await renderStartedGame(game, players || []);
    } else {
      renderLobby(game, players || [], code);
    }
  }

  function renderLobby(game, players, code) {
    const maxPlayers = game.mode === "1v1" ? 2 : 4;

    title.textContent = "🁫 طاولة الدومنة";
    stage.dataset.gameCode = code;

    const seats = [];

    for (let i = 0; i < maxPlayers; i++) {
      const player = players.find(p => p.seat === i);
      seats.push(`
        <div class="rw-domino-player">
          <span>${i + 1}. ${player ? escapeText(player.display_name) : "بانتظار لاعب..."}</span>
          <span>${player ? "🟢" : "⚪"}</span>
        </div>
      `);
    }

    stage.innerHTML = `
      <div class="rw-domino-box">
        <p class="rw-domino-muted">رمز الطاولة • شاركه مع أصدقائك</p>
        <div class="rw-domino-code">${escapeText(code)}</div>
        <button class="rw-domino-btn secondary" id="rwDominoCopy">نسخ الرمز</button>
      </div>

      <div class="rw-domino-box">
        <h3>👥 اللاعبون</h3>
        ${seats.join("")}
        <p class="rw-domino-muted">${players.length} من ${maxPlayers} لاعبين</p>
      </div>

      <div class="rw-domino-box">
        <p class="rw-domino-muted">
          ${game.status === "waiting"
            ? "الطاولة مفتوحة. انتظر انضمام بقية اللاعبين."
            : "حالة الطاولة: " + escapeText(game.status)}
        </p>
      </div>

      ${game.status === "waiting" && players.length === maxPlayers
        ? '<button class="rw-domino-btn" id="rwDominoStart">▶ بدء اللعبة وتوزيع الأحجار</button>'
        : ""}

      <button class="rw-domino-btn secondary" id="rwDominoBack">العودة للقائمة</button>
    `;

    stage.querySelector("#rwDominoCopy").onclick = async () => {
      try {
        await navigator.clipboard.writeText(code);
        message("تم نسخ رمز الطاولة.");
      } catch {
        message("انسخ الرمز يدوياً: " + code);
      }
    };

    stage.querySelector("#rwDominoBack").onclick = showMenu;

    const startButton = stage.querySelector("#rwDominoStart");
    if (startButton) startButton.onclick = () => startGame(game.id);

    message("");
  }

  async function startGame(gameId) {
    try {
      const startButton = stage.querySelector("#rwDominoStart");

      if (startButton) {
        startButton.disabled = true;
        startButton.textContent = "جاري بدء المباراة...";
      }

      const { error } = await db.rpc("start_domino_game", {
        p_game_id: gameId
      });

      if (error) throw error;

      message("بدأت المباراة وتم توزيع الأحجار بنجاح.");
      await refreshLobby();
    } catch (error) {
      message(error.message || "تعذر بدء المباراة.");
      await refreshLobby();
    }
  }

  async function renderStartedGame(game, players) {
    const { user, name } = await getPlayerName();

    const { data: handRow, error: handError } = await db
      .from("domino_game_hands")
      .select("tiles")
      .eq("game_id", game.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (handError) throw handError;

    const hand = handRow?.tiles || [];
    const myPlayer = players.find(player => player.user_id === user.id);
    const mySeat = myPlayer?.seat;
    const isMyTurn = mySeat === game.current_turn;

    title.textContent = "🁫 مباراة الدومنة";

    stage.innerHTML = `
      <div class="rw-domino-box">
        <h3>🏁 بدأت المباراة</h3>
        <p class="rw-domino-muted">تم توزيع الأحجار حسب نمط اللعب.</p>
        <p>النمط: <b>${game.mode === "1v1" ? "لاعب ضد لاعب" : "2 ضد 2"}</b></p>
        <p>عدد أحجارك: <b>${hand.length}</b></p>
        <p>الأحجار المتبقية للسحب: <b>${Number(game.boneyard_count || 0)}</b></p>
      </div>

      <div class="rw-domino-box">
        <h3>🎯 دور اللعب</h3>
        <p>${isMyTurn ? "🟢 الدور عليك" : "⏳ بانتظار دورك"}</p>
        <p class="rw-domino-muted">اللاعب صاحب أعلى دبل يبدأ، وإذا لا يوجد دبل يبدأ صاحب أعلى مجموع.</p>
      </div>

      <div class="rw-domino-box">
        <h3>🁫 ساحة اللعب</h3>
        <div class="rw-domino-board">لم توضع أحجار على الساحة بعد</div>
      </div>

      <div class="rw-domino-box">
        <h3>أحجارك يا ${escapeText(name)}</h3>
        <div class="rw-domino-hand">
                    ${hand.map(tile => `
            <div class="rw-domino-tile" style="
              width:68px;
              min-width:68px;
              height:112px;
              box-sizing:border-box;
              background:linear-gradient(145deg,#fffef8,#e9e3d5);
              border:2px solid #c5b99f;
              border-radius:10px;
              box-shadow:0 4px 9px #0006,inset 0 1px 3px #fff;
              display:flex;
              flex-direction:column;
              align-items:center;
              justify-content:space-evenly;
              color:#171717;
              font-size:30px;
              font-weight:bold;
              overflow:hidden;
            ">
              <span style="height:43%;display:flex;align-items:center;justify-content:center;">
                ${["","⚀","⚁","⚂","⚃","⚄","⚅"][Number(tile.a)]}
              </span>
              <span style="width:80%;height:2px;background:#8e826c;"></span>
              <span style="height:43%;display:flex;align-items:center;justify-content:center;">
                ${["","⚀","⚁","⚂","⚃","⚄","⚅"][Number(tile.b)]}
              </span>
            </div>
          `).join("")}
        </div>
        <p class="rw-domino-muted">هذه أحجارك الخاصة، ولا يستطيع اللاعبون الآخرون رؤيتها.</p>
      </div>

      <button class="rw-domino-btn secondary" id="rwDominoBack">العودة للقائمة</button>
    `;

    stage.querySelector("#rwDominoBack").onclick = showMenu;
    message("");
  }

  function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  card.addEventListener("click", () => {
    grid.classList.add("hidden");
    play.classList.remove("hidden");
    showMenu();
  });

  console.log("ROOM WARS domino online lobby loaded.");
})();
