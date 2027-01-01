package local.royale.replay.android;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.IOException;
import java.util.concurrent.atomic.AtomicBoolean;

/** A private two-document workflow. Never accepts a URI from a launch intent. */
@SuppressWarnings("deprecation")
public final class MovieImportActivity extends Activity {
    private static final String PREVIEW = "local.royale.replay.preview";
    private static final String ENTRY = "local.royale.replay.android.MainActivity";

    static void openPreview(Activity host) {
        ComponentName target = new ComponentName(PREVIEW, ENTRY);
        String note;
        try {
            ActivityInfo info = host.getPackageManager().getActivityInfo(target, 0);
            if (!PREVIEW.equals(host.getPackageName()) && PREVIEW.equals(info.packageName)
                    && ENTRY.equals(info.name) && info.exported && info.enabled
                    && info.applicationInfo != null && info.applicationInfo.enabled) {
                host.startActivity(new Intent(Intent.ACTION_MAIN)
                        .addCategory(Intent.CATEGORY_LAUNCHER).setComponent(target));
                return;
            }
            note = "离线预览不可用，请检查预览应用是否已启用，或更新至匹配版本。";
        } catch (PackageManager.NameNotFoundException missing) {
            note = "未找到国际服离线预览。请先在同一安卓环境安装支持 17.456.270104 的独立预览应用（"
                    + PREVIEW + "），再打开它选择 HTML 或 .replay 生成成片。已有 MP4 和 JSON 可直接返回播放。";
        } catch (RuntimeException unavailable) {
            note = "系统未能打开离线预览。请检查应用版本、启用状态和启动权限。";
        }
        new AlertDialog.Builder(host).setTitle("国际服回放").setMessage(note)
                .setPositiveButton("知道了", null).show();
    }

    private static final int VIDEO = 11, PROOF = 12;
    private static final AtomicBoolean copying = new AtomicBoolean();
    private final Handler ui = new Handler(Looper.getMainLooper());
    private TextView message;
    private Button choose;
    private boolean resumed;
    private Uri video;
    private Job job;

    // No Activity reference crosses into the worker. Keep the result across rotation only.
    private static final class Job implements Runnable {
        final Context app;
        final Uri video, proof;
        volatile boolean complete;
        String tag;
        Job(Context app, Uri video, Uri proof) {
            this.app = app;
            this.video = video;
            this.proof = proof;
        }
        public void run() {
            try {
                // There is no international source document in the Tencent save slot.
                tag = CompanionMovie.importMovie(app, video, proof, null, null);
            } catch (IOException | RuntimeException failed) {
                tag = null; // Never expose provider paths, receipt contents or exception messages.
            } finally {
                copying.set(false);
                complete = true;
            }
        }
    }

    @Override public Object onRetainNonConfigurationInstance() { return job; }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        ScrollView scroll = new ScrollView(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        int pad = Math.round(20 * getResources().getDisplayMetrics().density);
        root.setPadding(pad, pad, pad, pad);
        scroll.setBackgroundColor(0xff101b2e);
        scroll.addView(root);
        setContentView(scroll);
        TextView title = new TextView(this);
        title.setText("国际服成片 · 17.456.270104");
        title.setTextSize(21);
        title.setTextColor(0xfff0f5ff);
        root.addView(title);
        TextView hint = new TextView(this);
        hint.setText("依次选择同一次导出的 MP4 和 JSON 证明。校验通过后自动播放。\n"
                + "请使用可信来源的本机文件。校验可确认配对与音画时序，无法证明文件来源。");
        hint.setTextColor(0xffb4c4da);
        hint.setTextSize(16);
        hint.setPadding(0, pad, 0, pad);
        root.addView(hint);
        message = new TextView(this);
        message.setTextSize(16);
        message.setTextColor(0xff80e8d5);
        message.setPadding(0, 0, 0, pad);
        root.addView(message);
        choose = new Button(this);
        choose.setOnClickListener(new View.OnClickListener() {
            public void onClick(View view) { pick(); }
        });
        root.addView(choose);
        job = (Job) getLastNonConfigurationInstance();
        String saved = state == null ? null : state.getString("selectedVideo");
        if (job != null) busy();
        else if (saved != null && CompanionMovie.content(Uri.parse(saved))) selected(Uri.parse(saved));
        else reset("视频最多 1 GiB，证明最多 32 KiB。");
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (video != null) out.putString("selectedVideo", video.toString());
    }

    private void reset(String text) {
        video = null;
        message.setText(text);
        choose.setEnabled(true);
        choose.setText("1 / 2   选择 MP4 视频");
    }

    private void selected(Uri file) {
        video = file;
        message.setText("已选择视频，请继续选择对应的 JSON 证明。");
        choose.setEnabled(true);
        choose.setText("2 / 2   选择 JSON 并校验播放");
    }

    private void busy() {
        choose.setEnabled(false);
        choose.setText("正在校验…");
        message.setText("正在核对证明、视频摘要和音画时序，请稍候。");
    }

    private void pick() {
        if (job != null) return;
        choose.setEnabled(false);
        try {
            Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(video == null ? "video/mp4" : "*/*")
                    .putExtra(Intent.EXTRA_LOCAL_ONLY, true)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(intent, video == null ? VIDEO : PROOF);
        } catch (RuntimeException unavailable) {
            reset("无法打开系统文件选择器，请启用文件应用后重试。");
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (job != null || (request != VIDEO && request != PROOF)) return;
        if (result != RESULT_OK || data == null) {
            reset("已取消，未播放。");
            return;
        }
        Uri file = data.getData();
        // Some providers repeat the single selected URI in ClipData.
        // Never accept two choices or follow nested intents.
        ClipData clip = data.getClipData();
        if (clip != null) {
            Uri item = clip.getItemCount() == 1 && clip.getItemAt(0) != null
                    ? clip.getItemAt(0).getUri() : null;
            file = file == null || file.equals(item) ? item : null;
        }
        if (!CompanionMovie.content(file) || file.equals(video)) {
            reset("请通过系统文件选择器分别选择两个不同的本机文件。");
            return;
        }
        if (request == VIDEO) {
            selected(file);
            return;
        }
        if (video == null) {
            reset("上次选择已失效，请重新选择视频。");
            return;
        }
        if (!copying.compareAndSet(false, true)) {
            reset("另一份视频正在校验，请稍后重试。");
            return;
        }
        job = new Job(getApplicationContext(), video, file);
        video = null;
        busy();
        new Thread(job, "movie-verify").start();
        if (resumed) ui.post(check);
    }

    private final Runnable check = new Runnable() {
        public void run() {
            if (!resumed || job == null || isFinishing()) return;
            if (!job.complete) {
                ui.postDelayed(this, 200);
                return;
            }
            String tag = job.tag;
            job = null;
            if (tag == null) {
                reset("未播放。请核对文件是否配对、版本和内容是否正确，以及读取权限和剩余空间。");
                return;
            }
            try {
                startActivity(new Intent(MovieImportActivity.this, MovieActivity.class).putExtra("tag", tag));
                finish();
            } catch (RuntimeException unavailable) {
                reset("无法打开本机播放器，请检查安装是否完整。");
            }
        }
    };

    @Override protected void onResume() {
        super.onResume();
        resumed = true;
        if (job != null) ui.post(check);
    }

    @Override protected void onPause() {
        resumed = false;
        ui.removeCallbacks(check);
        super.onPause();
    }
}
