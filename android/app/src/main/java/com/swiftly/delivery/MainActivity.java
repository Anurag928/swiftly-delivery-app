package com.swiftly.delivery;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();
            webView.addJavascriptInterface(new SystemBarsBridge(), "SwiftlySystemBars");
        }
    }

    private class SystemBarsBridge {
        @JavascriptInterface
        public void setTheme(final boolean isDark) {
            runOnUiThread(() -> applySystemBarTheme(isDark));
        }
    }

    private void applySystemBarTheme(boolean isDark) {
        Window window = getWindow();
        if (window == null) return;

        int statusColor = Color.parseColor(isDark ? "#0D0E12" : "#FFFFFF");
        int navColor = Color.parseColor(isDark ? "#16181F" : "#FFFFFF");

        window.setStatusBarColor(statusColor);
        window.setNavigationBarColor(navColor);

        View decorView = window.getDecorView();
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, decorView);
        if (controller != null) {
            controller.setAppearanceLightStatusBars(!isDark);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                controller.setAppearanceLightNavigationBars(!isDark);
            }
        }
    }
}
