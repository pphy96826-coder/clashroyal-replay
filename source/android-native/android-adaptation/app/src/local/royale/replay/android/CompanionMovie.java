package local.royale.replay.android;

import android.content.Context;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;
import android.system.ErrnoException;
import android.system.Os;
import java.io.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Offline consistency checks only. The browser receipt has no signature. */
public final class CompanionMovie {
    private CompanionMovie() {}
    private static final String VERSION = "17.456.270104";
    private static final int BUILD = 172612006;
    private static final int MAX_MOVIE = 1024 * 1024 * 1024;
    private static final int MAX_JSON = 32768;

    /** Run off the UI thread. Returns the MovieActivity tag only after atomic commit. */
    public static synchronized String importMovie(Context context, Uri mp4, Uri json,
            String expectedReplayTag, String expectedSourceSha256) throws IOException {
        try {
            require(context != null && content(mp4) && content(json) && !mp4.equals(json), "SAF");
            Proof proof;
            try (InputStream in = context.getContentResolver().openInputStream(json)) {
                proof = verify(in, expectedReplayTag, expectedSourceSha256);
            }
            File dir = new File(context.getFilesDir().getCanonicalFile(), "international");
            require((dir.isDirectory() || dir.mkdir()) && dir.equals(dir.getCanonicalFile()), "directory");
            File dest = new File(dir, proof.tag + ".mp4");
            require(dest.equals(dest.getCanonicalFile()) && (!dest.exists() || dest.isFile()), "target");
            File tmp = File.createTempFile(".import-", ".part", dir);
            boolean committed = false;
            try {
                try (InputStream in = context.getContentResolver().openInputStream(mp4);
                     FileOutputStream out = new FileOutputStream(tmp)) {
                    copyVerified(in, out, proof);
                    out.getFD().sync();
                }
                inspect(tmp, proof);
                Os.rename(tmp.getPath(), dest.getPath());
                committed = true;
                return proof.tag;
            } finally {
                if (!committed) tmp.delete();
            }
        } catch (ErrnoException | RuntimeException e) {
            throw new IOException("无法读取、验证或保存回放", e);
        }
    }

    static boolean content(Uri uri) {
        return uri != null && "content".equals(uri.getScheme()) && uri.getAuthority() != null
                && !uri.getAuthority().isEmpty() && uri.getFragment() == null;
    }

    private static void require(boolean ok, String field) throws IOException {
        if (!ok) throw new IOException("回放校验失败 " + field);
    }

    static final class Proof {
        final String tag, hash;
        final int bytes, frames, audioPackets, delay;
        Proof(String tag, int frames, Obj output) throws IOException {
            this.tag = tag;
            this.frames = frames;
            hash = output.hash("sha256");
            bytes = output.integer("bytes", 16, MAX_MOVIE);
            delay = output.integer("delaySamples", 0, 4096);
            audioPackets = (frames * 2400 + delay + 1023) / 1024;
            output.eq("audioPackets", audioPackets);
        }
    }

    static void copyVerified(InputStream in, OutputStream out, Proof p) throws IOException {
        require(in != null, "MP4");
        MessageDigest digest;
        try { digest = MessageDigest.getInstance("SHA-256"); }
        catch (NoSuchAlgorithmException e) { throw new IOException(e); }
        byte[] block = new byte[65536];
        int left = p.bytes;
        while (left > 0) {
            int count = in.read(block, 0, Math.min(left, block.length));
            require(count > 0, "MP4 truncated");
            digest.update(block, 0, count);
            out.write(block, 0, count);
            left -= count;
        }
        require(in.read() == -1, "MP4 length");
        StringBuilder hex = new StringBuilder(64);
        for (byte b : digest.digest()) hex.append(Integer.toHexString(256 + (b & 255)), 1, 3);
        require(p.hash.contentEquals(hex), "MP4 SHA-256");
    }

