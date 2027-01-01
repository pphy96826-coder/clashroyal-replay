"""Minimal compile-only API declarations, never included in classes.dex.

Offline prototype fallback. Android itself supplies implementations. Production
builds should pass an official SDK android.jar to build_apk.py instead.
"""
API={
'android.content.Context': '''public class Context {
 public java.io.File getFilesDir(){return null;} public android.content.ContentResolver getContentResolver(){return null;}
 public android.content.res.AssetManager getAssets(){return null;} public android.content.pm.PackageManager getPackageManager(){return null;}
 public void startActivity(android.content.Intent i){} public void startActivity(android.content.Intent i,android.os.Bundle options){}
 public android.content.ComponentName startForegroundService(android.content.Intent i){return null;}
 public Object getSystemService(String name){return null;}
 public android.content.ComponentName startService(android.content.Intent i){return null;} public boolean stopService(android.content.Intent i){return false;}
 public android.content.res.Resources getResources(){return null;} public Context getApplicationContext(){return this;}
}''',
'android.content.res.Resources': 'public class Resources {public android.util.DisplayMetrics getDisplayMetrics(){return null;}}',
'android.util.DisplayMetrics': 'public class DisplayMetrics {public int widthPixels,heightPixels; public float density;}',
'android.content.ComponentName': 'public class ComponentName {}',
'android.app.ActivityOptions': 'public class ActivityOptions {public static ActivityOptions makeBasic(){return null;} public ActivityOptions setLaunchBounds(android.graphics.Rect r){return this;} public android.os.Bundle toBundle(){return null;}}',
'android.graphics.Rect': 'public final class Rect {public Rect(int l,int t,int r,int b){}}',
'android.os.IBinder': 'public interface IBinder {}',
'android.R': 'public final class R {public static final class drawable {public static final int ic_media_play=17301540;}}',
'android.app.Service': '''public class Service extends android.content.Context {
 public static final int START_NOT_STICKY=2; public void onCreate(){}
 public int onStartCommand(android.content.Intent i,int f,int s){return 2;} public android.os.IBinder onBind(android.content.Intent i){return null;}
 public void startForeground(int id,Notification n){} public void stopForeground(boolean remove){} public void stopSelf(){}
 public void onDestroy(){}
}''',
'android.app.Notification': '''public class Notification {public PendingIntent contentIntent; public static class Builder {
 public Builder(android.content.Context c,String channel){} public Builder setSmallIcon(int id){return this;}
 public Builder setContentTitle(CharSequence t){return this;} public Builder setContentText(CharSequence t){return this;}
 public Builder setContentIntent(PendingIntent i){return this;} public Builder setOnlyAlertOnce(boolean v){return this;}
 public Builder setStyle(Style s){return this;}
 public Builder setOngoing(boolean v){return this;} public Notification build(){return null;}
} public static class Style {} public static class BigTextStyle extends Style {public BigTextStyle(){} public BigTextStyle bigText(CharSequence s){return this;}} }''',
'android.app.PendingIntent': 'public final class PendingIntent {public static final int FLAG_UPDATE_CURRENT=134217728,FLAG_IMMUTABLE=67108864; public static PendingIntent getActivity(android.content.Context c,int n,android.content.Intent i,int f){return null;} public static PendingIntent getService(android.content.Context c,int n,android.content.Intent i,int f){return null;} public String getCreatorPackage(){return null;}}',
'android.app.NotificationChannel': 'public class NotificationChannel {public NotificationChannel(String id,CharSequence name,int importance){}}',
'android.app.NotificationManager': 'public class NotificationManager {public static final int IMPORTANCE_LOW=2; public void createNotificationChannel(NotificationChannel c){} public void notify(int n,Notification v){}}',
'android.app.Activity': '''public class Activity extends android.content.Context {
 public static final int RESULT_OK=-1;
 public void onCreate(android.os.Bundle b){} protected void onActivityResult(int r,int s,android.content.Intent d){}
 protected void onDestroy(){} public void setTitle(CharSequence s){} public void setContentView(android.view.View v){}
 public void runOnUiThread(Runnable r){} public void startActivityForResult(android.content.Intent i,int n){}
 public android.content.Intent getIntent(){return null;} public void onBackPressed(){} public void finish(){}
 protected void onResume(){} protected void onPause(){}
}''',
'android.content.DialogInterface': 'public interface DialogInterface {public interface OnClickListener {void onClick(DialogInterface d,int w);}}',
'android.app.AlertDialog': '''public class AlertDialog {public static class Builder {public Builder(android.content.Context c){} public Builder setTitle(CharSequence s){return this;} public Builder setMessage(CharSequence s){return this;} public Builder setPositiveButton(CharSequence s,android.content.DialogInterface.OnClickListener l){return this;} public Builder setNegativeButton(CharSequence s,android.content.DialogInterface.OnClickListener l){return this;} public AlertDialog show(){return null;}}}''',
'android.content.Intent': '''public class Intent {
 public Intent(String a){} public Intent addCategory(String c){return this;} public Intent setType(String t){return this;}
 public Intent(android.content.Context c,Class<?> cls){} public Intent putExtra(String name,double value){return this;}
 public Intent putExtra(String name,String value){return this;} public Intent putExtra(String name,boolean value){return this;} public String getStringExtra(String k){return null;}
 public double getDoubleExtra(String name,double fallback){return fallback;}
 public Intent addFlags(int f){return this;} public android.net.Uri getData(){return null;}
 public Intent setData(android.net.Uri u){return this;}
 public Intent setAction(String a){return this;} public String getAction(){return null;}
}''',
'android.net.Uri': 'public class Uri { public String getScheme(){return null;} public String toString(){return "";} public static Uri parse(String s){return null;} }',
'android.provider.Settings': 'public final class Settings {public static final String ACTION_MANAGE_OVERLAY_PERMISSION="android.settings.action.MANAGE_OVERLAY_PERMISSION"; public static boolean canDrawOverlays(android.content.Context c){return false;}}',
'android.graphics.PixelFormat': 'public class PixelFormat {public static final int TRANSLUCENT=-3;}',
'android.view.Gravity': 'public class Gravity {public static final int TOP=48,CENTER_HORIZONTAL=1,LEFT=3,RIGHT=5,CENTER_VERTICAL=16,CENTER=17;}',
'android.view.WindowManager': '''public interface WindowManager {void addView(View v,ViewGroup.LayoutParams p); void removeView(View v); void updateViewLayout(View v,ViewGroup.LayoutParams p); public static class LayoutParams extends ViewGroup.LayoutParams {public static final int TYPE_APPLICATION_OVERLAY=2038,FLAG_NOT_FOCUSABLE=8,FLAG_NOT_TOUCHABLE=16,FLAG_NOT_TOUCH_MODAL=32; public int gravity,x,y; public float alpha; public LayoutParams(int w,int h,int t,int f,int format){super(w,h);}}}''',
'android.net.ConnectivityManager': 'public class ConnectivityManager {public ProxyInfo getDefaultProxy(){return null;}}',
'android.net.ProxyInfo': 'public class ProxyInfo {public String getHost(){return null;} public int getPort(){return 0;} public Uri getPacFileUrl(){return null;}}',
'android.net.http.SslError': 'public class SslError {}',
'android.content.ContentResolver': 'public class ContentResolver {public java.io.InputStream openInputStream(android.net.Uri u)throws java.io.FileNotFoundException{return null;} public java.io.OutputStream openOutputStream(android.net.Uri u,String mode)throws java.io.FileNotFoundException{return null;}}',
'android.content.res.AssetManager': 'public class AssetManager {public java.io.InputStream open(String n)throws java.io.IOException{return null;}}',
'android.content.pm.PackageManager': 'public class PackageManager {public android.content.Intent getLaunchIntentForPackage(String p){return null;} public PackageInfo getPackageInfo(String p,int f)throws NameNotFoundException{return null;} public ApplicationInfo getApplicationInfo(String p,int f)throws NameNotFoundException{return null;} public static class NameNotFoundException extends Exception {}}',
'android.content.pm.PackageInfo': 'public class PackageInfo {public String versionName;}',
'android.content.pm.ApplicationInfo': 'public class ApplicationInfo {public String sourceDir; public String nativeLibraryDir;}',
'android.os.Bundle': 'public class Bundle {public void putString(String k,String v){} }',
'android.os.Handler': 'public class Handler {public Handler(){} public boolean post(Runnable r){return true;} public boolean postDelayed(Runnable r,long ms){return true;} public void removeCallbacks(Runnable r){} }',
'android.view.View': '''public class View {
 public View(android.content.Context c){} public void setPadding(int l,int t,int r,int b){} public void setBackgroundColor(int c){}
 public static final int VISIBLE=0,GONE=8; public void setVisibility(int v){}
 public void setEnabled(boolean e){} public void setOnClickListener(OnClickListener l){}
 public interface OnClickListener {void onClick(View v);}
 public void setOnTouchListener(OnTouchListener l){} public interface OnTouchListener {boolean onTouch(View v,MotionEvent e);}
 public void setAlpha(float a){} public void setBackground(android.graphics.drawable.Drawable d){} public void setMinimumHeight(int h){} public void setMinimumWidth(int w){}
 public void setLayoutParams(ViewGroup.LayoutParams p){}
}''',
'android.view.MotionEvent': 'public final class MotionEvent {public static final int ACTION_DOWN=0,ACTION_UP=1,ACTION_MOVE=2,ACTION_CANCEL=3; public int getAction(){return 0;} public float getRawX(){return 0;} public float getRawY(){return 0;}}',
'android.graphics.drawable.Drawable': 'public abstract class Drawable {}',
'android.graphics.drawable.GradientDrawable': 'public class GradientDrawable extends Drawable {public GradientDrawable(){} public void setColor(int c){} public void setCornerRadius(float r){} public void setStroke(int w,int c){}}',
'android.view.ViewGroup': 'public class ViewGroup extends View {public ViewGroup(android.content.Context c){super(c);} public void addView(View v){} public void addView(View v,LayoutParams p){} public void removeAllViews(){} public static class LayoutParams {public int width,height; public LayoutParams(int w,int h){}} public static class MarginLayoutParams extends LayoutParams {public MarginLayoutParams(int w,int h){super(w,h);} public void setMargins(int l,int t,int r,int b){}} }',
'android.widget.LinearLayout': 'public class LinearLayout extends android.view.ViewGroup {public LinearLayout(android.content.Context c){super(c);} public void setOrientation(int o){} public void setGravity(int g){} public static class LayoutParams extends android.view.ViewGroup.MarginLayoutParams {public LayoutParams(int w,int h){super(w,h);} public LayoutParams(int w,int h,float weight){super(w,h);}} }',
'android.widget.ScrollView': 'public class ScrollView extends android.view.ViewGroup {public ScrollView(android.content.Context c){super(c);} }',
'android.widget.TextView': 'public class TextView extends android.view.View {public TextView(android.content.Context c){super(c);} public void setText(CharSequence t){} public void setTextSize(float s){} public void setTextColor(int c){} public void setGravity(int g){} public void setMaxLines(int n){} public void setSingleLine(boolean v){} public void setMinHeight(int h){} public void setMinWidth(int w){} public void setAllCaps(boolean v){} }',
'android.widget.Button': 'public class Button extends TextView {public Button(android.content.Context c){super(c);} }',
'android.text.Editable': 'public interface Editable extends CharSequence {}',
'android.widget.EditText': 'public class EditText extends TextView {public EditText(android.content.Context c){super(c);}public android.text.Editable getText(){return null;}}',
'android.graphics.Bitmap': 'public class Bitmap {}',
'android.webkit.ValueCallback': 'public interface ValueCallback<T> {void onReceiveValue(T value);}',
'android.webkit.SslErrorHandler': 'public class SslErrorHandler {public void cancel(){}}',
'android.webkit.WebResourceRequest': 'public interface WebResourceRequest {android.net.Uri getUrl(); boolean isForMainFrame();}',
'android.webkit.WebResourceError': 'public abstract class WebResourceError {public abstract CharSequence getDescription();}',
'android.webkit.WebResourceResponse': 'public class WebResourceResponse {public WebResourceResponse(String type,String encoding,java.io.InputStream in){}}',
'android.webkit.WebSettings': '''public abstract class WebSettings {public static final int MIXED_CONTENT_NEVER_ALLOW=1; public abstract void setBlockNetworkLoads(boolean v); public abstract void setAllowFileAccess(boolean v); public abstract void setAllowContentAccess(boolean v); public abstract void setAllowFileAccessFromFileURLs(boolean v); public abstract void setAllowUniversalAccessFromFileURLs(boolean v); public abstract void setMixedContentMode(int v); public abstract void setJavaScriptCanOpenWindowsAutomatically(boolean v); public abstract void setSupportMultipleWindows(boolean v); public abstract void setJavaScriptEnabled(boolean v); public abstract void setDomStorageEnabled(boolean v);}''',
'android.webkit.WebViewClient': '''public class WebViewClient {public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return false;} public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){return null;} public void onPageStarted(WebView v,String u,android.graphics.Bitmap i){} public void onPageFinished(WebView v,String u){} public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){} public void onReceivedSslError(WebView v,SslErrorHandler h,android.net.http.SslError e){}}''',
'android.webkit.WebView': '''public class WebView extends android.widget.AbsoluteLayout {public WebView(android.content.Context c){super(c);} public WebSettings getSettings(){return null;} public void setWebViewClient(WebViewClient c){} public void loadUrl(String u){} public String getUrl(){return null;} public void evaluateJavascript(String s,ValueCallback<String> c){} public boolean canGoBack(){return false;} public void goBack(){} public void stopLoading(){} public void destroy(){}}''',
'android.widget.AbsoluteLayout': 'public class AbsoluteLayout extends android.view.ViewGroup {public AbsoluteLayout(android.content.Context c){super(c);}}',
'android.app.Instrumentation': 'public class Instrumentation {public void onCreate(android.os.Bundle b){} public void onStart(){} public void start(){} public android.content.Context getTargetContext(){return null;} public void finish(int r,android.os.Bundle b){} }',
'org.json.JSONException': 'public class JSONException extends Exception {public JSONException(String m){super(m);} }',
'org.json.JSONArray': '''public class JSONArray {
 public JSONArray(){} public JSONArray(String s)throws JSONException{} public int length(){return 0;}
 public JSONObject getJSONObject(int i)throws JSONException{return null;} public JSONObject optJSONObject(int i){return null;} public JSONArray put(Object v){return this;}
 public String toString(){return "";}
}''',
'org.json.JSONObject': '''public class JSONObject {
 public JSONObject(){} public JSONObject(String s)throws JSONException{} public JSONObject put(String k,Object v)throws JSONException{return this;}
 public String getString(String k)throws JSONException{return null;} public boolean optBoolean(String k,boolean d){return d;}
 public long optLong(String k,long d){return d;} public String optString(String k,String d){return d;} public String toString(){return "{}";}
 public JSONObject getJSONObject(String k)throws JSONException{return null;} public JSONObject optJSONObject(String k){return null;}
 public java.util.Iterator<String> keys(){return null;}
}'''
}

