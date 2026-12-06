const sessions = {};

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

export default async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).send("Disha Women's Foundation Bot is Active!");
  }

  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const sender = (body.sender || body.from || body.phone || "user").toString().trim();
    const message = (body.message || body.text || body.msg || "").toString().trim();

    if (!message) {
      return res.status(200).send(MAIN_MENU);
    }

    const lowerMsg = message.toLowerCase();

    // Reset to main menu
    if (["hi", "hello", "start", "menu", "0", "ഹായ്"].includes(lowerMsg)) {
      delete sessions[sender];
      return res.status(200).send(MAIN_MENU);
    }

    // Check if user is currently in registration flow
    if (sessions[sender] && sessions[sender].step !== undefined) {
      const session = sessions[sender];
      const currentStep = session.step;

      session.data[FIELD_KEYS[currentStep]] = message;
      session.step += 1;

      if (session.step < QUESTIONS.length) {
        return res.status(200).send(QUESTIONS[session.step]);
      }

      // All 10 questions completed -> Save to Google Sheet
      const completedData = {
        timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
        whatsappSender: sender,
        ...session.data
      };

      delete sessions[sender];

      if (process.env.GOOGLE_SCRIPT_URL) {
        try {
          await fetch(process.env.GOOGLE_SCRIPT_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(completedData)
          });
        } catch (err) {
          console.error("Google Sheet Error:", err);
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
      sessions[sender] = { step: 0, data: {} };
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

    // Default fallback
    return res.status(200).send(MAIN_MENU);
  } catch (error) {
    console.error("Webhook Error:", error);
    return res.status(200).send(MAIN_MENU);
  }
}
