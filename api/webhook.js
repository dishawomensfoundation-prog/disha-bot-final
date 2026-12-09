const sessions = {};
const replyHistory = {};
const SESSION_TTL_MS = 20 * 60 * 1000; // 20 മിനിറ്റ്

const QUESTIONS = [
  "1️⃣ നിങ്ങളുടെ *പൂർണ്ണമായ പേര്* (Full Name) ടൈപ്പ് ചെയ്യുക:",
  "2️⃣ നിങ്ങളുടെ *വയസ്സ്* (Age) എത്രയാണ്?",
  "3️⃣ നിങ്ങളുടെ *സ്ഥലം* (Place) ടൈപ്പ് ചെയ്യുക:",
  "4️⃣ നിങ്ങളുടെ *പഞ്ചായത്ത് / മുനിസിപ്പാലിറ്റി* ഏതാണ്?",
  "5️⃣ നിങ്ങളുടെ *ജില്ല* (District) ഏതാണ്?",
  "6️⃣ നിങ്ങളുടെ *വിദ്യാഭ്യാസ യോഗ്യത* (Qualification) ടൈപ്പ് ചെയ്യുക:",
  "7️⃣ സാമൂഹിക പ്രവർത്തനത്തിലോ, ഫീൽഡ് വർക്കിലോ *മുൻപരിചയം* ഉണ്ടോ? _(ഉണ്ടെങ്കിൽ വിശദമാക്കുക, ഇല്ലെങ്കിൽ 'ഇല്ല' എന്ന് അയക്കുക)_:",
  "8️⃣ യാത്ര ചെയ്യാൻ സ്വന്തമായി *ടു വീലർ (Two-wheeler)* സൗകര്യമുണ്ടോ? _(ഉണ്ട് / ഇല്ല)_:",
  "9️⃣ നിങ്ങളുടെ *മൊബൈൽ നമ്പർ* ടൈപ്പ് ചെയ്യുക:",
  "🔟 നിങ്ങളെക്കുറിച്ചുള്ള ചെറിയൊരു വിവരണം / *ബയോഡാറ്റ* (Short Bio) ടൈപ്പ് ചെയ്ത് അയക്കുക:"
];

const FIELD_KEYS = [
  "name",
  "age",
  "place",
  "panchayat",
  "district",
  "qualification",
  "experience",
  "twoWheeler",
  "mobile",
  "bio"
];

const MAIN_MENU = `🙏 *നമസ്കാരം*
🌸 *ദിശ വനിത ഫൗണ്ടേഷനിലേക്ക് (Disha Women's Foundation) സ്വാഗതം* 🌸
━━━━━━━━━━━━━━━━━━━━

താഴെ പറയുന്ന സേവനങ്ങൾക്കായി *1 മുതൽ 4 വരെയുള്ള നമ്പറുകൾ* മറുപടിയായി അയക്കുക: 👇

*1* - ട്രസ്റ്റിനെക്കുറിച്ച് അറിയാൻ (About Us) 🏛️
*2* - പഞ്ചായത്ത് കോർഡിനേറ്റർ തസ്തികക്ക് അപേക്ഷിക്കാൻ (Application) 👩‍💼
*3* - സംഭാവനകൾ നൽകാൻ (Donation) 🤝
*4* - ട്രസ്റ്റുമായി ബന്ധപ്പെടാൻ (Contact Us) 📞`;