    private static void inspect(File file, Proof p) throws IOException {
        try (FileInputStream in = new FileInputStream(file)) {
            DataInputStream header = new DataInputStream(in);
            int size = header.readInt();
            require(file.length() == p.bytes && size >= 16 && size <= p.bytes
                    && header.readInt() == 0x66747970, "MP4 ftyp");
            MediaExtractor ex = new MediaExtractor();
            try {
                ex.setDataSource(in.getFD(), 0, p.bytes);
                require(ex.getTrackCount() == 2, "tracks");
                int video = -1, audio = -1;
                long duration = 50000L * p.frames;
                for (int i = 0; i < 2; i++) {
                    MediaFormat f = ex.getTrackFormat(i);
                    String mime = f.getString(MediaFormat.KEY_MIME);
                    long us = f.getLong(MediaFormat.KEY_DURATION);
                    if (MediaFormat.MIMETYPE_VIDEO_AVC.equals(mime)) {
                        video = i;
                        require(f.getInteger(MediaFormat.KEY_WIDTH) == 1080
                                && f.getInteger(MediaFormat.KEY_HEIGHT) == 1920
                                && (!f.containsKey(MediaFormat.KEY_ROTATION)
                                    || f.getInteger(MediaFormat.KEY_ROTATION) == 0)
                                && us >= duration - 1000 && us <= duration + 1000, "AVC");
                    } else {
                        audio = i;
                        // Some extractors include AAC priming in track duration.
                        require(MediaFormat.MIMETYPE_AUDIO_AAC.equals(mime)
                                && f.getInteger(MediaFormat.KEY_CHANNEL_COUNT) == 2
                                && f.getInteger(MediaFormat.KEY_SAMPLE_RATE) == 48000
                                && us >= duration - 22000
                                && us <= duration + 22000 + p.delay * 1000000L / 48000, "AAC");
                    }
                    ex.selectTrack(i);
                }
                require(video >= 0 && audio >= 0, "AVC + AAC");
                checkSamples(ex, video, audio, p);
            } finally { ex.release(); }
        }
    }

    private static void checkSamples(MediaExtractor ex, int video, int audio, Proof p)
            throws IOException {
        boolean[] seen = new boolean[p.frames];
        int v = 0, a = 0;
        long lastAudio = Long.MIN_VALUE;
        // API 26/27 lack getSampleSize. Read into a bounded scratch buffer there.
        java.nio.ByteBuffer scratch = android.os.Build.VERSION.SDK_INT < 28
                ? java.nio.ByteBuffer.allocateDirect(8388609) : null;
        for (;;) {
            int track = ex.getSampleTrackIndex();
            if (track < 0) break;
            long time = ex.getSampleTime();
            long size;
            if (android.os.Build.VERSION.SDK_INT >= 28) size = ex.getSampleSize();
            else {
                ((java.nio.Buffer) scratch).clear(); // API 26 descriptor even with a newer JDK
                size = ex.readSampleData(scratch, 0);
            }
            int flags = ex.getSampleFlags();
            require(size > 0 && size <= (track == video ? 8388608 : 65536)
                    && (flags & MediaExtractor.SAMPLE_FLAG_ENCRYPTED) == 0, "sample");
            if (track == video) {
                require(time >= 0 && time < p.frames * 50000L
                        && (v != 0 || (flags & MediaExtractor.SAMPLE_FLAG_SYNC) != 0), "video start");
                int index = (int) ((time + 25000) / 50000);
                require(index < p.frames && !seen[index] && Math.abs(time - index * 50000L) <= 1000,
                        "video clock");
                seen[index] = true;
                v++;
            } else {
                require(track == audio && a < p.audioPackets && time > lastAudio
                        && time >= -86000 && time <= p.frames * 50000L + 86000
                        && (a == 0 ? time <= 22000 : Math.abs(time - lastAudio - 21333) <= 1000),
                        "audio clock");
                lastAudio = time;
                a++;
            }
            if (!ex.advance()) break;
        }
        require(v == p.frames && a >= p.audioPackets - p.delay / 1024
                && lastAudio >= p.frames * 50000L - 22000, "packet count");
    }

