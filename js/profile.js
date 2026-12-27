
(function () {
  "use strict";

  const STYLE_ID = "rw-profile-style";
  const ROOT_ID = "rwProfileRoot";
  const BUCKET = "profile-media";

  let profile = null;
  let loading = false;
  let profileView = "overview";
  const getUserId = () =>
    typeof currentSession !== "undefined"
      ? currentSession?.user?.id || null
      : null;

  const escapeHTML = (value = "") =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char]));

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;

    style.textContent = `
      #${ROOT_ID} {
        direction: rtl;
        color: #f5f5fa;
        font-family: inherit;
        width: 100%;
        padding: 12px 0 30px;
      }

      #${ROOT_ID} * { box-sizing: border-box; }

      #${ROOT_ID} .rw-profile-card {
        background: linear-gradient(145deg,#171b32,#101426);
        border: 1px solid rgba(255,255,255,.09);
        border-radius: 22px;
        overflow: hidden;
        margin-bottom: 16px;
      }

      #${ROOT_ID} .rw-cover {
        height: 155px;
        position: relative;
        background: linear-gradient(120deg,#49358c,#176b83,#172344);
        background-size: cover;
        background-position: center;
      }

      #${ROOT_ID} .rw-cover::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(0deg,rgba(10,13,28,.55),transparent);
      }

      #${ROOT_ID} .rw-cover-button {
        position: absolute;
        z-index: 2;
        left: 13px;
        top: 13px;
        border: 1px solid rgba(255,255,255,.25);
        background: rgba(10,13,28,.65);
        color: white;
        border-radius: 12px;
        padding: 9px 12px;
        cursor: pointer;
      }

      #${ROOT_ID} .rw-profile-main {
        padding: 0 18px 20px;
        position: relative;
      }

      #${ROOT_ID} .rw-avatar-wrap {
        width: 104px;
        height: 104px;
        margin-top: -52px;
        position: relative;
        z-index: 3;
      }

      #${ROOT_ID} .rw-avatar {
        width: 104px;
        height: 104px;
        border-radius: 50%;
        object-fit: cover;
        border: 4px solid #171b32;
        background: #292e48;
      }

      #${ROOT_ID} .rw-avatar-button {
        position: absolute;
        bottom: 3px;
        left: 1px;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid #171b32;
        background: #e8b84e;
        color: #171426;
        font-size: 16px;
        cursor: pointer;
      }

      #${ROOT_ID} .rw-profile-name {
        font-size: 22px;
        font-weight: 800;
        margin: 12px 0 4px;
        overflow-wrap: anywhere;
      }

      #${ROOT_ID} .rw-profile-handle {
        color: #a7aec8;
        font-size: 13px;
        direction: ltr;
        text-align: right;
      }

      #${ROOT_ID} .rw-profile-bio {
        color: #c7cce0;
        font-size: 14px;
        line-height: 1.8;
        margin-top: 12px;
        white-space: pre-wrap;
      }

      #${ROOT_ID} .rw-stats {
        display: grid;
        grid-template-columns: repeat(2,minmax(0,1fr));
        gap: 10px;
        margin-top: 18px;
      }

      #${ROOT_ID} .rw-stat {
        background: rgba(255,255,255,.055);
        border: 1px solid rgba(255,255,255,.07);
        border-radius: 15px;
        padding: 14px 10px;
      }

      #${ROOT_ID} .rw-stat-label {
        color: #aab1ca;
        font-size: 12px;
        margin-bottom: 7px;
      }

      #${ROOT_ID} .rw-stat-value {
        font-size: 19px;
        font-weight: 800;
        color: #f2c765;
      }

      #${ROOT_ID} .rw-section {
        background: #171b32;
        border: 1px solid rgba(255,255,255,.08);
        border-radius: 20px;
        padding: 18px;
        margin-bottom: 15px;
      }

      #${ROOT_ID} .rw-section-title {
        font-size: 17px;
        font-weight: 800;
        margin: 0 0 16px;
      }

      #${ROOT_ID} .rw-field {
        display: block;
        margin-bottom: 14px;
      }

      #${ROOT_ID} .rw-field span {
        display: block;
        color: #c4c9dc;
        font-size: 13px;
        margin-bottom: 8px;
      }

      #${ROOT_ID} .rw-field input,
      #${ROOT_ID} .rw-field textarea {
        width: 100%;
        border: 1px solid rgba(255,255,255,.12);
        border-radius: 12px;
        background: #101426;
        color: white;
        padding: 13px;
        outline: none;
        font: inherit;
        font-size: 14px;
      }

      #${ROOT_ID} .rw-field input:focus,
      #${ROOT_ID} .rw-field textarea:focus {
        border-color: #dcb34f;
      }

      #${ROOT_ID} .rw-field textarea {
        min-height: 90px;
        resize: vertical;
      }

      #${ROOT_ID} .rw-hint {
        color: #929bb8;
        font-size: 12px;
        line-height: 1.7;
        margin: -5px 0 14px;
      }

      #${ROOT_ID} .rw-save {
        width: 100%;
        border: 0;
        border-radius: 13px;
        padding: 14px;
        color: #171426;
        background: linear-gradient(100deg,#f4d17a,#dca83c);
        font-weight: 800;
        font-size: 15px;
        cursor: pointer;
      }

      #${ROOT_ID} .rw-save:disabled {
        opacity: .55;
        cursor: wait;
      }

      #${ROOT_ID} .rw-message {
        font-size: 13px;
        line-height: 1.7;
        margin-top: 12px;
        color: #f2c765;
      }

      #${ROOT_ID} .rw-empty {
        padding: 25px 16px;
        text-align: center;
        color: #c4c9dc;
        background: #171b32;
        border-radius: 18px;
        line-height: 1.9;
      }

      #${ROOT_ID} .rw-hidden-input {
        display: none !important;
      }
    `;

    document.head.appendChild(style);
  }

  function getRoot() {
    const page = document.getElementById("rwPage_account");
    if (!page) return null;

    let root = document.getElementById(ROOT_ID);

    if (!root) {
      root = document.createElement("div");
      root.id = ROOT_ID;
      page.appendChild(root);
    }

    return root;
  }

  async function loadProfile() {
    const userId = getUserId();
    const root = getRoot();

    if (!root) return;

    if (!userId) {
      root.innerHTML = `
        <div class="rw-empty">
          سجّل دخولك أولاً حتى تقدر تشوف ملفك الشخصي.
        </div>`;
      return;
    }

    if (loading) return;
    loading = true;

    root.innerHTML = `
      <div class="rw-empty">جاري تحميل ملفك الشخصي...</div>`;

    try {
      const { data, error } = await client
        .from("players")
        .select("user_id,room_id,player_name,points,username,avatar_url,cover_url,bio")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;

      profile = data;

      if (!profile) {
        root.innerHTML = `
          <div class="rw-empty">
            لم يتم العثور على بيانات لاعب لهذا الحساب.<br>
            انضم إلى إحدى الغرف أولاً حتى يظهر ملفك الشخصي.
          </div>`;
        return;
      }

      renderProfile();
    } catch (error) {
      console.error("ROOM WARS profile:", error);
      root.innerHTML = `
        <div class="rw-empty">
          تعذّر تحميل الملف الشخصي.<br>
          ${escapeHTML(error.message || "حاول مرة أخرى.")}
          <br><br>
          <button class="rw-save" id="rwProfileRetry">إعادة المحاولة</button>
        </div>`;

      document.getElementById("rwProfileRetry")
        ?.addEventListener("click", loadProfile);
    } finally {
      loading = false;
    }
  }
  function renderProfile() {
    const root = getRoot();
    if (!root || !profile) return;

    const room = String(profile.room_id ?? "—");
    const isFounder = room === "51";
    const username = profile.username || "";
    const needsUsername = !username || username.startsWith("player_");

    const avatar = profile.avatar_url ||
      "https://placehold.co/240x240/292e48/ffffff?text=RW";
    const cover = profile.cover_url || "";

    if (profileView === "edit") {
      root.innerHTML = `
        <div class="rw-section">
          <button class="rw-save" id="rwBackProfile"
            style="background:#29364d;color:white">
            ← العودة إلى الملف الشخصي
          </button>

          <h3 class="rw-section-title">تعديل الملف الشخصي</h3>

          <div class="rw-profile-card">
            <div class="rw-cover"
              style="${cover ? `background-image:url('${escapeHTML(cover)}')` : ""}">
              <button class="rw-cover-button" id="rwChangeCover">
                تغيير الغلاف
              </button>
            </div>

            <div class="rw-profile-main">
              <div class="rw-avatar-wrap">
                <img class="rw-avatar"
                  src="${escapeHTML(avatar)}" alt="الصورة الشخصية">
                <button class="rw-avatar-button" id="rwChangeAvatar">＋</button>
              </div>
            </div>
          </div>

          <label class="rw-field">
            <span>الاسم الظاهر</span>
            <input id="rwEditName" maxlength="40"
              value="${escapeHTML(profile.player_name || "")}">
          </label>

          <label class="rw-field">
            <span>اسم المستخدم</span>
            <input id="rwEditUsername" maxlength="24"
              value="${needsUsername ? "" : escapeHTML(username)}"
              placeholder="مثال: sajad_2005" dir="ltr">
          </label>

          <div class="rw-hint">
            الحروف الإنجليزية الصغيرة والأرقام والشرطة السفلية فقط.
          </div>

          <label class="rw-field">
            <span>النبذة الشخصية</span>
            <textarea id="rwEditBio" maxlength="160"
              placeholder="اكتب نبذة قصيرة عن نفسك...">${escapeHTML(profile.bio || "")}</textarea>
          </label>

          <button class="rw-save" id="rwSaveProfile">
            حفظ التغييرات
          </button>

          <div class="rw-message" id="rwProfileMessage"></div>
        </div>

        <input class="rw-hidden-input" type="file"
          id="rwAvatarFile" accept="image/*">

        <input class="rw-hidden-input" type="file"
          id="rwCoverFile" accept="image/*">
      `;

      document.getElementById("rwBackProfile").onclick = () => {
        profileView = "overview";
        renderProfile();
      };

      document.getElementById("rwChangeAvatar").onclick = () =>
        document.getElementById("rwAvatarFile").click();

      document.getElementById("rwChangeCover").onclick = () =>
        document.getElementById("rwCoverFile").click();

      document.getElementById("rwAvatarFile").onchange = event =>
        uploadImage(event.target.files?.[0], "avatar_url", "avatar");

      document.getElementById("rwCoverFile").onchange = event =>
        uploadImage(event.target.files?.[0], "cover_url", "cover");

      document.getElementById("rwSaveProfile").onclick = saveProfile;
      return;
    }

    root.innerHTML = `
      <div class="rw-profile-card">
        <div class="rw-cover"
          style="${cover ? `background-image:url('${escapeHTML(cover)}')` : ""}">
        </div>

        <div class="rw-profile-main">
          <div class="rw-avatar-wrap">
            <img class="rw-avatar"
              src="${escapeHTML(avatar)}" alt="الصورة الشخصية">
          </div>

          <div class="rw-profile-name">
            ${escapeHTML(profile.player_name || "لاعب")}
          </div>

          <div class="rw-profile-handle">
            ${needsUsername ? "لم يتم اختيار اسم مستخدم" : "@" + escapeHTML(username)}
          </div>

          ${profile.bio ? `
            <div class="rw-profile-bio">${escapeHTML(profile.bio)}</div>
          ` : ""}

          <div class="rw-stats">
            <div class="rw-stat">
              <div class="rw-stat-label">الغرفة</div>
              <div class="rw-stat-value">
                ${isFounder ? "غرفة المؤسس · 51" : "رقم " + escapeHTML(room)}
              </div>
            </div>

            <div class="rw-stat">
              <div class="rw-stat-label">النقاط</div>
              <div class="rw-stat-value">
                ${Number(profile.points || 0).toLocaleString("en-US")}
              </div>
            </div>
          </div>

          <button class="rw-save" id="rwOpenEdit">
            ✏️ تعديل الملف الشخصي
          </button>
        </div>
      </div>
    `;

    document.getElementById("rwOpenEdit").onclick = () => {
      profileView = "edit";
      renderProfile();
    };
  }
  async function uploadImage(file, column, type) {
    if (!file) return;

    const message = document.getElementById("rwProfileMessage");

    if (!file.type.startsWith("image/")) {
      message.textContent = "الملف المحدد ليس صورة.";
      return;
    }

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];

    if (!allowed.includes(file.type)) {
      message.textContent = "اختر صورة بصيغة JPG أو PNG أو WEBP أو GIF.";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.textContent = "حجم الصورة يجب ألا يتجاوز 5 ميغابايت.";
      return;
    }

    const userId = getUserId();
    if (!userId) return;

    message.textContent = "جاري رفع الصورة...";

    try {
      const extension = file.type.split("/")[1].replace("jpeg", "jpg");
      const path = `${userId}/${type}-${Date.now()}.${extension}`;

      const { error: uploadError } = await client.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data } = client.storage
        .from(BUCKET)
        .getPublicUrl(path);

      const imageUrl = data.publicUrl;

      const { error: updateError } = await client
        .from("players")
        .update({ [column]: imageUrl })
        .eq("user_id", userId);

      if (updateError) throw updateError;

      profile[column] = imageUrl;
      renderProfile();

      const updatedMessage = document.getElementById("rwProfileMessage");
      if (updatedMessage) updatedMessage.textContent = "تم تحديث الصورة بنجاح.";
    } catch (error) {
      console.error("ROOM WARS image upload:", error);
      message.textContent =
        "تعذّر رفع الصورة: " + (error.message || "حدث خطأ.");
    }
  }

  async function saveProfile() {
    const userId = getUserId();
    const button = document.getElementById("rwSaveProfile");
    const message = document.getElementById("rwProfileMessage");

    if (!userId || !profile || !button || !message) return;

    const playerName =
      document.getElementById("rwEditName").value.trim();

    const username =
      document.getElementById("rwEditUsername").value.trim().toLowerCase();

    const bio =
      document.getElementById("rwEditBio").value.trim();

    if (!playerName) {
      message.textContent = "اكتب الاسم الظاهر أولاً.";
      return;
    }

    if (!/^[a-z0-9_]{3,24}$/.test(username)) {
      message.textContent =
        "اسم المستخدم يجب أن يكون من 3 إلى 24 حرفاً إنجليزياً أو رقماً أو _";
      return;
    }

    if (bio.length > 160) {
      message.textContent = "النبذة يجب ألا تتجاوز 160 حرفاً.";
      return;
    }

    button.disabled = true;
    button.textContent = "جاري الحفظ...";
    message.textContent = "";

    try {
      const { data, error } = await client
        .from("players")
        .update({
          player_name: playerName,
          username: username,
          bio: bio
        })
        .eq("user_id", userId)
        .select("user_id,room_id,player_name,points,username,avatar_url,cover_url,bio")
        .single();

      if (error) {
        if (
          error.code === "23505" ||
          /duplicate|unique/i.test(error.message || "")
        ) {
          throw new Error("اسم المستخدم محجوز، اختر اسماً آخر.");
        }
        throw error;
      }
     profile = data;
     profileView = "overview";
     renderProfile();

      const successMessage =
        document.getElementById("rwProfileMessage");

      if (successMessage) {
        successMessage.textContent = "تم حفظ بيانات ملفك الشخصي بنجاح.";
      }
    } catch (error) {
      console.error("ROOM WARS profile save:", error);
      message.textContent =
        error.message || "تعذّر حفظ التغييرات.";
      button.disabled = false;
      button.textContent = "حفظ التغييرات";
    }
  }

  function start() {
    addStyles();
    getRoot();

    if (typeof client !== "undefined" && client.auth) {
      client.auth.onAuthStateChange(() => {
        profile = null;
        loadProfile();
      });
    }

    loadProfile();

    document.addEventListener("click", event => {
      const accountButton = event.target.closest(
        '[data-page="account"], #rwNav_account'
      );

      if (accountButton) {
        setTimeout(loadProfile, 100);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