const ABOUT_US = `🏛️ *ദിശ വനിത ഫൗണ്ടേഷൻ (Disha Women's Foundation)*
തൃശ്ശൂർ ജില്ലയിലെ കുന്നംകുളം ആസ്ഥാനമായി പ്രവർത്തിക്കുന്ന പബ്ലിക് ചാരിറ്റബിൾ ട്രസ്റ്റ്.

👉 *Reg. No:* 141/IV/26 (Kunnamkulam SRO)
━━━━━━━━━━━━━━━━━━━━

📩 സ്ത്രീ ശാക്തീകരണം, സാമൂഹിക ക്ഷേമ പ്രവർത്തനങ്ങൾ, സ്വയംതൊഴിൽ പരിശീലനം എന്നിവ ലക്ഷ്യമാക്കി കുന്നംകുളം ആസ്ഥാനമായി പ്രവർത്തിക്കുന്ന, രജിസ്റ്റർ ചെയ്ത പബ്ലിക് ചാരിറ്റബിൾ ട്രസ്റ്റാണ് *ദിശ വനിത ഫൗണ്ടേഷൻ*.

✨ *ഞങ്ങളുടെ പ്രധാന ലക്ഷ്യങ്ങൾ:*

👉 വീട്ടമ്മമാർക്കും, യുവതികൾക്കും സ്വന്തമായി വരുമാനം കണ്ടെത്താനുള്ള തൊഴിൽ പരിശീലനങ്ങൾ സംഘടിപ്പിക്കുക.
👉 സ്ത്രീകൾക്ക് ചെറുകിട സംരംഭങ്ങൾ ആരംഭിക്കുന്നതിനുള്ള സാമ്പത്തിക പിന്തുണ നൽകുക.
👉 സാമ്പത്തികമായി പിന്നോക്കം നിൽക്കുന്ന വിദ്യാർത്ഥിനികൾക്കുള്ള സ്കോളർഷിപ്പുകൾ, പഠനോപകരണ വിതരണം, തുടർപഠന സഹായം.
👉 കിടപ്പാടമില്ലാത്ത നിർദ്ധനരായ സ്ത്രീകൾക്ക് സുരക്ഷിതമായ താമസസൗകര്യം ഒരുക്കുന്നതിനുള്ള സഹായങ്ങളും അടിയന്തര ക്ഷേമ പ്രവർത്തനങ്ങളും.
👉 *പ്രാദേശിക പ്രവർത്തന ശൃംഖല:* ഓരോ പഞ്ചായത്തിലും, മുനിസിപ്പാലിറ്റിയിലും വനിതാ കോർഡിനേറ്റർമാരുടെ നേതൃത്വത്തിൽ അർഹരായവരെ നേരിട്ട് കണ്ടെത്തി സഹായം എത്തിക്കുന്ന പ്രവർത്തന രീതി.

━━━━━━━━━━━━━━━━━━━━
🏠 പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

const COORD_SUB_MENU = `👩‍💼 *പഞ്ചായത്ത് വനിതാ ഫീൽഡ് കോർഡിനേറ്റർ*
━━━━━━━━━━━━━━━━━━━━

താഴെ പറയുന്നവയിൽ അനുയോജ്യമായ നമ്പർ മറുപടിയായി അയക്കുക: 👇

*1* - ഫീൽഡ് കോർഡിനേറ്റർ ജോലിയെക്കുറിച്ച് കൂടുതൽ അറിയാൻ 📋
*2* - കോർഡിനേറ്റർ തസ്തികയിലേക്ക് അപേക്ഷിക്കാൻ ✍️

━━━━━━━━━━━━━━━━━━━━
🏠 പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

