package com.masar.life;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.provider.Telephony;
import android.telephony.SmsMessage;

/**
 * بيستقبل SMS_RECEIVED (شغال حتى والتطبيق مقفول).
 * بيفلتر على طول: المالي بس هو اللي بيتخزن، والباقي بيترمي من غير أي تخزين.
 */
public class SmsReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !Telephony.Sms.Intents.SMS_RECEIVED_ACTION.equals(intent.getAction())) return;

        SmsMessage[] messages;
        try {
            messages = Telephony.Sms.Intents.getMessagesFromIntent(intent);
        } catch (Exception e) {
            return;
        }
        if (messages == null || messages.length == 0) return;

        StringBuilder body = new StringBuilder();
        String sender = null;
        long receivedAt = System.currentTimeMillis();
        for (SmsMessage message : messages) {
            if (message == null) continue;
            if (sender == null && message.getOriginatingAddress() != null) {
                sender = message.getOriginatingAddress();
            }
            if (message.getMessageBody() != null) body.append(message.getMessageBody());
            if (message.getTimestampMillis() > 0) receivedAt = message.getTimestampMillis();
        }

        String text = body.toString().trim();
        if (text.isEmpty()) return;
        if (!SmsFilter.isFinancial(sender, text)) return; // مش رسالة بنك/محفظة مالية: تترمي فورًا

        SmsStore.add(context, sender, text, receivedAt);
        SmsNotifier.show(context, sender);
        BankSmsPlugin.emit(sender, text, receivedAt);
    }
}
