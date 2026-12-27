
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
        background: linear-gradient(145deg,#171f3b,#101426);
        border: 1px solid rgba(232,184,78,.2);
        border-radius: 24px;
        overflow: hidden;
        margin-bottom: 18px;
        box-shadow: 0 10px 30px rgba(0,0,0,.22);
      }
            #${ROOT_ID} .rw-profile-main {
        padding: 24px 18px 22px;
        position: relative;
      }

      #${ROOT_ID} .rw-avatar-wrap {
        width: 112px;
        height: 112px;
        margin: 0 auto 16px;
        position: relative;
        z-index: 3;
      }

      #${ROOT_ID} .rw-avatar {
        width: 112px;
        height: 112px;
        border-radius: 50%;
        object-fit: cover;
        border: 4px solid #e8b84e;
        background: #292e48;
        box-shadow: 0 5px 22px rgba(0,0,0,.35);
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
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 24px;
  font-weight: 900;
  color: #ffffff;
  text-align: center;
  margin: 8px 0 6px;
  overflow-wrap: anywhere;
}

#${ROOT_ID} .rw-verified {
  display: inline-block;
  width: 20px;
height: 20px;
flex: 0 0 20px;
vertical-align: -3px;  
}
     #${ROOT_ID} .rw-profile-handle {
        color: #e8b84e;
        font-size: 14px;
        font-weight: 600;
        direction: ltr;
        text-align: center;
      }

            #${ROOT_ID} .rw-profile-bio {
        color: #d5daea;
        font-size: 14px;
        line-height: 1.9;
        margin-top: 18px;
        padding: 13px 15px;
        background: rgba(32,43,80,.55);
        border: 1px solid rgba(232,184,78,.15);
        border-radius: 14px;
        white-space: pre-wrap;
        text-align: center;
      }
      #${ROOT_ID} .rw-joined {
        margin-top: 16px;
        padding: 15px;
        background: linear-gradient(145deg,#202b50,#151c36);
        border: 1px solid rgba(232,184,78,.2);
        border-radius: 16px;
        color: #c7cce0;
        font-size: 13px;
        text-align: center;
        line-height: 1.8;
      }

      #${ROOT_ID} .rw-joined strong {
        display: block;
        color: #f2c765;
        font-size: 14px;
        margin-top: 4px;
      }
            #${ROOT_ID} .rw-stats {
        display: grid;
        grid-template-columns: repeat(2,minmax(0,1fr));
        gap: 12px;
        margin-top: 20px;
        width: 100%;
      }

           #${ROOT_ID} .rw-stat {
        background: linear-gradient(145deg,#202b50,#151c36);
        border: 1px solid rgba(232,184,78,.22);
        border-radius: 17px;
        padding: 17px 12px;
        text-align: center;
        box-shadow: 0 5px 16px rgba(0,0,0,.18);
        transition: transform .2s ease, border-color .2s ease;
      } 

            #${ROOT_ID} .rw-stat:active {
        transform: translateY(2px) scale(.97);
        border-color: #f2c765;
        box-shadow: 0 2px 10px rgba(232,184,78,.2);
      }
      #${ROOT_ID} .rw-stat-label {
        color: #aab1ca;
        font-size: 12px;
        margin-bottom: 7px;
      }

            #${ROOT_ID} .rw-stat-value {
        font-size: 18px;
        font-weight: 900;
        color: #f2c765;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

            #${ROOT_ID} .rw-section {
        background: linear-gradient(145deg,#171f3b,#101426);
        border: 1px solid rgba(232,184,78,.2);
        border-radius: 22px;
        padding: 20px 17px;
        margin-bottom: 16px;
        box-shadow: 0 8px 24px rgba(0,0,0,.2);
      }

            #${ROOT_ID} .rw-section-title {
        font-size: 19px;
        font-weight: 900;
        color: #f2c765;
        margin: 0 0 20px;
        padding-bottom: 13px;
        border-bottom: 1px solid rgba(232,184,78,.18);
      }

      #${ROOT_ID} .rw-field {
        display: block;
        margin-bottom: 14px;
      }

            #${ROOT_ID} .rw-field span {
        display: block;
        color: #f0d58f;
        font-size: 14px;
        font-weight: 700;
        margin-bottom: 10px;
      }

            #${ROOT_ID} .rw-field input,
      #${ROOT_ID} .rw-field textarea {
        width: 100%;
        border: 1px solid rgba(232,184,78,.18);
        border-radius: 14px;
        background: linear-gradient(145deg,#151d38,#101426);
        color: #ffffff;
        padding: 14px;
        outline: none;
        font: inherit;
        font-size: 14px;
        transition: border-color .2s ease, box-shadow .2s ease;
      }

            #${ROOT_ID} .rw-field input:focus,
      #${ROOT_ID} .rw-field textarea:focus {
        border-color: #f2c765;
        box-shadow: 0 0 0 4px rgba(232,184,78,.15);
        background: #192342;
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
        border: 1px solid rgba(255,255,255,.15);
        border-radius: 16px;
        padding: 16px;
        margin-top: 20px;
        color: #171426;
        background: linear-gradient(110deg,#ffe9ad,#e8b84e,#c99532);
        font-weight: 900;
        font-size: 15px;
        cursor: pointer;
        box-shadow: 0 7px 22px rgba(232,184,78,.22);
        transition: transform .2s ease, box-shadow .2s ease;
      }

      #${ROOT_ID} .rw-save:active {
        transform: scale(.98);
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
        .select("user_id,room_id,player_name,points,username,avatar_url,bio,created_at,is_verified")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;

      profile = data;
