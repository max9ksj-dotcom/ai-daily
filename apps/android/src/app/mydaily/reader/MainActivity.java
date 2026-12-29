package app.mydaily.reader;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/** 앱 화면. 내용은 사이트에서 받아 오므로 앱을 다시 설치하지 않아도 매일 새로워집니다. */
public class MainActivity extends Activity {
    static final String HOST = "max9ksj-dotcom.github.io", PATH = "/ai-daily/", SITE = "https://" + HOST + PATH;
    static final int INK = 0xFF1A1410, PAPER = 0xFFFFFAF1, ORANGE = 0xFFEE7A06;
    private WebView web;
    private View offline;
    private Button again;
private boolean failed, fromCopy;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        web.setBackgroundColor(PAPER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " DailyApp/1.0");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("https".equals(u.getScheme()) && HOST.equals(u.getHost()) && String.valueOf(u.getPath()).startsWith(PATH)) return false;
                // 기사 원문은 휴대폰의 브라우저로 엽니다.
                if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                if (!fromCopy) { load(true); return; }   // 인터넷이 안 되면 휴대폰에 남은 사본으로
                failed = true;
                again.setText("다시 시도");
                offline.setVisibility(View.VISIBLE);
            }
            @Override public void onPageFinished(WebView v, String url) {
                if (!failed) offline.setVisibility(View.GONE);
            }
        });
        FrameLayout root = new FrameLayout(this);
        root.addView(web);
        root.addView(offline = offlineView());
        setContentView(root);

        open();
        Morning.keep(this);
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        }
    }

private void open() {
        again.setText("여는 중…");
        load(false);
    }

    private void load(boolean copy) {
        failed = false;
        fromCopy = copy;
        web.getSettings().setCacheMode(copy ? WebSettings.LOAD_CACHE_ELSE_NETWORK : WebSettings.LOAD_DEFAULT);
        web.loadUrl(SITE);
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (!i.getBooleanExtra("morning", false)) return;
        // 알림을 누르면 오늘 화면을 새로 받아서 보여 줍니다.
        if (failed || fromCopy) open(); else web.evaluateJavascript("location.hash='today';location.reload()", null);
    }
    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        if (offline.getVisibility() == View.VISIBLE) open();
    }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    @Override public void onBackPressed() {
        if (offline.getVisibility() != View.VISIBLE && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    private View offlineView() {
        float d = getResources().getDisplayMetrics().density;
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setPadding((int) (32 * d), 0, (int) (32 * d), 0);
        box.setBackgroundColor(PAPER);
        box.setClickable(true);
        TextView t = new TextView(this);
        t.setText("인터넷에 연결되지 않았어요.\n연결한 뒤 다시 시도해 주세요.");
        t.setTextColor(INK);
        t.setTextSize(18);
        t.setGravity(Gravity.CENTER);
        t.setLineSpacing(0, 1.3f);
        Button b = again = new Button(this);
        b.setText("다시 시도");
        b.setTextColor(INK);
        b.setTextSize(17);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setStateListAnimator(null);
        GradientDrawable g = new GradientDrawable();
        g.setColor(ORANGE);
        g.setStroke((int) (2 * d), INK);
        g.setCornerRadius(8 * d);
        b.setBackground(g);
        b.setOnClickListener(v -> open());
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams((int) (200 * d), (int) (52 * d));
        p.topMargin = (int) (24 * d);
        box.addView(t);
        box.addView(b, p);
        box.setVisibility(View.GONE);
        return box;
    }
}
