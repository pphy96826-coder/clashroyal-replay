package local.royale.replay.android;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Gravity;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import android.view.View;
import android.view.Window;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import android.widget.TextView;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.Locale;

/** Private, offline movie viewer. Player, focus and UI callbacks run on the main looper. */
@SuppressWarnings("deprecation")
public final class MovieActivity extends Activity implements SurfaceHolder.Callback {
    private static final int WRAP = -2, FILL = -1;
    private static final int WHITE = Color.WHITE, MINT = 0xff74ebce;
    private static final float[] RATES = {1f, 1.25f, 1.5f, 1.75f, 2f, .5f, .75f};
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final AudioAttributes audio = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_MOVIE).build();
    private AudioManager manager;
    private int focusEpoch;
    private AudioFocusRequest focus;
    private MediaPlayer player;
    private FrameLayout root;
    private SurfaceView screen;
    private LinearLayout top, bottom;
    private TextView status, toggle, speed, clock, restart;
    private SeekBar bar;
    private String tag;
    private int pending = -1;
    private int width, height, duration, position, rate;
    private boolean foreground, surface, ready, playing, ended, failed;
    private boolean wanted = true, dragging, seeking, interrupted;

    private void log(String event) {
        Log.i("ReplayLab", "movie " + event);
    }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        if (getActionBar() != null) getActionBar().hide();
        immersive();
        manager = getSystemService(AudioManager.class);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        String input = getIntent().getStringExtra("tag");
        if (input == null || !input.matches("[0289PYLQGRJCUV]{7,18}")) {
            Log.i("ReplayLab", "movie error invalid_tag");
            finish();
            return;
        }
        tag = input;
        if (saved != null && tag.equals(saved.getString("movieTag"))) {
            position = saved.getInt("position");
            rate = saved.getInt("rate");
            wanted = saved.getBoolean("wanted");
            ended = saved.getBoolean("ended");
        }
        buildViews();
        screen.getHolder().addCallback(this);
        log("open");
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }

    private int dp(int n) {
        return Math.round(n * getResources().getDisplayMetrics().density);
    }

    private TextView label(String text, int size, int color) {
        TextView v = new TextView(this);
        v.setText(text);
        v.setGravity(Gravity.CENTER);
        v.setTextSize(size);
        v.setTextColor(color);
        v.setSingleLine();
        return v;
    }

    private TextView button(String text, View.OnClickListener action) {
        TextView v = label(text, 15, WHITE);
        android.util.TypedValue bg = new android.util.TypedValue();
        if (getTheme().resolveAttribute(android.R.attr.selectableItemBackground, bg, true))
            v.setBackgroundResource(bg.resourceId);
        v.setOnClickListener(action);
        v.setMinWidth(dp(64));
        v.setMinHeight(dp(48));
        return v;
    }

    private LinearLayout panel(boolean upper) {
        LinearLayout p = new LinearLayout(this);
        p.setOrientation(upper ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
        p.setGravity(Gravity.CENTER_VERTICAL);
        p.setPadding(dp(12), dp(upper ? 12 : 28), dp(12), dp(upper ? 28 : 14));
        p.setBackground(new GradientDrawable(upper ? GradientDrawable.Orientation.TOP_BOTTOM
                : GradientDrawable.Orientation.BOTTOM_TOP, new int[]{0xf209121e, 0xcc09121e, 0}));
        root.addView(p, new FrameLayout.LayoutParams(FILL, WRAP, upper ? Gravity.TOP : Gravity.BOTTOM));
        return p;
    }

    private void buildViews() {
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        screen = new SurfaceView(this);
        root.addView(screen, new FrameLayout.LayoutParams(FILL, FILL, Gravity.CENTER));
        root.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {
            public void onLayoutChange(View v, int l, int t, int r, int b,
                    int oldL, int oldT, int oldR, int oldB) { fit(); }
        });
        root.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) { controls(top.getVisibility() != View.VISIBLE); }
        });
        root.setContentDescription("显示或隐藏播放控制");
        status = label("正在打开回放…", 16, WHITE);
        status.setBackgroundColor(0xcc09121e);
        status.setPadding(dp(14), dp(10), dp(14), dp(10));
        root.addView(status, new FrameLayout.LayoutParams(WRAP, WRAP, Gravity.CENTER));
        top = panel(true);
        top.addView(button("‹  返回", new View.OnClickListener() {
            public void onClick(View v) { finish(); }
        }));
        TextView title = label("本地回放   #" + tag, 14, WHITE);
        title.setGravity(Gravity.END | Gravity.CENTER_VERTICAL);
        top.addView(title, new LinearLayout.LayoutParams(0, dp(48), 1));

        bottom = panel(false);
        clock = label("00:00  /  --:--", 13, WHITE);
        clock.setGravity(Gravity.START);
        clock.setPadding(dp(12), 0, 0, 0);
        bottom.addView(clock, FILL, WRAP);
        bar = new SeekBar(this);
        bar.setContentDescription("播放进度");
        android.content.res.ColorStateList tint = android.content.res.ColorStateList.valueOf(MINT);
        bar.setProgressTintList(tint);
        bar.setThumbTintList(tint);
        bottom.addView(bar, FILL, dp(48));
        bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            public void onStartTrackingTouch(SeekBar s) {
                dragging = true;
                controls(true);
            }
            public void onProgressChanged(SeekBar s, int value, boolean user) {
                if (!user || !ready) return;
                if (dragging) showTime(value);
                else seek(value);
            }
            public void onStopTrackingTouch(SeekBar s) {
                dragging = false;
                if (ready) seek(s.getProgress());
            }
        });
        LinearLayout row = new LinearLayout(this);
        bottom.addView(row, FILL, WRAP);
        restart = button("重播", new View.OnClickListener() {
            public void onClick(View v) { wanted = true; seek(0); }
        });
        toggle = button("播放", new View.OnClickListener() {
            public void onClick(View v) {
                if (ended) { wanted = true; seek(0); }
                else if (wanted) pause(false);
                else { wanted = true; play(); }
            }
        });
        toggle.setTextColor(MINT);
        toggle.setTextSize(19);
        speed = button("", new View.OnClickListener() {
            public void onClick(View v) {
                rate = (rate + 1) % RATES.length;
                if (playing) applyRate();
                refresh();
            }
        });
        for (TextView v : new TextView[]{restart, toggle, speed})
            row.addView(v, new LinearLayout.LayoutParams(0, dp(50), 1));
        refresh();
        setContentView(root);
    }

    private void fit() {
        int w = root.getWidth(), h = root.getHeight();
        if (width <= 0 || height <= 0 || w == 0 || h == 0) return;
        double ratio = Math.min((double) w / width, (double) h / height);
        FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) screen.getLayoutParams();
        int x = Math.max(1, (int) Math.round(width * ratio));
        int y = Math.max(1, (int) Math.round(height * ratio));
        if (p.width != x || p.height != y) {
            p.width = x;
            p.height = y;
            screen.setLayoutParams(p);
        }
    }

    private final Runnable hide = new Runnable() {
        public void run() { controls(false); }
    };
    private void controls(boolean visible) {
        ui.removeCallbacks(hide);
        if (!visible && (!playing || dragging || seeking)) return;
        top.setVisibility(visible ? View.VISIBLE : View.GONE);
        bottom.setVisibility(visible ? View.VISIBLE : View.GONE);
        if (visible && playing && !dragging && !seeking) ui.postDelayed(hide, 3200);
    }

    private void refresh() {
        for (View v : new View[]{bar, restart, toggle, speed}) {
            v.setEnabled(ready);
            v.setAlpha(ready ? 1f : .45f);
        }
        toggle.setText(ended ? "再看一次" : wanted && ready ? "暂停" : "播放");
        speed.setText((RATES[rate] == 1 ? "1" : RATES[rate] == 2 ? "2"
                : Float.toString(RATES[rate])) + "×");
        speed.setContentDescription("切换倍速，当前 " + speed.getText());
        root.setKeepScreenOn(playing);
        controls(true);
    }

    private static String time(int ms) {
        return String.format(Locale.ROOT, "%02d:%02d", ms / 60000, ms / 1000 % 60);
    }

    private void showTime(int ms) {
        clock.setText(time(ms) + "  /  " + time(duration));
    }

    private void sample() {
        if (ready && !seeking && !ended) position = Math.max(0, player.getCurrentPosition());
    }

    private final Runnable tick = new Runnable() {
        @Override public void run() {
            if (!ready || !playing) return;
            try {
                if (!dragging && !seeking) {
                    sample();
                    bar.setProgress(position);
                    showTime(position);
                }
                ui.postDelayed(this, 250);
            } catch (RuntimeException e) { error("position"); }
        }
    };

    private void open() {
        if (!foreground || !surface || failed || player != null || tag == null) return;
        status.setText("正在打开回放…");
        status.setVisibility(View.VISIBLE);
        try {
            File file = new File(new File(getFilesDir().getCanonicalFile(), "international"), tag + ".mp4");
            if (!file.equals(file.getCanonicalFile()) || !file.isFile() || file.length() == 0) {
                error("file");
                return;
            }
            MediaPlayer p = new MediaPlayer();
            player = p;
            p.setAudioAttributes(audio);
            p.setDisplay(screen.getHolder());
            p.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                public boolean onError(MediaPlayer mp, int what, int extra) {
                    if (mp == player) error("media " + what + " " + extra);
                    return true;
                }
            });
            p.setOnVideoSizeChangedListener(new MediaPlayer.OnVideoSizeChangedListener() {
                public void onVideoSizeChanged(MediaPlayer mp, int w, int h) {
                    if (player == mp && w > 0 && h > 0) {
                        width = w;
                        height = h;
                        fit();
                    }
                }
            });
            p.setOnInfoListener(new MediaPlayer.OnInfoListener() {
                public boolean onInfo(MediaPlayer mp, int what, int extra) {
                    if (mp == player && what == MediaPlayer.MEDIA_INFO_VIDEO_RENDERING_START)
                        log("first_frame");
                    return false;
                }
            });
            p.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
                public void onPrepared(MediaPlayer mp) {
                    if (mp != player) return;
                    try {
                        duration = mp.getDuration();
                        width = mp.getVideoWidth();
                        height = mp.getVideoHeight();
                        if (duration <= 0 || width <= 0 || height <= 0) { error("format"); return; }
                        log("prepared width=" + width + " height=" + height + " durationMs=" + duration);
                        fit();
                        ready = true;
                        status.setVisibility(View.GONE);
                        bar.setMax(duration);
                        showTime(0);
                        refresh();
                        if (ended) { bar.setProgress(duration); showTime(duration); }
                        else if (position > 0) seek(position);
                        else play();
                    } catch (RuntimeException e) { error("prepare"); }
                }
            });
            p.setOnSeekCompleteListener(new MediaPlayer.OnSeekCompleteListener() {
                public void onSeekComplete(MediaPlayer mp) {
                    if (mp != player || !seeking) return;
                    seeking = false;
                    if (pending >= 0) {
                        int target = pending;
                        pending = -1;
                        seek(target);
                        return;
                    }
                    try {
                        sample();
                        log("seek_complete ms=" + position);
                        if (!dragging) {
                            bar.setProgress(position);
                            showTime(position);
                        }
                    } catch (RuntimeException e) { error("seek_position"); return; }
                    refresh();
                    if (wanted && !playing) play();
                }
            });
            p.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                public void onCompletion(MediaPlayer mp) {
                    if (mp != player || seeking || !ready) return;
                    ended = true;
                    position = duration;
                    playing = wanted = false;
                    ui.removeCallbacks(tick);
                    abandon();
                    if (!dragging) {
                        bar.setProgress(duration);
                        showTime(duration);
                    }
                    refresh();
                    log("completion");
                }
            });
            try (FileInputStream in = new FileInputStream(file)) {
                p.setDataSource(in.getFD(), 0, in.getChannel().size());
            }
            p.prepareAsync();
        } catch (IOException | RuntimeException e) { error("open"); }
    }

    private void seek(int ms) {
        if (!ready) return;
        position = Math.max(0, Math.min(ms, duration - 1));
        ended = false;
        bar.setProgress(position);
        showTime(position);
        if (seeking) {
            pending = position;
            return;
        }
        seeking = true;
        try {
            // Keep the decoder paused until the last requested seek completes.
            if (playing) {
                player.pause();
                playing = false;
                ui.removeCallbacks(tick);
            }
            player.seekTo(position, MediaPlayer.SEEK_CLOSEST);
            log("seek ms=" + position);
            refresh();
        } catch (RuntimeException e) { error("seek"); }
    }

    private boolean requestFocus() {
        if (focus != null) return !interrupted;
        if (manager == null) return false;
        int epoch = ++focusEpoch;
        AudioFocusRequest request = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(audio).setWillPauseWhenDucked(true)
                .setOnAudioFocusChangeListener(new AudioManager.OnAudioFocusChangeListener() {
                    public void onAudioFocusChange(int change) {
                        if (epoch != focusEpoch || focus == null) return;
                        if (change == AudioManager.AUDIOFOCUS_GAIN) {
                            interrupted = false;
                            play();
                        } else if (change < 0) pause(change != AudioManager.AUDIOFOCUS_LOSS);
                    }
                }, ui).build();
        if (manager.requestAudioFocus(request) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED)
            return false;
        focus = request;
        return true;
    }

    private void abandon() {
        interrupted = false;
        AudioFocusRequest previous = focus;
        focus = null;
        if (previous != null) {
            try { manager.abandonAudioFocusRequest(previous); }
            catch (RuntimeException ignored) { log("error focus_release"); }
        }
    }

    private void applyRate() {
        // setPlaybackParams with a nonzero speed can start a paused player.
        try {
            player.setPlaybackParams(new PlaybackParams().setPitch(1f).setSpeed(RATES[rate]));
            log("speed=" + RATES[rate]);
        } catch (RuntimeException e) {
            rate = 0;
            log("error speed");
            try { player.setPlaybackParams(new PlaybackParams().setPitch(1f).setSpeed(1f)); }
            catch (RuntimeException ignored) { error("playback_params"); }
        }
    }

    private void play() {
        if (!ready || !foreground || !wanted || interrupted || playing || seeking) return;
        try {
            if (!requestFocus()) {
                wanted = false;
                status.setText("音频被占用，请稍后点击播放");
                status.setVisibility(View.VISIBLE);
                log("error focus_denied");
            } else {
                status.setVisibility(View.GONE);
                player.start();
                playing = true;
                applyRate();
                if (playing) ui.post(tick);
            }
            refresh();
        } catch (RuntimeException e) { error("start"); }
    }

    private void pause(boolean temporary) {
        interrupted = temporary;
        wanted = temporary && wanted;
        ui.removeCallbacks(tick);
        if (playing) {
            try {
                player.pause();
                playing = false;
                sample();
                log("paused ms=" + position);
            } catch (RuntimeException e) { error("pause"); return; }
        }
        if (!temporary) abandon();
        refresh();
    }

    private void error(String code) {
        failed = true;
        log("error " + code);
        release();
        status.setText("无法播放，请返回检查本地回放");
        status.setVisibility(View.VISIBLE);
    }

    private void release() {
        ui.removeCallbacks(tick);
        abandon();
        MediaPlayer previous = player;
        player = null;
        pending = -1;
        ready = playing = seeking = dragging = false;
        if (previous != null) {
            try { previous.release(); }
            catch (RuntimeException ignored) { log("error release"); }
        }
        refresh();
    }

    @Override public void surfaceCreated(SurfaceHolder holder) { surface = true; open(); }
    @Override public void surfaceChanged(SurfaceHolder holder, int format, int w, int h) {}
    @Override public void surfaceDestroyed(SurfaceHolder holder) {
        surface = false;
        if (playing) pause(false);
        release();
    }

    @Override protected void onResume() {
        super.onResume();
        foreground = true;
        open();
        play();
    }

    @Override protected void onPause() {
        foreground = false;
        if (root != null) pause(false);
        super.onPause();
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putString("movieTag", tag);
        out.putInt("position", position);
        out.putInt("rate", rate);
        out.putBoolean("wanted", wanted);
        out.putBoolean("ended", ended);
    }

    @Override protected void onStop() {
        if (root != null) release();
        super.onStop();
    }

    @Override protected void onDestroy() {
        if (root != null) {
            screen.getHolder().removeCallback(this);
            release();
        }
        ui.removeCallbacksAndMessages(null);
        super.onDestroy();
    }
}
