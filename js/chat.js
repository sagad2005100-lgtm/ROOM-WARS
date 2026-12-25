
(function () {
  "use strict";

  let conversationId = null;
  let realtimeChannel = null;
  let players = [];
  let conversations = [];
  let participants = [];
  let latestMessages = {};
  let inboxFilter = "all";
  let loadingInbox = false;
  let sending = false;
  let creatingGroup = false;

  const style = document.createElement("style");

  style.textContent = `
    #roomWarsChat {
      direction: rtl;
      color: #edf3ff;
      font-family: inherit;
      margin: 8px 0 20px;
      width: 100%;
    }

    #roomWarsChat * {
      box-sizing: border-box;
    }

    #roomWarsChat .rw-shell {
      overflow: hidden;
      border: 1px solid #293c5c;
      border-radius: 22px;
      background: #0b1424;
      box-shadow: 0 15px 45px #0004;
    }

    #roomWarsChat .rw-topbar {
      padding: 19px 17px 14px;
      background: linear-gradient(135deg,#182b49,#101b30);
      border-bottom: 1px solid #293d5b;
    }

    #roomWarsChat .rw-topline {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }

    #roomWarsChat .rw-brand {
      display: flex;
      align-items: center;
      gap: 11px;
    }

    #roomWarsChat .rw-brand-icon {
      width: 45px;
      height: 45px;
      display: grid;
      place-items: center;
      border-radius: 15px;
      background: linear-gradient(135deg,#3988f3,#7554db);
      font-size: 21px;
      box-shadow: 0 5px 17px #347fe044;
    }

    #roomWarsChat .rw-brand h2 {
      margin: 0;
      font-size: 19px;
      font-weight: 900;
    }

    #roomWarsChat .rw-brand p {
      margin: 5px 0 0;
      color: #91a8ca;
      font-size: 11px;
    }

    #roomWarsChat button {
      border: 0;
      cursor: pointer;
      font-family: inherit;
      font-weight: 700;
      transition: .18s ease;
    }

    #roomWarsChat button:active {
      transform: scale(.97);
    }

    #roomWarsChat button:disabled {
      opacity: .5;
      cursor: not-allowed;
    }

    #roomWarsChat .rw-icon-btn {
      width: 42px;
      height: 42px;
      border: 1px solid #3a5276;
      border-radius: 13px;
      background: #213755;
      color: #e3edff;
      font-size: 19px;
    }

    #roomWarsChat .rw-inbox {
      padding: 15px;
    }

    #roomWarsChat .rw-welcome {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 15px;
    }

    #roomWarsChat .rw-welcome h3 {
      margin: 0;
      font-size: 16px;
    }

    #roomWarsChat .rw-welcome p {
      margin: 5px 0 0;
      color: #8fa3c2;
      font-size: 11px;
    }

    #roomWarsChat .rw-new-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 9px;
      margin-bottom: 15px;
    }

    #roomWarsChat .rw-primary-btn,
    #roomWarsChat .rw-secondary-btn {
      min-height: 46px;
      padding: 11px 13px;
      border-radius: 13px;
      color: white;
      font-size: 12px;
    }

    #roomWarsChat .rw-primary-btn {
      background: linear-gradient(135deg,#347fe9,#6559d9);
      box-shadow: 0 5px 15px #347fe933;
    }

    #roomWarsChat .rw-secondary-btn {
      background: #1b2d48;
      border: 1px solid #344c70;
    }

    #roomWarsChat .rw-search {
      position: relative;
      margin: 13px 0;
    }

    #roomWarsChat .rw-search span {
      position: absolute;
      right: 15px;
      top: 13px;
      color: #91a8ca;
      font-size: 18px;
    }

    #roomWarsChat .rw-search input {
      width: 100%;
      height: 45px;
      padding: 10px 43px 10px 13px;
      margin: 0;
      border: 1px solid #293e5e;
      border-radius: 14px;
      outline: none;
      background: #111f34;
      color: white;
      font-size: 13px;
    }

    #roomWarsChat .rw-search input:focus {
      border-color: #5598f1;
    }

    #roomWarsChat .rw-filters {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 3px 0 12px;
      scrollbar-width: none;
    }

    #roomWarsChat .rw-filters::-webkit-scrollbar {
      display: none;
    }

    #roomWarsChat .rw-filter {
      flex: 0 0 auto;
      padding: 9px 15px;
      border: 1px solid #2d4261;
      border-radius: 22px;
      background: #14243b;
      color: #a9bbd8;
      font-size: 11px;
    }

    #roomWarsChat .rw-filter.active {
      border-color: #4e8fe4;
      background: #234a7c;
      color: white;
    }

    #roomWarsChat .rw-section-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 8px 2px 11px;
      color: #a9bad5;
      font-size: 12px;
      font-weight: 800;
    }

    #roomWarsChat .rw-count {
      color: #8098bb;
      font-size: 10px;
    }

    #roomWarsChat .rw-list {
      display: grid;
      gap: 5px;
    }

    #roomWarsChat .rw-conversation {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 13px 10px;
      border: 1px solid transparent;
      border-radius: 15px;
      background: transparent;
      color: white;
      text-align: right;
    }

    #roomWarsChat .rw-conversation:hover {
      background: #14243a;
      border-color: #2a4163;
    }

    #roomWarsChat .rw-avatar {
      position: relative;
      display: flex;
      flex: 0 0 51px;
      align-items: center;
      justify-content: center;
      width: 51px;
      height: 51px;
      overflow: hidden;
      border: 2px solid #3c5a83;
      border-radius: 50%;
      background: linear-gradient(135deg,#294e7b,#554c91);
      color: #f0f5ff;
      font-size: 19px;
      font-weight: 900;
    }

    #roomWarsChat .rw-avatar.group {
      border-radius: 17px;
      background: linear-gradient(135deg,#246d75,#4952a2);
    }

    #roomWarsChat .rw-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    #roomWarsChat .rw-conversation-info {
      flex: 1;
      min-width: 0;
    }

    #roomWarsChat .rw-conversation-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 7px;
    }

    #roomWarsChat .rw-conversation-name {
      overflow: hidden;
      color: #f1f5ff;
      font-size: 13px;
      font-weight: 900;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    #roomWarsChat .rw-conversation-time {
      flex: 0 0 auto;
      color: #8195b4;
      font-size: 9px;
    }

    #roomWarsChat .rw-preview {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 7px;
    }

    #roomWarsChat .rw-preview-text {
      overflow: hidden;
      color: #91a3c0;
      font-size: 11px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    #roomWarsChat .rw-kind {
      flex: 0 0 auto;
      color: #7da9e6;
      font-size: 9px;
    }

    #roomWarsChat .rw-empty {
      padding: 35px 15px;
      border: 1px dashed #344968;
      border-radius: 17px;
      background: #101d30;
      text-align: center;
    }

    #roomWarsChat .rw-empty-icon {
      margin-bottom: 12px;
      font-size: 34px;
    }

    #roomWarsChat .rw-empty h3 {
      margin: 0 0 7px;
      color: #e5edfc;
      font-size: 14px;
    }

    #roomWarsChat .rw-empty p {
      margin: 0;
      color: #8da1c1;
      font-size: 11px;
      line-height: 1.9;
    }

    #roomWarsChat .rw-form {
      margin: 12px 0;
      padding: 16px;
      border: 1px solid #304968;
      border-radius: 17px;
      background: #122139;
    }

    #roomWarsChat .rw-form h3 {
      margin: 0 0 7px;
      font-size: 15px;
    }

    #roomWarsChat .rw-form p {
      color: #9aacc8;
      font-size: 11px;
      line-height: 1.8;
    }

    #roomWarsChat .rw-form input,
    #roomWarsChat .rw-form select {
      width: 100%;
      min-height: 45px;
      margin: 7px 0;
      padding: 11px;
      border: 1px solid #354d70;
      border-radius: 11px;
      outline: none;
      background: #0b1729;
      color: white;
      font-size: 13px;
    }

    #roomWarsChat .rw-form input:focus,
    #roomWarsChat .rw-form select:focus {
      border-color: #5598f1;
    }

    #roomWarsChat .rw-member-list {
      max-height: 210px;
      overflow-y: auto;
      margin: 9px 0;
      padding: 6px;
      border: 1px solid #304664;
      border-radius: 12px;
      background: #0b1729;
    }

    #roomWarsChat .rw-member {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border-bottom: 1px solid #243954;
      color: #dbe7fa;
      font-size: 12px;
    }

    #roomWarsChat .rw-member:last-child {
      border: 0;
    }

    #roomWarsChat .rw-member input {
      width: 18px;
      min-height: 18px;
      height: 18px;
      margin: 0;
      accent-color: #4b91ef;
    }

    #roomWarsChat .rw-form-actions {
      display: flex;
      gap: 8px;
      margin-top: 10px;
    }

    #roomWarsChat .rw-form-actions button {
      flex: 1;
    }

    #roomWarsChat .rw-chat {
      background: #0b1424;
    }

    #roomWarsChat .rw-chat-head {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 13px;
      border-bottom: 1px solid #293e5d;
      background: #14243b;
    }

    #roomWarsChat .rw-back {
      flex: 0 0 40px;
      width: 40px;
      height: 40px;
      border: 1px solid #354d70;
      border-radius: 12px;
      background: #203754;
      color: white;
      font-size: 18px;
    }

    #roomWarsChat .rw-chat-title {
      flex: 1;
      min-width: 0;
    }

    #roomWarsChat .rw-chat-title h3 {
      overflow: hidden;
      margin: 0;
      font-size: 13px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    #roomWarsChat .rw-chat-title p {
      margin: 5px 0 0;
      color: #91a9cb;
      font-size: 10px;
    }

    #roomWarsChat .rw-chat-tools {
      display: flex;
      gap: 6px;
    }

    #roomWarsChat .rw-chat-tools button {
      width: 35px;
      height: 35px;
      border: 1px solid #344b6d;
      border-radius: 11px;
      background: #1e3452;
      color: white;
      font-size: 15px;
    }

    #roomWarsChat .rw-messages {
      display: flex;
      flex-direction: column;
      gap: 8px;
      height: min(58vh,520px);
      min-height: 320px;
      overflow-y: auto;
      padding: 16px 12px;
      background:
        radial-gradient(circle at 15% 10%,#1a2c451c,transparent 35%),
        #0a1423;
      scroll-behavior: smooth;
    }

    #roomWarsChat .rw-day {
      align-self: center;
      margin: 5px 0 10px;
      padding: 6px 12px;
      border: 1px solid #293e5d;
      border-radius: 20px;
      background: #17283f;
      color: #a7bad7;
      font-size: 10px;
    }

    #roomWarsChat .rw-bubble {
      max-width: 84%;
      width: fit-content;
      padding: 10px 13px;
      border: 1px solid #2a405f;
      border-radius: 16px 16px 16px 5px;
      background: #192a43;
      color: #eef4ff;
      font-size: 13px;
      line-height: 1.9;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
    }

    #roomWarsChat .rw-bubble.mine {
      align-self: flex-start;
      border-color: #3765a0;
      border-radius: 16px 16px 5px 16px;
      background: linear-gradient(135deg,#24558b,#344c91);
    }

    #roomWarsChat .rw-sender {
      margin-bottom: 4px;
      color: #9dc9ff;
      font-size: 10px;
      font-weight: 900;
    }

    #roomWarsChat .rw-message-time {
      margin-top: 4px;
      color: #a6bad7;
      font-size: 9px;
      text-align: left;
    }

    #roomWarsChat .rw-chat-empty {
      align-self: center;
      margin: auto;
      color: #93a6c3;
      font-size: 12px;
      line-height: 2;
      text-align: center;
    }

    #roomWarsChat .rw-composer {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      border-top: 1px solid #283e5c;
      background: #111f34;
    }

    #roomWarsChat .rw-composer input {
      flex: 1;
      width: 0;
      min-width: 0;
      height: 45px;
      margin: 0;
      padding: 10px 15px;
      border: 1px solid #344b6b;
      border-radius: 25px;
      outline: none;
      background: #0b1628;
      color: white;
      font-size: 13px;
    }

    #roomWarsChat .rw-composer input:focus {
      border-color: #5598f1;
    }

    #roomWarsChat .rw-send {
      flex: 0 0 45px;
      width: 45px;
      height: 45px;
      border-radius: 50%;
      background: linear-gradient(135deg,#3989ed,#6357d8);
      color: white;
      font-size: 17px;
    }

    #roomWarsChat .rw-status {
      min-height: 25px;
      padding: 5px 13px 8px;
      color: #e5bd6c;
      font-size: 10px;
      line-height: 1.8;
      overflow-wrap: anywhere;
    }

    #roomWarsChat .rw-hidden {
      display: none !important;
    }

    @media (max-width: 390px) {
      #roomWarsChat .rw-inbox {
        padding: 11px;
      }

      #roomWarsChat .rw-avatar {
        flex-basis: 46px;
        width: 46px;
        height: 46px;
      }

      #roomWarsChat .rw-bubble {
        max-width: 90%;
      }
    }
  `;

  document.head.appendChild(style);

  function el(tag, text, className) {
    const node = document.createElement(tag);

    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }

    if (className) node.className = className;

    return node;
  }

  const panel = el("section");
  panel.id = "roomWarsChat";
  panel.className = "panel hidden";

  const shell = el("div", undefined, "rw-shell");

  const topbar = el("div", undefined, "rw-topbar");
  const topLine = el("div", undefined, "rw-topline");
  const brand = el("div", undefined, "rw-brand");

  brand.appendChild(el("div", "💬", "rw-brand-icon"));

  const brandText = el("div");
  brandText.appendChild(el("h2", "ROOM WARS"));
  brandText.appendChild(
    el("p", "مركز التواصل بين اللاعبين", "")
  );

  brand.appendChild(brandText);

  const refreshBtn = el("button", "↻", "rw-icon-btn");
  refreshBtn.type = "button";
  refreshBtn.title = "تحديث المحادثات";

  topLine.append(brand, refreshBtn);
  topbar.appendChild(topLine);

  shell.appendChild(topbar);

  const inboxView = el("div", undefined, "rw-inbox");

  const welcome = el("div", undefined, "rw-welcome");
  const welcomeText = el("div");

  welcomeText.appendChild(el("h3", "رسائلك"));
  welcomeText.appendChild(
    el("p", "محادثاتك الخاصة ومجموعاتك في مكان واحد")
  );

  welcome.appendChild(welcomeText);
  inboxView.appendChild(welcome);

  const actions = el("div", undefined, "rw-new-actions");

  const newDirectBtn = el(
    "button",
    "✉️ رسالة خاصة",
    "rw-primary-btn"
  );

  const newGroupBtn = el(
    "button",
    "👥 مجموعة جديدة",
    "rw-secondary-btn"
  );

  actions.append(newDirectBtn, newGroupBtn);
  inboxView.appendChild(actions);

  const directForm = el("div", undefined, "rw-form rw-hidden");

  directForm.appendChild(el("h3", "بدء محادثة خاصة"));
  directForm.appendChild(
    el("p", "اختر اللاعب الذي تريد مراسلته.")
  );

  const directSelect = el("select");
  directSelect.appendChild(el("option", "اختر اللاعب"));
  directSelect.options[0].value = "";

  directForm.appendChild(directSelect);

  const directActions = el("div", undefined, "rw-form-actions");

  const directOpenBtn = el(
    "button",
    "فتح المحادثة",
    "rw-primary-btn"
  );

  const directCancelBtn = el(
    "button",
    "إلغاء",
    "rw-secondary-btn"
  );

  directActions.append(directOpenBtn, directCancelBtn);
  directForm.appendChild(directActions);

  inboxView.appendChild(directForm);

  const groupForm = el("div", undefined, "rw-form rw-hidden");

  groupForm.appendChild(el("h3", "إنشاء مجموعة خاصة"));
  groupForm.appendChild(
    el("p", "أنشئ مساحة خاصة واجمع اللاعبين الذين تريدهم.")
  );

  const groupName = el("input");
  groupName.placeholder = "اسم المجموعة";
  groupName.maxLength = 60;

  const groupAvatar = el("input");
  groupAvatar.placeholder = "رابط صورة المجموعة (اختياري)";

  groupForm.append(groupName, groupAvatar);

  groupForm.appendChild(
    el("p", "اختر أعضاء المجموعة:")
  );

  const memberList = el("div", undefined, "rw-member-list");
  groupForm.appendChild(memberList);

  const groupActions = el("div", undefined, "rw-form-actions");

  const createGroupBtn = el(
    "button",
    "إنشاء المجموعة",
    "rw-primary-btn"
  );

  const cancelGroupBtn = el(
    "button",
    "إلغاء",
    "rw-secondary-btn"
  );

  groupActions.append(createGroupBtn, cancelGroupBtn);
  groupForm.appendChild(groupActions);

  inboxView.append(directForm, groupForm);

  const search = el("div", undefined, "rw-search");
  search.appendChild(el("span", "⌕"));

  const searchInput = el("input");
  searchInput.placeholder = "ابحث عن لاعب أو مجموعة...";
  searchInput.autocomplete = "off";

  search.appendChild(searchInput);
  inboxView.appendChild(search);

  const filters = el("div", undefined, "rw-filters");

  const filterButtons = [
    ["all", "الكل"],
    ["direct", "الرسائل الخاصة"],
    ["group", "المجموعات"]
  ];

  filterButtons.forEach(([value, label]) => {
    const button = el(
      "button",
      label,
      "rw-filter" + (value === "all" ? " active" : "")
    );

    button.type = "button";
    button.addEventListener("click", () => {
      inboxFilter = value;

      filters.querySelectorAll("button").forEach(item => {
        item.classList.toggle(
          "active",
          item.dataset.filter === value
        );
      });

      button.dataset.filter = value;
      renderInbox();
    });

    button.dataset.filter = value;
    filters.appendChild(button);
  });

  inboxView.appendChild(filters);

  const listTitle = el("div", undefined, "rw-section-title");
  listTitle.appendChild(el("span", "قائمة المحادثات"));

  const conversationCount = el("span", "0", "rw-count");
  listTitle.appendChild(conversationCount);

  inboxView.appendChild(listTitle);

  const inboxList = el("div", undefined, "rw-list");
  inboxView.appendChild(inboxList);

  const chatView = el("div", undefined, "rw-chat rw-hidden");

  const chatHead = el("div", undefined, "rw-chat-head");

  const backBtn = el("button", "‹", "rw-back");
  backBtn.type = "button";
  backBtn.title = "رجوع إلى المحادثات";

  const chatAvatar = el("div", "👤", "rw-avatar");

  const chatTitleBox = el("div", undefined, "rw-chat-title");
  const chatTitle = el("h3", "المحادثة");
  const chatSubtitle = el("p", "محادثة خاصة");

  chatTitleBox.append(chatTitle, chatSubtitle);

  const chatTools = el("div", undefined, "rw-chat-tools");

  const chatRefresh = el("button", "↻");
  chatRefresh.type = "button";
  chatRefresh.title = "تحديث الرسائل";

  chatTools.appendChild(chatRefresh);

  chatHead.append(
    backBtn,
    chatAvatar,
    chatTitleBox,
    chatTools
  );

  chatView.appendChild(chatHead);

  const messages = el("div", undefined, "rw-messages");
  messages.id = "rwChatMessages";

  chatView.appendChild(messages);

  const composer = el("div", undefined, "rw-composer");

  const messageInput = el("input");
  messageInput.placeholder = "اكتب رسالة...";
  messageInput.maxLength = 2000;
  messageInput.autocomplete = "off";

  const sendBtn = el("button", "➤", "rw-send");
  sendBtn.type = "button";
  sendBtn.title = "إرسال الرسالة";

  composer.append(messageInput, sendBtn);
  chatView.appendChild(composer);

  shell.append(inboxView, chatView);

  const status = el("div", undefined, "rw-status");

  panel.append(shell, status);

  const accountSection = document.querySelector(".auth-card");

  if (accountSection) {
    accountSection.insertAdjacentElement("afterend", panel);
  }

  function setStatus(message) {
    status.textContent = message || "";
  }

  function currentUserId() {
    return typeof currentSession !== "undefined" &&
      currentSession &&
      currentSession.user
      ? currentSession.user.id
      : null;
  }

  function getClient() {
    if (typeof client === "undefined" || !client) {
      throw new Error("تعذر الاتصال بالخادم.");
    }

    return client;
  }

  function playerName(userId) {
    const player = players.find(
      item => item.user_i
