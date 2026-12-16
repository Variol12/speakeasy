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
    }

    @Override
    public void onPause() {
        stopSafeUpdateCheck();
        super.onPause();
    }
}
