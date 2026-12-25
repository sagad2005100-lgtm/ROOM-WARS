
(function () {
  "use strict";

  let chatConversationId = null;
  let chatChannel = null;
  let chatPlayers = [];
  let chatBusy = false;

  const style = document.createElement("style");
  style.textContent = `
    #roomWarsChat { margin:20px 0; }
    #roomWarsChat .chat-tabs {
      display:flex; gap:7px; flex-wrap:wrap; margin:12px 0;
    }
    #roomWarsChat button {
      cursor:pointer; border:0; border-radius:9px;
      padding:11px; background:#347fe0; color:white;
      font-weight:bold; font-size:13px;
    }
    #roomWarsChat button.secondary { background:#29364d; }
    #roomWarsChat button:disabled { opacity:.5; }
    #roomWarsChat select,
    #roomWarsChat input {
      width:100%; padding:12px; margin:7px 0;
      border-radius:9px; border:1px solid #344664;
      background:#0b1323; color:white; font-size:14px;
    }
    #rwChatMessages {
      height:300px; overflow-y:auto; padding:10px;
      background:#0b1323; border:1px solid #293b5a;
      border-radius:12px; margin:12px 0;
    }
    .rw-chat-message {
      background:#17243a; padding:10px;
      border-radius:10px; margin:8px 0;
      overflow-wrap:anywhere; line-height:1.7;
    }
    .rw-chat-message.mine { background:#193b60; }
    .rw-chat-name { color:#91bfff; font-size:12px; font-weight:bold; }
    .rw-chat-time { color:#8798b5; font-size:10px; margin-top:4px; }
    #rwChatStatus { color:#f2c66d; font-size:12px; min-height:22px; }
    #rwChatSendRow { display:flex; gap:7px; align-items:center; }
    #rwChatSendRow input { flex:1; min-width:0; }
    #rwChatSendRow button { width:85px; }
  `;
  document.head.appendChild(style);

  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  const panel = element("section", undefined, "panel");
  panel.id = "roomWarsChat";
  panel.classList.add("hidden");

  const heading = element("h2", "💬 مجتمع ROOM WARS");
  panel.appendChild(heading);

  const description = element(
    "p",
    "تواصل مع اللاعبين في الجروب العام أو غرفتك أو عبر الرسائل الخاصة.",
    "muted"
  );
  panel.appendChild(description);

  const tabs = element("div", undefined, "chat-tabs");
  const globalBtn = element("button", "🌍 الجروب العام");
  const roomBtn = element("button", "🏠 جروب غرفتي");
  const directBtn = element("button", "✉️ رسالة خاصة");
  tabs.append(globalBtn, roomBtn, directBtn);
  panel.appendChild(tabs);

  const playerSelect = element("select");
  playerSelect.classList.add("hidden");
  const firstOption = element("option", "اختر لاعباً");
  firstOption.value = "";
  playerSelect.appendChild(firstOption);
  panel.appendChild(playerSelect);

  const conversationTitle = element("h3", "اختر محادثة");
  panel.appendChild(conversationTitle);

  const messages = element("div");
  messages.id = "rwChatMessages";
  panel.appendChild(messages);

  const sendRow = element("div");
  sendRow.id = "rwChatSendRow";
  const messageInput = element("input");
  messageInput.placeholder = "اكتب رسالتك...";
  messageInput.maxLength = 2000;
  messageInput.autocomplete = "off";
  const sendBtn = element("button", "إرسال");
  sendRow.append(messageInput, sendBtn);
  panel.appendChild(sendRow);

  const status = element("div");
  status.id = "rwChatStatus";
  panel.appendChild(status);

  const accountSection = document.querySelector(".auth-card");
  if (accountSection) {
    accountSection.insertAdjacentElement("afterend", panel);
  }

  function setStatus(text) {
    status.textContent = text || "";
  }

  function currentPlayer() {
    if (typeof getMyPlayer !== "function") return null;
    return getMyPlayer();
  }

  function showChat() {
    const loggedIn = !!currentSession;
    panel.classList.toggle("hidden", !loggedIn);
    if (!loggedIn) {
      closeSubscription();
      chatConversationId = null;
    }
  }

  function closeSubscription() {
    if (chatChannel) {
      client.removeChannel(chatChannel);
      chatChannel = null;
    }
  }

  async function loadPlayerList() {
    if (!currentSession) return;

    const { data, error } = await client
      .from("players")
      .select("user_id,player_name,room_id")
      .order("player_name");

    if (error) throw error;

    chatPlayers = (data || []).filter(
      p => p.user_id !== currentSession.user.id
    );

    playerSelect.replaceChildren();
    const placeholder = element("option", "اختر لاعباً");
    placeholder.value = "";
    playerSelect.appendChild(placeholder);

    chatPlayers.forEach(player => {
      const option = element(
        "option",
        player.player_name + " — الغرفة " + player.room_id
      );
      option.value = player.user_id;
      playerSelect.appendChild(option);
    });
  }

  async function loadMessages() {
    if (!chatConversationId) return;

    const conversationId = chatConversationId;
    const { data, error } = await client
      .from("chat_messages")
      .select("id,sender_id,body,created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) {
      setStatus("تعذر تحميل الرسائل: " + error.message);
      return;
    }

    if (conversationId !== chatConversationId) return;

    messages.replaceChildren();

    (data || []).forEach(msg => {
      const player = chatPlayers.find(
        p => p.user_id === msg.sender_id
      );

      const mine = msg.sender_id === currentSession.user.id;
      const name = mine
        ? "أنت"
        : (player ? player.player_name : "لاعب");

      const card = element(
        "div",
        undefined,
        "rw-chat-message" + (mine ? " mine" : "")
      );

      card.appendChild(element("div", name, "rw-chat-name"));
      card.appendChild(element("div", msg.body));

      const time = new Date(msg.created_at);
      card.appendChild(
        element(
          "div",
          time.toLocaleString("ar-IQ"),
          "rw-chat-time"
        )
      );

      messages.appendChild(card);
    });

    messages.scrollTop = messages.scrollHeight;
  }

  async function openConversation(id, title) {
    if (!id) {
      setStatus("لم يتم العثور على المحادثة.");
      return;
    }

    closeSubscription();
    chatConversationId = id;
    conversationTitle.textContent = title;
    messages.replaceChildren();
    setStatus("جارٍ تحميل الرسائل...");

    await loadMessages();

    chatChannel = client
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
          await loadMessages();
        }
      )
      .subscribe((state) => {
        if (state === "SUBSCRIBED") {
          setStatus("متصل — الرسائل تتحدث مباشرة.");
        } else if (state === "CHANNEL_ERROR") {
          setStatus("تعذر الاتصال الفوري. حاول تحديث الصفحة.");
        }
      });
  }

  async function openGlobal() {
    try {
      playerSelect.classList.add("hidden");
      setStatus("جارٍ فتح الجروب العام...");

      const { data, error } = await client
        .from("chat_conversations")
        .select("id")
        .eq("kind", "global")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("الجروب العام غير موجود.");

      await openConversation(data.id, "🌍 الجروب العام");
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function openRoomChat() {
    try {
      playerSelect.classList.add("hidden");

      const mine = currentPlayer();
      if (!mine) {
        setStatus("يجب أن تنضم إلى غرفة أولاً.");
        return;
      }

      setStatus("جارٍ فتح جروب الغرفة...");

      const { data, error } = await client
        .from("chat_conversations")
        .select("id")
        .eq("kind", "room")
        .eq("room_id", mine.room_id)
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("جروب الغرفة غير موجود.");

      await openConversation(
        data.id,
        "🏠 دردشة الغرفة " + mine.room_id
      );
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function openDirectChat() {
    try {
      const otherId = playerSelect.value;
      if (!otherId) {
        setStatus("اختر لاعباً أولاً.");
        return;
      }

      setStatus("جارٍ فتح المحادثة الخاصة...");

      const { data, error } = await client.rpc(
        "create_or_get_direct_chat",
        { p_other_user_id: otherId }
      );

      if (error) throw error;

      const player = chatPlayers.find(p => p.user_id === otherId);
      const name = player ? player.player_name : "اللاعب";

      await openConversation(data, "✉️ محادثة خاصة مع " + name);
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function sendMessage() {
    if (chatBusy) return;

    if (!currentSession || !chatConversationId) {
      setStatus("افتح محادثة أولاً.");
      return;
    }

    const body = messageInput.value.trim();
    if (!body) return;

    chatBusy = true;
    sendBtn.disabled = true;

    try {
      const { error } = await client
        .from("chat_messages")
        .insert({
          conversation_id: chatConversationId,
          sender_id: currentSession.user.id,
          body: body
        });

      if (error) throw error;

      messageInput.value = "";
      await loadMessages();
      setStatus("تم إرسال الرسالة.");
    } catch (error) {
      setStatus("تعذر إرسال الرسالة: " + error.message);
    } finally {
      chatBusy = false;
      sendBtn.disabled = false;
    }
  }

  globalBtn.addEventListener("click", openGlobal);
  roomBtn.addEventListener("click", openRoomChat);

  directBtn.addEventListener("click", async () => {
    playerSelect.classList.remove("hidden");
    setStatus("اختر لاعباً ثم اضغط على زر الرسائل الخاصة مرة أخرى.");
    try {
      await loadPlayerList();
    } catch (error) {
      setStatus(error.message);
    }
  });

  playerSelect.addEventListener("change", () => {
    if (playerSelect.value) openDirectChat();
  });

  sendBtn.addEventListener("click", sendMessage);

  messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter") sendMessage();
  });

  const oldAuthHandler = client.auth.onAuthStateChange;
  client.auth.onAuthStateChange((event, session) => {
    showChat();

    if (session) {
      loadPlayerList().catch(error => setStatus(error.message));
    } else {
      closeSubscription();
      chatConversationId = null;
      messages.replaceChildren();
    }
  });

  showChat();

  if (currentSession) {
    loadPlayerList().catch(error => setStatus(error.message));
  }
})();
