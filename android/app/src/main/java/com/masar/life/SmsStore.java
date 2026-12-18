package com.masar.life;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * طابور الرسائل المالية على الجهاز نفسه (SharedPreferences).
 * بيمسك آخر 10 رسائل بس، وبيتفضّى أول ما التطبيق ياخدها. مفيش أي شبكة هنا.
 */
final class SmsStore {

    private static final String PREFS = "masar_sms";
    private static final String KEY = "pending";
    private static final int MAX = 10;

    private SmsStore() {}

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static synchronized void add(Context context, String sender, String body, long receivedAt) {
        JSONArray current = read(prefs(context));
        JSONObject entry = new JSONObject();
        try {
            entry.put("id", String.valueOf(receivedAt) + "-" + Math.abs((sender + body).hashCode()));
            entry.put("sender", SmsFilter.displaySender(sender));
            entry.put("body", body == null ? "" : body);
            entry.put("receivedAt", receivedAt);
        } catch (JSONException e) {
            return;
        }
        JSONArray next = new JSONArray();
        next.put(entry);
        for (int i = 0; i < current.length() && next.length() < MAX; i++) {
            JSONObject item = current.optJSONObject(i);
            if (item == null) continue;
            if (entry.optString("id").equals(item.optString("id"))) continue;
            next.put(item);
        }
        prefs(context).edit().putString(KEY, next.toString()).apply();
    }

    static synchronized List<JSONObject> drain(Context context) {
        JSONArray stored = read(prefs(context));
        List<JSONObject> out = new ArrayList<>();
        for (int i = 0; i < stored.length(); i++) {
            JSONObject item = stored.optJSONObject(i);
            if (item != null) out.add(item);
        }
        prefs(context).edit().remove(KEY).apply();
        return out;
    }

    static synchronized void clear(Context context) {
        prefs(context).edit().remove(KEY).apply();
    }

    private static JSONArray read(SharedPreferences prefs) {
        String raw = prefs.getString(KEY, "");
        if (raw == null || raw.isEmpty()) return new JSONArray();
        try {
            return new JSONArray(raw);
        } catch (JSONException e) {
            return new JSONArray();
        }
    }
}
