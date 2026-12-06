const sessions = {};

const QUESTIONS = [
  "1️⃣ നിങ്ങളുടെ *പൂർണ്ണമായ പേര്* (Full Name) ടൈപ്പ് ചെയ്യുക:",
  "2️⃣ നിങ്ങളുടെ *വയസ്സ്* (Age) എത്രയാണ്?",
  "3️⃣ നിങ്ങളുടെ *സ്ഥലം* (Place) എവിടെയാണ്?",
  "4️⃣ നിങ്ങളുടെ *പഞ്ചായത്ത് / മുൻസിപ്പാലിറ്റി* ഏതാണ്?",
  "5️⃣ നിങ്ങളുടെ *ജില്ല* (District) ഏതാണ്?",
  "6️⃣ *വിദ്യാഭ്യാസ യോഗ്യത* (പഞ്ചായത്ത് കോർഡിനേറ്റർ ആകാൻ കുറഞ്ഞത് *SSLC* പാസായിരിക്കണം. നിങ്ങളുടെ യോഗ്യത ടൈപ്പ് ചെയ്യുക):",
  "7️⃣ സാമൂഹിക പ്രവർത്തനത്തിലോ ഫീൽഡ് വർക്കിലോ *മുൻപരിചയം* ഉണ്ടോ? (ഉണ്ടെങ്കിൽ വിശദമാക്കുക, ഇല്ലെങ്കിൽ 'ഇല്ല' എന്ന് അയക്കുക):",
  "8️⃣ യാത്ര ചെയ്യാൻ സ്വന്തമായി *ടു വീലർ (Two-wheeler)* സൗകര്യമുണ്ടോ? (ഉണ്ട് / ഇല്ല):",
  "9️⃣ നിങ്ങളുടെ *മൊബൈൽ / വാട്സ്ആപ്പ് നമ്പർ* ടൈപ്പ് ചെയ്യുക:",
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

const MAIN_MENU = `നമസ്കാരം! 🙏
*ദിശ വനിത ഫൗണ്ടേഷനിലേക്ക് (Disha Women's Foundation)* സ്വാഗതം.
(Reg. No: 141/IV/26, Kunnamkulam SRO)

താഴെ പറയുന്ന സേവനങ്ങൾക്കായി *1 മുതൽ 4 വരെയുള്ള നമ്പറുകൾ* മറുപടിയായി അയക്കുക:

*1* - ട്രസ്റ്റിനെക്കുറിച്ച് അറിയാൻ (About Us)
*2* - പഞ്ചായത്ത് കോർഡിനേറ്റർ രജിസ്ട്രേഷൻ (Coordinator Registration)
*3* - സംഭാവന നൽകാൻ (Donate)
*4* - ബന്ധപ്പെടാൻ (Contact Us)`;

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

      // Save answer for current question
      session.data[FIELD_KEYS[currentStep]] = message;
      session.step += 1;

      // If more questions remain, ask the next question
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

      const successMsg = `✅ *രജിസ്ട്രേഷൻ വിജയകരമായി പൂർത്തിയായി!*

നന്ദി *${completedData.name}*, നിങ്ങളുടെ കോർഡിനേറ്റർ അപേക്ഷ ദിശ വനിത ഫൗണ്ടേഷനിൽ ലഭിച്ചിട്ടുണ്ട്. വിവരങ്ങൾ പരിശോധിച്ച ശേഷം ഞങ്ങളുടെ ടീം നിങ്ങളെ ബന്ധപ്പെടുന്നതാണ്.

പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;

      return res.status(200).send(successMsg);
    }

    // Handle Menu Options (1 to 4)
    if (message === "1") {
      const aboutMsg = `*ദിശ വനിത ഫൗണ്ടേഷൻ (Disha Women's Foundation)*
Reg. No: 141/IV/26 (Kunnamkulam SRO)

സ്ത്രീ ശാക്തീകരണം, സാമൂഹിക ക്ഷേമ പ്രവർത്തനങ്ങൾ, സ്വയംതൊഴിൽ പരിശീലനം എന്നിവ ലക്ഷ്യമാക്കി കുന്നംകുളം ആസ്ഥാനമായി പ്രവർത്തിക്കുന്ന രജിസ്റ്റർ ചെയ്ത പബ്ലിക് ചാരിറ്റബിൾ ട്രസ്റ്റാണ് ദിശ വനിത ഫൗണ്ടേഷൻ.

പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;
      return res.status(200).send(aboutMsg);
    }

    if (message === "2") {
      sessions[sender] = { step: 0, data: {} };
      const introReg = `*പഞ്ചായത്ത് വനിതാ കോർഡിനേറ്റർ രജിസ്ട്രേഷൻ* 📋
_(ഉത്തരവാദിത്വബോധത്തോടെ പ്രവർത്തിക്കാൻ താല്പര്യമുള്ള, കുറഞ്ഞത് SSLC യോഗ്യതയുള്ള വനിതകൾക്ക് അപേക്ഷിക്കാം. റദ്ദാക്കാൻ എപ്പോൾ വേണമെങ്കിലും *0* അയക്കുക)_

${QUESTIONS[0]}`;
      return res.status(200).send(introReg);
    }

    if (message === "3") {
      const donateMsg = `*ദിശ വനിത ഫൗണ്ടേഷൻ - സംഭാവനകൾ (Donate)* 🤝

നിങ്ങളുടെ ചെറിയ സഹായങ്ങൾ പോലും അർഹരായ നിരവധി കുടുംബങ്ങൾക്ക് വലിയ കൈത്താങ്ങാകും. സംഭാവനകൾ നൽകുന്നതിനും രസീത് വിവരങ്ങൾക്കുമായി താഴെ കാണുന്ന നമ്പറിൽ ബന്ധപ്പെടുക:

📞 *ഫോൺ / വാട്സ്ആപ്പ്:* 6235609730

പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ *0* അയക്കുക.`;
      return res.status(200).send(donateMsg);
    }

    if (message === "4") {
      const contactMsg = `*ബന്ധപ്പെടാൻ (Contact Us)* 📞

*ദിശ വനിത ഫൗണ്ടേഷൻ (Disha Women's Foundation)*
Reg. No: 141/IV/26 (Kunnamkulam SRO)
📍 വിലാസം: പട്ടാമ്പി റോഡ്, കുന്നംകുളം, തൃശ്ശൂർ ജില്ല
📱 മൊബൈൽ / വാട്സ്ആപ്പ്: 6235609730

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