(function () {
  "use strict";

  let conversations = [];
  let participants = [];
  let players = [];
  let latest = {};
  let activeId = null;
  let channel = null;
  let busy = false;
  let recorder = null;
  let audioChunks = [];
  let recordingStarted = 0;
  let recordingTimer = null;

  const db = () => client;
  const uid = () => currentSession?.user?.id || null;
  const $ = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text !== undefined && text !== null) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };

  const style = document.createElement("style");
  style.textContent = `
  #roomWarsChat{direction:rtl;color:#f5f1e7;width:100%;margin:12px 0;font-family:inherit}
  #roomWarsChat *{box-sizing:border-box}
  #roomWarsChat .rw-box{background:#091321;border:1px solid #725c32;border-radius:22px;overflow:hidden;box-shadow:0 15px 40px #0006}
  #roomWarsChat .rw-head{padding:17px;background:linear-gradient(130deg,#172943,#091321);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #725c32}
  #roomWarsChat .rw-brand{display:flex;align-items:center;gap:12px}
  #roomWarsChat .rw-logo{width:46px;height:46px;border-radius:15px;background:linear-gradient(135deg,#e8c477,#8b642c);display:grid;place-items:center;color:#101827;font-size:23px}
  #roomWarsChat h2{font-size:18px;margin:0;color:#f5d99d;letter-spacing:1px}
  #roomWarsChat .rw-sub{font-size:11px;color:#b7a47d;margin-top:5px}
  #roomWarsChat button{font-family:inherit;cursor:pointer;font-weight:800}
  #roomWarsChat button:disabled{opacity:.5;cursor:not-allowed}
  #roomWarsChat .rw-refresh,#roomWarsChat .rw-back{width:40px;height:40px;border:1px solid #826a3d;border-radius:12px;background:#172943;color:#f5d99d;font-size:20px}
  #roomWarsChat .rw-inbox{padding:15px}
  #roomWarsChat .rw-welcome{margin-bottom:16px}
  #roomWarsChat .rw-welcome h3{font-size:18px;margin:0;color:#f5d99d}
  #roomWarsChat .rw-welcome p{font-size:11px;color:#a9b5c6;margin:6px 0 0}
  #roomWarsChat .rw-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:14px}
  #roomWarsChat .rw-primary,#roomWarsChat .rw-secondary{border-radius:13px;padding:13px 8px;min-height:45px;color:white;font-size:12px}
  #roomWarsChat .rw-primary{background:linear-gradient(135deg,#d8b46e,#94703b);color:#101827;border:0}
  #roomWarsChat .rw-secondary{background:#172943;border:1px solid #725c32;color:#f5d99d}
  #roomWarsChat .rw-search{width:100%;height:44px;border:1px solid #4a5260;border-radius:13px;background:#101e30;color:white;padding:10px 14px;font:inherit;font-size:13px;outline:none;margin:0 0 13px}
  #roomWarsChat .rw-search:focus{border-color:#d8b46e}
  #roomWarsChat .rw-filters{display:flex;gap:7px;margin-bottom:15px;overflow:auto}
  #roomWarsChat .rw-filter{white-space:nowrap;padding:9px 14px;border:1px solid #4a5260;border-radius:22px;background:#101e30;color:#b8c2d0;font-size:11px}
  #roomWarsChat .rw-filter.active{background:#72552c;border-color:#d8b46e;color:#fff}
  #roomWarsChat .rw-label{font-size:12px;color:#d8b46e;font-weight:800;margin:8px 2px 10px;display:flex;justify-content:space-between}
  #roomWarsChat .rw-list{display:grid;gap:5px}
  #roomWarsChat .rw-item{width:100%;display:flex;align-items:center;gap:11px;padding:12px 9px;border:1px solid transparent;border-radius:15px;background:transparent;color:white;text-align:right}
  #roomWarsChat .rw-item:hover{background:#172943;border-color:#725c32}
  #roomWarsChat .rw-avatar{width:49px;height:49px;flex:0 0 49px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#8b6b38,#263b58);border:2px solid #b18b4e;font-size:19px;font-weight:900;overflow:hidden}
  #roomWarsChat .rw-avatar.group{border-radius:16px}
  #roomWarsChat .rw-avatar img{width:100%;height:100%;object-fit:cover}
  #roomWarsChat .rw-info{flex:1;min-width:0}
  #roomWarsChat .rw-line{display:flex;justify-content:space-between;gap:7px;align-items:center}
  #roomWarsChat .rw-name{font-size:13px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #roomWarsChat .rw-time{font-size:9px;color:#a9b5c6;white-space:nowrap}
  #roomWarsChat .rw-preview{font-size:11px;color:#a9b5c6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:7px}
  #roomWarsChat .rw-empty{padding:35px 15px;text-align:center;border:1px dashed #725c32;border-radius:16px;background:#101e30;color:#b8c2d0;font-size:12px;line-height:2}
  #roomWarsChat .rw-empty strong{display:block;font-size:15px;color:#f5d99d;margin-bottom:5px}
  #roomWarsChat .rw-form{padding:15px;margin:12px 0;border:1px solid #725c32;border-radius:16px;background:#101e30}
  #roomWarsChat .rw-form h3{margin:0 0 8px;font-size:15px;color:#f5d99d}
  #roomWarsChat .rw-form p{font-size:11px;color:#a9b5c6;line-height:1.8}
  #roomWarsChat .rw-form input{width:100%;height:44px;padding:10px;margin:6px 0;border:1px solid #4a5260;border-radius:11px;background:#091321;color:white;font:inherit;font-size:12px}
  #roomWarsChat .rw-members{max-height:190px;overflow:auto;background:#091321;border:1px solid #4a5260;border-radius:12px;padding:5px}
  #roomWarsChat .rw-member{display:flex;gap:10px;align-items:center;padding:10px;border-bottom:1px solid #263b56;font-size:12px}
  #roomWarsChat .rw-member input{width:17px;height:17px;margin:0;accent-color:#d8b46e}
  #roomWarsChat .rw-form-actions{display:flex;gap:8px;margin-top:10px}
  #roomWarsChat .rw-form-actions button{flex:1}
  #roomWarsChat .rw-chat{background:#091321}
  #roomWarsChat .rw-chathead{display:flex;align-items:center;gap:9px;padding:12px;border-bottom:1px solid #725c32;background:#14243a}
  #roomWarsChat .rw-chatname{flex:1;min-width:0}
  #roomWarsChat .rw-chatname strong{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#f5d99d}
  #roomWarsChat .rw-chatname small{display:block;color:#a9b5c6;font-size:10px;margin-top:5px}
  #roomWarsChat .rw-messages{height:min(58vh,520px);min-height:320px;overflow:auto;display:flex;flex-direction:column;gap:9px;padding:15px;background:#091321}
  #roomWarsChat .rw-day{align-self:center;padding:6px 12px;border-radius:20px;background:#172943;color:#d8b46e;font-size:10px;margin:5px}
  #roomWarsChat .rw-bubble{max-width:84%;width:fit-content;padding:10px 13px;border:1px solid #4a5260;border-radius:15px 15px 15px 5px;background:#172943;color:#f0f5ff;font-size:13px;line-height:1.8;overflow-wrap:anywhere;white-space:pre-wrap}
  #roomWarsChat .rw-bubble.mine{align-self:flex-start;background:#3d3528;border-color:#94703b;border-radius:15px 15px 5px 15px}
  #roomWarsChat .rw-sender{font-size:10px;color:#e5c47f;font-weight:900;margin-bottom:4px}
  #roomWarsChat .rw-msgtime{font-size:9px;color:#a9b5c6;text-align:left;margin-top:5px}
  #roomWarsChat .rw-composer{display:flex;gap:7px;padding:11px;background:#101e30;border-top:1px solid #725c32;align-items:center}
  #roomWarsChat .rw-composer input{flex:1;min-width:0;height:44px;border:1px solid #4a5260;border-radius:25px;background:#091321;color:white;padding:10px 14px;font:inherit;font-size:13px;outline:none}
  #roomWarsChat .rw-send,.rw-mic{width:43px;height:43px;flex:0 0 43px;border-radius:50%;border:0;background:linear-gradient(135deg,#d8b46e,#94703b);color:#101827;font-size:18px}
  #roomWarsChat .rw-mic{background:#172943;border:1px solid #d8b46e;color:#f5d99d}
  #roomWarsChat .rw-mic.recording{background:#9e3434;color:white;border-color:#ff7777}
  #roomWarsChat .rw-status{padding:7px 13px;min-height:25px;color:#e5c47f;font-size:10px;overflow-wrap:anywhere}
  #roomWarsChat .rw-hidden{display:none!important}
  #roomWarsChat .rw-verified{color:#55b9ff;font-size:12px;margin-right:4px}
  #roomWarsChat .rw-playerline{display:flex;align-items:center;gap:8px}
  #roomWarsChat .rw-profile{position:fixed;inset:0;background:#000b;z-index:99999;display:grid;place-items:center;padding:18px}
  #roomWarsChat .rw-profile-card{width:min(100%,390px);background:#101e30;border:1px solid #d8b46e;border-radius:22px;overflow:hidden;box-shadow:0 20px 60px #0009}
  #roomWarsChat .rw-cover{height:105px;background:linear-gradient(135deg,#72552c,#172943)}
  #roomWarsChat .rw-profile-body{padding:0 18px 20px;text-align:center}
  #roomWarsChat .rw-profile-avatar{width:86px;height:86px;border-radius:50%;border:3px solid #d8b46e;background:#172943;object-fit:cover;margin-top:-43px}
  #roomWarsChat .rw-profile-name{font-size:18px;font-weight:900;color:#f5d99d;margin:10px 0 4px}
  #roomWarsChat .rw-profile-user{font-size:12px;color:#a9b5c6}
  #roomWarsChat .rw-profile-bio{font-size:13px;color:#e5e9ef;line-height:1.8;margin:15px 0}
  #roomWarsChat .rw-profile-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0}
  #roomWarsChat .rw-stat{padding:12px;background:#172943;border:1px solid #4a5260;border-radius:12px;font-size:11px;color:#b8c2d0}
  #roomWarsChat .rw-stat strong{display:block;color:#f5d99d;font-size:16px;margin-bottom:4px}
  #roomWarsChat .rw-audio{display:block;width:100%;max-width:260px;height:38px;margin:5px 0}
  @media(max-width:390px){#roomWarsChat .rw-inbox{padding:11px}#roomWarsChat .rw-bubble{max-width:90%}}
  `;
  document.head.appendChild(style);

  const panel = $("section", null);
  panel.id = "roomWarsChat";
  panel.className = "panel";

  const box = $("div", null, "rw-box");
  const head = $("div", null, "rw-head");
  const brand = $("div", null, "rw-brand");
  brand.append($("div", "⚔️", "rw-logo"));
  const brandText = $("div");
  brandText.append($("h2", "ROOM WARS"), $("div", "مركز التواصل بين اللاعبين", "rw-sub"));
  brand.appendChild(brandText);
  const refresh = $("button", "↻", "rw-refresh");
  refresh.type = "button";
  head.append(brand, refresh);
  box.appendChild(head);

  const inbox = $("div", null, "rw-inbox");
  const welcome = $("div", null, "rw-welcome");
  welcome.append($("h3", "مركز المحادثات"), $("p", "تواصل مع اللاعبين وأنشئ مجموعاتك الخاصة"));
  inbox.appendChild(welcome);

  const actions = $("div", null, "rw-actions");
  const directBtn = $("button", "✉️ رسالة خاصة", "rw-primary");
  const groupBtn = $("button", "👥 مجموعة جديدة", "rw-secondary");
  actions.append(directBtn, groupBtn);
  inbox.appendChild(actions);

  const directForm = $("div", null, "rw-form rw-hidden");
  directForm.append($("h3", "محادثة خاصة"), $("p", "اختر اللاعب الذي تريد مراسلته."));
  const playerSelect = document.createElement("select");
  playerSelect.className = "rw-search";
  directForm.appendChild(playerSelect);
  const directActions = $("div", null, "rw-form-actions");
  const openDirectBtn = $("button", "فتح المحادثة", "rw-primary");
  const cancelDirect = $("button", "إلغاء", "rw-secondary");
  directActions.append(openDirectBtn, cancelDirect);
  directForm.appendChild(directActions);
  inbox.appendChild(directForm);

  const groupForm = $("div", null, "rw-form rw-hidden");
  groupForm.append($("h3", "إنشاء مجموعة"), $("p", "أنشئ مجموعة خاصة للاعبين."));
  const groupName = document.createElement("input");
  groupName.placeholder = "اسم المجموعة";
  groupName.maxLength = 60;
  const groupAvatar = document.createElement("input");
  groupAvatar.placeholder = "رابط صورة المجموعة (اختياري)";
  groupForm.append(groupName, groupAvatar, $("p", "اختر أعضاء المجموعة:"));
  const membersBox = $("div", null, "rw-members");
  groupForm.appendChild(membersBox);
  const groupActions = $("div", null, "rw-form-actions");
  const createGroupBtn = $("button", "إنشاء المجموعة", "rw-primary");
  const cancelGroup = $("button", "إلغاء", "rw-secondary");
  groupActions.append(createGroupBtn, cancelGroup);
  groupForm.appendChild(groupActions);
  inbox.appendChild(groupForm);

  const search = document.createElement("input");
  search.className = "rw-search";
  search.placeholder = "ابحث عن محادثة...";
  inbox.appendChild(search);

  const filters = $("div", null, "rw-filters");
  let filter = "all";
  [["all","الكل"],["direct","الرسائل الخاصة"],["group","المجموعات"]].forEach(([value,label]) => {
    const b = $("button", label, "rw-filter" + (value === "all" ? " active" : ""));
    b.type = "button";
    b.dataset.value = value;
    b.addEventListener("click", () => {
      filter = value;
      filters.querySelectorAll("button").forEach(x => x.classList.toggle("active", x.dataset.value === value));
      renderInbox();
    });
    filters.appendChild(b);
  });
  inbox.appendChild(filters);

  const listLabel = $("div", null, "rw-label");
  listLabel.append($("span", "قائمة المحادثات"));
  const count = $("span", "0");
  listLabel.appendChild(count);
  inbox.appendChild(listLabel);
  const list = $("div", null, "rw-list");
  inbox.appendChild(list);

  const chat = $("div", null, "rw-chat rw-hidden");
  const chatHead = $("div", null, "rw-chathead");
  const back = $("button", "‹", "rw-back");
  const avatar = $("div", "👤", "rw-avatar");
  avatar.title = "عرض الملف الشخصي";
  const chatName = $("div", null, "rw-chatname");
  chatName.append($("strong", "المحادثة"), $("small", "محادثة خاصة"));
  const reloadMessages = $("button", "↻", "rw-refresh");
  chatHead.append(back, avatar, chatName, reloadMessages);
  chat.appendChild(chatHead);

  const messageList = $("div", null, "rw-messages");
  chat.appendChild(messageList);

  const composer = $("div", null, "rw-composer");
  const messageInput = document.createElement("input");
  messageInput.placeholder = "اكتب رسالة...";
  messageInput.maxLength = 2000;
  const mic = $("button", "🎙", "rw-mic");
  mic.type = "button";
  mic.title = "تسجيل رسالة صوتية";
  const send = $("button", "➤", "rw-send");
  send.type = "button";
  composer.append(messageInput, mic, send);
  chat.appendChild(composer);

  box.append(inbox, chat);
  const status = $("div", null, "rw-status");
  panel.append(box, status);

  const appMain = document.querySelector("main.container");
  if (appMain) appMain.appendChild(panel);
  else document.body.appendChild(panel);

  function say(text) { status.textContent = text || ""; }
  function closeChannel() {
    if (channel) {
      db().removeChannel(channel);
      channel = null;
    }
  }
  function findPlayer(id) {
    return players.find(p => p.user_id === id);
  }
  function playerName(id) {
    return findPlayer(id)?.player_name || "لاعب";
  }
  function getOther(item) {
    return participants.find(p => p.conversation_id === item.id && p.user_id !== uid());
  }
  function chatNameFor(item) {
    if (item.kind === "group") return item.title || "مجموعة خاصة";
    const other = getOther(item);
    return other ? playerName(other.user_id) : "محادثة خاصة";
  }
  function verifiedMark(player) {
    return player?.is_verified ? " ✓" : "";
  }
  function avatarElement(player, group) {
    const el = $("div", group ? "👥" : (player?.player_name?.charAt(0) || "👤"), "rw-avatar" + (group ? " group" : ""));
    if (player?.avatar_url) {
      const img = document.createElement("img");
      img.src = player.avatar_url;
      img.alt = "";
      img.onerror = () => img.remove();
      el.replaceChildren(img);
    }
    return el;
  }
  function timeText(value) {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const today = new Date();
    if (d.toDateString() === today.toDateString())
      return d.toLocaleTimeString("ar-IQ", {hour:"2-digit",minute:"2-digit"});
    return d.toLocaleDateString("ar-IQ", {day:"numeric",month:"short"});
  }

  function showProfile(player) {
    if (!player) return;
    const overlay = $("div", null, "rw-profile");
    const card = $("div", null, "rw-profile-card");
    const cover = $("div", null, "rw-cover");
    if (player.cover_url) cover.style.background = `center/cover url("${player.cover_url}")`;
    const body = $("div", null, "rw-profile-body");
    const img = document.createElement("img");
    img.className = "rw-profile-avatar";
    img.src = player.avatar_url || "";
    img.alt = "";
    img.onerror = () => { img.style.visibility = "hidden"; };
    const name = $("div", player.player_name || "لاعب", "rw-profile-name");
    if (player.is_verified) name.appendChild($("span", "✓", "rw-verified"));
    const username = $("div", player.username ? "@" + player.username : "لا يوجد اسم مستخدم", "rw-profile-user");
    const bio = $("div", player.bio || "لا توجد نبذة شخصية بعد.", "rw-profile-bio");
    const stats = $("div", null, "rw-profile-stats");
    stats.append(
      makeStat("الغرفة", player.room_id ?? "—"),
      makeStat("النقاط", player.points ?? 0)
    );
    const close = $("button", "إغلاق", "rw-primary");
    close.style.width = "100%";
    close.addEventListener("click", () => overlay.remove());
    body.append(img, name, username, bio, stats, close);
    card.append(cover, body);
    overlay.appendChild(card);
    overlay.addEventListener("click", e => { if (e.target === overlay) overlay.remove(); });
    panel.appendChild(overlay);
  }
  function makeStat(label, value) {
    const el = $("div", null, "rw-stat");
    el.append($("strong", String(value)), document.createTextNode(label));
    return el;
  }

  async function loadPlayers() {
    const {data,error} = await db().from("players")
      .select("user_id,player_name,room_id,username,bio,avatar_url,cover_url,points,is_verified")
      .order("player_name");
    if (error) throw error;
    players = data || [];

    playerSelect.replaceChildren();
    const first = $("option", "اختر اللاعب");
    first.value = "";
    playerSelect.appendChild(first);

    players.filter(p => p.user_id !== uid()).forEach(p => {
      const option = $("option", `${p.player_name || "لاعب"}${p.is_verified ? " ✓" : ""} — الغرفة ${p.room_id ?? "—"}`);
      option.value = p.user_id;
      playerSelect.appendChild(option);
    });

    membersBox.replaceChildren();
    players.filter(p => p.user_id !== uid()).forEach(p => {
      const label = $("label", null, "rw-member");
      const check = document.createElement("input");
      check.type = "checkbox";
      check.value = p.user_id;
      label.append(check, $("span", `${p.player_name || "لاعب"} — الغرفة ${p.room_id ?? "—"}`));
      membersBox.appendChild(label);
    });
    if (!players.some(p => p.user_id !== uid())) membersBox.append($("p", "لا يوجد لاعبون آخرون حالياً."));
  }

  async function loadInbox() {
    if (!uid()) return;
    say("جارٍ تحديث المحادثات...");
    const {data: memberships,error:me} = await db().from("chat_participants")
      .select("conversation_id,user_id,member_role").eq("user_id", uid());
    if (me) throw me;
    const ids = [...new Set((memberships || []).map(x => x.conversation_id))];

    if (!ids.length) {
      conversations = [];
      participants = [];
      latest = {};
      renderInbox();
      say("");
      return;
    }

    const {data: chats,error:ce} = await db().from("chat_conversations")
      .select("id,kind,title,owner_id,avatar_url,created_at,direct_user_low,direct_user_high")
      .in("id", ids).in("kind", ["direct","group"]);
    if (ce) throw ce;
    conversations = chats || [];

    const chatIds = conversations.map(x => x.id);
    const {data: people,error:pe} = await db().from("chat_participants")
      .select("conversation_id,user_id,member_role").in("conversation_id", chatIds);
    if (pe) throw pe;
    participants = people || [];

    const {data: msgs,error:me2} = await db().from("chat_messages")
      .select("id,conversation_id,sender_id,body,created_at,message_type")
      .in("conversation_id", chatIds).order("created_at", {ascending:false}).limit(300);
    if (me2) throw me2;

    latest = {};
    (msgs || []).forEach(m => { if (!latest[m.conversation_id]) latest[m.conversation_id] = m; });
    conversations.sort((a,b) => new Date(latest[b.id]?.created_at || b.created_at) - new Date(latest[a.id]?.created_at || a.created_at));
    renderInbox();
    say("");
  }

  function renderInbox() {
    list.replaceChildren();
    const term = search.value.trim().toLowerCase();
    const rows = conversation