# Extra compile-only signatures for the private international viewer.
# Keep framework fields symbolic (no inlining). Use android.jar for release builds.
def _movie_members(name, declarations):
    base = API[name].rstrip()
    assert base.endswith('}')
    API[name] = base[:-1] + '\n' + declarations + '\n}'

_movie_members('android.app.Activity', '''
 protected void onSaveInstanceState(android.os.Bundle b){} protected void onStop(){}
 public Object onRetainNonConfigurationInstance(){return null;} public Object getLastNonConfigurationInstance(){return null;}
 public boolean isFinishing(){return false;} public void onWindowFocusChanged(boolean f){}
 public boolean requestWindowFeature(int f){return false;} public ActionBar getActionBar(){return null;}
 public android.view.Window getWindow(){return null;} public void setVolumeControlStream(int s){}''')
_movie_members('android.content.Context', '''
 public String getPackageName(){return null;} public <T> T getSystemService(Class<T> type){return null;}
 public android.content.res.Resources.Theme getTheme(){return null;}''')
_movie_members('android.content.ComponentName','public ComponentName(String p,String c){}')
_movie_members('android.content.Intent', '''
 public static String ACTION_MAIN,CATEGORY_LAUNCHER,ACTION_OPEN_DOCUMENT,CATEGORY_OPENABLE,EXTRA_LOCAL_ONLY;
 public static int FLAG_GRANT_READ_URI_PERMISSION;
 public Intent setComponent(ComponentName n){return null;} public ClipData getClipData(){return null;}''')