    static Proof verify(InputStream in, String expectedTag, String expectedSource) throws IOException {
        Obj root = Json.read(in);
        root.eq("version", VERSION);
        root.eq("pipeline", "browser-local-v1");
        root.hash("fixtureHash");
        // The first two browser-local-v1 exports predate this descriptive block.
        if (root.fields.containsKey("checks")) {
            Obj checks = root.obj("checks");
            checks.eq("resourceVersion", VERSION);
            checks.eq("build", BUILD);
            checks.eq("nativeRoundtrip", "not-performed");
            checks.eq("verified", "observed-end, n209-command-roundtrip, selected-raw-state-fields, render-clock, audio-clock");
            checks.eq("unproven", Arrays.asList("historical-seed", "historical-balance-version"));
        }
        Obj source = root.obj("source");
        source.eq("build", BUILD);
        String tag = source.string("replay_tag");
        require(tag.matches("[0289PYLQGRJCUV]{7,18}") && (expectedTag == null || tag.equals(expectedTag)), "tag");
        String sha = source.hash("source_sha256");
        require(expectedSource == null || sha.equalsIgnoreCase(expectedSource), "source_sha256");
        source.eq("native_finished", true);
        source.eq("n209_roundtrip_identical", true);
        source.eq("native_roundtrip_identical", false);
        source.eq("historical_exact_reconstruction", false);
        source.eq("native_commands", source.integer("source_actions", 1, 1000));
        int n = source.integer("final_tick", 1, 8000);
        source.integer("compared_checkpoints", 1, n + 1);
        checkEnd(source, n);
        root.eq("simulationFrames", n + 1);
        Obj graphics = root.obj("graphics");
        int draws = graphics.integer("draws", 1, Integer.MAX_VALUE);
        graphics.integer("operations", draws, Integer.MAX_VALUE);
        graphics.whole("bytes", 1, 9007199254740991L);
        Obj state = root.obj("state");
        state.eq("ticks", n + 1);
        state.eq("terminal", n);
        state.hash("stateHash");
        Obj clock = root.obj("clock");
        clock.eq("frames", n);
        clock.eq("rate", 48000);
        clock.eq("perFrame", 2400);
        clock.eq("samples", n * 2400);
        int origin = clock.integer("origin", 0, 33554432);
        clock.eq("end", origin + n * 2400);
        int tail = clock.integer("tail", 0, 1920);
        BigDecimal peak = clock.number("peak"), rms = clock.number("rms");
        require(origin + n * 2400 + tail <= 33554432 && rms.signum() > 0
                && rms.compareTo(peak) <= 0 && peak.compareTo(BigDecimal.ONE) <= 0, "PCM");
        clock.hash("pcmHash");
        Obj output = root.obj("output");
        output.eq("extension", "mp4");
        output.eq("codec", "avc");
        output.eq("sound", "aac");
        output.eq("width", 1080);
        output.eq("height", 1920);
        output.eq("fps", 20);
        output.eq("frames", n);
        output.eq("packets", n);
        output.eq("sampleRate", 48000);
        output.eq("channels", 2);
        output.eq("samples", n * 2400);
        require(output.number("seconds").compareTo(BigDecimal.valueOf(n * 5L, 2)) == 0, "seconds");
        return new Proof(tag, n, output);
    }

    private static void checkEnd(Obj source, int n) throws IOException {
        Obj c = source.obj("source_comparison");
        c.eq("observed_end_matches", true);
        c.eq("outcome_matches", true);
        c.eq("total_tower_hp_error", 0);
        c.eq("native_terminal_tick", n);
        c.eq("original_hidden_seed_proven", false);
        c.eq("historical_balance_version_proven", false);
        c.eq("duration_matches_at_page_precision", true);
        int seconds = c.integer("expected_duration_seconds", 1, 400);
        Obj evidence = c.obj("duration_evidence");
        evidence.eq("origin", "page");
        evidence.eq("seconds", seconds);
        evidence.eq("precision_seconds", 1);
        require(Math.abs(n - seconds * 20) <= 10, "page clock");
        List<?> sides = c.list("sides");
        require(sides.size() == 2, "sides");
        int team = -1, opponent = -1;
        for (Object row : sides) {
            Obj s = object(row);
            int owner = s.integer("native_side", 0, 1);
            if ("team".equals(s.string("source_side"))) team = owner;
            else {
                s.eq("source_side", "opponent");
                opponent = owner;
            }
            s.eq("hp_matches", true);
            s.eq("leaked_matches", true);
            BigDecimal leaked = BigDecimal.valueOf(s.whole("native_leaked_raw", 0, 0xffffffffL) / 100, 2);
            require(leaked.compareTo(s.number("native_leaked_display")) == 0
                    && leaked.compareTo(s.number("expected_leaked")) == 0, "leaked");
            Obj hp = s.obj("expected_hp"), actual = s.obj("actual_hp"), errors = s.obj("hp_error");
            int king = hp.integer("king", 0, Integer.MAX_VALUE);
            int a = hp.integer("princess0", 0, Integer.MAX_VALUE);
            int b = hp.integer("princess1", 0, Integer.MAX_VALUE);
            int total = hp.integer("total", 0, Integer.MAX_VALUE);
            require((long) king + a + b == total, "tower sum");
            boolean swap = "swapped".equals(s.string("princess_page_pairing"));
            if (!swap) s.eq("princess_page_pairing", "direct");
            else require(a != b, "pairing");
            actual.eq("king", king);
            actual.eq("total", total);
            actual.eq("princess0", swap ? b : a);
            actual.eq("princess1", swap ? a : b);
            for (String key : new String[]{"king", "princess0", "princess1", "total"}) errors.eq(key, 0);
        }
        require(team + opponent == 1, "owners");
        int winner = source.integer("winner", -1, 1);
        String outcome = winner < 0 ? "draw" : winner == team ? "win" : "loss";
        c.eq("expected_outcome", outcome);
        c.eq("native_outcome", outcome);
    }

