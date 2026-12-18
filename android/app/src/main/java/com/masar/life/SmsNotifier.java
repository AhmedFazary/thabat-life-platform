package com.masar.life;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** إشعار «رسالة من البنك — اضغط لتسجيل الحركة». مفيش مبلغ ولا نص رسالة في الإشعار (خصوصية). */
final class SmsNotifier {

    private static final String CHANNEL_ID = "masar_bank_sms";
    private static final int NOTIFICATION_ID = 7301;

    private SmsNotifier() {}

    static void ensureChannel(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return;
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return;
        NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "رسائل البنوك والمحافظ",
                NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription("إشعار لما توصل رسالة مالية من بنك أو محفظة، لتسجيل الحركة بعد تأكيدك.");
        channel.setShowBadge(true);
        manager.createNotificationChannel(channel);
    }

    static void show(Context context, String sender) {
        ensureChannel(context);
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        Intent open = new Intent(context, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        open.putExtra("masar_sms", true);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pending = PendingIntent.getActivity(context, NOTIFICATION_ID, open, flags);

        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        builder.setSmallIcon(R.drawable.ic_stat_masar)
                .setContentTitle("رسالة من " + SmsFilter.displaySender(sender))
                .setContentText("اضغط لتسجيل الحركة — مش هتتحفظ غير لما تأكّدها")
                .setAutoCancel(true)
                .setContentIntent(pending)
                .setCategory(Notification.CATEGORY_MESSAGE);

        try {
            manager.notify(NOTIFICATION_ID, builder.build());
        } catch (SecurityException ignored) {
            // المستخدم رافض إشعارات — الرسالة لسه محفوظة في الطابور وهتظهر لما يفتح التطبيق.
        }
    }
}
