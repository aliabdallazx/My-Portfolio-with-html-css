package com.aliabdalla.portfolio;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.DownloadListener;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final String PORTFOLIO_URL =
            "https://aliabdallazx.github.io/My-Portfolio-with-html-css/";

    private WebView webView;
    private View splashView;
    private TextView loadingStatus;
    private Button retryButton;
    private ProgressBar loadingProgress;
    private Handler mainHandler;
    private Runnable loadTimeout;
    private boolean mainFrameLoadFailed;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(23, 35, 31));
        getWindow().setNavigationBarColor(Color.rgb(23, 35, 31));
        showPortfolio();
    }

    private void showPortfolio() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(243, 240, 232));

        splashView = createSplash();
        root.addView(splashView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        webView = new WebView(this);
        webView.setVisibility(View.INVISIBLE);
        webView.setBackgroundColor(Color.rgb(243, 240, 232));
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setAllowFileAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (newProgress == 100 && !mainFrameLoadFailed) {
                    showPortfolioContent();
                }
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost();
                if ("aliabdallazx.github.io".equalsIgnoreCase(host)) {
                    return false;
                }
                openExternal(uri);
                return true;
            }

            @Override
            public void onPageCommitVisible(WebView view, String url) {
                showPortfolioContent();
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                showPortfolioContent();
            }

            @Override
            public void onReceivedError(
                    WebView view,
                    android.webkit.WebResourceRequest request,
                    android.webkit.WebResourceError error) {
                if (request.isForMainFrame()) {
                    showLoadFailure("Please check your connection and try again.");
                }
            }

            @Override
            public void onReceivedHttpError(
                    WebView view,
                    android.webkit.WebResourceRequest request,
                    android.webkit.WebResourceResponse errorResponse) {
                if (request.isForMainFrame() && errorResponse.getStatusCode() >= 400) {
                    showLoadFailure("The portfolio returned an error. Please try again shortly.");
                }
            }
        });
        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) ->
                openExternal(Uri.parse(url)));

        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        mainHandler = new Handler(Looper.getMainLooper());
        loadTimeout = () -> {
            if (webView.getVisibility() != View.VISIBLE && !mainFrameLoadFailed) {
                showLoadFailure("The portfolio is taking longer than expected. Check your connection and try again.");
            }
        };
        mainHandler.postDelayed(loadTimeout, 20000);
        webView.loadUrl(PORTFOLIO_URL);
    }

    private void showPortfolioContent() {
        if (mainFrameLoadFailed) return;
        mainHandler.removeCallbacks(loadTimeout);
        webView.setVisibility(View.VISIBLE);
        splashView.setVisibility(View.GONE);
    }

    private void showLoadFailure(String message) {
        mainFrameLoadFailed = true;
        webView.setVisibility(View.INVISIBLE);
        splashView.setVisibility(View.VISIBLE);
        mainHandler.removeCallbacks(loadTimeout);
        loadingProgress.setVisibility(View.GONE);
        loadingStatus.setText(message);
        retryButton.setVisibility(View.VISIBLE);
    }

    private View createSplash() {
        LinearLayout splash = new LinearLayout(this);
        splash.setGravity(Gravity.CENTER);
        splash.setOrientation(LinearLayout.VERTICAL);
        splash.setPadding(32, 32, 32, 32);
        splash.setBackgroundColor(Color.rgb(23, 35, 31));

        TextView monogram = new TextView(this);
        monogram.setText("AA");
        monogram.setTextColor(Color.rgb(243, 240, 232));
        monogram.setTextSize(40);
        monogram.setTypeface(Typeface.SERIF, Typeface.BOLD);
        monogram.setGravity(Gravity.CENTER);
        monogram.setBackground(getDrawable(R.drawable.app_mark));
        splash.addView(monogram, new LinearLayout.LayoutParams(112, 112));

        TextView name = new TextView(this);
        name.setText("ALI ABDALLA");
        name.setTextColor(Color.rgb(243, 240, 232));
        name.setTextSize(18);
        name.setLetterSpacing(0.16f);
        name.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        name.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams nameParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        nameParams.topMargin = 24;
        splash.addView(name, nameParams);

        TextView subtitle = new TextView(this);
        subtitle.setText("SOFTWARE DEVELOPER");
        subtitle.setTextColor(Color.rgb(199, 131, 96));
        subtitle.setTextSize(12);
        subtitle.setLetterSpacing(0.18f);
        subtitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams subtitleParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        subtitleParams.topMargin = 8;
        splash.addView(subtitle, subtitleParams);

        loadingProgress = new ProgressBar(this);
        loadingProgress.setIndeterminateTintList(android.content.res.ColorStateList.valueOf(Color.rgb(199, 131, 96)));
        LinearLayout.LayoutParams progressParams = new LinearLayout.LayoutParams(36, 36);
        progressParams.topMargin = 36;
        splash.addView(loadingProgress, progressParams);

        loadingStatus = new TextView(this);
        loadingStatus.setText("Connecting securely…");
        loadingStatus.setTextColor(Color.rgb(205, 211, 205));
        loadingStatus.setTextSize(13);
        loadingStatus.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams statusParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        statusParams.topMargin = 12;
        splash.addView(loadingStatus, statusParams);

        retryButton = new Button(this);
        retryButton.setText("Try again");
        retryButton.setVisibility(View.GONE);
        retryButton.setOnClickListener(view -> {
            mainFrameLoadFailed = false;
            loadingStatus.setText("Connecting securely…");
            loadingProgress.setVisibility(View.VISIBLE);
            retryButton.setVisibility(View.GONE);
            mainHandler.removeCallbacks(loadTimeout);
            mainHandler.postDelayed(loadTimeout, 20000);
            webView.reload();
        });
        LinearLayout.LayoutParams retryParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        retryParams.topMargin = 8;
        splash.addView(retryButton, retryParams);
        return splash;
    }

    private void openExternal(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException error) {
            Toast.makeText(this, "No app is available to open this link.", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
