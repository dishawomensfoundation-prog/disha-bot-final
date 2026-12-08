const memorySessions = {};
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 മിനിറ്റ് വരെ വിവരങ്ങൾ സൂക്ഷിക്കും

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

const MAIN_MENU = `*നമസ്കാരം* 🙏
*ദിശ വനിത ഫൗണ്ടേഷനിലേക്ക് (Disha Women's Foundation) സ്വാഗതം* 🌸
━━━━━━━━━━━━━━━━━━━━

താഴെ പറയുന്ന സേവനങ്ങൾക്കായി *1 മുതൽ 4 വരെയുള്ള നമ്പറുകൾ* മറുപടിയായി അയക്കുക: 👇

*1* - ട്രസ്റ്റിനെക്കുറിച്ച് അറിയാൻ (About Us)
*2* - പഞ്ചായത്ത് കോർഡിനേറ്റർ തസ്തികക്ക് അപേക്ഷിക്കാൻ (Application)
*3* - സംഭാവനകൾ നൽകാൻ (Donation)
*4* - ട്രസ്റ്റുമായി ബന്ധപ്പെടാൻ (Contact Us)`;

function getScriptUrl() {
  return (process.env.GOOGLE_SCRIPT_URL || "").trim();
}

// '(2 messages)' പോലുള്ള വാട്സ്ആപ്പ് നോട്ടിഫിക്കേഷൻ മാറ്റങ്ങൾ ഒഴിവാക്കി പേര് കൃത്യമാക്കുന്നു
function normalizeSender(raw) {
  return String(raw || "")
    .replace(/\s*\(\d+\s*(new\s+)?messages?\)\s*$/i, "")
    .replace(/\s*\(\d+\s*പുതിയ\s*സന്ദേശങ്ങൾ\)\s*$/, "")
    .trim();
}

// Enter അടിച്ച് പല വരികളായി അയക്കുന്ന ബയോഡാറ്റയും ചിഹ്നങ്ങളും എറർ ഇല്ലാതെ വായിക്കുന്നു
function parseIncomingBody(rawBody) {
  if (!rawBody) return {};
  if (typeof rawBody === "object") return rawBody;

  const str = rawBody.toString().trim();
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

async function getSession(sender) {
  const now = Date.now();
  const cached = memorySessions[sender];
  if (cached && cached.updatedAt && now - cached.updatedAt < SESSION_TTL_MS) {
    return cached;
  }

  const scriptUrl = getScriptUrl();
  if (scriptUrl) {
    try {
      const resp = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        redirect: "follow",
        body: JSON.stringify({ action: "getSession", sender })
      });
      const text = await resp.text();
      if (text && text !== "null" && text.startsWith("{")) {
        const parsed = JSON.parse(text);
        if (parsed && parsed.step !== undefined && (!parsed.updatedAt || now - parsed.updatedAt < SESSION_TTL_MS)) {
          memorySessions[sender] = parsed;
          return parsed;
        }
      }
    } catch (err) {
      console.error("Get Session Error:", err);
    }
  }
  return null;
}

async function saveSession(sender, sessionObj) {
  sessionObj.updatedAt = Date.now();
  memorySessions[sender] = sessionObj;

  const scriptUrl = getScriptUrl();
  if (scriptUrl) {
    try {
      await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        redirect: "follow",
        body: JSON.stringify({
          action: "saveSession",
          sender,
          session: sessionObj
        })
      });
    } catch (err) {
      console.error("Save Session Error:", err);
    }
  }
}

async function clearSession(sender) {
  delete memorySessions[sender];
  const scriptUrl = getScriptUrl();
  if (scriptUrl) {
    try {
      await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        redirect: "follow",
        body: JSON.stringify({ action: "clearSession", sender })
      });
    } catch (err) {
      console.error("Clear Session Error:", err);
    }
  }
}

