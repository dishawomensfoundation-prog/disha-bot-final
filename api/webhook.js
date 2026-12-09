function doGet(e) {
  return ContentService.createTextOutput("OK: Disha Bot Apps Script Active").setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // ഒരേ സമയം 2-3 നോട്ടിഫിക്കേഷനുകൾ വന്നാലും ഒന്നിനുപുറകെ ഒന്നായി മാത്രമേ പ്രവർത്തിക്കൂ
    lock.waitLock(10000);
  } catch (lockErr) {
    return jsonOut({ action: "IGNORE" });
  }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var mainSheet = ss.getSheets()[0];
    var payload = JSON.parse(e.postData.contents);

    var sender = String(payload.sender || "").trim();
    var message = String(payload.message || "").trim();
    var lowerMsg = message.toLowerCase();

    if (!sender || !message) {
      return jsonOut({ action: "IGNORE" });
    }

    // സെഷൻ വിവരങ്ങൾ സൂക്ഷിക്കുന്ന 'Sessions' ടാബ്
    var sessionSheet = ss.getSheetByName("Sessions");
    if (!sessionSheet) {
      sessionSheet = ss.insertSheet("Sessions");
      sessionSheet.appendRow([
        "Sender", "Stage", "Step", "LastMsg", "LastTimeMs",
        "Name", "Age", "Place", "Panchayat", "District",
        "Qualification", "Experience", "TwoWheeler", "Mobile", "Bio"
      ]);
    }

    var rows = sessionSheet.getDataRange().getValues();
    var foundRow = -1;
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === sender) {
        foundRow = i + 1;
        break;
      }
    }

    var nowMs = Date.now();
    var TTL_MS = 30 * 60 * 1000; // 30 മിനിറ്റ് വരെ അപേക്ഷാ വിവരങ്ങൾ സൂക്ഷിക്കും

    if (foundRow !== -1) {
      var rowData = rows[foundRow - 1];
      var lastMsg = String(rowData[3] || "");
      var lastTimeMs = Number(rowData[4] || 0);

      // 1. മറുപടി അയച്ച് 4 സെക്കൻഡിനുള്ളിൽ വരുന്ന ഇരട്ട നോട്ടിഫിക്കേഷനുകൾ ഒഴിവാക്കുന്നു
      if (lastTimeMs > 0 && (nowMs - lastTimeMs) < 4000) {
        return jsonOut({ action: "IGNORE" });
      }
      // 2. ഒരേ മെസ്സേജ് തന്നെ 15 സെക്കൻഡിനുള്ളിൽ ആവർത്തിച്ചു വന്നാൽ ('hi' 3 തവണ വരുന്നത്) ഒഴിവാക്കുന്നു
      if (lastMsg === message && lastTimeMs > 0 && (nowMs - lastTimeMs) < 15000) {
        return jsonOut({ action: "IGNORE" });
      }
      // 3. 30 മിനിറ്റിലധികം പഴയ സെഷൻ ആണെങ്കിൽ പുതുക്കുന്നു
      if (lastTimeMs > 0 && (nowMs - lastTimeMs) > TTL_MS) {
        sessionSheet.deleteRow(foundRow);
        foundRow = -1;
      }
    }

    function upsertSession(stage, step, answersArr) {
      var record = [
        sender,
        stage,
        step,
        message,
        nowMs,
        answersArr[0] || "",
        answersArr[1] || "",
        answersArr[2] || "",
        answersArr[3] || "",
        answersArr[4] || "",
        answersArr[5] || "",
        answersArr[6] || "",
        answersArr[7] || "",
        answersArr[8] || "",
        answersArr[9] || ""
      ];
      if (foundRow !== -1) {
        sessionSheet.getRange(foundRow, 1, 1, 15).setValues([record]);
      } else {
        sessionSheet.appendRow(record);
      }
    }

    // പ്രധാന മെനുവിലേക്ക് മടങ്ങാൻ ('hi', 'hello', '0', 'menu', 'ഹായ്')
    if (["hi", "hello", "start", "menu", "0", "ഹായ്"].indexOf(lowerMsg) !== -1) {
      upsertSession("main", 0, []);
      return jsonOut({ action: "MAIN_MENU" });
    }

    var currentStage = foundRow !== -1 ? String(rows[foundRow - 1][1] || "main") : "main";
    var currentStep = foundRow !== -1 ? Number(rows[foundRow - 1][2] || 0) : 0;
    var savedAnswers = [];
    if (foundRow !== -1) {
      for (var k = 0; k < 10; k++) {
        savedAnswers.push(String(rows[foundRow - 1][5 + k] || ""));
      }
    }

    // ഉപ-മെനു (ജോലിയെക്കുറിച്ച് അറിയാൻ / അപേക്ഷിക്കാൻ)
    if (currentStage === "coord_menu") {
      if (message === "1") {
        upsertSession("coord_menu", 0, []);
        return jsonOut({ action: "COORD_JOB_DETAILS" });
      }
      if (message === "2") {
        upsertSession("applying", 0, []);
        return jsonOut({ action: "START_APPLY" });
      }
      upsertSession("coord_menu", 0, []);
      return jsonOut({ action: "COORD_SUB_MENU" });
    }

    // 10 ചോദ്യങ്ങളുള്ള അപേക്ഷാ ഫോം
    if (currentStage === "applying") {
      if (currentStep >= 0 && currentStep < 10) {
        savedAnswers[currentStep] = message;
        var nextStep = currentStep + 1;

        if (nextStep < 10) {
          upsertSession("applying", nextStep, savedAnswers);
          return jsonOut({ action: "QUESTION", step: nextStep });
        } else {
          // 10 ചോദ്യങ്ങളും പൂർത്തിയായി! ഒന്നാമത്തെ ടാബിലേക്ക് വിവരങ്ങൾ സേവ് ചെയ്യുന്നു
          var istTime = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd/MM/yyyy hh:mm:ss a");
          mainSheet.appendRow([
            istTime,
            sender,
            savedAnswers[0] || "",
            savedAnswers[1] || "",
            savedAnswers[2] || "",
            savedAnswers[3] || "",
            savedAnswers[4] || "",
            savedAnswers[5] || "",
            savedAnswers[6] || "",
            savedAnswers[7] || "",
            savedAnswers[8] || "",
            savedAnswers[9] || ""
          ]);

          // അപേക്ഷ പൂർത്തിയായാൽ 'completed' ആക്കി വെക്കുന്നു (ബയോഡാറ്റ വീണ്ടും ട്രിഗർ ആയാൽ Main Menu പോകാതിരിക്കാൻ)
          upsertSession("completed", 0, []);
          return jsonOut({ action: "SUBMIT_SUCCESS", name: savedAnswers[0] || "" });
        }
      }
    }

    // പ്രധാന മെനു ഓപ്ഷനുകൾ (1, 2, 3, 4)
    if (message === "1") {
      upsertSession("main", 0, []);
      return jsonOut({ action: "ABOUT_US" });
    }
    if (message === "2") {
      upsertSession("coord_menu", 0, []);
      return jsonOut({ action: "COORD_SUB_MENU" });
    }
    if (message === "3") {
      upsertSession("main", 0, []);
      return jsonOut({ action: "DONATION" });
    }
    if (message === "4") {
      upsertSession("main", 0, []);
      return jsonOut({ action: "CONTACT_US" });
    }

    upsertSession("main", 0, []);
    return jsonOut({ action: "MAIN_MENU" });

  } catch (err) {
    return jsonOut({ action: "ERROR", error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
