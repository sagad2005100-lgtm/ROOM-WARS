
(function () {
  "use strict";

  let conversations = [];
  let participants = [];
  let players = [];
  let latest = {};
  let activeId = null;
  let channel = null;
  let busy = false;

  const db = () => client;
  const uid = () => currentSession?.user?.id || null;

  const style = document.createElement("style");
  style.textContent = `
  #roomWarsChat{direction:rtl;color:#edf3ff;width:100%;margin:10px 0;font-family:inherit}
  #roomWarsChat *{box-sizing:border-box}
  #roomWarsChat .rw-box{background:#0b1424;border:1px solid #293e5d;border-radius:22px;overflow:hidden;box-shadow:0 12px 35px #0004}
  #roomWarsChat .rw-head{padding:18px;background:linear-gradient(135deg,#1c3455,#101b30);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #304766}
  #roomWarsChat .rw-brand{display:flex;align-items:center;gap:11px}
  #roomWarsChat .rw-logo{width:46px;height:46px;border-radius:15px;background:linear-gradient(135deg,#398cf1,#7554db);display:grid;place-items:center;font-size:22px}
  #roomWarsChat h2{font-size:18px;margin:0}
  #roomWarsChat .rw-sub{font-size:11px;color:#9bb0d0;margin-top:5px}
  #roomWarsChat button{font-family:inherit;cursor:pointer;font-weight:800;transition:.18s}
  #roomWarsChat button:disabled{opacity:.5;cursor:not-allowed}
  #roomWarsChat .rw-refresh,#roomWarsChat .rw-back{width:40px;height:40px;border:1px solid #3b5272;border-radius:12px;background:#213753;color:white;font-size:19px}
  #roomWarsChat .rw-inbox{padding:15px}
  #roomWarsChat .rw-welcome{margin-bottom:15px}
  #roomWarsChat .rw-welcome h3{font-size:17px;margin:0}
  #roomWarsChat .rw-welcome p{font-size:11px;color:#91a6c7;margin:6px 0 0}
  #roomWarsChat .rw-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:14px}
  #roomWarsChat .rw-primary,#roomWarsChat .rw-secondary{border-radius:13px;padding:13px 8px;min-height:45px;color:white;font-size:12px}
  #roomWarsChat .rw-primary{background:linear-gradient(135deg,#3989ed,#6256d7)}
  #roomWarsChat .rw-secondary{background:#1b2e49;border:1px solid #354e70}
  #roomWarsChat .rw-search{width:100%;height:45px;border:1px solid #304766;border-radius:13px;background:#111f34;color:white;padding:10px 14px;font:inherit;font-size:13px;outline:none;margin:0 0 13px}
  #roomWarsChat .rw-search:focus{border-color:#5598f1}
  #roomWarsChat .rw-filters{display:flex;gap:7px;margin-bottom:15px;overflow:auto}
  #roomWarsChat .rw-filter{white-space:nowrap;padding:9px 14px;border:1px solid #304766;border-radius:22px;background:#14243b;color:#aabbd5;font-size:11px}
  #roomWarsChat .rw-filter.active{background:#28558b;border-color:#5598f1;color:white}
  #roomWarsChat .rw-label{font-size:12px;color:#a9bad5;font-weight:800;margin:8px 2px 10px;display:flex;justify-content:space-between}
  #roomWarsChat .rw-list{display:grid;gap:5px}
  #roomWarsChat .rw-item{width:100%;display:flex;align-items:center;gap:11px;padding:12px 9px;border:1px solid transparent;border-radius:15px;background:transparent;color:white;text-align:right}
  #roomWarsChat .rw-item:hover{background:#172941;border-color:#304766}
  #roomWarsChat .rw-avatar{width:49px;height:49px;flex:0 0 49px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#315b8c,#6354a1);border:2px solid #47658d;font-size:19px;font-weight:900;overflow:hidden}
  #roomWarsChat .rw-avatar.group{border-radius:16px;background:linear-gradient(135deg,#246d75,#4952a2)}
  #roomWarsChat .rw-avatar img{width:100%;height:100%;object-fit:cover}
  #roomWarsChat .rw-info{flex:1;min-width:0}
  #roomWarsChat .rw-line{display:flex;justify-content:space-between;gap:7px;align-items:center}
  #roomWarsChat .rw-name{font-size:13px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #roomWarsChat .rw-time{font-size:9px;color:#91a6c7;white-space:nowrap}
  #roomWarsChat .rw-preview{font-size:11px;color:#91a6c7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:7px}
  #roomWarsChat .rw-empty{padding:35px 15px;text-align:center;border:1px dashed #344b6c;border-radius:16px;background:#111f34;color:#a8bad5;font-size:12px;line-height:2}
  #roomWarsChat .rw-empty strong{display:block;font-size:15px;color:#eef4ff;margin-bottom:5px}
  #roomWarsChat .rw-form{padding:15px;margin:12px 0;border:1px solid #304766;border-radius:16px;background:#122139}
  #roomWarsChat .rw-form h3{margin:0 0 8px;font-size:15px}
  #roomWarsChat .rw-form p{font-size:11px;color:#9aacc8;line-height:1.8}
  #roomWarsChat .rw-form input{width:100%;height:44px;padding:10px;margin:6px 0;border:1px solid #354d70;border-radius:11px;background:#0b1729;color:white;font:inherit;font-size:12px}
  #roomWarsChat .rw-members{max-height:190px;overflow:auto;background:#0b1729;border:1px solid #304664;border-radius:12px;padding:5px}
  #roomWarsChat .rw-member{display:flex;gap:10px;align-items:center;padding:10px;border-bottom:1px solid #263b56;font-size:12px}
  #roomWarsChat .rw-member:last-child{border:0}
  #roomWarsChat .rw-member input{width:17px;height:17px;margin:0;accent-color:#4b91ef}
  #roomWarsChat .rw-form-actions{display:flex;gap:8px;margin-top:10px}
  #roomWarsChat .rw-form-actions button{flex:1}
  #roomWarsChat .rw-chat{background:#0b1424}
  #roomWarsChat .rw-chathead{display:flex;align-items:center;gap:9px;padding:12px;border-bottom:1px solid #293e5d;background:#14243b}
  #roomWarsChat .rw-chatname{flex:1;min-width:0}
  #roomWarsChat .rw-chatname strong{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #roomWarsChat .rw-chatname small{display:block;color:#91a6c7;font-size:10px;margin-top:5px}
  #roomWarsChat .rw-messages{height:min(58vh,520px);min-height:320px;overflow:auto;display:flex;flex-direction:column;gap:9px;padding:15px;background:#0a1423}
  #roomWarsChat .rw-day{align-self:center;padding:6px 12px;border-radius:20px;background:#192b44;color:#a9bad5;font-size:10px;margin:5px}
  #roomWarsChat .rw-bubble{max-width:84%;width:fit-content;padding:10px 13px;border:1px solid #304766;border-radius:15px 15px 15px 5px;background:#192a43;color:#f0f5ff;font-size:13px;line-height:1.8;overflow-wrap:anywhere;white-space:pre-wrap}
  #roomWarsChat .rw-bubble.mine{align-self:flex-start;background:linear-gradient(135deg,#24558b,#344c91);border-color:#426eaa;border-radius:15px 15px 5px 15px}
  #roomWarsChat .rw-sender{font-size:10px;color:#9dc9ff;font-weight:900;margin-bottom:4px}
  #roomWarsChat .rw-msgtime{font-size:9px;color:#a9bad5;text-align:left;margin-top:5px}
  #roomWarsChat .rw-composer{display:flex;gap:8px;padding:11px;background:#111f34;border-top:1px solid #293e5d}
  #roomWarsChat .rw-composer input{flex:1;min-width:0;height:45px;border:1px solid #354d70;border-radius:25px;background:#0b1729;color:white;padding:10px 15px;font:inherit;font-size:13px;outline:none}
  #roomWarsChat .rw-send{width:45px;height:45px;flex:0 0 45px;border-radius:50%;border:0;background:linear-gradient(135deg,#3989ed,#6256d7);color:white;font-size:18px}
  #roomWarsChat .rw-status{padding:6px 13px;min-height:25px;color:#e5bd6c;font-size:10px;overflow-wrap:anywhere}
  #roomWarsChat .rw-hidden{display:none!important}
  @media(max-width:390px){#roomWarsChat .rw-inbox{padding:11px}#roomWarsChat .rw-bubble{max-width:90%}}
  `;
  document.head.appendChild(style);

  const make = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };

  const panel = make("section", null);
  panel.id = "roomWarsChat";
panel.className = "panel";

  const box = make("div", null, "rw-box");
  const head = make("div", null, "rw-head");
  const brand = make("div", null, "rw-brand");
  brand.append(make("div", "💬", "rw-logo"));

  const brandText = make("div");
  brandText.append(make("h2", "ROOM WARS"), make("div", "مركز التواصل بين اللاعبين", "rw-sub"));
  brand.appendChild(brandText);

  const refresh = make("button", "↻", "rw-refresh");
  refresh.type = "button";
  head.append(brand, refresh);
  box.appendChild(head);

  const inbox = make("div", null, "rw-inbox");
  const welcome = make("div", null, "rw-welcome");
  welcome.append(make("h3", "رسائلك"), make("p", "محادثاتك الخاصة ومجموعاتك"));
  inbox.appendChild(welcome);

  const actions = make("div", null, "rw-actions");
  const directBtn = make("button", "✉️ رسالة خاصة", "rw-primary");
  const groupBtn = make("button", "👥 مجموعة جديدة", "rw-secondary");
  actions.append(directBtn, groupBtn);
  inbox.appendChild(actions);

  const directForm = make("div", null, "rw-form rw-hidden");
  directForm.append(make("h3", "محادثة خاصة"), make("p", "اختر اللاعب الذي تريد مراسلته."));
  const playerSelect = document.createElement("select");
  playerSelect.className = "rw-search";
  playerSelect.style.margin = "5px 0";
  directForm.appendChild(playerSelect);
  const directActions = make("div", null, "rw-form-actions");
  const openDirectBtn = make("button", "فتح المحادثة", "rw-primary");
  const cancelDirect = make("button", "إلغاء", "rw-secondary");
  directActions.append(openDirectBtn, cancelDirect);
  directForm.appendChild(directActions);
  inbox.appendChild(directForm);

  const groupForm = make("div", null, "rw-form rw-hidden");
  groupForm.append(make("h3", "إنشاء مجموعة"), make("p", "أنشئ مجموعة خاصة للاعبين."));
  const groupName = document.createElement("input");
  groupName.placeholder = "اسم المجموعة";
  groupName.maxLength = 60;
  const groupAvatar = document.createElement("input");
  groupAvatar.placeholder = "رابط صورة المجموعة (اختياري)";
  groupForm.append(groupName, groupAvatar, make("p", "اختر أعضاء المجموعة:"));
  const membersBox = make("div", null, "rw-members");
  groupForm.appendChild(membersBox);
  const groupActions = make("div", null, "rw-form-actions");
  const createGroupBtn = make("button", "إنشاء المجموعة", "rw-primary");
  const cancelGroup = make("button", "إلغاء", "rw-secondary");
  groupActions.append(createGroupBtn, cancelGroup);
  groupForm.appendChild(groupActions);
  inbox.appendChild(groupForm);

  const search = document.createElement("input");
  search.className = "rw-search";
  search.placeholder = "ابحث عن محادثة...";
  inbox.appendChild(search);

  const filters = make("div", null, "rw-filters");
  let filter = "all";
  [["all","الكل"],["direct","الرسائل الخاصة"],["group","المجموعات"]].forEach(([value,label]) => {
    const b = make("button", label, "rw-filter" + (value === "all" ? " active" : ""));
    b.type = "button";
    b.addEventListener("click", () => {
      filter = value;
      filters.querySelectorAll("button").forEach(x => x.classList.toggle("active", x.dataset.value === value));
      renderInbox();
    });
    b.dataset.value = value;
    filters.appendChild(b);
  });
  inbox.appendChild(filters);

  const listLabel = make("div", null, "rw-label");
  listLabel.append(make("span", "قائمة المحادثات"));
  const count = make("span", "0");
  listLabel.appendChild(count);
  inbox.appendChild(listLabel);

  const list = make("div", null, "rw-list");
  inbox.appendChild(list);

  const chat = make("div", null, "rw-chat rw-hidden");
  const chatHead = make("div", null, "rw-chathead");
  const back = make("button", "‹", "rw-back");
  const avatar = make("div", "👤", "rw-avatar");
  const chatName = make("div", null, "rw-chatname");
  chatName.append(make("strong", "المحادثة"), make("small", "محادثة خاصة"));
  const reloadMessages = make("button", "↻", "rw-refresh");
  chatHead.append(back, avatar, chatName, reloadMessages);
  chat.appendChild(chatHead);

  const messageList = make("div", null, "rw-messages");
  chat.appendChild(messageList);

  const composer = make("div", null, "rw-composer");
  const messageInput = document.createElement("input");
  messageInput.placeholder = "اكتب رسالة...";
  messageInput.maxLength = 2000;
  const send = make("button", "➤", "rw-send");
  send.type = "button";
  composer.append(messageInput, send);
  chat.appendChild(composer);

  box.append(inbox, chat);
  const status = make("div", null, "rw-status");
  panel.append(box, status);

  const appMain = document.querySelector("main.container");
if (appMain) appMain.appendChild(panel);
else document.body.appendChild(panel);
  function say(text) {
    status.textContent = text || "";
  }

  function closeChannel() {
    if (channel) {
      db().removeChannel(channel);
      channel = null;
    }
  }

  function playerName(id) {
    return players.find(p => p.user_id === id)?.player_name || "لاعب";
  }

  function getOther(chatItem) {
    return participants.find(p =>
      p.conversation_id === chatItem.id && p.user_id !== uid()
    );
  }

  function chatNameFor(item) {
    if (item.kind === "group") return item.title || "مجموعة خاصة";
    const other = getOther(item);
    return other ? playerName(other.user_id) : "محادثة خاصة";
  }

  function timeText(value) {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const today = new Date();
    if (d.toDateString() === today.toDateString()) {
      return d.toLocaleTimeString("ar-IQ", {hour:"2-digit",minute:"2-digit"});
    }
    return d.toLocaleDateString("ar-IQ", {day:"numeric",month:"short"});
  }

  async function loadPlayers() {
    const {data,error} = await db().from("players")
      .select("user_id,player_name,room_id").order("player_name");
    if (error) throw error;

    players = (data || []).filter(p => p.user_id !== uid());

    playerSelect.replaceChildren();
    const first = make("option", "اختر اللاعب");
    first.value = "";
    playerSelect.appendChild(first);

    players.forEach(p => {
      const option = make("option", p.player_name + " — الغرفة " + p.room_id);
      option.value = p.user_id;
      playerSelect.appendChild(option);
    });

    membersBox.replaceChildren();
    players.forEach(p => {
      const label = make("label", null, "rw-member");
      const check = document.createElement("input");
      check.type = "checkbox";
      check.value = p.user_id;
      label.append(check, make("span", p.player_name + " — الغرفة " + p.room_id));
      membersBox.appendChild(label);
    });

    if (!players.length) membersBox.append(make("p", "لا يوجد لاعبون آخرون حالياً."));
  }

  async function loadInbox() {
    if (!uid()) return;
    say("جارٍ تحديث المحادثات...");

    const {data: memberships,error:me} = await db()
      .from("chat_participants")
      .select("conversation_id,user_id,member_role")
      .eq("user_id", uid());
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

    const {data: chats,error:ce} = await db()
      .from("chat_conversations")
      .select("id,kind,title,owner_id,avatar_url,created_at,direct_user_low,direct_user_high")
      .in("id", ids)
      .in("kind", ["direct","group"]);
    if (ce) throw ce;
    conversations = chats || [];

    const chatIds = conversations.map(x => x.id);

    const {data: people,error:pe} = await db()
      .from("chat_participants")
      .select("conversation_id,user_id,member_role")
      .in("conversation_id", chatIds);
    if (pe) throw pe;
    participants = people || [];

    const {data: msgs,error:me2} = await db()
      .from("chat_messages")
      .select("id,conversation_id,sender_id,body,created_at")
      .in("conversation_id", chatIds)
      .order("created_at", {ascending:false})
      .limit(300);
    if (me2) throw me2;

    latest = {};
    (msgs || []).forEach(m => {
      if (!latest[m.conversation_id]) latest[m.conversation_id] = m;
    });

    conversations.sort((a,b) => {
      const ta = latest[a.id]?.created_at || a.created_at;
      const tb = latest[b.id]?.created_at || b.created_at;
      return new Date(tb) - new Date(ta);
    });

    renderInbox();
    say("");
  }

  function renderInbox() {
    list.replaceChildren();
    const term = search.value.trim().toLowerCase();

    const rows = conversations.filter(item => {
      const name = chatNameFor(item).toLowerCase();
      return (filter === "all" || item.kind === filter) && name.includes(term);
    });

    count.textContent = rows.length + " محادثة";

    if (!rows.length) {
      const empty = make("div", null, "rw-empty");
      empty.append(make("strong", term ? "لا توجد نتائج" : "ابدأ أول محادثة"),
        make("span", term ? "جرّب البحث باسم آخر." : "راسل لاعباً أو أنشئ مجموعة خاصة."));
      list.appendChild(empty);
      return;
    }

    rows.forEach(item => {
      const row = make("button", null, "rw-item");
      row.type = "button";

      const av = make("div", null, "rw-avatar" + (item.kind === "group" ? " group" : ""));
      if (item.avatar_url && /^https?:\/\//i.test(item.avatar_url)) {
        const img = document.createElement("img");
        img.src = item.avatar_url;
        img.alt = "";
        img.onerror = () => { av.replaceChildren(); av.textContent = item.kind === "group" ? "👥" : "👤"; };
        av.appendChild(img);
      } else {
        const name = chatNameFor(item);
        av.textContent = item.kind === "group" ? "👥" : (name.charAt(0) || "👤");
      }

      const info = make("div", null, "rw-info");
      const line = make("div", null, "rw-line");
      const name = make("span", chatNameFor(item), "rw-name");
      const last = latest[item.id];
      line.append(name, make("span", timeText(last?.created_at || item.created_at), "rw-time"));

      let preview = "ابدأ المحادثة الآن";
      if (last) preview = (last.sender_id === uid() ? "أنت: " : playerName(last.sender_id) + ": ") + last.body;
      info.append(line, make("div", preview, "rw-preview"));
      row.append(av, info);

      row.addEventListener("click", () => openConversation(item.id).catch(e => say("تعذر فتح المحادثة: " + e.message)));
      list.appendChild(row);
    });
  }

  function renderMessages(rows, id) {
    if (activeId !== id) return;
    messageList.replaceChildren();

    if (!rows.length) {
      messageList.appendChild(make("div", "👋 ابدأ المحادثة بإرسال أول رسالة.", "rw-empty"));
      return;
    }

    let previous = "";
    rows.forEach(m => {
      const d = new Date(m.created_at);
      const day = d.toLocaleDateString("ar-IQ", {year:"numeric",month:"long",day:"numeric"});
      if (day !== previous) {
        messageList.appendChild(make("div", day, "rw-day"));
        previous = day;
      }

      const mine = m.sender_id === uid();
      const bubble = make("div", null, "rw-bubble" + (mine ? " mine" : ""));
      if (!mine) bubble.appendChild(make("div", playerName(m.sender_id), "rw-sender"));
      bubble.appendChild(make("div", m.body || ""));
      bubble.appendChild(make("div", d.toLocaleTimeString("ar-IQ", {hour:"2-digit",minute:"2-digit"}), "rw-msgtime"));
      messageList.appendChild(bubble);
    });
    messageList.scrollTop = messageList.scrollHeight;
  }

  async function loadMessages() {
    if (!activeId) return;
    const id = activeId;
    const {data,error} = await db().from("chat_messages")
      .select("id,sender_id,body,created_at")
      .eq("conversation_id", id)
      .order("created_at", {ascending:true})
      .limit(200);
    if (error) throw error;
    renderMessages(data || [], id);
  }

  async function openConversation(id) {
    closeChannel();
    activeId = id;
    inbox.classList.add("rw-hidden");
    chat.classList.remove("rw-hidden");

    const item = conversations.find(x => x.id === id);
    chatName.querySelector("strong").textContent = item ? chatNameFor(item) : "المحادثة";

    const membersCount = participants.filter(x => x.conversation_id === id).length;
    chatName.querySelector("small").textContent =
      item?.kind === "group" ? "مجموعة خاصة • " + membersCount + " أعضاء" : "محادثة خاصة";

    avatar.replaceChildren();
    if (item?.avatar_url && /^https?:\/\//i.test(item.avatar_url)) {
           const img = document.createElement("img");
      img.src = item.avatar_url;
      img.alt = "";
      img.onerror = () => {
        avatar.replaceChildren();
        avatar.textContent = item.kind === "group" ? "👥" : "👤";
      };
      avatar.appendChild(img);
    } else {
      avatar.textContent = item?.kind === "group"
        ? "👥"
        : (chatNameFor(item || {}).charAt(0) || "👤");
    }

    say("جارٍ تحميل الرسائل...");
    try {
      await loadMessages();
      closeChannel();

      channel = db()
        .channel("room-wars-chat-" + id)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "chat_messages",
            filter: "conversation_id=eq." + id
          },
          async () => {
            try {
              await loadMessages();
              await loadInbox();
            } catch (e) {
              say("تعذر تحديث الرسائل: " + e.message);
            }
          }
        )
        .subscribe();

      say("");
      messageInput.focus();
    } catch (e) {
      say("تعذر تحميل الرسائل: " + e.message);
    }
  }

  async function sendMessage() {
    if (busy || !activeId) return;

    const body = messageInput.value.trim();
    if (!body) return;

    busy = true;
    send.disabled = true;

    try {
      const { error } = await db()
        .from("chat_messages")
        .insert({
          conversation_id: activeId,
          sender_id: uid(),
          body
        });

      if (error) throw error;

      messageInput.value = "";
      await loadMessages();
      await loadInbox();
      say("");
    } catch (e) {
      say("تعذر إرسال الرسالة: " + e.message);
    } finally {
      busy = false;
      send.disabled = false;
    }
  }

  async function createDirect() {
    const otherId = playerSelect.value;
    if (!otherId) {
      say("اختر لاعباً أولاً.");
      return;
    }

    try {
      say("جارٍ فتح المحادثة...");
      const { data, error } = await db().rpc(
        "create_or_get_direct_chat",
        { p_other_user_id: otherId }
      );

      if (error) throw error;

      await loadInbox();
      await openConversation(data);
      directForm.classList.add("rw-hidden");
      say("");
    } catch (e) {
      say("تعذر إنشاء المحادثة: " + e.message);
    }
  }

  async function createGroup() {
    const title = groupName.value.trim();
    const memberIds = [...membersBox.querySelectorAll('input[type="checkbox"]:checked')]
      .map(x => x.value);

    if (title.length < 2) {
      say("اسم المجموعة يجب أن يكون حرفين على الأقل.");
      return;
    }

    if (!memberIds.length) {
      say("اختر لاعباً واحداً على الأقل.");
      return;
    }

    const avatarUrl = groupAvatar.value.trim();

    if (avatarUrl && !/^https?:\/\//i.test(avatarUrl)) {
      say("رابط الصورة يجب أن يبدأ بـ https:// أو http://");
      return;
    }

    try {
      say("جارٍ إنشاء المجموعة...");
      const { data, error } = await db().rpc("create_group_chat", {
        p_title: title,
        p_member_ids: memberIds,
        p_avatar_url: avatarUrl || null
      });

      if (error) throw error;

      groupName.value = "";
      groupAvatar.value = "";
      membersBox.querySelectorAll('input[type="checkbox"]').forEach(x => x.checked = false);
      groupForm.classList.add("rw-hidden");

      await loadInbox();
      await openConversation(data);
      say("");
    } catch (e) {
      say("تعذر إنشاء المجموعة: " + e.message);
    }
  }

  function backToInbox() {
    activeId = null;
    closeChannel();
    chat.classList.add("rw-hidden");
    inbox.classList.remove("rw-hidden");
    loadInbox().catch(e => say("تعذر تحديث المحادثات: " + e.message));
  }

  directBtn.addEventListener("click", () => {
    directForm.classList.toggle("rw-hidden");
    groupForm.classList.add("rw-hidden");
  });

  groupBtn.addEventListener("click", () => {
    groupForm.classList.toggle("rw-hidden");
    directForm.classList.add("rw-hidden");
  });

  cancelDirect.addEventListener("click", () => directForm.classList.add("rw-hidden"));
  cancelGroup.addEventListener("click", () => groupForm.classList.add("rw-hidden"));

  openDirectBtn.addEventListener("click", createDirect);
  createGroupBtn.addEventListener("click", createGroup);

  back.addEventListener("click", backToInbox);
  send.addEventListener("click", sendMessage);

  messageInput.addEventListener("keydown", e => {
    if (e.key === "Enter") sendMessage();
  });

  search.addEventListener("input", renderInbox);
  refresh.addEventListener("click", () => {
    loadInbox().catch(e => say("تعذر التحديث: " + e.message));
    loadPlayers().catch(e => say("تعذر تحميل اللاعبين: " + e.message));
  });

  reloadMessages.addEventListener("click", () => {
    loadMessages().catch(e => say("تعذر تحديث الرسائل: " + e.message));
  });

  if (typeof client !== "undefined" && client.auth) {
    client.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        conversations = [];
        participants = [];
        players = [];
        latest = {};
        activeId = null;
        closeChannel();
        list.replaceChildren();
        messageList.replaceChildren();
        say("سجّل الدخول لعرض رسائلك.");
        return;
      }

      try {
        await loadPlayers();
        await loadInbox();
      } catch (e) {
        say("تعذر تحميل الرسائل: " + e.message);
      }
    });
  }

  loadPlayers().then(loadInbox).catch(e => {
    say("تعذر تشغيل المحادثات: " + e.message);
  });

  window.addEventListener("beforeunload", closeChannel);

  box.addEventListener("click", e => {
    if (e.target.closest("button")) return;
  });

})();
