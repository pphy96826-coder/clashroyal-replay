package local.royale.replay.android;

import java.io.*;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.regex.Pattern;

public final class ProofTest {
    interface Check { void run() throws IOException; }
    static int rejected;
    static void reject(Check check) throws IOException {
        try { check.run(); }
        catch (IOException e) { rejected++; return; }
        throw new AssertionError("accepted invalid input after " + rejected);
    }
    static CompanionMovie.Proof parse(String s, String tag, String sha) throws IOException {
        return CompanionMovie.verify(new ByteArrayInputStream(s.getBytes(StandardCharsets.UTF_8)), tag, sha);
    }
    static String change(String s, String from, String to) {
        String result = s.replaceFirst(Pattern.quote(from), to);
        if (result.equals(s)) throw new AssertionError(from);
        return result;
    }
    static void copy(byte[] data, CompanionMovie.Proof p) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        CompanionMovie.copyVerified(new ByteArrayInputStream(data), out, p);
        if (!Arrays.equals(data, out.toByteArray())) throw new AssertionError();
    }
    public static void main(String[] args) throws Exception {
        if (args.length < 1) throw new AssertionError("missing proofs");
        for (String file : args) {
            String s = new String(Files.readAllBytes(Paths.get(file)), StandardCharsets.UTF_8);
            CompanionMovie.Proof p = parse(s, null, null);
            String sha = s.split("\"source_sha256\"\\s*:\\s*\"")[1].substring(0,64);
            parse(s, p.tag, sha);
            reject(() -> parse(s, "../", null));
            reject(() -> parse(s, null, sha.substring(1)));
            reject(() -> parse(s + "{}", null, null));
            reject(() -> parse("{\"version\":true," + s.substring(1), null, null));
            reject(() -> parse(new String(new char[32769]).replace('\0',' ') + s, null, null));
            reject(() -> parse("{\"x\":[[[[[[[[[[[[[[]]]]]]]]]]]]]]," + s.substring(1), null, null));
            for (String key : new String[]{"native_finished","n209_roundtrip_identical","outcome_matches",
                    "observed_end_matches","duration_matches_at_page_precision","hp_matches","leaked_matches"})
                reject(() -> parse(change(s, "\""+key+"\": true", "\""+key+"\": false"),null,null));
            for (String key : new String[]{"frames","audioPackets","samples","end","terminal","width",
                    "seconds","rms","native_leaked_raw","winner","packets","final_tick","stateHash","bytes"}) {
                String field = "\""+key+"\": ";
                String bad = s.replaceFirst(field+"[^,}]+", field+"0");
                if (bad.equals(s)) bad = s.replaceFirst(field+"[^,}]+", field+"-2");
                if (bad.equals(s)) throw new AssertionError("mutation failed: " + key);
                final String changed = bad;
                reject(() -> parse(changed, null, null));
            }
            for (String key : new String[]{"17.456.270104","browser-local-v1","\"avc\"","\"aac\"","\"mp4\"",p.tag})
                reject(() -> parse(change(s,key,"INVALID"),null,null));
            if (s.contains("\"checks\"")) reject(() -> parse(change(s,"not-performed","other"), null, null));
            reject(() -> parse(change(s,"\"bytes\": "+p.bytes,"\"bytes\": 1073741825"),null,null));
            byte[] data = new byte[131079];
            String hash = String.format("%064x",new BigInteger(1,MessageDigest.getInstance("SHA-256").digest(data)));
            String synthetic = change(change(s,p.hash,hash),"\"bytes\": "+p.bytes,"\"bytes\": "+data.length);
            CompanionMovie.Proof test = parse(synthetic,null,null);
            copy(data,test);
            reject(() -> copy(Arrays.copyOf(data,data.length-1),test));
            reject(() -> copy(Arrays.copyOf(data,data.length+1),test));
            data[data.length-1]++;
            reject(() -> copy(data,test));
        }
        System.out.println("PASS proofs=" + args.length + " synthetic streams=" + args.length + " rejected=" + rejected);
    }
}
