package local.royale.replay.android;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import java.lang.reflect.Field;
import java.lang.reflect.Method;

/** Host doubles exercise the actual SDK-compiled Activity. No device integration implied. */
public final class FlowCheck {
    static final String PKG = "local.royale.replay.preview";
    static final String CLS = "local.royale.replay.android.MainActivity";
    static int checks;
    static void check(boolean value) {
        if (!value) throw new AssertionError("flow check " + (checks+1));
        checks++;
    }
    static final class Host extends Activity {
        ActivityInfo info;
        public String getPackageName() { return "local.royale.replay.android"; }
        public PackageManager getPackageManager() {
            return new PackageManager() {
                public ActivityInfo getActivityInfo(ComponentName n, int flags) throws NameNotFoundException {
                    check(n.pkg.equals(PKG) && n.cls.equals(CLS) && flags == 0);
                    if (info == null) throw new NameNotFoundException();
                    return info;
                }
            };
        }
    }
    static Intent document(final String scheme) {
        Intent i = new Intent("result");
        i.file = new Uri() {
            public String getScheme() { return scheme; }
            public String getAuthority() { return "local.documents"; }
        };
        return i;
    }
    static Field field(Object object, String name) throws Exception {
        Field f = object.getClass().getDeclaredField(name);
        f.setAccessible(true);
        return f;
    }
    static Object read(Object object, String name) throws Exception {
        return field(object, name).get(object);
    }
    static int pick(MovieImportActivity activity, String type) throws Exception {
        Method method = MovieImportActivity.class.getDeclaredMethod("pick");
        method.setAccessible(true);
        method.invoke(activity);
        Intent i = activity.picked;
        check(i.kind.equals("android.intent.action.OPEN_DOCUMENT"));
        check(i.category.equals("android.intent.category.OPENABLE"));
        check(i.mime.equals(type) && i.flags == 1 && i.local);
        return activity.request;
    }
    public static void main(String[] args) throws Exception {
        Host h = new Host();
        MovieImportActivity.openPreview(h);
        check(h.opened == null && AlertDialog.message.contains(PKG) && AlertDialog.message.contains("未找到"));
        h.info = new ActivityInfo();
        h.info.packageName = PKG;
        h.info.name = CLS;
        h.info.applicationInfo = new ApplicationInfo();
        h.info.enabled = h.info.applicationInfo.enabled = true;
        MovieImportActivity.openPreview(h);
        check(h.opened == null);
        h.info.exported = true;
        h.deny = true;
        MovieImportActivity.openPreview(h);
        check(h.opened == null && AlertDialog.message.contains("权限"));
        h.deny = false;
        MovieImportActivity.openPreview(h);
        check(h.opened.target.pkg.equals(PKG) && h.opened.target.cls.equals(CLS));
        check(h.opened.file == null && h.opened.tag == null && h.opened.flags == 0);
        MovieImportActivity m = new MovieImportActivity();
        m.onCreate(null);
        m.onResume();
        int first = pick(m, "video/mp4");
        m.onActivityResult(first, -1, document("file"));
        check(read(m, "video") == null && read(m, "job") == null);
        Intent dual = document("content");
        dual.clip = new android.content.ClipData(dual.file);
        m.onActivityResult(first, -1, dual);
        check(read(m,"video") == dual.file);
        m.onActivityResult(pick(m,"*/*"),0,null);
        check(read(m,"video") == null);
        Intent only = new Intent("result");
        only.clip = dual.clip;
        m.onActivityResult(first,-1,only);
        check(read(m,"video") == dual.file);
        dual.clip = new android.content.ClipData(document("content").file);
        m.onActivityResult(first, -1, dual);
        check(read(m,"video") == null);
        dual.clip = new android.content.ClipData(dual.file,dual.file);
        m.onActivityResult(first,-1,dual);
        check(read(m,"video") == null);
        dual.clip = new android.content.ClipData();
        m.onActivityResult(first,-1,dual);
        check(read(m,"video") == null);
        Intent video = document("content");
        m.onActivityResult(first, -1, video);
        check(read(m, "video") == video.file);
        int second = pick(m, "*/*");
        check(second != first);
        m.onActivityResult(second, 0, null);
        check(read(m, "video") == null && read(m, "job") == null && m.opened == null);
        m.onActivityResult(first, -1, video);
        m.onActivityResult(second, -1, video);
        check(read(m, "job") == null && m.opened == null);
        m.onActivityResult(first, -1, video);
        m.onPause();
        m.onActivityResult(second, -1, document("content"));
        Object job = read(m, "job");
        check(job != null && read(m,"video") == null);
        for (int i=0; i<100 && !(Boolean)read(job, "complete"); i++) Thread.sleep(10);
        check((Boolean)read(job,"complete") && read(job,"tag") == null); // inaccessible resolver
        Runnable checkResult = (Runnable) read(m,"check");
        checkResult.run();
        check(read(m,"job") == job && m.opened == null);
        m.onResume();
        checkResult.run();
        check(read(m,"job") == null && m.opened == null);
        // Simulate a completed import result to test only the foreground routing.
        field(job,"tag").set(job,"PYYQQGG");
        field(m,"job").set(m,job);
        checkResult.run();
        check(m.finished && m.opened.viewer == MovieActivity.class && m.opened.tag.equals("PYYQQGG"));
        System.out.println("PASS host PM/SAF/lifecycle checks=" + checks + " (simulated success route)");
    }
}
