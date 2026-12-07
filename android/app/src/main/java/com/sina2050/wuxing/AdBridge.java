package com.sina2050.wuxing;

import android.webkit.JavascriptInterface;

/** Positions the native banner in the web dock and reopens the UMP form. */
public final class AdBridge {
    private final MainActivity activity;

    AdBridge(MainActivity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public void slot(float left, float top, float width, float height, float dpr) {
        activity.runOnUiThread(() -> activity.placeBanner(left, top, width, height, dpr));
    }

    @JavascriptInterface
    public boolean privacyOptionsRequired() {
        return activity.privacyOptionsRequired();
    }

    @JavascriptInterface
    public void openPrivacyOptions() {
        activity.runOnUiThread(activity::showPrivacyOptions);
    }

    @JavascriptInterface
    public void setChrome(boolean light) {
        activity.runOnUiThread(() -> activity.setChrome(light));
    }
}
