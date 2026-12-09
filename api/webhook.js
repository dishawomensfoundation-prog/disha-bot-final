const memorySessions = {};
const recentSignatures = {};
const SESSION_TTL_MS = 30 * 60 * 1000;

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
  "10️⃣ വീടുകളും സ്ഥാപനങ്ങളും നേരിട്ട് സന്ദർശിച്ച് പൊതുജനങ്ങളുമായി ആശയവിനിമയം നടത്താൻ നിങ്ങൾ *സന്നദ്ധയാണോ?*\n_(അതെ / അല്ല)_:"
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
  "willingness"
];

const MAIN_MENU = `🙏 *നമസ്കാരം*
🌸 *ദിശ വനിത ഫൗണ്ടേഷനിലേക്ക് (Disha Women's Foundation) സ്വാഗതം* 🌸
━━━━━━━━━━━━━━━━━━━━

താഴെ പറയുന്ന സേവനങ്ങൾക്കായി *1 മുതൽ 4 വരെയുള്ള നമ്പറുകൾ* മറുപടിയായി അയക്കുക: 👇

*1. ഫീൽഡ് കോർഡിനേറ്റർ തസ്തികയെ കുറിച്ച് അറിയാനും, അപേക്ഷ സമർപ്പിക്കുന്നതിനും 1️⃣ എന്ന് അയക്കുക (Application)* 👩‍💼

*2. ട്രസ്റ്റിനെ കുറിച്ച് കൂടുതൽ അറിയാൻ 2️⃣ എന്ന് അയക്കുക (About Us)* 🏛️

*3. സംഭാവനകൾ നൽകാൻ 3️⃣ എന്ന് അയക്കുക (Donation)* 🤝

*4. ട്രസ്റ്റുമായി ബന്ധപ്പെടാൻ 4️⃣ എന്ന് അയക്കുക (Contact Us)* 📞`;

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

function stripInvisible(str) {
  return String(str || "").replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, "").trim();
}

function normalizeNumberEmojis(str) {
  return String(str || "").replace(/([0-9])\uFE0F?\u20E3/g, "$1").trim();
}

function getField(obj, keys) {
  if (!obj || typeof obj !== "object") return "";
  const lowerMap = {};
  for (const k of Object.keys(obj)) {
    lowerMap[k.toLowerCase().trim()] = obj[k];
  }
  for (const key of keys) {
    const val = lowerMap[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val);
    }
  }
  return "";
}

function normalizeSender(raw) {
  return stripInvisible(raw)
    .replace(/\s*\(\d+\s*(new\s+)?messages?\)\s*$/i, "")
    .replace(/\s*\(\d+\s*പുതിയ\s*സന്ദേശങ്ങൾ\)\s*$/, "")
    .trim();
}

function parseInput(req) {
  const q = req.query || {};
  const qSender = getField(q, ["sender", "from", "phone"]);
  const qMsg = getField(q, ["message", "text", "msg"]);

  let bodyObj = {};
  let raw = "";
  try {
    raw = req.body;
  } catch (e) {
    raw = "";
  }

  if (raw) {
    if (typeof raw === "object" && !Buffer.isBuffer(raw)) {
      bodyObj = raw;
    } else {
      const str = Buffer.isBuffer(raw) ? raw.toString("utf8").trim() : String(raw).trim();
      try {
        const parsed = JSON.parse(str);
        if (parsed && typeof parsed === "object") {
          bodyObj = parsed;
        }
      } catch (e) {
        try {
          const parsed = JSON.parse(str.replace(/\r\n/g, "\\n").replace(/\n/g, "\\n").replace(/\r/g, "\\n"));
          if (parsed && typeof parsed === "object") {
            bodyObj = parsed;
          }
        } catch (e2) {
          if (!qMsg && str) {
            bodyObj = { message: str };
          }
        }
      }
    }
  }

  const bSender = getField(bodyObj, ["sender", "from", "phone"]);
  const bMsg = getField(bodyObj, ["message", "text", "msg"]);

  return {
    sender: bSender || qSender,
    message: bMsg || qMsg
  };
}

function getRedisConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  return url && token ? { url, token } : null;
}

async function redisCommand(cmdArray) {
  const redis = getRedisConfig();
  if (!redis) return null;
  const resp = await fetch(redis.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${redis.token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(cmdArray)
  });
  return resp.json();
}

async function getSession(sender) {
  try {
    const data = await redisCommand(["GET", `disha:${sender}`]);
    if (data && data.result) {
      return JSON.parse(data.result);
    }
  } catch (e) {
    console.error("Redis Get Error:", e.message);
  }
  const existing = memorySessions[sender];
  return existing && Date.now() - existing.updatedAt < SESSION_TTL_MS ? existing : null;
}

async function saveSession(sender, obj) {
  obj.updatedAt = Date.now();
  memorySessions[sender] = obj;
  try {
    await redisCommand(["SET", `disha:${sender}`, JSON.stringify(obj), "EX", "1800"]);
  } catch (e) {
    console.error("Redis Set Error:", e.message);
  }
}

async function clearSession(sender) {
  delete memorySessions[sender];
  try {
    await redisCommand(["DEL", `disha:${sender}`]);
  } catch (e) {
    console.error("Redis Del Error:", e.message);
  }
}

function cleanMessageLine(line, sender, isApplying) {
  let text = stripInvisible(line);
  if (sender && text.startsWith(sender + ":")) {
    return text.slice(sender.length + 1).trim();
  }
  if (!isApplying) {
    const colonMatch = text.match(/^([^:\n]{1,40}):\s*(.+)$/);
    if (colonMatch && !/^https?$/i.test(colonMatch[1].trim())) {
      return colonMatch[2].trim();
    }
  }
  return text;
}

function extractLatestMessage(rawMsg, sender, session) {
  const clean = stripInvisible(rawMsg);
  if (!clean) return "";

  const isApplying = Boolean(session && session.stage === "applying");

  if (session && session.lastRawMsg && clean.startsWith(session.lastRawMsg + "\n")) {
    const diff = clean.slice(session.lastRawMsg.length + 1).trim();
    if (diff) return cleanMessageLine(diff, sender, isApplying);
  }

  const lines = clean
    .split(/\r?\n/)
    .map(l => cleanMessageLine(l, sender, isApplying))
    .filter(Boolean);

  if (lines.length === 0) return "";
  if (lines.length === 1) return lines[0];

  return lines[lines.length - 1];
}

