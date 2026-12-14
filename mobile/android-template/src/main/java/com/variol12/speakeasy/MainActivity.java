package com.variol12.speakeasy;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

/**
 * Refreshes the hosted SpeakEasy site when the app returns from the background.
 * Student sessions and progress remain on the hosted site/backend.
 */
public class MainActivity extends BridgeActivity {
    private boolean returnedFromBackground = false;

    @Override
    public void onStop() {
        returnedFromBackground = true;
        super.onStop();
    }

    @Override
    public void onResume() {
        super.onResume();
        if (returnedFromBackground && getBridge() != null) {
            returnedFromBackground = false;
            getBridge().getWebView().post(() -> {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().reload();
                }
            });
        }
    }
}