const COORD_JOB_DETAILS = `📋 *ഫീൽഡ് കോർഡിനേറ്റർ - ഉത്തരവാദിത്വങ്ങളും വ്യവസ്ഥകളും*
━━━━━━━━━━━━━━━━━━━━

*ദിശ വനിത ഫൗണ്ടേഷന്റെ (Disha Women's Foundation) വനിതാ ഫീൽഡ് കോർഡിനേറ്റർമാർ ആയി നിയമിക്കപ്പെടുന്നവരുടെ പ്രധാന ഉത്തരവാദിത്വങ്ങളും, ഔദ്യോഗിക പദവിയും, സേവന-വേതന വ്യവസ്ഥകളും താഴെ പറയുന്നവയാണ്:*

1️⃣ *അർഹരായ ഗുണഭോക്താക്കളെ കണ്ടെത്തൽ (Field Survey)*
👉 നിയമിക്കപ്പെടുന്ന പഞ്ചായത്തുകൾ കേന്ദ്രീകരിച്ച് സാമ്പത്തികമായി പിന്നോക്കം നിൽക്കുന്ന കുടുംബങ്ങൾ, കിടപ്പാടമില്ലാത്ത നിർദ്ധനരായ സ്ത്രീകൾ, തുടർപഠനത്തിന് സാമ്പത്തിക സഹായം ആവശ്യമുള്ള വിദ്യാർത്ഥിനികൾ എന്നിവരെ നേരിട്ട് കണ്ട് സർവ്വേ നടത്തുകയും, കൃത്യമായ വിവരങ്ങൾ ശേഖരിക്കുകയും ചെയ്യുക.

2️⃣ *ക്ഷേമ പദ്ധതികൾ അർഹരിലേക്ക് എത്തിക്കൽ (Welfare Distribution)*
👉 ട്രസ്റ്റ് നൽകുന്ന സ്വയംതൊഴിൽ സംരംഭ സഹായങ്ങൾ, വിദ്യാഭ്യാസ സ്കോളർഷിപ്പുകൾ, പഠനോപകരണ വിതരണം, ചികിത്സാ-അടിയന്തര സഹായങ്ങൾ, കിടപ്പാട നിർമ്മാണ സഹായങ്ങൾ എന്നിവ ശരിയായ ഗുണഭോക്താക്കളിലേക്ക് തന്നെയാണ് എത്തുന്നതെന്ന് ഉറപ്പുവരുത്തുകയും, പ്രാദേശിക തലത്തിൽ വിതരണത്തിന് നേതൃത്വം നൽകുകയും ചെയ്യുക.

3️⃣ *സ്വയംതൊഴിൽ പരിശീലന ഏകോപനം (Women Empowerment)*
👉 വീട്ടമ്മമാർക്കും യുവതികൾക്കും സ്വന്തമായി വരുമാനം കണ്ടെത്തുന്നതിനായി ട്രസ്റ്റ് സംഘടിപ്പിക്കുന്ന തൊഴിൽ പരിശീലന ക്ലാസുകളിലേക്ക് താല്പര്യമുള്ളവരെ കണ്ടെത്തി ചേർക്കുക. കൂടാതെ ചെറുകിട സംരംഭങ്ങൾ ആരംഭിക്കാൻ ആഗ്രഹിക്കുന്ന സ്ത്രീകൾക്ക് ട്രസ്റ്റിന്റെ സാമ്പത്തിക-സാങ്കേതിക പിന്തുണ ലഭിക്കുന്നതിനുള്ള മാർഗ്ഗനിർദ്ദേശം നൽകുക.

4️⃣ *പ്രാദേശിക ഫണ്ട് ശേഖരണം (Local Fundraising)*
👉 ട്രസ്റ്റിന്റെ ജീവകാരുണ്യ-ക്ഷേമ പ്രവർത്തനങ്ങൾ സുഗമമായി മുന്നോട്ട് കൊണ്ടുപോകുന്നതിനായി സ്വന്തം പ്രദേശത്തെ വീടുകൾ, വ്യാപാര സ്ഥാപനങ്ങൾ, സുമനസ്സുകൾ എന്നിവരെ നേരിട്ട് കണ്ട് ട്രസ്റ്റിന്റെ ഔദ്യോഗിക രസീത് (Receipt) നൽകി സംഭാവനകൾ സമാഹരിക്കുക.

5️⃣ *റിപ്പോർട്ടിംഗും ഓഫീസ് ഏകോപനവും (Reporting)*
👉 ഓരോ ദിവസത്തെയും ഫീൽഡ് സന്ദർശനങ്ങളുടെ വിവരങ്ങൾ, ഗുണഭോക്താക്കളുടെ അപേക്ഷകൾ, ഫണ്ട് ശേഖരണ കണക്കുകൾ എന്നിവ കൃത്യമായി ട്രസ്റ്റിൽ റിപ്പോർട്ട് ചെയ്യുക.

━━━━━━━━━━━━━━━━━━━━
✨ *സേവന വ്യവസ്ഥകളും ആനുകൂല്യങ്ങളും* ✨

💰 *മാന്യമായ പ്രതിമാസ വേതനം:* നിലവിലുള്ള നിയമങ്ങൾക്കും, ചട്ടങ്ങൾക്കും വിധേയമായി മാന്യമായ പ്രതിമാസ വേതനം (Monthly Salary) കൃത്യമായി നൽകുന്നതാണ്. ഇതിനുപുറമെ പ്രവർത്തന മികവിനനുസരിച്ച് ആകർഷകമായ ഇൻസെന്റീവുകളും ലഭിക്കും.

🆔 *ഔദ്യോഗിക പദവിയും തിരിച്ചറിയൽ രേഖയും:* ട്രസ്റ്റിന്റെ കോർഡിനേറ്റർ ആയി പ്രവർത്തിക്കുന്നതിനാവശ്യമായ നിയമന ഉത്തരവും (Appointment Order), ഔദ്യോഗിക തിരിച്ചറിയൽ കാർഡും (ID Card) ട്രസ്റ്റ് നൽകുന്നതാണ്.

🛵 _(കുറിപ്പ്: സ്വന്തമായി ടൂവീലർ ഉള്ളവർക്ക് ഫീൽഡ് വർക്ക് കൂടുതൽ എളുപ്പമായിരിക്കും)_

━━━━━━━━━━━━━━━━━━━━
✍️ *അപേക്ഷിക്കാൻ താല്പര്യമുണ്ടെങ്കിൽ 2 എന്ന് മറുപടി അയക്കുക.*
🏠 പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

const DONATION = `🤝 *ദിശ വനിത ഫൗണ്ടേഷൻ - സംഭാവനകൾ (Donate)*
━━━━━━━━━━━━━━━━━━━━

