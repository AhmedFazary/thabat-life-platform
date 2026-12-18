package com.masar.life;

import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONObject;

import java.lang.ref.WeakReference;
import java.util.List;

/**
 * الجسر بين الويب والطبقة الأصلية.
 * كل اللي بيعمله: حالة الإذن، طلب الإذن، وتسليم الرسائل المالية اللي وصلت.
 * التحليل والحفظ بيحصلوا في الويب بعد تأكيد المستخدم.
 */
@CapacitorPlugin(
        name = "BankSms",
        permissions = {
                @Permission(
                        alias = "sms",
                        strings = { Manifest.permission.READ_SMS, Manifest.permission.RECEIVE_SMS }
                ),
                @Permission(
                        alias = "notifications",
                        strings = { Manifest.permission.POST_NOTIFICATIONS }
                )
        }
)
public class BankSmsPlugin extends Plugin {

    private static WeakReference<BankSmsPlugin> live = new WeakReference<>(null);

    @Override
    public void load() {
        live = new WeakReference<>(this);
        SmsNotifier.ensureChannel(getContext());
    }

    @Override
    protected void handleOnDestroy() {
        live = new WeakReference<>(null);
    }

    /** بينادي من الـ receiver لما التطبيق يكون مفتوح. */
    static void emit(String sender, String body, long receivedAt) {
        BankSmsPlugin plugin = live.get();
        if (plugin == null) return;
        JSObject payload = new JSObject();
        payload.put("sender", SmsFilter.displaySender(sender));
        payload.put("body", body == null ? "" : body);
        payload.put("receivedAt", receivedAt);
        try {
            plugin.notifyListeners("smsReceived", payload);
        } catch (Exception ignored) {
            // مفيش مستمع — الرسالة محفوظة في الطابور برضه
        }
    }

    private static String map(PermissionState state) {
        if (state == null) return "prompt";
        switch (state) {
            case GRANTED:
                return "granted";
            case DENIED:
                return "denied";
            case PROMPT_WITH_RATIONALE:
                return "prompt";
            case PROMPT:
            default:
                return "prompt";
        }
    }

    @PluginMethod
    public void check(PluginCall call) {
        JSObject result = new JSObject();
        result.put("state", map(getPermissionState("sms")));
        call.resolve(result);
    }

    @PluginMethod
    public void request(PluginCall call) {
        if (getPermissionState("sms") == PermissionState.GRANTED) {
            JSObject result = new JSObject();
            result.put("state", "granted");
            call.resolve(result);
            return;
        }
        requestPermissionForAliases(new String[] { "sms", "notifications" }, call, "smsPermissionCallback");
    }

    @PermissionCallback
    private void smsPermissionCallback(PluginCall call) {
        JSObject result = new JSObject();
        result.put("state", map(getPermissionState("sms")));
        call.resolve(result);
    }

    @PluginMethod
    public void getPending(PluginCall call) {
        List<JSONObject> pending = SmsStore.drain(getContext());
        JSArray messages = new JSArray();
        for (JSONObject item : pending) {
            messages.put(item);
        }
        JSObject result = new JSObject();
        result.put("messages", messages);
        call.resolve(result);
    }

    @PluginMethod
    public void clear(PluginCall call) {
        SmsStore.clear(getContext());
        call.resolve();
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.fromParts("package", getContext().getPackageName(), null));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            JSObject result = new JSObject();
            result.put("opened", true);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("could not open settings", e);
        }
    }
}
