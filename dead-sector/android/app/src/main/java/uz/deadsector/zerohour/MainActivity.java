package uz.deadsector.zerohour;
import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.*;
public class MainActivity extends Activity {
  private static final String HOST="deadsector.app.local", HOME="https://"+HOST+"/index.html";
  private WebView w;
  @Override protected void onCreate(Bundle b){
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    w=new WebView(this); w.setBackgroundColor(0xFF121014); w.setOverScrollMode(View.OVER_SCROLL_NEVER); w.setHapticFeedbackEnabled(false); w.setLongClickable(false); w.setOnLongClickListener(v->true);
    WebSettings s=w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false); s.setTextZoom(100);
    w.setWebViewClient(new WebViewClient(){
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r){
        if(!HOST.equals(r.getUrl().getHost())) return null;
        String p=r.getUrl().getPath();
        if("/index.html".equals(p)) try{ return new WebResourceResponse("text/html","utf-8",getAssets().open("index.html")); }catch(IOException e){}
        return new WebResourceResponse("text/plain","utf-8",404,"Not found",new HashMap<>(),new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){
        if(HOST.equals(r.getUrl().getHost())) return false;
        try{ startActivity(new Intent(Intent.ACTION_VIEW,r.getUrl())); }catch(Exception e){}
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d){ recreate(); return true; }
    });
    setContentView(w); w.requestFocus();
    w.loadUrl(HOME); immersive();
  }
  private void immersive(){ w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY); }
  @Override public void onWindowFocusChanged(boolean f){ super.onWindowFocusChanged(f); if(f) immersive(); }
  @Override protected void onPause(){ super.onPause(); w.evaluateJavascript("window.dsHide&&dsHide()",null); w.onPause(); }
  @Override protected void onResume(){ super.onResume(); w.onResume(); w.evaluateJavascript("window.dsShow&&dsShow()",null); }
  @Override protected void onDestroy(){ w.destroy(); super.onDestroy(); }
  @Override public void onBackPressed(){ w.evaluateJavascript("window.dsBack?dsBack():false",r->{ if(!"true".equals(r)) moveTaskToBack(true); }); }
}