നിങ്ങളുടെ ചെറിയ സഹായങ്ങൾ പോലും അർഹരായ നിരവധി കുടുംബങ്ങൾക്ക് വലിയ കൈത്താങ്ങാകും. സംഭാവനകൾ നൽകുന്നതുമായി ബന്ധപ്പെട്ട കൂടുതൽ വിവരങ്ങൾക്ക് ഞങ്ങളുടെ ഓഫീസുമായി ബന്ധപ്പെടുക:

📞 *ഫോൺ:* 6235609730
💬 *വാട്സാപ്പ്:* 9495590407

━━━━━━━━━━━━━━━━━━━━
🏠 പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

const CONTACT_US = `📞 *ഞങ്ങളുമായി ബന്ധപ്പെടാൻ (Contact Us)*
━━━━━━━━━━━━━━━━━━━━

🏛️ *ദിശ വനിത ഫൗണ്ടേഷൻ (Disha Women's Foundation)*
📋 *Reg. No:* 141/IV/26 (Kunnamkulam SRO)

📍 *വിലാസം:* പട്ടാമ്പി റോഡ്, കുന്നംകുളം, തൃശ്ശൂർ ജില്ല
📱 *മൊബൈൽ:* 6235609730
💬 *വാട്സാപ്പ്:* 9495590407

━━━━━━━━━━━━━━━━━━━━
🏠 പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

function normalizeSender(raw) {
  return String(raw || "")
    .replace(/\s*\(\d+\s*(new\s+)?messages?\)\s*$/i, "")
    .replace(/\s*\(\d+\s*പുതിയ\s*സന്ദേശങ്ങൾ\)\s*$/, "")
    .trim();
}

function parseBody(req) {
  let raw = "";
  try {
    raw = req.body;
  } catch (e) {
    return {};
  }
  if (!raw) return {};
  if (typeof raw === "object" && !Buffer.isBuffer(raw)) return raw;

  const str = Buffer.isBuffer(raw) ? raw.toString("utf8").trim() : String(raw).trim();
  try {
    return JSON.parse(str);
  } catch (e) {
    try {
      const sanitized = str
        .replace(/\r\n/g, "\\n")
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\n")
        .replace(/\t/g, "\\t");
      return JSON.parse(sanitized);
    } catch (e2) {
      const senderKeyMatch = str.match(/"(?:sender|from|phone)"\s*:\s*"/);
      const msgKeyMatch = str.match(/"(?:message|text|msg)"\s*:\s*"/);
      if (senderKeyMatch && msgKeyMatch) {
        const sStart = senderKeyMatch.index + senderKeyMatch[0].length;
        const mStart = msgKeyMatch.index + msgKeyMatch[0].length;
        if (sStart < mStart) {
          const sPart = str.slice(sStart, msgKeyMatch.index);
          const sEnd = sPart.lastIndexOf('"');
          const senderVal = sEnd !== -1 ? sPart.slice(0, sEnd) : "";
          const mPart = str.slice(mStart);
          const mEnd = mPart.lastIndexOf('"');
          const msgVal = mEnd !== -1 ? mPart.slice(0, mEnd) : mPart;
          return { sender: senderVal, message: msgVal };
        } else {
          const mPart = str.slice(mStart, senderKeyMatch.index);
          const mEnd = mPart.lastIndexOf('"');
          const msgVal = mEnd !== -1 ? mPart.slice(0, mEnd) : "";
          const sPart = str.slice(sStart);
          const sEnd = sPart.lastIndexOf('"');
          const senderVal = sEnd !== -1 ? sPart.slice(0, sEnd) : sPart;
          return { sender: senderVal, message: msgVal };
        }
      }
      return {};
    }
  }
}

function sendReply(res, sender, message, replyText) {
  replyHistory[sender] = {
    lastMsg: message,
    lastReplyAt: Date.now()
  };
  return res.status(200).send(replyText);
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === "GET") {
      return res.status(200).send("Disha Women's Foundation Bot is Active (Direct Mode)");
    }

    if (req.method !== "POST") {
      return res.status(405).send("Method Not Allowed");
    }

    const body = parseBody(req);
    const sender = normalizeSender(body.sender || body.from || body.phone || "");
    const message = String(body.message || body.text || body.msg || "").trim();

    if (!sender || ["whatsapp", "you", "നിങ്ങൾ"].includes(sender.toLowerCase())) {
      return res.status(204).send("");
    }
    if (
      !message ||
      /^\d+\s+(new\s+)?messages?(\s+from\s+\d+\s+chats?)?$/i.test(message) ||
      /^\d+\s+പുതിയ\s+സന്ദേശങ്ങൾ$/.test(message)
    ) {
      return res.status(204).send("");
    }

    const now = Date.now();
    const prev = replyHistory[sender];
    if (prev) {
      if (now - prev.lastReplyAt < 3500) {
        return res.status(204).send("");
      }
      if (prev.lastMsg === message && now - prev.lastReplyAt < 15000) {
        return res.status(204).send("");
      }
    }

    const lowerMsg = message.toLowerCase();

    if (["hi", "hello", "start", "menu", "0", "ഹായ്"].includes(lowerMsg)) {
      delete sessions[sender];
      return sendReply(res, sender, message, MAIN_MENU);
    }

    const existing = sessions[sender];
    const session = existing && now - existing.updatedAt < SESSION_TTL_MS ? existing : null;

    if (session) {
      if (session.stage === "coord_menu") {
        if (message === "1") {
          session.updatedAt = now;
          return sendReply(res, sender, message, COORD_JOB_DETAILS);
        }
        if (message === "2") {
          sessions[sender] = {
            stage: "applying",
            step: 0,
            data: {},
            updatedAt: now
          };
          const introReg = `✍️ *പഞ്ചായത്ത് വനിതാ കോർഡിനേറ്റർ - അപേക്ഷാ ഫോം*