_movie_members('android.content.pm.PackageManager', '''
 public ActivityInfo getActivityInfo(android.content.ComponentName n,int f)throws NameNotFoundException{return null;}''')
_movie_members('android.content.pm.ApplicationInfo','public boolean enabled;')
_movie_members('android.content.res.Resources','''
 public static class Theme {public boolean resolveAttribute(int i,android.util.TypedValue v,boolean r){return false;}}''')
_movie_members('android.R','public static final class attr {public static int selectableItemBackground;}')
_movie_members('android.net.Uri','public String getAuthority(){return null;} public String getFragment(){return null;}')
_movie_members('android.os.Handler','public Handler(Looper l){} public void removeCallbacksAndMessages(Object token){}')
_movie_members('android.os.Bundle','''
 public String getString(String k){return null;} public int getInt(String k){return 0;} public boolean getBoolean(String k){return false;}
 public void putInt(String k,int i){} public void putBoolean(String k,boolean b){}''')
_movie_members('android.graphics.drawable.GradientDrawable','''
 public enum Orientation {TOP_BOTTOM,BOTTOM_TOP} public GradientDrawable(Orientation o,int[] c){}''')
_movie_members('android.view.Gravity','public static int BOTTOM,START,END;')
_movie_members('android.view.View','''
 public static int SYSTEM_UI_FLAG_IMMERSIVE_STICKY,SYSTEM_UI_FLAG_FULLSCREEN,SYSTEM_UI_FLAG_HIDE_NAVIGATION,
 SYSTEM_UI_FLAG_LAYOUT_STABLE,SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN,SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
 public void setSystemUiVisibility(int i){} public int getVisibility(){return 0;}
 public void setBackgroundResource(int id){} public void setContentDescription(CharSequence s){}
 public void setKeepScreenOn(boolean b){} public int getWidth(){return 0;} public int getHeight(){return 0;}
 public ViewGroup.LayoutParams getLayoutParams(){return null;}
 public interface OnLayoutChangeListener {void onLayoutChange(View v,int l,int t,int r,int b,int ol,int ot,int or,int ob);}
 public void addOnLayoutChangeListener(OnLayoutChangeListener l){}''')
