/**
 * 飛飛想 II · 百坪尊榮豪邸直售官網（GoodHome）
 * Google Apps Script 後端 — 接收官網預約賞屋表單並寫入指定試算表「預約登記」分頁
 *
 * 部署步驟（約 1 分鐘）：
 * 1. 開啟試算表：https://docs.google.com/spreadsheets/d/17b_l5ypfbCdaBkl5gU96Sw25TvrTgHl1d8H3z8kb-s0/edit
 * 2. 上方選單點選「擴充功能」→「Apps Script」
 * 3. 將本檔案全部程式碼貼上並儲存（Ctrl+S）
 * 4. 右上角點選「部署」→「新增部署作業」
 *    - 類型：網頁應用程式
 *    - 執行身分：我
 *    - 誰可以存取：所有人
 * 5. 授權完成後複製「網頁應用程式網址（結尾為 /exec）」，貼到網站的 config.js 中即可！
 */

const SPREADSHEET_ID = "17b_l5ypfbCdaBkl5gU96Sw25TvrTgHl1d8H3z8kb-s0";
const SHEET_NAME = "預約登記";

// 選填：若希望有人登記賞屋時立即收到 Gmail 通知，請填入您的信箱（例如 "you@gmail.com"）
const NOTIFY_EMAIL = "";

const HEADERS = [
  "登記時間",
  "稱呼",
  "聯絡電話",
  "LINE ID",
  "預計賞屋日期",
  "偏好時段",
  "賞屋需求",
  "備註說明",
  "來源頁面",
  "處理狀態",
];

/**
 * 取得或自動建立「預約登記」分頁與標題列
 */
function getOrInitSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setFontWeight("bold")
      .setBackground("#1A1D24")
      .setFontColor("#E5C78E")
      .setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, HEADERS.length, 150);
  }
  return sheet;
}

/**
 * 支援 GET 測試：在瀏覽器開啟部署網址可確認服務正常
 */
function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      service: "GoodHome 預約賞屋登記 API",
      sheet: SHEET_NAME,
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

/**
 * 接收官網表單 POST 送出（同時支援 JSON 與 URL-encoded FormData）
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    let data = {};
    if (e && e.postData && e.postData.contents) {
      const raw = e.postData.contents;
      const contentType = (e.postData.type || "").toLowerCase();
      if (contentType.indexOf("application/json") !== -1 || raw.trim().startsWith("{")) {
        data = JSON.parse(raw);
      } else {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const name = String(data.name || "").trim();
    const phone = String(data.phone || "").trim();
    const lineId = String(data.lineId || "").trim();
    const date = String(data.date || "彈性配合").trim();
    const time = String(data.time || "").trim();
    const purpose = String(data.purpose || "").trim();
    const note = String(data.note || "").trim();
    const source = String(data.source || "GoodHome 官網").trim();

    if (!name || !phone) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "稱呼與聯絡電話為必填欄位" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const timestamp = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy-MM-dd HH:mm:ss");
    const sheet = getOrInitSheet_();

    sheet.appendRow([
      timestamp,
      name,
      "'" + phone, // 保留開頭 0（例如 0912-345-678）
      lineId,
      date,
      time,
      purpose,
      note,
      source,
      "待聯繫",
    ]);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: "【飛飛想II 官網新預約】" + name + "（" + phone + "）",
        body: [
          "您有一筆新的官網預約賞屋登記：",
          "登記時間：" + timestamp,
          "稱呼：" + name,
          "聯絡電話：" + phone,
          "LINE ID：" + (lineId || "未填寫"),
          "預計賞屋日期：" + date,
          "偏好時段：" + time,
          "賞屋需求：" + purpose,
          "備註說明：" + (note || "無"),
          "",
          "前往試算表檢視：https://docs.google.com/spreadsheets/d/" + SPREADSHEET_ID + "/edit",
        ].join("\n"),
      });
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        timestamp: timestamp,
        message: "預約賞屋登記已成功送出",
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        ok: false,
        error: err && err.message ? err.message : String(err),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