━━━━━━━━━━━━━━━━━━━━
ഉത്തരവാദിത്വബോധത്തോടെ പ്രവർത്തിക്കാൻ താല്പര്യമുള്ള, കുറഞ്ഞത് *SSLC* എങ്കിലും വിദ്യാഭ്യാസ യോഗ്യതയുള്ള വനിതകൾക്ക് അപേക്ഷിക്കാം.

_(റദ്ദാക്കാൻ എപ്പോൾ വേണമെങ്കിലും *0* അയക്കുക)_
━━━━━━━━━━━━━━━━━━━━

${QUESTIONS[0]}`;
          return sendReply(res, sender, message, introReg);
        }
        session.updatedAt = now;
        return sendReply(res, sender, message, COORD_SUB_MENU);
      }

      if (session.stage === "applying") {
        const currentStep = session.step;
        session.data[FIELD_KEYS[currentStep]] = message;
        session.step += 1;
        session.updatedAt = now;

        if (session.step < QUESTIONS.length) {
          return sendReply(res, sender, message, QUESTIONS[session.step]);
        }

        const d = session.data;
        delete sessions[sender];

        const successMsg = `✅ *അപേക്ഷ വിജയകരമായി സമർപ്പിച്ചു കഴിഞ്ഞു!*
━━━━━━━━━━━━━━━━━━━━

നന്ദി *${d.name}*, നിങ്ങളുടെ കോർഡിനേറ്റർ അപേക്ഷ ദിശ വനിത ഫൗണ്ടേഷനിൽ ലഭിച്ചിട്ടുണ്ട്. വിവരങ്ങൾ പരിശോധിച്ച ശേഷം ഞങ്ങളുടെ ടീം നിങ്ങളെ ബന്ധപ്പെടുന്നതാണ്.

📋 *സമർപ്പിച്ച വിവരങ്ങൾ:*
👤 *പേര്:* ${d.name}
🎂 *വയസ്സ്:* ${d.age}
📍 *സ്ഥലം:* ${d.place}
🏛️ *പഞ്ചായത്ത്/മുനിസിപ്പാലിറ്റി:* ${d.panchayat}
🗺️ *ജില്ല:* ${d.district}
🎓 *യോഗ്യത:* ${d.qualification}
💼 *മുൻപരിചയം:* ${d.experience}
🛵 *ടു വീലർ:* ${d.twoWheeler}
📱 *മൊബൈൽ:* ${d.mobile}
📝 *ബയോഡാറ്റ:* ${d.bio}

━━━━━━━━━━━━━━━━━━━━
🏠 പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

        return sendReply(res, sender, message, successMsg);
      }
    }

    if (message === "1") {
      return sendReply(res, sender, message, ABOUT_US);
    }

    if (message === "2") {
      sessions[sender] = {
        stage: "coord_menu",
        updatedAt: now
      };
      return sendReply(res, sender, message, COORD_SUB_MENU);
    }

    if (message === "3") {
      return sendReply(res, sender, message, DONATION);
    }

    if (message === "4") {
      return sendReply(res, sender, message, CONTACT_US);
    }

    return sendReply(res, sender, message, MAIN_MENU);
  } catch (error) {
    console.error("Webhook Error:", error);
    return res.status(204).send("");
  }
};
