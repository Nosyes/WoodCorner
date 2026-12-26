/**
 * Wishdishes – gửi mail qua Gmail bằng Google Apps Script (miễn phí).
 *
 * Cài đặt (người dùng tự làm, xem docs/07-cai-dat.md bước 5):
 * 1. Vào https://script.google.com, tạo project mới, dán toàn bộ file này vào Code.gs.
 * 2. Project Settings → Script Properties, thêm:
 *      SHARED_SECRET = một chuỗi ngẫu nhiên dài (ít nhất 32 ký tự)
 *      ALLOWED_TO    = email1@gmail.com,email2@gmail.com   (email của 2 người dùng)
 * 3. Deploy → New deployment → Web app.
 *      Execute as: Me
 *      Who has access: Anyone
 *    Copy "Web app URL" (dạng https://script.google.com/macros/s/.../exec).
 * 4. Lần đầu sẽ được hỏi cấp quyền gửi mail: đồng ý bằng tài khoản Gmail của bạn.
 *
 * Giới hạn: tài khoản Gmail thường gửi được tối đa 100 người nhận mỗi ngày.
 * File này không chứa bí mật nào, có thể commit vào repo công khai.
 */

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty('SHARED_SECRET');
    var allowed = (props.getProperty('ALLOWED_TO') || '')
      .split(',')
      .map(function (s) { return s.trim().toLowerCase(); })
      .filter(function (s) { return s; });

    var body = JSON.parse(e.postData.contents || '{}');

    if (!secret || body.secret !== secret) {
      return json_({ ok: false, error: 'UNAUTHORIZED' });
    }
    var to = String(body.to || '').trim().toLowerCase();
    if (allowed.indexOf(to) === -1) {
      return json_({ ok: false, error: 'RECIPIENT_NOT_ALLOWED' });
    }
    if (!body.subject || !body.html) {
      return json_({ ok: false, error: 'MISSING_FIELDS' });
    }
    if (MailApp.getRemainingDailyQuota() < 1) {
      return json_({ ok: false, error: 'DAILY_QUOTA_REACHED' });
    }

    MailApp.sendEmail({
      to: to,
      subject: String(body.subject).slice(0, 200),
      htmlBody: String(body.html),
      name: 'Wishdishes'
    });
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'SEND_FAILED' });
  }
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Chạy tay trong editor để thử: gửi một mail tới người đầu tiên trong ALLOWED_TO. */
function testSend() {
  var to = PropertiesService.getScriptProperties().getProperty('ALLOWED_TO').split(',')[0].trim();
  MailApp.sendEmail({ to: to, subject: '[Wishdishes] Thử gửi mail', htmlBody: '<p>Gửi mail chạy rồi nha!</p>', name: 'Wishdishes' });
}
