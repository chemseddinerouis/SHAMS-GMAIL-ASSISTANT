function doGet() {
  return HtmlService.createHtmlOutputFromFile('SHAMS')
    .setTitle('SHAMS | مساعد Gmail')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getRecentEmails() {
  const threads = GmailApp.search('in:inbox', 0, 30);
  return threads.map(function(thread) {
    const messages = thread.getMessages();
    const msg = messages[messages.length - 1];
    return {
      id: msg.getId(),
      threadId: thread.getId(),
      subject: msg.getSubject() || '(دون موضوع)',
      from: msg.getFrom(),
      to: msg.getTo(),
      date: Utilities.formatDate(msg.getDate(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'),
      snippet: msg.getPlainBody().slice(0, 180).replace(/\\s+/g, ' '),
      unread: thread.isUnread()
    };
  });
}

function getEmailById(threadId) {
  if (!threadId) throw new Error('معرّف المحادثة غير موجود.');
  const thread = GmailApp.getThreadById(threadId);
  if (!thread) throw new Error('لم يتم العثور على الرسالة.');
  const messages = thread.getMessages();
  return messages.map(function(msg) {
    return {
      id: msg.getId(),
      from: msg.getFrom(),
      to: msg.getTo(),
      date: Utilities.formatDate(msg.getDate(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'),
      subject: msg.getSubject() || '(دون موضوع)',
      body: msg.getPlainBody(),
      htmlBody: msg.getBody()
    };
  });
}

function sendReply(threadId, bodyText) {
  if (!threadId) throw new Error('معرّف المحادثة غير موجود.');
  if (!bodyText || !bodyText.trim()) throw new Error('اكتب نص الرد أولاً.');
  const thread = GmailApp.getThreadById(threadId);
  if (!thread) throw new Error('لم يتم العثور على المحادثة.');
  thread.reply(bodyText.trim());
  return { success: true, message: 'تم إرسال الرد عبر Gmail.' };
}
