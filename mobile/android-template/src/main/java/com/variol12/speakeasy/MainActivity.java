package com.variol12.speakeasy;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.util.Locale;

/**
 * Android speech fallback shared by every SpeakEasy page that uses Web Speech.
 * Reports completion/error events so multi-line listening exercises can continue.
 */
public class MainActivity extends BridgeActivity {
    private final Handler speechHandler = new Handler(Looper.getMainLooper());
    private TextToSpeech textToSpeech;
    private boolean ttsReady = false;
    private String pendingText;
    private String pendingUtteranceId;
    private float pendingRate = 0.86f;

    private final Runnable installSpeechFallback = new Runnable() {
        @Override
        public void run() {
            if (bridge != null && bridge.getWebView() != null) {
                WebView webView = bridge.getWebView();
                webView.evaluateJavascript(
                    "(function(){" +
                    "if(document.readyState!=='complete')return false;" +
                    "if(window.__speakEasyNativeSpeech)return true;" +
                    "if(!window.SpeakEasyNativeTTS)return false;" +
                    "function SpeakEasyUtterance(text){this.text=String(text||'');this.lang='en-US';this.rate=1;this.pitch=1;this.volume=1;this.voice=null;this.onstart=null;this.onend=null;this.onerror=null;}" +
                    "window.SpeechSynthesisUtterance=SpeakEasyUtterance;" +
                    "var synth={" +
                    "_nextId:0,_active:null,_speaking:false," +
                    "cancel:function(){window.SpeakEasyNativeTTS.stop();this._active=null;this._speaking=false;}," +
                    "getVoices:function(){return [];},paused:false,pending:false," +
                    "resume:function(){},pause:function(){}, " +
                    "speak:function(u){if(!u)return;var id='se-native-'+(++this._nextId);this._active={id:id,utterance:u};this._speaking=true;window.SpeakEasyNativeTTS.speak(String(u.text||''),Number(u.rate)||0.86,id);}" +
                    "};" +
                    "Object.defineProperty(synth,'speaking',{get:function(){return !!synth._speaking;}});" +
                    "window.speechSynthesis=synth;" +
                    "window.__speakEasyNativeUtteranceEvent=function(id,type){var active=synth._active;if(!active||active.id!==id)return;var u=active.utterance;if(type==='start'){if(typeof u.onstart==='function')u.onstart({type:'start'});return;}synth._active=null;synth._speaking=false;if(type==='end'){if(typeof u.onend==='function')u.onend({type:'end'});}else if(typeof u.onerror==='function'){u.onerror({type:'error',error:'synthesis-failed'});}};" +
                    "window.__speakEasyNativeSpeech=true;return true;})()",
                    value -> {
                        // Keep the fallback available after page navigation and remote updates.
                        if (!isFinishing() && !isDestroyed()) speechHandler.postDelayed(this, 1200);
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
                    String text = pendingText;
                    String id = pendingUtteranceId;
                    float rate = pendingRate;
                    pendingText = null;
                    pendingUtteranceId = null;
                    speakNow(text, rate, id);
                }
            } else {
                ttsReady = false;
                dispatchSpeechEvent(pendingUtteranceId, "error");
                pendingText = null;
                pendingUtteranceId = null;
            }
        });

        if (textToSpeech != null) {
            textToSpeech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override
                public void onStart(String utteranceId) {
                    dispatchSpeechEvent(utteranceId, "start");
                }

                @Override
                public void onDone(String utteranceId) {
                    dispatchSpeechEvent(utteranceId, "end");
                }

                @Override
                public void onError(String utteranceId) {
                    dispatchSpeechEvent(utteranceId, "error");
                }
            });
        }

        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().addJavascriptInterface(new NativeSpeechBridge(), "SpeakEasyNativeTTS");
        }
        speechHandler.postDelayed(installSpeechFallback, 500);
    }

    private class NativeSpeechBridge {
        @JavascriptInterface
        public void speak(String text, float rate, String utteranceId) {
            runOnUiThread(() -> {
                if (text == null || text.trim().isEmpty()) {
                    dispatchSpeechEvent(utteranceId, "error");
                    return;
                }
                if (!ttsReady || textToSpeech == null) {
                    pendingText = text;
                    pendingRate = rate;
                    pendingUtteranceId = utteranceId;
                    return;
                }
                speakNow(text, rate, utteranceId);
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                pendingText = null;
                pendingUtteranceId = null;
                if (textToSpeech != null) textToSpeech.stop();
            });
        }
    }

    private void speakNow(String text, float rate, String utteranceId) {
        if (textToSpeech == null || !ttsReady) {
            dispatchSpeechEvent(utteranceId, "error");
            return;
        }
        textToSpeech.setLanguage(Locale.US);
        textToSpeech.setSpeechRate(Math.max(0.5f, Math.min(1.5f, rate)));
        textToSpeech.setPitch(1.0f);
        String id = utteranceId == null || utteranceId.isEmpty()
            ? "speakeasy-lesson" : utteranceId;
        int result = textToSpeech.speak(text, TextToSpeech.QUEUE_FLUSH, null, id);
        if (result == TextToSpeech.ERROR) dispatchSpeechEvent(id, "error");
    }

    private void dispatchSpeechEvent(String utteranceId, String event) {
        if (utteranceId == null || utteranceId.isEmpty()) return;
        speechHandler.post(() -> {
            if (bridge == null || bridge.getWebView() == null) return;
            String id = JSONObject.quote(utteranceId);
            String type = JSONObject.quote(event);
            bridge.getWebView().evaluateJavascript(
                "window.__speakEasyNativeUtteranceEvent&&window.__speakEasyNativeUtteranceEvent("
                    + id + "," + type + ")",
                null
            );
        });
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