module.exports = async function handler(req, res) {
  try {
    const input = parseInput(req);
    console.log("INCOMING:", JSON.stringify({ query: req.query, body: req.body, parsed: input }));

    const sender = normalizeSender(input.sender || "");
    const rawMessage = stripInvisible(input.message || "");

    if (req.method === "GET" && !sender && !rawMessage) {
      const mode = getRedisConfig() ? "Redis Shared Memory" : "Fast Direct Mode";
      return res.status(200).send(`Disha Women's Foundation Bot is Active (${mode})`);
    }

    if (!sender || ["whatsapp", "you", "നിങ്ങൾ"].includes(sender.toLowerCase())) {
      return res.status(204).send("");
    }
    if (
      !rawMessage ||
      /^\d+\s+(new\s+)?messages?(\s+from\s+\d+\s+chats?)?$/i.test(rawMessage) ||
      /^\d+\s+പുതിയ\s+സന്ദേശങ്ങൾ$/.test(rawMessage)
    ) {
      return res.status(204).send("");
    }

    const session = await getSession(sender);
    const extracted = extractLatestMessage(rawMessage, sender, session);
    const message = normalizeNumberEmojis(extracted);

    if (!message) {
      return res.status(204).send("");
    }

    const now = Date.now();
    const sigKey = `${sender}::${rawMessage}`;
    if (recentSignatures[sigKey] && now - recentSignatures[sigKey] < 1500) {
      return res.status(204).send("");
    }
    recentSignatures[sigKey] = now;

    const lowerMsg = message.toLowerCase();

    if (["hi", "hello", "start", "menu", "0", "ഹായ്"].includes(lowerMsg)) {
      await saveSession(sender, { stage: "main", lastRawMsg: rawMessage });
      return res.status(200).send(MAIN_MENU);
    }

    if (session) {
      if (session.stage === "coord_menu") {
        if (message === "1") {
          await saveSession(sender, { stage: "coord_menu", lastRawMsg: rawMessage });
          return res.status(200).send(COORD_JOB_DETAILS);
        }
        if (message === "2") {
          await saveSession(sender, { stage: "applying", step: 0, data: {}, lastRawMsg: rawMessage });
          const introReg = `✍️ *പഞ്ചായത്ത് വനിതാ കോർഡിനേറ്റർ - അപേക്ഷാ ഫോം*
━━━━━━━━━━━━━━━━━━━━
ഉത്തരവാദിത്വബോധത്തോടെ പ്രവർത്തിക്കാൻ താല്പര്യമുള്ള, കുറഞ്ഞത് *SSLC* എങ്കിലും വിദ്യാഭ്യാസ യോഗ്യതയുള്ള വനിതകൾക്ക് അപേക്ഷിക്കാം.

_(റദ്ദാക്കാൻ എപ്പോൾ വേണമെങ്കിലും *0* അയക്കുക)_
━━━━━━━━━━━━━━━━━━━━

${QUESTIONS[0]}`;
          return res.status(200).send(introReg);
        }
        await saveSession(sender, { stage: "coord_menu", lastRawMsg: rawMessage });
        return res.status(200).send(COORD_SUB_MENU);
      }

      if (session.stage === "applying") {
        const currentStep = session.step;
        session.data[FIELD_KEYS[currentStep]] = message;
        session.step += 1;
        session.lastRawMsg = rawMessage;

        if (session.step < QUESTIONS.length) {
          await saveSession(sender, session);
          return res.status(200).send(QUESTIONS[session.step]);
        }

        const d = session.data;
        await clearSession(sender);

        const successMsg = `✅ *നന്ദി ${d.name}, നിങ്ങളുടെ അപേക്ഷ വിജയകരമായി സമർപ്പിച്ചു കഴിഞ്ഞു!*
━━━━━━━━━━━━━━━━━━━━
നിങ്ങളുടെ കോർഡിനേറ്റർ അപേക്ഷ ദിശ വനിത ഫൗണ്ടേഷനിൽ ലഭിച്ചിട്ടുണ്ട്. വിവരങ്ങൾ പരിശോധിച്ച ശേഷം ഞങ്ങളുടെ ടീം നിങ്ങളെ ബന്ധപ്പെടുന്നതാണ്.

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
🤝 *ഫീൽഡ് സന്ദർശന സന്നദ്ധത:* ${d.willingness}

━━━━━━━━━━━━━━━━━━━━
🏠 പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

        return res.status(200).send(successMsg);
      }
    }

    if (message === "1") {
      await saveSession(sender, { stage: "coord_menu", lastRawMsg: rawMessage });
      return res.status(200).send(COORD_SUB_MENU);
    }

    if (message === "2") {
      await saveSession(sender, { stage: "main", lastRawMsg: rawMessage });
      return res.status(200).send(ABOUT_US);
    }

    if (message === "3") {
      await saveSession(sender, { stage: "main", lastRawMsg: rawMessage });
      return res.status(200).send(DONATION);
    }

    if (message === "4") {
      await saveSession(sender, { stage: "main", lastRawMsg: rawMessage });
      return res.status(200).send(CONTACT_US);
    }

    await saveSession(sender, { stage: "main", lastRawMsg: rawMessage });
    return res.status(200).send(MAIN_MENU);
  } catch (error) {
    console.error("Webhook Error:", error);
    return res.status(204).send("");
  }
};
