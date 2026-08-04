/**
 * Guide to Truth Ministry — anonymous belief survey backend
 *
 * Stores answers in a Google Sheet you own, and serves back the totals.
 *
 * What is deliberately NOT recorded:
 *   - no name, no email, no login
 *   - no IP address (Apps Script cannot see it, and we do not ask for it)
 *   - no clock time — only the date, so submissions cannot be matched
 *     to who was seen using their phone at a particular moment
 *
 * Setup instructions are in SETUP.md.
 */

var SHEET_NAME  = 'Responses';
var CACHE_KEY   = 'tallies_v1';
var CACHE_SECS  = 60;

/* ---------- receive a submission ---------- */
function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var answers = payload.answers || {};

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sheet  = getSheet_();
      var header = ensureHeader_(sheet, Object.keys(answers));
      var row = header.map(function (col) {
        if (col === 'date') return todayNZ_();
        return answers[col] === undefined ? '' : String(answers[col]);
      });
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }

    CacheService.getScriptCache().remove(CACHE_KEY);
    return json_({ ok: true });

  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/* ---------- serve the totals ---------- */
function doGet(e) {
  try {
    var cache = CacheService.getScriptCache();
    var hit = cache.get(CACHE_KEY);
    if (hit) return raw_(hit);

    var sheet = getSheet_();
    var last  = sheet.getLastRow();
    var out   = { total: 0, counts: {} };

    if (last > 1) {
      var values = sheet.getRange(1, 1, last, sheet.getLastColumn()).getValues();
      var header = values[0];
      out.total = last - 1;

      for (var r = 1; r < values.length; r++) {
        for (var c = 0; c < header.length; c++) {
          var col = header[c];
          if (col === 'date' || !col) continue;
          var val = String(values[r][c] || '');
          if (!val) continue;
          if (!out.counts[col]) out.counts[col] = {};
          out.counts[col][val] = (out.counts[col][val] || 0) + 1;
        }
      }
    }

    var body = JSON.stringify(out);
    cache.put(CACHE_KEY, body, CACHE_SECS);
    return raw_(body);

  } catch (err) {
    return json_({ total: 0, counts: {}, error: String(err) });
  }
}

/* ---------- helpers ---------- */
function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['date']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function ensureHeader_(sheet, keys) {
  var width  = Math.max(sheet.getLastColumn(), 1);
  var header = sheet.getRange(1, 1, 1, width).getValues()[0].filter(String);
  if (header.length === 0) header = ['date'];

  var added = false;
  keys.sort().forEach(function (k) {
    if (header.indexOf(k) === -1) { header.push(k); added = true; }
  });

  if (added) {
    sheet.getRange(1, 1, 1, header.length).setValues([header]);
    sheet.getRange(1, 1, 1, header.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return header;
}

function todayNZ_() {
  return Utilities.formatDate(new Date(), 'Pacific/Auckland', 'yyyy-MM-dd');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function raw_(str) {
  return ContentService.createTextOutput(str)
    .setMimeType(ContentService.MimeType.JSON);
}
