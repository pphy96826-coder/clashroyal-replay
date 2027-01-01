"""Test doubles for a JVM run of MovieImportActivity, never added to the app."""
def write(folder, api):
    sources = []
    def adapt(name, changes):
        body = api[name]
        for old, new in changes:
            assert body.count(old) == 1, (name, old)
            body = body.replace(old, new)
        f = folder / "host" / (name.replace(".", "/")+".java")
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text("package "+name.rsplit(".",1)[0]+";\n"+body)
        sources.append(f)
    adapt("android.content.ComponentName", [
        ("public ComponentName(String p,String c){}", "public String pkg,cls; public ComponentName(String p,String c){pkg=p;cls=c;}")])
    adapt("android.content.ClipData", [
        ("public class ClipData {", "public class ClipData { public android.net.Uri[] items; public ClipData(android.net.Uri... a){items=a;}"),
        ("getItemCount(){return 0;}", "getItemCount(){return items.length;}"),
        ("getItemAt(int i){return null;}", "getItemAt(int i){return new Item(){public android.net.Uri getUri(){return items[i];}};}")])
    adapt("android.content.Intent", [
        ("getClipData(){return null;}", "getClipData(){return clip;} public ClipData clip;"),
        ("public Intent(String a){}", """public String kind,category,mime,tag; public int flags;
         public boolean local; public ComponentName target; public Class<?> viewer; public android.net.Uri file;
         public Intent(String a){kind=a;}"""),
        ("addCategory(String c){", "addCategory(String c){category=c;"),
        ("setType(String t){", "setType(String t){mime=t;"),
        ("Class<?> cls){}", "Class<?> cls){viewer=cls;}"),
        ("putExtra(String name,String value){", "putExtra(String name,String value){tag=value;"),
        ("putExtra(String name,boolean value){", "putExtra(String name,boolean value){local=value;"),
        ("addFlags(int f){", "addFlags(int f){flags|=f;"),
        ("getData(){return null;}", "getData(){return file;}"),
        ("setComponent(ComponentName n){return null;}", "setComponent(ComponentName n){target=n;return this;}")])
    adapt("android.app.Activity", [
        ("public static final int RESULT_OK", """public android.content.Intent opened,picked;
         public int request; public boolean deny,finished;
         public android.content.res.Resources getResources(){return new android.content.res.Resources();}
         public void startActivity(android.content.Intent i){if(deny)throw new SecurityException();opened=i;}
         public static final int RESULT_OK"""),
        ("startActivityForResult(android.content.Intent i,int n){}", "startActivityForResult(android.content.Intent i,int n){picked=i;request=n;}"),
        ("void finish(){}", "void finish(){finished=true;}")])
    adapt("android.content.res.Resources", [
        ("getDisplayMetrics(){return null;}", "getDisplayMetrics(){return new android.util.DisplayMetrics();}")])
    adapt("android.app.AlertDialog", [
        ("class AlertDialog {", "class AlertDialog {public static String message;"),
        ("setMessage(CharSequence s){", "setMessage(CharSequence s){message=s.toString();")])
    return sources