    private static Obj object(Object value) throws IOException {
        require(value instanceof Obj, "object");
        return (Obj) value;
    }

    private static final class Obj {
        final Map<String,Object> fields = new HashMap<>();
        Obj obj(String key) throws IOException { return object(fields.get(key)); }
        List<?> list(String key) throws IOException {
            require(fields.get(key) instanceof List<?>, key);
            return (List<?>) fields.get(key);
        }
        String string(String key) throws IOException {
            require(fields.get(key) instanceof String, key);
            return (String) fields.get(key);
        }
        String hash(String key) throws IOException {
            String value = string(key);
            require(value.matches("[0-9a-f]{64}"), key);
            return value;
        }
        BigDecimal number(String key) throws IOException {
            require(fields.get(key) instanceof BigDecimal, key);
            return (BigDecimal) fields.get(key);
        }
        long whole(String key, long min, long max) throws IOException {
            BigDecimal num = number(key);
            require(num.scale() == 0 && num.compareTo(BigDecimal.valueOf(min)) >= 0
                    && num.compareTo(BigDecimal.valueOf(max)) <= 0, key);
            return num.longValue();
        }
        int integer(String key, int min, int max) throws IOException {
            return (int) whole(key, min, max);
        }
        void eq(String key, Object expected) throws IOException {
            Object value = expected instanceof Integer ? BigDecimal.valueOf((Integer) expected) : expected;
            require(value.equals(fields.get(key)), key);
        }
    }

    // Restricted JSON.stringify output from this worker: printable ASCII strings
    // without escapes. Reject duplicate names, comments, coercions and trailing data.
    private static final class Json {
        private static final Pattern NUMBER = Pattern.compile(
                "-?(?:0|[1-9][0-9]*)(?:\\.[0-9]+)?(?:[eE][+-]?[0-9]{1,3})?");
        final String text;
        int pos, nodes;
        Json(String text) { this.text = text; }

        static Obj read(InputStream in) throws IOException {
            require(in != null, "JSON");
            byte[] data = new byte[MAX_JSON + 1];
            int used = 0;
            while (used < data.length) {
                int count = in.read(data, used, data.length - used);
                if (count < 0) break;
                require(count != 0, "JSON read");
                used += count;
            }
            require(used <= MAX_JSON, "JSON size");
            Json json = new Json(new String(data, 0, used, StandardCharsets.US_ASCII));
            Obj root = object(json.value(0));
            json.space();
            require(json.pos == used, "JSON trailing");
            return root;
        }

        void space() {
            while (pos < text.length() && " \t\n\r".indexOf(text.charAt(pos)) >= 0) pos++;
        }
        boolean take(char token) {
            space();
            if (pos >= text.length() || text.charAt(pos) != token) return false;
            pos++;
            return true;
        }
        String string() throws IOException {
            require(take('"'), "JSON string");
            int start = pos;
            while (pos < text.length()) {
                char ch = text.charAt(pos++);
                if (ch == '"') return text.substring(start, pos - 1);
                require(ch >= 32 && ch <= 126 && ch != '\\' && pos - start <= 512, "JSON character");
            }
            throw new IOException("JSON string");
        }
        Object value(int depth) throws IOException {
            require(depth <= 12 && ++nodes <= 1024, "JSON complexity");
            if (take('{')) {
                Obj obj = new Obj();
                if (take('}')) return obj;
                do {
                    String key = string();
                    require(!obj.fields.containsKey(key) && take(':'), "JSON key");
                    obj.fields.put(key, value(depth + 1));
                } while (take(','));
                require(take('}'), "JSON object");
                return obj;
            }
            if (take('[')) {
                List<Object> list = new ArrayList<>();
                if (take(']')) return list;
                do { list.add(value(depth + 1)); } while (take(','));
                require(take(']'), "JSON array");
                return list;
            }
            if (text.startsWith("\"", pos)) return string();
            if (text.startsWith("true", pos)) { pos += 4; return true; }
            if (text.startsWith("false", pos)) { pos += 5; return false; }
            if (text.startsWith("null", pos)) { pos += 4; return null; }
            Matcher m = NUMBER.matcher(text).region(pos, text.length());
            require(m.lookingAt() && m.end() - pos <= 32, "JSON number");
            pos = m.end();
            return new BigDecimal(m.group());
        }
    }
}
