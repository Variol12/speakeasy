package com.variol12.speakeasy;

import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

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
        webView.postDelayed(() -> webView.evaluateJavascript(UPDATE_CHECK_JS, null), 1800);
    }


    private static final String FCM_REGISTRATION_JS =
        "(function() {" +
        "  const C = window.Capacitor;" +
        "  const P = C && ((C.Plugins && C.Plugins.PushNotifications) || (typeof C.registerPlugin === 'function' ? C.registerPlugin('PushNotifications') : null));" +
        "  if (!P || window.__seFcmRegistrationStarted) return;" +
        "  window.__seFcmRegistrationStarted = true;" +
        "  P.addListener('registration', async function(token) {" +
        "    try { await fetch('/api/push/fcm-token', { method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body:JSON.stringify({token:token.value}) }); }" +
        "    catch (e) { console.warn('SpeakEasy device notification registration failed.'); }" +
        "  });" +
        "  P.addListener('registrationError', function() { console.warn('SpeakEasy notification registration failed.'); });" +
        "  P.addListener('pushNotificationActionPerformed', function(action) {" +
        "    try { const target = action && action.notification && action.notification.data && action.notification.data.url;" +
        "      if (target) { const url = new URL(target, window.location.origin); if (url.origin === window.location.origin) window.location.href = url.href; }" +
        "    } catch (e) {}" +
        "  });" +
        "  (async function() {" +
        "    try {" +
        "      if (P.createChannel) await P.createChannel({id:'default', name:'SpeakEasy', description:'Group messages and SpeakEasy updates', importance:5});" +
        "      let permission = await P.checkPermissions();" +
        "      if (permission.receive === 'prompt') permission = await P.requestPermissions();" +
        "      if (permission.receive === 'granted') await P.register();" +
        "    } catch (e) { console.warn('SpeakEasy notification setup is unavailable.'); }" +
        "  })();" +
        "})();";

    private void installFcmRegistration() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        WebView webView = getBridge().getWebView();
        webView.postDelayed(() -> webView.evaluateJavascript(FCM_REGISTRATION_JS, null), 2800);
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
        installFcmRegistration();
    }

    @Override
    public void onPause() {
        stopSafeUpdateCheck();
        super.onPause();
    }
}
