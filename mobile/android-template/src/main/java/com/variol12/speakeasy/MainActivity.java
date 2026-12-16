package com.variol12.speakeasy;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;
import com.google.firebase.messaging.FirebaseMessaging;

import org.json.JSONObject;

/**
 * Keep SpeakEasy smooth while students are learning. Check for a newer
 * hosted website build on resume and periodically while foregrounded.
 * Reload only when the student is idle; never interrupt lessons, tests,
 * recordings, audio playback, or an open form.
 */
public class MainActivity extends BridgeActivity {
    private static final String UPDATE_CHECK_JS =
        "(function() {" +
        "  if (window.__seUpdateCheckTimer) clearInterval(window.__seUpdateCheckTimer);" +
        "  async function checkSpeakEasyUpdate() {" +
        "    if (window.__seUpdateCheckBusy) return;" +
        "    window.__seUpdateCheckBusy = true;" +
        "    try {" +
        "      if (document.readyState !== 'complete' || !document.body || (document.body.innerText || '').trim().length < 40) return;" +
        "      const response = await fetch('/api/health?appCheck=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' });" +
        "      if (!response.ok) return;" +
        "      const health = await response.json();" +
        "      if (!health || !health.build) return;" +
        "      const build = String(health.build);" +
        "      const savedBuild = localStorage.getItem('speakeasy-app-build');" +
        "      if (!savedBuild) { localStorage.setItem('speakeasy-app-build', build); return; }" +
        "      if (savedBuild === build) return;" +
        "      const active = document.activeElement;" +
        "      const editing = !!(active && (active.matches('input,textarea,select,[contenteditable=true]')));" +
        "      const currentPage = (typeof page !== 'undefined') ? page : '';" +
        "      const learningPages = ['lesson','pronunciation','voicePractice','speakingPractice','vocabularyTest','levelAssessment','placement','practiceActivity','profile','admin','communityChat','teacherContact'];" +
        "      const recording = (typeof sePronunciationRecording !== 'undefined' && sePronunciationRecording) ||" +
        "        (typeof voicePracticeRecording !== 'undefined' && voicePracticeRecording) ||" +
        "        (typeof sePronunciationBusy !== 'undefined' && sePronunciationBusy) ||" +
        "        (typeof voicePracticeEvaluating !== 'undefined' && voicePracticeEvaluating);" +
        "      const playingAudio = Array.from(document.querySelectorAll('audio,video')).some(media => !media.paused && !media.ended);" +
        "      const openOverlay = !!document.querySelector('.overlay:not(.hidden),.modal:not(.hidden),#authOverlay:not(.hidden),#paymentGateOverlay,.payment-gate-overlay');" +
        "      if (editing || recording || playingAudio || openOverlay || learningPages.includes(currentPage)) return;" +
        "      if (document.visibilityState !== 'visible' || document.readyState !== 'complete') return;" +
        "      localStorage.setItem('speakeasy-app-build', build);" +
        "      location.reload();" +
        "    } catch (error) {" +
        "      // Keep the current lesson usable when offline or when the health check fails." +
        "    } finally {" +
        "      window.__seUpdateCheckBusy = false;" +
        "    }" +
        "  }" +
        "  checkSpeakEasyUpdate();" +
        "  window.__seUpdateCheckTimer = setInterval(checkSpeakEasyUpdate, 180000);" +
        "})();";

    private void installSafeUpdateCheck() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        WebView webView = getBridge().getWebView();
        webView.postDelayed(() -> webView.evaluateJavascript(UPDATE_CHECK_JS, null), 8000);
    }


    private static final String NOTIFICATION_CHANNEL_ID = "default";

    private void ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager == null) return;
        NotificationChannel channel = new NotificationChannel(
            NOTIFICATION_CHANNEL_ID,
            "SpeakEasy",
            NotificationManager.IMPORTANCE_HIGH
        );
        channel.setDescription("SpeakEasy Group messages and updates");
        manager.createNotificationChannel(channel);
    }

    private void requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT < 33) return;
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return;
        boolean asked = getPreferences(MODE_PRIVATE).getBoolean("notification_permission_asked", false);
        if (!asked) {
            getPreferences(MODE_PRIVATE).edit().putBoolean("notification_permission_asked", true).apply();
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1001);
        }
    }

    private void registerFcmToken() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (!task.isSuccessful() || task.getResult() == null) return;
            String token = task.getResult();
            WebView webView = getBridge().getWebView();
            String quotedToken = JSONObject.quote(token);
            String js = "(function(){const token=" + quotedToken + ";let tries=0;async function sync(){try{const r=await fetch('/api/push/fcm-token',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})});if(r.ok&&window.__seFcmSyncTimer){clearInterval(window.__seFcmSyncTimer);window.__seFcmSyncTimer=null;}}catch(e){}}sync();if(window.__seFcmSyncTimer)clearInterval(window.__seFcmSyncTimer);window.__seFcmSyncTimer=setInterval(function(){tries++;sync();if(tries>=120){clearInterval(window.__seFcmSyncTimer);window.__seFcmSyncTimer=null;}},15000);})();";
            webView.postDelayed(() -> webView.evaluateJavascript(js, null), 2800);
        });
    }

    private void openNotificationDestination(Intent intent) {
        if (intent == null || intent.getExtras() == null) return;
        String target = intent.getExtras().getString("url");
        if (target == null || target.isEmpty() || !target.startsWith("/")) return;
        if (getBridge() == null || getBridge().getWebView() == null) return;
        String quotedTarget = JSONObject.quote(target);
        WebView webView = getBridge().getWebView();
        String js = "(function(){try{const u=new URL(" + quotedTarget + ",location.origin);if(u.origin===location.origin)location.href=u.href;}catch(e){}})();";
        webView.postDelayed(() -> webView.evaluateJavascript(js, null), 3200);
    }

    private void stopSafeUpdateCheck() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        getBridge().getWebView().evaluateJavascript(
            "if (window.__seUpdateCheckTimer) { clearInterval(window.__seUpdateCheckTimer); window.__seUpdateCheckTimer = null; }",
            null
        );
    }

    @Override
    public void onResume() {
        super.onResume();
        installSafeUpdateCheck();
        ensureNotificationChannel();
        requestNotificationPermissionIfNeeded();
        registerFcmToken();
        openNotificationDestination(getIntent());
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        openNotificationDestination(intent);
    }

    @Override
    public void onPause() {
        stopSafeUpdateCheck();
        super.onPause();
    }
}