export default async function handler(req, res) {
  // ബ്രൗസറിൽ ഈ ലിങ്ക് തുറന്നാൽ Google Sheet കണക്ഷൻ ശരിയാണോ എന്ന് ഉടൻ കാണാം
  if (req.method === "GET") {
    const scriptUrl = getScriptUrl();
    if (!scriptUrl) {
      return res.status(200).send("Bot Active | ❌ Google Sheet Error: GOOGLE_SCRIPT_URL is missing in Vercel!");
    }
    if (!scriptUrl.endsWith("/exec")) {
      return res.status(200).send("Bot Active | ❌ Google Sheet Error: URL must end with /exec");
    }
    try {
      const check = await fetch(scriptUrl, { method: "GET", redirect: "follow" });
      const statusText = await check.text();
      return res.status(200).send(`Bot Active | ✅ Google Sheet Connected (${statusText.slice(0, 40)})`);
    } catch (e) {
      return res.status(200).send(`Bot Active | ❌ Google Sheet Connection Failed: ${e.message}`);
    }
  }

  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  try {
    const body = parseIncomingBody(req.body);
    const sender = normalizeSender(body.sender || body.from || body.phone || "");
    const message = (body.message || body.text || body.msg || "").toString().trim();

    // സ്വന്തം നോട്ടിഫിക്കേഷനുകളോ '2 new messages' പോലുള്ള സമ്മറികളോ അവഗണിക്കുന്നു
    if (!sender || ["whatsapp", "you", "നിങ്ങൾ"].includes(sender.toLowerCase())) {
      return res.status(204).send("");
    }
    if (!message || /^\d+\s+(new\s+)?messages?(\s+from\s+\d+\s+chats?)?$/i.test(message) || /^\d+\s+പുതിയ\s+സന്ദേശങ്ങൾ$/.test(message)) {
      return res.status(204).send("");
    }

    const lowerMsg = message.toLowerCase();

    // പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ
    if (["hi", "hello", "start", "menu", "0", "ഹായ്"].includes(lowerMsg)) {
      await clearSession(sender);
      return res.status(200).send(MAIN_MENU);
    }

    // അപേക്ഷകൻ ചോദ്യങ്ങൾക്ക് ഉത്തരം നൽകിക്കൊണ്ടിരിക്കുകയാണോ എന്ന് പരിശോധിക്കുന്നു
    const session = await getSession(sender);
    if (session && session.step !== undefined) {
      const now = Date.now();

      // ചോദ്യം ചോദിച്ച് 2.5 സെക്കൻഡിനുള്ളിൽ വരുന്ന ഇരട്ട മെസ്സേജുകൾ അവഗണിക്കുന്നു
      if (session.lastReplyAt && now - session.lastReplyAt < 2500) {
        return res.status(204).send("");
      }
      // ഒരേ മെസ്സേജ് തന്നെ 10 സെക്കൻഡിനുള്ളിൽ ആവർത്തിച്ചു വന്നാൽ അവഗണിക്കുന്നു
      if (session.lastUserMsg === message && session.lastReplyAt && now - session.lastReplyAt < 10000) {
        return res.status(204).send("");
      }

      const currentStep = session.step;
      session.data[FIELD_KEYS[currentStep]] = message;
      session.step += 1;
      session.lastUserMsg = message;
      session.lastReplyAt = Date.now();

      if (session.step < QUESTIONS.length) {
        await saveSession(sender, session);
        return res.status(200).send(QUESTIONS[session.step]);
      }

      // 10 ചോദ്യങ്ങളും പൂർത്തിയായാൽ Google Sheet-ലേക്ക് സേവ് ചെയ്യുന്നു
      const completedData = {
        action: "submit",
        timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
        whatsappSender: sender,
        ...session.data
      };

      delete memorySessions[sender];

      const scriptUrl = getScriptUrl();
      if (scriptUrl) {
        try {
          await fetch(scriptUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            redirect: "follow",
            body: JSON.stringify(completedData)
          });
        } catch (err) {
          console.error("Google Sheet Submit Error:", err);
        }
      }

      const successMsg = `✅ *അപേക്ഷ വിജയകരമായി സമർപ്പിച്ചു കഴിഞ്ഞു!*
━━━━━━━━━━━━━━━━━━━━

നന്ദി *${completedData.name}*, നിങ്ങളുടെ കോർഡിനേറ്റർ അപേക്ഷ ദിശ വനിത ഫൗണ്ടേഷനിൽ ലഭിച്ചിട്ടുണ്ട്. വിവരങ്ങൾ പരിശോധിച്ച ശേഷം ഞങ്ങളുടെ ടീം നിങ്ങളെ ബന്ധപ്പെടുന്നതാണ്.

━━━━━━━━━━━━━━━━━━━━
പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

      return res.status(200).send(successMsg);
    }

    // Option 1: About Us
    if (message === "1") {
      const aboutMsg = `🏛️ *ദിശ വനിത ഫൗണ്ടേഷൻ (Disha Women's Foundation)*
തൃശ്ശൂർ ജില്ലയിലെ കുന്നംകുളം ആസ്ഥാനമായി പ്രവർത്തിക്കുന്ന പബ്ലിക് ചാരിറ്റബിൾ ട്രസ്റ്റ്.

👉 *Reg. No:* 141/IV/26 (Kunnamkulam SRO)
━━━━━━━━━━━━━━━━━━━━

📩 സ്ത്രീ ശാക്തീകരണം, സാമൂഹിക ക്ഷേമ പ്രവർത്തനങ്ങൾ, സ്വയംതൊഴിൽ പരിശീലനം എന്നിവ ലക്ഷ്യമാക്കി കുന്നംകുളം ആസ്ഥാനമായി പ്രവർത്തിക്കുന്ന, രജിസ്റ്റർ ചെയ്ത പബ്ലിക് ചാരിറ്റബിൾ ട്രസ്റ്റാണ് *ദിശ വനിത ഫൗണ്ടേഷൻ*.

*ഞങ്ങളുടെ പ്രധാന ലക്ഷ്യങ്ങൾ:* ✨

👉 വീട്ടമ്മമാർക്കും, യുവതികൾക്കും സ്വന്തമായി വരുമാനം കണ്ടെത്താനുള്ള തൊഴിൽ പരിശീലനങ്ങൾ സംഘടിപ്പിക്കുക.
👉 സ്ത്രീകൾക്ക് ചെറുകിട സംരംഭങ്ങൾ ആരംഭിക്കുന്നതിനുള്ള സാമ്പത്തിക പിന്തുണ നൽകുക.
👉 സാമ്പത്തികമായി പിന്നോക്കം നിൽക്കുന്ന വിദ്യാർത്ഥിനികൾക്കുള്ള സ്കോളർഷിപ്പുകൾ, പഠനോപകരണ വിതരണം, തുടർപഠന സഹായം.
👉 കിടപ്പാടമില്ലാത്ത നിർദ്ധനരായ സ്ത്രീകൾക്ക് സുരക്ഷിതമായ താമസസൗകര്യം ഒരുക്കുന്നതിനുള്ള സഹായങ്ങളും അടിയന്തര ക്ഷേമ പ്രവർത്തനങ്ങളും.
👉 *പ്രാദേശിക പ്രവർത്തന ശൃംഖല:* ഓരോ പഞ്ചായത്തിലും, മുനിസിപ്പാലിറ്റിയിലും വനിതാ കോർഡിനേറ്റർമാരുടെ നേതൃത്വത്തിൽ അർഹരായവരെ നേരിട്ട് കണ്ടെത്തി സഹായം എത്തിക്കുന്ന പ്രവർത്തന രീതി.

━━━━━━━━━━━━━━━━━━━━
പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;
      return res.status(200).send(aboutMsg);
    }

    // Option 2: Coordinator Application
    if (message === "2") {
      const newSession = {
        step: 0,
        data: {},
        lastUserMsg: message,
        lastReplyAt: Date.now()
      };
      await saveSession(sender, newSession);
      const introReg = `📋 *പഞ്ചായത്ത് വനിതാ കോർഡിനേറ്റർ*
━━━━━━━━━━━━━━━━━━━━
ഉത്തരവാദിത്വബോധത്തോടെ പ്രവർത്തിക്കാൻ താല്പര്യമുള്ള, കുറഞ്ഞത് *SSLC* എങ്കിലും വിദ്യാഭ്യാസ യോഗ്യതയുള്ള വനിതകൾക്ക് അപേക്ഷിക്കാം.

_(റദ്ദാക്കാൻ എപ്പോൾ വേണമെങ്കിലും *0* അയക്കുക)_
━━━━━━━━━━━━━━━━━━━━

${QUESTIONS[0]}`;
      return res.status(200).send(introReg);
    }

    // Option 3: Donation
    if (message === "3") {
      const donateMsg = `🤝 *ദിശ വനിത ഫൗണ്ടേഷൻ - സംഭാവനകൾ (Donate)*
━━━━━━━━━━━━━━━━━━━━

നിങ്ങളുടെ ചെറിയ സഹായങ്ങൾ പോലും അർഹരായ നിരവധി കുടുംബങ്ങൾക്ക് വലിയ കൈത്താങ്ങാകും. സംഭാവനകൾ നൽകുന്നതുമായി ബന്ധപ്പെട്ട കൂടുതൽ വിവരങ്ങൾക്ക് ഞങ്ങളുടെ ഓഫീസുമായി ബന്ധപ്പെടുകയോ, വെബ്സൈറ്റ് സന്ദർശിക്കുകയോ ചെയ്യുക:

📞 *ഫോൺ:* 6235609730
🌐 *വെബ്സൈറ്റ്:* www.dishawomensfoundation.org

━━━━━━━━━━━━━━━━━━━━
പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;
      return res.status(200).send(donateMsg);
    }

    // Option 4: Contact Us
    if (message === "4") {
      const contactMsg = `📞 *ഞങ്ങളുമായി ബന്ധപ്പെടാൻ (Contact Us)*
━━━━━━━━━━━━━━━━━━━━

🏛️ *ദിശ വനിത ഫൗണ്ടേഷൻ (Disha Women's Foundation)*
*Reg. No:* 141/IV/26 (Kunnamkulam SRO)

📍 *വിലാസം:* പട്ടാമ്പി റോഡ്, കുന്നംകുളം, തൃശ്ശൂർ ജില്ല
📱 *മൊബൈൽ:* 6235609730
💬 *വാട്സാപ്പ്:* 9495590407
🌐 *Website:* www.dishawomensfoundation.org

━━━━━━━━━━━━━━━━━━━━
പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;
      return res.status(200).send(contactMsg);
    }

    return res.status(200).send(MAIN_MENU);
  } catch (error) {
    console.error("Webhook Error:", error);
    return res.status(200).send(MAIN_MENU);
  }
}