const { data: attempts, error: attemptsError } = await client
  .from("challenge_attempts")
  .select("id,is_correct,points_awarded,created_at")
  .eq("user_id", userId);

if (attemptsError) {
  console.warn("تعذر تحميل إحصائيات التحديات:", attemptsError);
}

if (profile) profile.challengeAttempts = attempts || [];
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
    const teamPoints = typeof getRoomPoints === "function"
  ? getRoomPoints(room)
  : 0;
    const isFounder = profile.is_verified === true;
    const username = profile.username || "";
    const needsUsername = !username || username.startsWith("player_");
    const attempts = profile.challengeAttempts || [];
    const totalAttempts = attempts.length;
    const correctAnswers = attempts.filter(a => a.is_correct === true).length;
    const challengePoints = attempts.reduce(
      (sum, a) => sum + Number(a.points_awarded || 0), 0
    );
    const avatar = profile.avatar_url ||
      "https://placehold.co/240x240/292e48/ffffff?text=RW";
    

    if (profileView === "edit") {
      root.innerHTML = `
        <div class="rw-section">
          <button class="rw-save" id="rwBackProfile"
            style="background:#29364d;color:white">
            ← العودة إلى الملف الشخصي
          </button>

          <h3 class="rw-section-title">تعديل الملف الشخصي</h3>

            <div class="rw-profile-main">
              <div class="rw-avatar-wrap">
                <img class="rw-avatar"
                  src="${escapeHTML(avatar)}" alt="الصورة الشخصية">
                <button class="rw-avatar-button" id="rwChangeAvatar">＋</button>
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

      `;

      document.getElementById("rwBackProfile").onclick = () => {
        profileView = "overview";
        renderProfile();
      };
            document.getElementById("rwChangeAvatar").onclick = () => {
        document.getElementById("rwAvatarFile").click();
      };

      document.getElementById("rwAvatarFile").onchange = event =>
        uploadImage(event.target.files?.[0], "avatar_url", "avatar");

      document.getElementById("rwSaveProfile").onclick = saveProfile;
      return;
    }

    root.innerHTML = `
      <div class="rw-profile-card">
        <div class="rw-profile-main">
          <div class="rw-avatar-wrap">
            <img class="rw-avatar"
              src="${escapeHTML(avatar)}" alt="الصورة الشخصية">
          </div>

          <div class="rw-profile-name">
            ${escapeHTML(profile.player_name || "لاعب")}
            ${isFounder ? '<svg class="rw-verified" viewBox="0 0 24 24" width="20" height="20" aria-label="حساب موثق"><path fill="#0095F6" d="M12 1.2 14.2 2.5 16.7 2.1 18 4.4 20.4 5.3 20.5 7.8 22.2 9.7 21.4 12 22.2 14.3 20.5 16.2 20.4 18.7 18 19.6 16.7 21.9 14.2 21.5 12 22.8 9.8 21.5 7.3 21.9 6 19.6 3.6 18.7 3.5 16.2 1.8 14.3 2.6 12 1.8 9.7 3.5 7.8 3.6 5.3 6 4.4 7.3 2.1 9.8 2.5Z"/><path d="m7.2 12.2 3.1 3.1 6.5-6.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ""}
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
            <div class="rw-stat">
  <div class="rw-stat-label">نقاط فريقك</div>
  <div class="rw-stat-value">
    ${Number(teamPoints).toLocaleString("en-US")}
  </div>
</div>
          </div>
                    <div class="rw-joined">
            📅 تاريخ الانضمام:
            <strong>
              ${profile.created_at ? new Date(profile.created_at).toLocaleDateString("ar-IQ", {year:"numeric",month:"long",day:"numeric"}) : "غير متوفر"}
            </strong>
          </div>
                    <div class="rw-section">
            <h3 class="rw-section-title">🏆 إنجازاتي</h3>
            <div class="rw-stats">
              <div class="rw-stat">
                <div class="rw-stat-label">المحاولات</div>
                <div class="rw-stat-value">${totalAttempts}</div>
              </div>
              <div class="rw-stat">
                <div class="rw-stat-label">الإجابات الصحيحة</div>
                <div class="rw-stat-value">${correctAnswers}</div>
              </div>
              <div class="rw-stat">
                <div class="rw-stat-label">نقاط التحديات</div>
                <div class="rw-stat-value">${challengePoints.toLocaleString("en-US")}</div>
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
        .select("user_id,room_id,player_name,points,username,avatar_url,bio,created_at,is_verified")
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
