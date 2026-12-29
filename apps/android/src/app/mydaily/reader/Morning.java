package app.mydaily.reader;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/** 매일 아침 7시(한국 시각)에 그날 올라온 것을 확인하고 알림을 띄웁니다. 아직 없으면 10분마다 9시까지 다시 봅니다. */
public class Morning extends BroadcastReceiver {
    private static final String RING = "app.mydaily.reader.RING";
    private static final TimeZone KST = TimeZone.getTimeZone("Asia/Seoul");
    private static final int RETRY = 10 * 60 * 1000, TRIES = 12;

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("morning", Context.MODE_PRIVATE); }

    /** 예약이 남아 있으면 그대로 다시 걸고, 없으면 다음 7시에 겁니다. */
    static void keep(Context c) {
        SharedPreferences p = prefs(c);
        long at = p.getLong("at", 0), now = System.currentTimeMillis();
        if (at > now && at - now < 25L * 3600 * 1000) set(c, at, p.getInt("tries", 0));
        else next(c);
    }

    private static void next(Context c) {
        Calendar k = Calendar.getInstance(KST);
        k.set(Calendar.HOUR_OF_DAY, 7); k.set(Calendar.MINUTE, 0); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
        if (k.getTimeInMillis() <= System.currentTimeMillis()) k.add(Calendar.DAY_OF_MONTH, 1);
        set(c, k.getTimeInMillis(), 0);
    }

    private static void set(Context c, long at, int tries) {
        prefs(c).edit().putLong("at", at).putInt("tries", tries).apply();
        PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, Morning.class).setAction(RING), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager m = c.getSystemService(AlarmManager.class);
        if (Build.VERSION.SDK_INT >= 31 && !m.canScheduleExactAlarms()) m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        else m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
    }

    @Override public void onReceive(Context context, Intent i) {
        Context c = context.getApplicationContext();
        if (!RING.equals(i.getAction())) {
            // 휴대폰을 켰거나 시계가 바뀐 때. 꺼져 있어서 놓친 알림은 1분 뒤에 띄웁니다.
            long at = prefs(c).getLong("at", 0), now = System.currentTimeMillis();
            if (at != 0 && at <= now) set(c, now + 60 * 1000, 0); else keep(c);
            return;
        }
        int tries = prefs(c).getInt("tries", 0);
        boolean last = tries >= TRIES;
        // 도중에 꺼져도 끊기지 않게 다음 예약부터 해 둡니다.
        if (last) next(c); else set(c, System.currentTimeMillis() + RETRY, tries + 1);
        PendingResult done = goAsync();
        new Thread(() -> {
            try {
                SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
                f.setTimeZone(KST);
                String day = f.format(new Date());
                String text = Digest.of(top("data/terms.js"), top("data/news.js"), day);
                if (text != null || last) {
                    next(c);
                    if (!day.equals(prefs(c).getString("shown", ""))) {
                        prefs(c).edit().putString("shown", day).apply();
                        show(c, text != null ? text : "오늘 것이 늦어지고 있어요. 앱에서 확인해 보세요.");
                    }
                }
            } finally { done.finish(); }
        }).start();
    }

    /** 새 항목은 맨 앞에 있으므로 앞부분만 받습니다. */
    private static String top(String file) {
        HttpURLConnection h = null;
        try {
            h = (HttpURLConnection) new URL(MainActivity.SITE + file + "?t=" + System.currentTimeMillis()).openConnection();
            h.setConnectTimeout(4000);
            h.setReadTimeout(4000);
            if (h.getResponseCode() != 200) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            try (InputStream in = h.getInputStream()) {
                for (int n; out.size() < 96 * 1024 && (n = in.read(b)) > 0; ) out.write(b, 0, n);
            }
            return out.toString("UTF-8");
        } catch (Exception e) {
            return null;
        } finally {
            if (h != null) h.disconnect();
        }
    }

    private static void show(Context c, String text) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("morning", "아침 7시 알림", NotificationManager.IMPORTANCE_HIGH));
        Intent open = new Intent(c, MainActivity.class).putExtra("morning", true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        m.notify(1, new Notification.Builder(c, "morning")
                .setSmallIcon(R.drawable.ic_note)
                .setColor(MainActivity.ORANGE)
                .setContentTitle("오늘의 용어와 어제의 AI 이슈")
                .setContentText(text.replace('\n', ' '))
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(PendingIntent.getActivity(c, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
                .setAutoCancel(true)
                .build());
    }
}
