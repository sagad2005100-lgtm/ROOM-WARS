(function () {
  "use strict";

  let conversationId = null;
  let realtimeChannel = null;
  let players = [];
  let conversations = [];
  let participants = [];
  let busy = false;

  const style = document.createElement("style");

  style.textContent = `
    #roomWarsChat {
      margin:16px 0;
      color:#f4f7ff;
      font-family:inherit;
    }

    #roomWarsChat * { box-sizing:border-box; }

    #roomWarsChat .rw-head {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px;
      margin-bottom:18px;
    }

    #roomWarsChat .rw-heading {
      display:flex;
      align-items:center;
      gap:11px;
    }

    #roomWarsChat .rw-heading-icon {
      width:46px;
      height:46px;
      border-radius:15px;
      display:grid;
      place-items:center;
      background:linear-gradient(135deg,#2879ed,#7048d9);
      font-size:22px;
    }

    #roomWarsChat h2,
    #roomWarsChat h3 { margin:0; }

    #roomWarsChat h2 {
      font-size:20px;
      font-weight:800;
    }

    #roomWarsChat .rw-subtitle {
      color:#899bb8;
      font-size:11px;
      margin-top:4px;
    }

    #roomWarsChat button {
      border:0;
      border-radius:12px;
      padding:12px 14px;
      background:linear-gradient(135deg,#347fe0,#5267dc);
      color:white;
      font-weight:700;
      cursor:pointer;
      font-size:13px;
      margin:3px 0;
      transition:transform .18s,opacity .18s;
    }

    #roomWarsChat button:active {
      transform:scale(.97);
    }

    #roomWarsChat button:disabled {
      opacity:.5;
      cursor:not-allowed;
    }

    #roomWarsChat button.secondary {
      background:#202e45;
      border:1px solid #344765;
    }

    #roomWarsChat input,
    #roomWarsChat select {
      width:100%;
      padding:13px;
      margin:7px 0;
      border-radius:12px;
      border:1px solid #2c405e;
      background:#0b1425;
      color:white;
      font-size:14px;
      outline:none;
    }

    #roomWarsChat input:focus,
    #roomWarsChat select:focus {
      border-color:#4b91f4;
      box-shadow:0 0 0 3px #347fe022;
    }

    #roomWarsChat .rw-search {
      position:relative;
      margin:14px 0;
    }

    #roomWarsChat .rw-search input {
      padding-right:42px;
      background:#101d31;
    }

    #roomWarsChat .rw-search-icon {
      position:absolute;
      right:15px;
      top:18px;
      color:#91a6c8;
      font-size:17px;
    }

    #roomWarsChat .rw-actions {
      display:grid;
      grid-template-columns:1fr 1fr;
      gap:9px;
      margin:12px 0 16px;
    }

    #roomWarsChat .rw-actions button {
      width:100%;
      min-height:48px;
    }

    #roomWarsChat .rw-list {
      display:grid;
      gap:9px;
      margin-top:12px;
    }

    #roomWarsChat .rw-item {
      display:flex;
      align-items:center;
      gap:12px;
      width:100%;
      text-align:right;
      padding:13px;
      border:1px solid #263b59;
      border-radius:16px;
      background:linear-gradient(145deg,#111f34,#0c1729);
      color:white;
      cursor:pointer;
      margin:0;
    }

    #roomWarsChat .rw-avatar {
      width:49px;
      height:49px;
      min-width:49px;
      border-radius:50%;
      display:flex;
      align-items:center;
      justify-content:center;
      background:#263f65;
      color:#d5e7ff;
      font-size:21px;
      font-weight:bold;
      overflow:hidden;
      border:2px solid #39577f;
    }

    #roomWarsChat .rw-avatar img {
      width:100%;
      height:100%;
      object-fit:cover;
    }

    #roomWarsChat .rw-item-info {
      min-width:0;
      flex:1;
    }

    #roomWarsChat .rw-item-title {
      font-size:14px;
      font-weight:800;
      margin-bottom:6px;
    }

    #roomWarsChat .rw-item-sub {
      font-size:11px;
      color:#91a3c0;
      overflow:hidden;
      text-overflow:ellipsis;
      white-space:nowrap;
    }

    #roomWarsChat .rw-item-arrow {
      color:#8299bd;
      font-size:20px;
    }

    #roomWarsChat .rw-section-label {
      color:#91a3c0;
      font-size:12px;
      margin:17px 2px 8px;
    }

    #roomWarsChat .rw-form {
      background:#101d31;
      border:1px solid #2b405f;
      padding:15px;
      border-radius:16px;
      margin:12px 0;
    }

    #roomWarsChat .rw-form h3 {
      font-size:15px;
      margin-bottom:10px;
    }

    #roomWarsChat .rw-form p {
      color:#9aabc5;
      font-size:12px;
    }

    #roomWarsChat .rw-form-actions {
      display:flex;
      gap:8px;
      flex-wrap:wrap;
    }

    #roomWarsChat .rw-members {
      max-height:220px;
      overflow-y:auto;
      border:1px solid #293d5a;
      border-radius:12px;
      padding:7px;
      margin:8px 0;
    }

    #roomWarsChat .rw-member {
      display:flex;
      align-items:center;
      gap:10px;
      padding:10px;
      border-bottom:1px solid #263650;
      font-size:13px;
    }

    #roomWarsChat .rw-member:last-child {
      border:0;
    }

    #roomWarsChat .rw-member input {
      width:18px;
      height:18px;
      margin:0;
      accent-color:#438cf0;
    }

    #roomWarsChat .rw-chat-top {
      display:flex;
      align-items:center;
      gap:11px;
      padding:5px 0 14px;
      border-bottom:1px solid #293b5a;
    }

    #roomWarsChat .rw-chat-top button {
      min-width:65px;
      margin:0;
    }

    #roomWarsChat .rw-chat-person {
      min-width:0;
      flex:1;
    }

    #roomWarsChat .rw-chat-person h3 {
      font-size:15px;
      overflow:hidden;
      text-overflow:ellipsis;
      white-space:nowrap;
    }

    #roomWarsChat .rw-chat-person p {
      color:#8fa3c3;
      font-size:11px;
      margin:4px 0 0;
    }

    #rwChatMessages {
      height:min(55vh,480px);
      min-height:300px;
      overflow-y:auto;
      padding:14px 10px;
      background:#091321;
      border:1px solid #263a57;
      border-radius:16px;
      margin:13px 0;
      display:flex;
      flex-direction:column;
      scroll-behavior:smooth;
    }

    #roomWarsChat .rw-message {
      max-width:84%;
      width:max-content;
      background:#1a2a43;
      padding:10px 13px;
      border-radius:15px 15px 15px 5px;
      margin:6px 0;
      overflow-wrap:anywhere;
      line-height:1.8;
      font-size:14px;
      white-space:pre-wrap;
    }

    #roomWarsChat .rw-message.mine {
      background:linear-gradient(135deg,#225c9d,#314f9d);
      margin-right:auto;
      border-radius:15px 15px 5px 15px;
    }

    #roomWarsChat .rw-sender {
      color:#9ccaff;
      font-size:11px;
      font-weight:bold;
      margin-bottom:4px;
    }

    #roomWarsChat .rw-time {
      color:#a2b2ca;
      font-size:10px;
      margin-top:5px;
      text-align:left;
    }

    #roomWarsChat .rw-send {
      display:flex;
      gap:8px;
      align-items:center;
      padding:5px 0;
    }

    #roomWarsChat .rw-send input {
      flex:1;
      min-width:0;
      margin:0;
      border-radius:25px;
      padding:13px 16px;
    }

    #roomWarsChat .rw-send button {
      min-width:75px;
      margin:0;
      border-radius:25px;
    }

    #roomWarsChat .rw-status {
      color:#f2c66d;
      font-size:12px;
      min-height:22px;
      line-height:1.7;
      margin-top:9px;
      overflow-wrap:anywhere;
    }

    #roomWarsChat .rw-empty {
      color:#91a0bb;
      text-align:center;
      padding:35px 12px;
      font-size:13px;
      line-height:2;
      background:#101d30;
      border:1px dashed #314766;
      border-radius:15px;
    }

    #roomWarsChat .rw-hidden {
      display:none !important;
    }

    @media(max-width:390px) {
      #roomWarsChat .rw-actions {
        grid-template-columns:1fr;
      }

      #roomWarsChat .rw-item {
        padding:11px;
      }

      #roomWarsChat .rw-avatar {
        width:44px;
        height:44px;
        min-width:44px;
      }
    }
  `;

  document.head.appendChild(style);

  function el(tag, text, className) {
    const node = document.createElement(tag);

    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }

    if (className) {
      node.className = className;
    }

    return node;
  }

  const panel = el("section");
  panel.id = "roomWarsChat";
  panel.className = "panel hidden";

  const header = el("div", undefined, "rw-head");
  const heading = el("div", undefined, "rw-heading");

  heading.appendChild(
    el("div", "💬", "rw-heading-icon")
  );

  const headingText = el("div");
  headingText.appendChild(el("h2", "الرسائل"));

  headingText.appendChild(
    el("div", "تواصل مع اللاعبين والمجموعات", "rw-subtitle")
  );

  heading.appendChild(headingText);

  const refreshBtn = el("button", "↻", "secondary");
  refreshBtn.title = "تحديث المحادثات";

  header.append(heading, refreshBtn);
  panel.appendChild(header);

  const inboxView = el("div");

  const actions = el("div", undefined, "rw-actions");

  const newDirectBtn = el("button", "✉️ رسالة خاصة");
  const newGroupBtn = el("button", "👥 إنشاء مجموعة");

  actions.append(newDirectBtn, newGroupBtn);
  inboxView.appendChild(actions);

  const directForm = el("div", undefined, "rw-form rw-hidden");

  directForm.appendChild(
    el("h3", "✉️ محادثة خاصة")
  );

  directForm.appendChild(
    el("p", "اختر اللاعب الذي تريد بدء محادثة معه.")
  );

  const directSelect = el("select");

  const directPlaceholder = el("option", "اختر اللاعب");
  directPlaceholder.value = "";

  directSelect.appendChild(directPlaceholder);
  directForm.appendChild(directSelect);

  const directFormActions = el("div", undefined, "rw-form-actions");

  const directOpenBtn = el("button", "فتح المحادثة");
  const directCancelBtn = el("button", "إلغاء", "secondary");

  directFormActions.append(directOpenBtn, directCancelBtn);
  directForm.appendChild(directFormActions);

  inboxView.appendChild(directForm);

  const groupForm = el("div", undefined, "rw-form rw-hidden");

  groupForm.appendChild(
    el("h3", "👥 إنشاء مجموعة جديدة")
  );

  groupForm.appendChild(
    el("p", "أنشئ مجموعة خاصة وتواصل مع اللاعبين الذين تختارهم.")
  );

  const groupName = el("input");
  groupName.placeholder = "اسم المجموعة";
  groupName.maxLength = 60;

  groupForm.appendChild(groupName);

  const groupAvatar = el("input");
  groupAvatar.placeholder = "رابط صورة المجموعة (اختياري)";

  groupForm.appendChild(groupAvatar);

  groupForm.appendChild(
    el("p", "حدد أعضاء المجموعة:")
  );

  const memberList = el("div", undefined, "rw-members");
  groupForm.appendChild(memberList);

  const groupFormActions = el("div", undefined, "rw-form-actions");

  const createGroupBtn = el("button", "إنشاء المجموعة");
  const cancelGroupBtn = el("button", "إلغاء", "secondary");

  groupFormActions.append(createGroupBtn, cancelGroupBtn);
  groupForm.appendChild(groupFormActions);

  inboxView.appendChild(groupForm);

  const searchBox = el("div", undefined, "rw-search");

  searchBox.appendChild(
    el("span", "⌕", "rw-search-icon")
  );

  const searchInput = el("input");
  searchInput.placeholder = "ابحث عن محادثة...";
  searchInput.autocomplete = "off";

  searchBox.appendChild(searchInput);
  inboxView.appendChild(searchBox);

  inboxView.appendChild(
    el("div", "محادثاتك", "rw-section-label")
  );

  const inboxList = el("div", undefined, "rw-list");
  inboxView.appendChild(inboxList);

  const chatView = el("div", undefined, "rw-hidden");

  const chatTop = el("div", undefined, "rw-chat-top");

  const backBtn = el("button", "رجوع", "secondary");

  const chatPerson = el("div", undefined, "rw-chat-person");

  const chatTitle = el("h3", "المحادثة");
  const chatSubtitle = el("p", "محادثة خاصة");

  chatPerson.append(chatTitle, chatSubtitle);
  chatTop.append(backBtn, chatPerson);

  chatView.appendChild(chatTop);

  const messages = el("div");
  messages.id = "rwChatMessages";

  chatView.appendChild(messages);

  const sendRow = el("div", undefined, "rw-send");

  const messageInput = el("input");
  messageInput.placeholder = "اكتب رسالتك...";
  messageInput.maxLength = 2000;
  messageInput.autocomplete = "off";

  const sendBtn = el("button", "إرسال");

  sendRow.append(messageInput, sendBtn);
  chatView.appendChild(sendRow);

  panel.append(inboxView, chatView);

  const status = el("div", undefined, "rw-status");
  panel.appendChild(status);

  const accountSection = document.querySelector(".auth-card");

  if (accountSection) {
    accountSection.insertAdjacentElement("afterend", panel);
  }

  function setStatus(message) {
    status.textContent = message || "";
  }

  function closeRealtime() {
    if (realtimeChannel && typeof client !== "undefined") {
      client.removeChannel(realtimeChannel);
      realtimeChannel = null;
    }
  }

  function currentUserId() {
    return currentSession && currentSession.user
      ? currentSession.user.id
      : null;
  }

  function playerName(userId) {
    const player = players.find(p => p.user_id === userId);

    return player
      ? player.player_name
      : "لاعب";
  }

  function showInbox() {
    closeRealtime();

    conversationId = null;

    chatView.classList.add("rw-hidden");
    inboxView.classList.remove("rw-hidden");

    messages.replaceChildren();
    messageInput.value = "";

    setStatus("");
  }

  function showChatPanel(session) {
    const loggedIn = !!session;

    panel.classList.toggle("hidden", !loggedIn);

    if (!loggedIn) {
      closeRealtime();

      conversationId = null;

      messages.replaceChildren();
      inboxList.replaceChildren();

      return;
    }

    loadInbox().catch(error => {
      setStatus("تعذر تحميل الرسائل: " + error.message);
    });
  }

  async function loadPlayers() {
    const { data, error } = await client
      .from("players")
      .select("user_id,player_name,room_id")
      .order("player_name");

    if (error) throw error;

    players = (data || []).filter(
      p => p.user_id !== currentUserId()
    );

    directSelect.replaceChildren();

    const placeholder = el("option", "اختر اللاعب");
    placeholder.value = "";

    directSelect.appendChild(placeholder);

    players.forEach(player => {
      const option = el(
        "option",
        player.player_name + " — الغرفة " + player.room_id
      );

      option.value = player.user_id;

      directSelect.appendChild(option);
    });

    memberList.replaceChildren();

    if (!players.length) {
      memberList.appendChild(
        el("div", "لا يوجد لاعبون آخرون حالياً.", "rw-empty")
      );

      return;
    }

    players.forEach(player => {
      const label = el("label", undefined, "rw-member");

      const checkbox = el("input");
      checkbox.type = "checkbox";
      checkbox.value = player.user_id;

      label.append(
        checkbox,
        el(
          "span",
          player.player_name + " — الغرفة " + player.room_id
        )
      );

      memberList.appendChild(label);
    });
  }

  async function loadInbox() {
    if (!currentUserId()) return;

    setStatus("جارٍ تحميل المحادثات...");

    await loadPlayers();

    const { data: myMemberships, error: membershipError } =
      await client
        .from("chat_participants")
        .select("conversation_id,user_id,member_role")
        .eq("user_id", currentUserId());

    if (membershipError) throw membershipError;

    const ids = [...new Set(
      (myMemberships || []).map(p => p.conversation_id)
    )];

    if (!ids.length) {
      conversations = [];
      participants = [];

      renderInbox();

      setStatus(
        "لا توجد محادثات بعد. ابدأ رسالة أو أنشئ مجموعة."
      );

      return;
    }

    const { data: chats, error: chatsError } = await client
      .from("chat_conversations")
      .select(
        "id,kind,title,owner_id,avatar_url,created_at,direct_user_low,direct_user_high"
      )
      .in("id", ids)
      .in("kind", ["direct", "group"])
      .order("created_at", { ascending: false });

    if (chatsError) throw chatsError;

    conversations = chats || [];

    if (!conversations.length) {
      participants = [];
      renderInbox();
      setStatus("لا توجد محادثات حالياً.");
      return;
    }

    const { data: allMembers, error: membersError } = await client
      .from("chat_participants")
      .select("conversation_id,user_id,member_role")
      .in(
        "conversation_id",
        conversations.map(c => c.id)
      );

    if (membersError) throw membersError;

    participants = allMembers || [];

    renderInbox();
    setStatus("");
  }

  function conversationDisplayName(chat) {
    if (chat.kind === "group") {
      return chat.title || "مجموعة جديدة";
    }

    const other = participants.find(
      p =>
        p.conversation_id === chat.id &&
        p.user_id !== currentUserId()
    );

    return other
      ? playerName(other.user_id)
      : "محادثة خاصة";
  }

  function renderInbox() {
    inboxList.replaceChildren();

    const term = searchInput.value.trim().toLowerCase();

    const filtered = conversations.filter(chat => {
      const name = conversationDisplayName(chat);

      return name.toLowerCase().includes(term);
    });

    if (!filtered.length) {
      const emptyText = term
        ? "لم يتم العثور على محادثة بهذا الاسم."
        : "ما عندك محادثات حالياً. ابدأ رسالة خاصة أو أنشئ مجموعة.";

      const empty = el("div", undefined, "rw-empty");

      empty.appendChild(
        el("span", "💬", "rw-empty-icon")
      );

      empty.appendChild(el("div", emptyText));

      inboxList.appendChild(empty);

      return;
    }

    filtered.forEach(chat => {
      const name = conversationDisplayName(chat);

      const item = el("button", undefined, "rw-item");

      const avatar = el("div", undefined, "rw-avatar");

      if (chat.avatar_url) {
        const img = document.createElement("img");

        img.src = chat.avatar_url;
        img.alt = "";

        img.onerror = () => {
          avatar.textContent =
            chat.kind === "group" ? "👥" : "👤";
        };

        avatar.appendChild(img);
      } else {
        avatar.textContent =
          chat.kind === "group" ? "👥" : "👤";
      }

      const info = el("div", undefined, "rw-item-info");

      info.appendChild(
        el("div", name, "rw-item-title")
      );

      const count = participants.filter(
        p => p.conversation_id === chat.id
      ).length;

      const subtitle = chat.kind === "group"
        ? "مجموعة خاصة • " + count + " أعضاء"
        : "محادثة خاصة";

      info.appendChild(
        el("div", subtitle, "rw-item-sub")
      );

      item.append(
        avatar,
        info,
        el("span", "‹", "rw-item-arrow")
      );

      item.addEventListener("click", () => {
        openConversation(chat.id, name).catch(error => {
          setStatus("تعذر فتح المحادثة: " + error.message);
        });
      });

      inboxList.appendChild(item);
    });
  }

  async function openConversation(id, title) {
    if (!id) return;

    closeRealtime();

    conversationId = id;

    inboxView.classList.add("rw-hidden");
    chatView.classList.remove("rw-hidden");

    chatTitle.textContent = title;

    const chat = conversations.find(c => c.id === id);

    chatSubtitle.textContent =
      chat && chat.kind === "group"
        ? "مجموعة خاصة"
        : "محادثة خاصة";

    messages.replaceChildren();

    setStatus("جارٍ تحميل الرسائل...");

    await loadMessages();

    if (conversationId !== id) return;

    realtimeChannel = client
      .channel("rw-chat-" + id)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "chat_messages",
          filter: "conversation_id=eq." + id
        },
        () => {
          if (conversationId === id) {
            loadMessages().catch(error => {
              setStatus("تعذر تحديث الرسائل: " + error.message);
            });
          }
        }
      )
            .subscribe(state => {
        if (state === "SUBSCRIBED") {
          setStatus("متصل — المحادثة محدثة مباشرة.");
        } else if (
          state === "CHANNEL_ERROR" ||
          state === "TIMED_OUT"
        ) {
          setStatus("تعذر الاتصال المباشر. حاول تحديث المحادثة.");
        }
      });
  }

  async function loadMessages() {
    if (!conversationId) return;

    const id = conversationId;

    const { data, error } = await client
      .from("chat_messages")
      .select("id,sender_id,body,created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) throw error;
    if (id !== conversationId) return;

    messages.replaceChildren();

    if (!data || !data.length) {
      messages.appendChild(
        el("div", "ابدأ المحادثة بإرسال أول رسالة 👋", "rw-empty")
      );
      return;
    }

    data.forEach(msg => {
      const mine = msg.sender_id === currentUserId();

      const bubble = el(
        "div",
        undefined,
        "rw-message" + (mine ? " mine" : "")
      );

      if (!mine) {
        bubble.appendChild(
          el("div", playerName(msg.sender_id), "rw-sender")
        );
      }

      bubble.appendChild(el("div", msg.body));

      const time = new Date(msg.created_at);

      bubble.appendChild(
        el("div", time.toLocaleString("ar-IQ"), "rw-time")
      );

      messages.appendChild(bubble);
    });

    messages.scrollTop = messages.scrollHeight;
  }

  async function openDirectChat() {
    const otherId = directSelect.value;

    if (!otherId) {
      setStatus("اختر لاعباً أولاً.");
      return;
    }

    setStatus("جارٍ فتح المحادثة الخاصة...");
    directOpenBtn.disabled = true;

    try {
      const { data, error } = await client.rpc(
        "create_or_get_direct_chat",
        {
          p_other_user_id: otherId
        }
      );

      if (error) throw error;

      const name = playerName(otherId);

      directForm.classList.add("rw-hidden");

      await loadInbox();
      await openConversation(data, name);

    } catch (error) {
      setStatus("تعذر فتح المحادثة: " + error.message);

    } finally {
      directOpenBtn.disabled = false;
    }
  }

  async function createGroup() {
    if (busy) return;

    const title = groupName.value.trim();
    const avatarUrl = groupAvatar.value.trim();

    const selectedIds = Array.from(
      memberList.querySelectorAll(
        'input[type="checkbox"]:checked'
      )
    ).map(input => input.value);

    if (title.length < 2) {
      setStatus("اكتب اسم المجموعة، ويجب أن يكون حرفين على الأقل.");
      return;
    }

    if (!selectedIds.length) {
      setStatus("اختر لاعباً واحداً على الأقل.");
      return;
    }

    if (avatarUrl && !/^https?:\/\/\S+$/i.test(avatarUrl)) {
      setStatus("رابط الصورة غير صحيح.");
      return;
    }

    busy = true;
    createGroupBtn.disabled = true;

    setStatus("جارٍ إنشاء المجموعة...");

    try {
      const { data, error } = await client.rpc(
        "create_group_chat",
        {
          p_title: title,
          p_member_ids: selectedIds,
          p_avatar_url: avatarUrl || null
        }
      );

      if (error) throw error;

      groupName.value = "";
      groupAvatar.value = "";

      memberList
        .querySelectorAll('input[type="checkbox"]')
        .forEach(checkbox => {
          checkbox.checked = false;
        });

      groupForm.classList.add("rw-hidden");

      await loadInbox();
      await openConversation(data, title);

      setStatus("تم إنشاء المجموعة بنجاح.");

    } catch (error) {
      setStatus("تعذر إنشاء المجموعة: " + error.message);

    } finally {
      busy = false;
      createGroupBtn.disabled = false;
    }
  }

  async function sendMessage() {
    if (busy) return;

    if (!conversationId || !currentUserId()) {
      setStatus("افتح محادثة أولاً.");
      return;
    }

    const body = messageInput.value.trim();

    if (!body) return;

    busy = true;
    sendBtn.disabled = true;

    const activeConversation = conversationId;

    try {
      const { error } = await client
        .from("chat_messages")
        .insert({
          conversation_id: activeConversation,
          sender_id: currentUserId(),
          body: body
        });

      if (error) throw error;

      messageInput.value = "";

      if (conversationId === activeConversation) {
        await loadMessages();
      }

      setStatus("تم إرسال الرسالة.");

    } catch (error) {
      setStatus("تعذر إرسال الرسالة: " + error.message);

    } finally {
      busy = false;
      sendBtn.disabled = false;
    }
  }

  newDirectBtn.addEventListener("click", async () => {
    groupForm.classList.add("rw-hidden");
    directForm.classList.toggle("rw-hidden");

    if (!directForm.classList.contains("rw-hidden")) {
      try {
        await loadPlayers();
        setStatus("اختر اللاعب الذي تريد مراسلته.");
      } catch (error) {
        setStatus(error.message);
      }
    }
  });

  newGroupBtn.addEventListener("click", async () => {
    directForm.classList.add("rw-hidden");
    groupForm.classList.toggle("rw-hidden");

    if (!groupForm.classList.contains("rw-hidden")) {
      try {
        await loadPlayers();
        setStatus("حدد أعضاء المجموعة واكتب اسمها.");
      } catch (error) {
        setStatus(error.message);
      }
    }
  });

  directOpenBtn.addEventListener("click", openDirectChat);

  directCancelBtn.addEventListener("click", () => {
    directForm.classList.add("rw-hidden");
    setStatus("");
  });

  createGroupBtn.addEventListener("click", createGroup);

  cancelGroupBtn.addEventListener("click", () => {
    groupForm.classList.add("rw-hidden");
    setStatus("");
  });

  backBtn.addEventListener("click", () => {
    showInbox();

    loadInbox().catch(error => {
      setStatus(error.message);
    });
  });

  refreshBtn.addEventListener("click", () => {
    if (!currentUserId()) return;

    loadInbox().catch(error => {
      setStatus(error.message);
    });
  });

  searchInput.addEventListener("input", renderInbox);

  sendBtn.addEventListener("click", sendMessage);

  messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      sendMessage();
    }
  });

  client.auth.onAuthStateChange((event, session) => {
    if (session) {
      showChatPanel(session);
    } else {
      showChatPanel(null);
    }
  });

  if (currentSession) {
    showChatPanel(currentSession);
  }

})();