_movie_members('android.view.ViewGroup','public void addView(View v,int w,int h){}')
_movie_members('android.widget.LinearLayout','public static int HORIZONTAL,VERTICAL;')
_movie_members('android.widget.TextView','public void setSingleLine(){} public CharSequence getText(){return null;}')

API.update({
'android.app.ActionBar':'public abstract class ActionBar {public abstract void hide();}',
'android.content.ClipData':'''public class ClipData {
 public int getItemCount(){return 0;} public Item getItemAt(int i){return null;}
 public static class Item {public android.net.Uri getUri(){return null;}}
}''',
'android.content.pm.ActivityInfo':'''public class ActivityInfo {
 public String packageName,name; public boolean exported,enabled; public ApplicationInfo applicationInfo;}''',
'android.content.res.ColorStateList':'public class ColorStateList {public static ColorStateList valueOf(int c){return null;}}',
'android.util.TypedValue':'public class TypedValue {public int resourceId;}',
'android.util.Log':'public final class Log {public static int i(String t,String s){return 0;}}',
'android.os.Build':'public class Build {public static class VERSION {public static int SDK_INT;}}',
'android.os.Looper':'public final class Looper {public static Looper getMainLooper(){return null;}}',
'android.system.ErrnoException':'public final class ErrnoException extends Exception {}',
'android.system.Os':'public final class Os {public static void rename(String a,String b)throws ErrnoException{}}',
'android.graphics.Color':'public class Color {public static int WHITE,BLACK;}',
'android.view.Window':'public abstract class Window {public static int FEATURE_NO_TITLE; public abstract View getDecorView();}',
'android.view.SurfaceHolder':'''public interface SurfaceHolder {
 interface Callback {void surfaceCreated(SurfaceHolder h); void surfaceChanged(SurfaceHolder h,int f,int w,int s); void surfaceDestroyed(SurfaceHolder h);}
 void addCallback(Callback c); void removeCallback(Callback c);}''',
'android.view.SurfaceView':'''public class SurfaceView extends View {
 public SurfaceView(android.content.Context c){super(c);} public SurfaceHolder getHolder(){return null;}}''',
'android.widget.FrameLayout':'''public class FrameLayout extends android.view.ViewGroup {
 public FrameLayout(android.content.Context c){super(c);}
 public static class LayoutParams extends android.view.ViewGroup.MarginLayoutParams {public LayoutParams(int w,int h,int g){super(w,h);}}}''',
'android.widget.SeekBar':'''public class SeekBar extends android.view.View {
 public SeekBar(android.content.Context c){super(c);}
 public void setProgressTintList(android.content.res.ColorStateList l){} public void setThumbTintList(android.content.res.ColorStateList l){}
 public void setMax(int m){} public void setProgress(int v){} public int getProgress(){return 0;}
 public interface OnSeekBarChangeListener {void onStartTrackingTouch(SeekBar s); void onStopTrackingTouch(SeekBar s); void onProgressChanged(SeekBar s,int v,boolean u);}
 public void setOnSeekBarChangeListener(OnSeekBarChangeListener l){}}''',
'android.media.AudioAttributes':'''public final class AudioAttributes {
 public static int USAGE_MEDIA,CONTENT_TYPE_MOVIE;
 public static class Builder {public Builder setUsage(int v){return this;} public Builder setContentType(int t){return this;}
 public AudioAttributes build(){return null;}}}''',
'android.media.AudioManager':'''public class AudioManager {
 public static int STREAM_MUSIC,AUDIOFOCUS_GAIN,AUDIOFOCUS_LOSS,AUDIOFOCUS_REQUEST_GRANTED;
 public interface OnAudioFocusChangeListener {void onAudioFocusChange(int c);}
 public int requestAudioFocus(AudioFocusRequest r){return 0;} public int abandonAudioFocusRequest(AudioFocusRequest r){return 0;}}''',
'android.media.AudioFocusRequest':'''public final class AudioFocusRequest {
 public static class Builder {public Builder(int g){} public Builder setAudioAttributes(AudioAttributes a){return this;}
 public Builder setWillPauseWhenDucked(boolean b){return this;}
 public Builder setOnAudioFocusChangeListener(AudioManager.OnAudioFocusChangeListener l,android.os.Handler h){return this;}
 public AudioFocusRequest build(){return null;}}}''',
'android.media.PlaybackParams':'''public final class PlaybackParams {
 public PlaybackParams setPitch(float v){return this;} public PlaybackParams setSpeed(float v){return this;}}''',
'android.media.MediaPlayer':'''public class MediaPlayer {
 public static int SEEK_CLOSEST,MEDIA_INFO_VIDEO_RENDERING_START;
 public void setDataSource(java.io.FileDescriptor d,long o,long s)throws java.io.IOException{}
 public void setAudioAttributes(AudioAttributes a){} public void setDisplay(android.view.SurfaceHolder h){}
 public int getDuration(){return 0;} public int getVideoWidth(){return 0;} public int getVideoHeight(){return 0;}
 public int getCurrentPosition(){return 0;} public void seekTo(long p,int m){} public void setPlaybackParams(PlaybackParams p){}
 public void prepareAsync(){} public void release(){} public void start(){} public void pause(){}
 public interface OnErrorListener {boolean onError(MediaPlayer p,int w,int e);}
 public interface OnInfoListener {boolean onInfo(MediaPlayer p,int w,int e);}
 public interface OnVideoSizeChangedListener {void onVideoSizeChanged(MediaPlayer p,int w,int h);}
 public interface OnPreparedListener {void onPrepared(MediaPlayer p);}
 public interface OnSeekCompleteListener {void onSeekComplete(MediaPlayer p);}
 public interface OnCompletionListener {void onCompletion(MediaPlayer p);}
 public void setOnErrorListener(OnErrorListener l){} public void setOnInfoListener(OnInfoListener l){}
 public void setOnVideoSizeChangedListener(OnVideoSizeChangedListener l){} public void setOnPreparedListener(OnPreparedListener l){}
 public void setOnSeekCompleteListener(OnSeekCompleteListener l){} public void setOnCompletionListener(OnCompletionListener l){}}''',
'android.media.MediaFormat':'''public final class MediaFormat {
 public static String KEY_MIME,KEY_DURATION,MIMETYPE_VIDEO_AVC,KEY_WIDTH,KEY_HEIGHT,KEY_ROTATION,
 MIMETYPE_AUDIO_AAC,KEY_CHANNEL_COUNT,KEY_SAMPLE_RATE;
 public boolean containsKey(String k){return false;} public int getInteger(String k){return 0;}
 public String getString(String k){return null;} public long getLong(String k){return 0;}}''',
'android.media.MediaExtractor':'''public final class MediaExtractor {
 public static int SAMPLE_FLAG_ENCRYPTED,SAMPLE_FLAG_SYNC;
 public void setDataSource(java.io.FileDescriptor d,long o,long s)throws java.io.IOException{}
 public int getTrackCount(){return 0;} public MediaFormat getTrackFormat(int i){return null;}
 public void selectTrack(int i){} public void release(){} public int getSampleTrackIndex(){return 0;}
 public long getSampleTime(){return 0;} public long getSampleSize(){return 0;} public int getSampleFlags(){return 0;}
 public int readSampleData(java.nio.ByteBuffer b,int o){return 0;} public boolean advance(){return false;}}''',
})
