package com.variol12.speakeasy;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

import java.util.Locale;

/**
 * Android-only speech fallback for the hosted SpeakEasy learning platform.
 * The website keeps its normal browser speech implementation on other devices.
 */
public class MainActivity extends BridgeActivity {
    private final Handler speechHandler = new Handler(Looper.getMainLooper());
    private TextToSpeech textToSpeech;
    private boolean ttsReady = false;
    private String pendingText;
    private float pendingRate = 0.86f;

    private final Runnable installSpeechFallback = new Runnable() {
        @Override
        public void run() {
            if (bridge != null && bridge.getWebView() != null) {
                WebView webView = bridge.getWebView();
                webView.evaluateJavascript(
                    "(function(){if(document.readyState!=='complete')return false;" +
                    "if(window.__speakEasyNativeSpeech)return true;" +
                    "if(!window.SpeakEasyNativeTTS)return false;" +
                    "function SpeakEasyUtterance(text){this.text=String(text||'');this.lang='en-US';this.rate=1;this.pitch=1;this.volume=1;this.voice=null;this.onerror=null;}" +
                    "window.SpeechSynthesisUtterance=SpeakEasyUtterance;" +
                    "window.speechSynthesis={" +
                    "cancel:function(){window.SpeakEasyNativeTTS.stop();}," +
                    "getVoices:function(){return [];},speaking:false,pending:false,paused:false," +
                    "speak:function(u){if(!u)return;window.SpeakEasyNativeTTS.speak(String(u.text||''),Number(u.rate)||0.86);}" +
                    "};window.__speakEasyNativeSpeech=true;return true;})()",
                    value -> {
                        // Keep checking while the app is open so a website navigation or
                        // automatic update receives the native speech fallback as well.
                        if (!isFinishing() && !isDestroyed()) {
                            speechHandler.postDelayed(this, 1200);
                        }
                    }
                );
            } else if (!isFinishing() && !isDestroyed()) {
                speechHandler.postDelayed(this, 1200);
            }
        }
    };

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        textToSpeech = new TextToSpeech(getApplicationContext(), status -> {
            if (status == TextToSpeech.SUCCESS) {
                int languageStatus = textToSpeech.setLanguage(Locale.US);
                ttsReady = languageStatus != TextToSpeech.LANG_MISSING_DATA
                    && languageStatus != TextToSpeech.LANG_NOT_SUPPORTED;
                if (ttsReady && pendingText != null) {
                    speakNow(pendingText, pendingRate);
                    pendingText = null;
                }
            }
        });

        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().addJavascriptInterface(new NativeSpeechBridge(), "SpeakEasyNativeTTS");
        }
        speechHandler.postDelayed(installSpeechFallback, 500);
    }

    private class NativeSpeechBridge {
        @JavascriptInterface
        public void speak(String text, float rate) {
            runOnUiThread(() -> {
                if (text == null || text.trim().isEmpty()) return;
                if (!ttsReady || textToSpeech == null) {
                    pendingText = text;
                    pendingRate = rate;
                    return;
                }
                speakNow(text, rate);
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                pendingText = null;
                if (textToSpeech != null) textToSpeech.stop();
            });
        }
    }

    private void speakNow(String text, float rate) {
        if (textToSpeech == null || !ttsReady) return;
        textToSpeech.setLanguage(Locale.US);
        textToSpeech.setSpeechRate(Math.max(0.5f, Math.min(1.5f, rate)));
        textToSpeech.setPitch(1.0f);
        textToSpeech.speak(text, TextToSpeech.QUEUE_FLUSH, null, "speakeasy-lesson");
    }

    @Override
    public void onResume() {
        super.onResume();
        speechHandler.removeCallbacks(installSpeechFallback);
        speechHandler.post(installSpeechFallback);
    }

    @Override
    public void onPause() {
        speechHandler.removeCallbacks(installSpeechFallback);
        super.onPause();
    }

    @Override
    public void onDestroy() {
        speechHandler.removeCallbacks(installSpeechFallback);
        if (textToSpeech != null) {
            textToSpeech.stop();
            textToSpeech.shutdown();
            textToSpeech = null;
        }
        super.onDestroy();
    }
}
