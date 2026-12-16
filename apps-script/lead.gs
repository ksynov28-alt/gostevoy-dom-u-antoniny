/**
 * Apps Script: lead.gs
 * Принимает POST-запросы от формы, добавляет строку в Google Sheet и отправляет уведомление в Telegram.
 *
 * Перед использованием: в редакторе Apps Script откройте Project Settings -> Script properties
 * и добавьте TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID. Внесите тут имя листа, если нужно.
 */

const SHEET_NAME = 'Sheet1'; // при необходимости измените имя листа

function doPost(e) {
  try {
    const params = e.parameter || {};
    let payload = params;
    if (!Object.keys(params).length && e.postData && e.postData.contents) {
      try { payload = JSON.parse(e.postData.contents); } catch (err) { /* ignore */ }
    }

    const timestamp = new Date();
    const name = payload.name || '';
    const phone = payload.phone || '';
    const dates = payload.dates || '';
    const guests = payload.guests || '';
    const transfer = (payload.transfer === 'true' || payload.transfer === true) ? 'Да' : 'Нет';
    const comment = payload.comment || '';
    const page = payload.page || '';
    const source = payload.source || '';
    const utm = payload.utm || '';
    const website = payload.website || '';

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    sheet.appendRow([timestamp, name, phone, dates, guests, transfer, comment, page, source, utm, website, 'new', '']);

    // Telegram notify
    const token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_BOT_TOKEN');
    const chatId = PropertiesService.getScriptProperties().getProperty('TELEGRAM_CHAT_ID');
    if (token && chatId) {
      const msg = [
        'Новая заявка — У Антонины',
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Даты: ' + dates,
        'Гостей: ' + guests,
        'Трансфер: ' + transfer,
        comment ? ('Комментарий: ' + comment) : ''
      ].filter(Boolean).join('\n');

      const url = 'https://api.telegram.org/bot' + token + '/sendMessage';
      try {
        UrlFetchApp.fetch(url, { method: 'post', payload: { chat_id: chatId, text: msg }, muteHttpExceptions: true });
      } catch (tgErr) {
        // ignore errors but continue
        console.warn('Telegram notify failed: ' + tgErr);
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
