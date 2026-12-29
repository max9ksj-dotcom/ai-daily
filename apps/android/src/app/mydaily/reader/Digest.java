package app.mydaily.reader;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** data/terms.js와 data/news.js에서 그날의 알림 글을 뽑습니다. */
final class Digest {
    private Digest() { }

    /** 그날 올라온 것이 없으면 null을 돌려줍니다. */
    static String of(String terms, String news, String day) {
        StringBuilder out = new StringBuilder();
        String t = from(terms, day), n = from(news, day);
        if (t != null) {
            Matcher m = Pattern.compile("[{,\\s]\"?t\"?\\s*:\\s*\"([^\"]+)\"").matcher(t);
            StringBuilder names = new StringBuilder();
            for (int i = 0; i < 4 && m.find(); i++) names.append(i == 0 ? "" : ", ").append(m.group(1));
            if (names.length() > 0) out.append("용어: ").append(names).append(" 등");
        }
        if (n != null) {
            Matcher m = Pattern.compile("\"?lead\"?\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"").matcher(n);
            if (m.find()) {
                String lead = m.group(1).replaceAll("<[^>]*>", "").replaceAll("\\\\(.)", "$1");
                if (out.length() > 0) out.append('\n');
                out.append("AI: ").append(lead);
            }
        }
        return out.length() == 0 ? null : out.toString();
    }

    private static String from(String js, String day) {
        if (js == null) return null;
        Matcher m = Pattern.compile("\"?date\"?\\s*:\\s*\"" + Pattern.quote(day) + "\"").matcher(js);
        return m.find() ? js.substring(m.end()) : null;
    }
}
