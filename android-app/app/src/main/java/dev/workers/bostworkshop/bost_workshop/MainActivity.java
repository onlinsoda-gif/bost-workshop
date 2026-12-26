package dev.workers.bostworkshop.bost_workshop;

import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Bundle;
import android.os.Build;
import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.webkit.*;
import android.view.Window;
import android.view.WindowManager;
import android.widget.Toast;

import com.google.firebase.messaging.FirebaseMessaging;
import org.json.JSONObject;

public class MainActivity extends Activity {

    private WebView webView;
    private ValueCallback<Uri[]> uploadCallback;

    private static final int FILE_CHOOSER_REQUEST = 1001;
    private static final int NOTIFICATION_PERMISSION_REQUEST = 1002;
    private static final String HOME = "https://bost-workshop.bostworkshop.workers.dev/";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN,
                WindowManager.LayoutParams.FLAG_FULLSCREEN);

        createNotificationChannel();

        webView = new WebView(this);
        setContentView(webView);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadsImagesAutomatically(true);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setSupportMultipleWindows(false);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);

        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);

        // The page calls this bridge only after the user taps "Enable notifications".
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                handleNotificationIntent(getIntent());
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request,
                                        WebResourceError error) {
                if (request.isForMainFrame()) {
                    Toast.makeText(MainActivity.this,
                            "اتصال به سایت برقرار نشد. اینترنت را بررسی کنید.",
                            Toast.LENGTH_LONG).show();
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (uploadCallback != null) uploadCallback.onReceiveValue(null);
                uploadCallback = callback;
                try {
                    startActivityForResult(params.createIntent(), FILE_CHOOSER_REQUEST);
                } catch (Exception e) {
                    uploadCallback.onReceiveValue(null);
                    uploadCallback = null;
                    Toast.makeText(MainActivity.this, "انتخاب فایل در دسترس نیست.",
                            Toast.LENGTH_SHORT).show();
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                // Web camera/microphone permissions are intentionally not auto-granted.
                request.deny();
            }
        });

        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) ->
                Toast.makeText(this,
                        "برای دریافت فایل، از بخش دانلودهای سایت استفاده کنید.",
                        Toast.LENGTH_LONG).show());

        if (savedInstanceState != null) webView.restoreState(savedInstanceState);
        else webView.loadUrl(HOME);

        requestNotificationPermission();
    }


    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    BostFirebaseMessagingService.CHANNEL_ID,
                    "اعلان‌های بست ورکشاپ",
                    NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("اطلاعیه‌ها و پیام‌های بست ورکشاپ");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
    }

    private void requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 &&
                checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},
                    NOTIFICATION_PERMISSION_REQUEST);
        }
    }

    private void sendTokenToPage(String token, String error) {
        if (webView == null) return;
        final String tokenArg = JSONObject.quote(token == null ? "" : token);
        final String errorArg = error == null ? "null" : JSONObject.quote(error);
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "if(window.onNativeFcmToken){window.onNativeFcmToken(" +
                                tokenArg + "," + errorArg + ");}", null);
            }
        });
    }

    public class AndroidBridge {
        @android.webkit.JavascriptInterface
        public void requestFcmToken() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 &&
                        checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                                != PackageManager.PERMISSION_GRANTED) {
                    sendTokenToPage(null,
                            "اجازه اعلان داده نشده است. از تنظیمات برنامه، اعلان‌ها را فعال کنید.");
                    requestNotificationPermission();
                    return;
                }

                FirebaseMessaging.getInstance().getToken()
                        .addOnCompleteListener(task -> {
                            if (!task.isSuccessful() || task.getResult() == null) {
                                String message = task.getException() != null
                                        ? task.getException().getMessage()
                                        : "دریافت شناسه Firebase ناموفق بود.";
                                sendTokenToPage(null, message);
                                return;
                            }
                            String token = task.getResult();
                            getSharedPreferences("bost_workshop_fcm", MODE_PRIVATE)
                                    .edit().putString("fcm_token", token).apply();
                            sendTokenToPage(token, null);
                        });
            });
        }
    }

    private void handleNotificationIntent(Intent intent) {
        if (intent == null || webView == null) return;
        String path = intent.getStringExtra("notification_url");
        if (path == null || path.isEmpty()) path = intent.getStringExtra("url");
        if (path == null || path.isEmpty()) return;
        intent.removeExtra("notification_url");
        intent.removeExtra("url");
        if (path.startsWith("/") && !path.startsWith("//")) {
            webView.post(() -> webView.loadUrl(HOME + path.substring(1)));
            return;
        }
        try {
            Uri uri = Uri.parse(path);
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
            boolean facebook = "https".equalsIgnoreCase(uri.getScheme()) &&
                    (host.equals("facebook.com") || host.endsWith(".facebook.com") ||
                     host.equals("fb.watch") || host.endsWith(".fb.watch"));
            if (facebook) {
                Intent browserIntent = new Intent(Intent.ACTION_VIEW, uri);
                startActivity(browserIntent);
            }
        } catch (Exception ignored) { }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleNotificationIntent(intent);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST && uploadCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            uploadCallback.onReceiveValue(results);
            uploadCallback = null;
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (uploadCallback != null) {
            uploadCallback.onReceiveValue(null);
            uploadCallback = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
