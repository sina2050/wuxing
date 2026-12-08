package com.sina2050.wuxing;

import android.content.Context;
import android.content.res.Configuration;
import android.annotation.SuppressLint;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;

import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/**
 * Offline shell. The Wuxing site is bundled under assets and served on a private
 * https origin so localStorage stays on the device. Ads load only after UMP consent.
 */
public class MainActivity extends AppCompatActivity {
    private static final String APP_HOST = "https://appassets.androidplatform.net";

    private WebView webView;
    private AdView adView;
    private ConsentInformation consentInformation;
    private boolean adsInitialized;
    private boolean bannerRequested;
    private boolean slotKnown;
    private int slotLeft;
    private int slotTop;
    private int slotWidth;
    private int slotHeightCss;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        setContentView(R.layout.activity_main);

        FrameLayout root = findViewById(R.id.root);
        ViewCompat.setOnApplyWindowInsetsListener(root, (view, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return insets;
        });

        webView = findViewById(R.id.web);
        WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .setDomain("appassets.androidplatform.net")
                .addPathHandler("/", new SpaAssetHandler(this))
                .build();

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSaveFormData(false);
        if (Build.VERSION.SDK_INT >= 26) {
            webView.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        }
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        applySystemTextZoom();

        webView.addJavascriptInterface(new AdBridge(this), "AndroidAds");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return false;
                if ("appassets.androidplatform.net".equals(uri.getHost())) return false;
                if (!request.isForMainFrame()) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception ignored) {
                    return false;
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                view.evaluateJavascript(PAGE_HOOK, null);
            }
        });

        adView = new AdView(this);
        adView.setAdUnitId(BuildConfig.BANNER_AD_UNIT_ID);
        adView.setVisibility(View.INVISIBLE);
        adView.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() {
                adView.setVisibility(View.VISIBLE);
                webView.evaluateJavascript(
                        "document.documentElement.classList.add('admob-on')",
                        null);
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError error) {
                adView.setVisibility(View.GONE);
                webView.evaluateJavascript(
                        "document.documentElement.classList.remove('admob-on')",
                        null);
            }
        });
        root.addView(adView, new FrameLayout.LayoutParams(0, 0));

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView != null && webView.canGoBack()) webView.goBack();
                else finish();
            }
        });

        consentInformation = UserMessagingPlatform.getConsentInformation(this);
        requestConsent();
        webView.loadUrl(APP_HOST + "/");
    }

    private void requestConsent() {
        ConsentRequestParameters params = new ConsentRequestParameters.Builder().build();
        consentInformation.requestConsentInfoUpdate(
                this,
                params,
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(
                        this,
                        formError -> maybeStartAds()),
                requestError -> maybeStartAds());
        maybeStartAds();
    }

    private void maybeStartAds() {
        if (adsInitialized || consentInformation == null || !consentInformation.canRequestAds()) {
            return;
        }
        adsInitialized = true;
        MobileAds.initialize(this, status -> loadBannerIfReady());
    }

    boolean privacyOptionsRequired() {
        return consentInformation != null
                && consentInformation.getPrivacyOptionsRequirementStatus()
                == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    void showPrivacyOptions() {
        UserMessagingPlatform.showPrivacyOptionsForm(this, formError -> {
            if (consentInformation != null && consentInformation.canRequestAds()) {
                maybeStartAds();
                loadBannerIfReady();
            } else if (adView != null) {
                adView.setVisibility(View.GONE);
                webView.evaluateJavascript(
                        "document.documentElement.classList.remove('admob-on')",
                        null);
            }
        });
    }

    void placeBanner(float left, float top, float width, float height, float dpr) {
        if (width < 8 || height < 8 || dpr <= 0) return;
        slotLeft = Math.round(left * dpr);
        slotTop = Math.round(top * dpr);
        slotWidth = Math.round(width * dpr);
        slotHeightCss = Math.max(32, Math.round(height));
        slotKnown = true;
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(slotWidth, Math.round(height * dpr));
        lp.leftMargin = slotLeft;
        lp.topMargin = slotTop;
        adView.setLayoutParams(lp);
        loadBannerIfReady();
    }

    private void loadBannerIfReady() {
        if (bannerRequested || !adsInitialized || !slotKnown || adView == null) return;
        int widthDp = Math.max(1, slotHeightCss == 0 ? 320 : Math.round(slotWidth / getResources().getDisplayMetrics().density));
        adView.setAdSize(AdSize.getInlineAdaptiveBannerAdSize(widthDp, 50));
        bannerRequested = true;
        adView.loadAd(new AdRequest.Builder().build());
    }

    void setChrome(boolean light) {
        int bg = light ? 0xFFF6F1E6 : 0xFF0F0E0C;
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        View root = findViewById(R.id.root);
        if (root != null) root.setBackgroundColor(bg);
        var controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        controller.setAppearanceLightStatusBars(light);
        controller.setAppearanceLightNavigationBars(light);
    }

    private void applySystemTextZoom() {
        if (webView == null) return;
        float scale = getResources().getConfiguration().fontScale;
        if (scale < 0.5f || scale > 3f) scale = 1f;
        webView.getSettings().setTextZoom(Math.round(scale * 100f));
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applySystemTextZoom();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (adView != null) adView.resume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        if (adView != null) adView.pause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (adView != null) adView.destroy();
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }

    /**
     * Serves bundled files, and the prerendered index.html for "/" and for
     * extension-less app routes so a reload does not 404 inside the WebView.
     */
    static final class SpaAssetHandler implements WebViewAssetLoader.PathHandler {
        private final WebViewAssetLoader.AssetsPathHandler assets;

        SpaAssetHandler(Context context) {
            assets = new WebViewAssetLoader.AssetsPathHandler(context);
        }

        @Override
        public WebResourceResponse handle(@NonNull String path) {
            String cleaned = path.startsWith("/") ? path.substring(1) : path;
            if (cleaned.isEmpty() || "index.html".equals(cleaned)) {
                return assets.handle("index.html");
            }
            WebResourceResponse found = assets.handle(cleaned);
            if (found != null) return found;
            int slash = cleaned.lastIndexOf('/');
            int dot = cleaned.lastIndexOf('.');
            if (dot <= slash) return assets.handle("index.html");
            return null;
        }
    }

    private static final String PAGE_HOOK = """
            (function(){
              if (window.__wuxingAds) return;
              window.__wuxingAds = true;
              var style = document.createElement('style');
              style.textContent = 'html.admob-on .ad-slot>span{visibility:hidden!important}html.admob-on .ad-slot{background:transparent!important}#admob-privacy-options{min-height:48px;margin-top:8px;border:0;border-radius:8px;background:var(--color-surface-2);color:var(--color-fg);padding:0 16px;font:500 0.875rem Outfit,sans-serif}';
              document.head.appendChild(style);
              function report(){
                var slot = document.querySelector('.ad-slot');
                if (!slot || !window.AndroidAds) return;
                var r = slot.getBoundingClientRect();
                AndroidAds.slot(r.left, r.top, r.width, r.height, window.devicePixelRatio || 1);
              }
              function privacy(){
                var btn = document.getElementById('admob-privacy-options');
                var on = location.pathname === '/privacy' && window.AndroidAds && AndroidAds.privacyOptionsRequired();
                if (!on) { if (btn) btn.remove(); return; }
                if (btn) return;
                var host = document.querySelector('article') || document.querySelector('main');
                if (!host) return;
                btn = document.createElement('button');
                btn.id = 'admob-privacy-options';
                btn.type = 'button';
                btn.textContent = 'Ad privacy choices';
                btn.addEventListener('click', function(){ AndroidAds.openPrivacyOptions(); });
                host.appendChild(btn);
              }
              function tick(){ report(); privacy(); }
              var push = history.pushState;
              history.pushState = function(){ var r = push.apply(this, arguments); setTimeout(tick, 60); return r; };
              window.addEventListener('popstate', function(){ setTimeout(tick, 60); });
              window.addEventListener('resize', report);
              if (window.ResizeObserver) {
                var dock = document.querySelector('.app-dock');
                if (dock) new ResizeObserver(report).observe(dock);
              }
              tick();
              setTimeout(tick, 300);
              setTimeout(tick, 1200);
            })();
            """;
}
