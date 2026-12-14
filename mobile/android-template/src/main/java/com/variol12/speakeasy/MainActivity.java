package com.variol12.speakeasy;

import com.getcapacitor.BridgeActivity;

/**
 * Keep the hosted SpeakEasy WebView alive when Android returns the app
 * from the background. Avoid forced reloads that cause visible flicker
 * and interrupt an active lesson or recording.
 */
public class MainActivity extends BridgeActivity {
}
