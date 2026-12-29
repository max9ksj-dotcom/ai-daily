using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("나만의 데일리")]
[assembly: AssemblyProduct("나만의 데일리")]
[assembly: AssemblyDescription("매일 아침 7시, 용어 10개와 어제의 AI 이슈")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

/// 앱 창. 내용은 사이트에서 받아 오므로 앱을 다시 설치하지 않아도 매일 새로워집니다.
sealed class DailyForm : Form
{
    const string Home = "https://max9ksj-dotcom.github.io/ai-daily/";
    static readonly Color Paper = Color.FromArgb(255, 250, 241), Ink = Color.FromArgb(26, 20, 16), Orange = Color.FromArgb(238, 122, 6);
    readonly WebView2 web = new WebView2();
    readonly Panel offline = new Panel();

    DailyForm()
    {
        Text = "나만의 데일리";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Paper;
        AutoScaleMode = AutoScaleMode.Dpi;
        AutoScaleDimensions = new SizeF(96, 96);
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(820, 860);
        MinimumSize = new Size(360, 480);
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = Paper;
        BuildOffline();
        Controls.Add(offline);
        Controls.Add(web);
        Load += async (s, e) =>
        {
            Rectangle area = Screen.FromControl(this).WorkingArea;
            if (Height > area.Height) { Height = area.Height; Top = area.Top; }
            try
            {
                string data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "MyDaily");
                CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, data, null);
                await web.EnsureCoreWebView2Async(env);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                MessageBox.Show("앱을 여는 데 필요한 Microsoft Edge WebView2가 없어요. 대신 브라우저로 열게요.", Text);
                Outside(Home);
                Close();
                return;
            }
            CoreWebView2 core = web.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.UserAgent += " DailyApp/1.0";
            // 기사 원문은 평소 쓰는 브라우저로 엽니다.
            core.NewWindowRequested += (o, a) => { a.Handled = true; Outside(a.Uri); };
            core.NavigationStarting += (o, a) => { if (!a.Uri.StartsWith(Home, StringComparison.Ordinal)) { a.Cancel = true; Outside(a.Uri); } };
            core.NavigationCompleted += (o, a) => { if (a.IsSuccess) offline.Hide(); else if (a.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled) { offline.Show(); offline.BringToFront(); } };
            core.Navigate(Home);
        };
    }

    void BuildOffline()
    {
        offline.Dock = DockStyle.Fill;
        offline.Visible = false;
        Label text = new Label { Text = "인터넷에 연결되지 않았어요.\n연결한 뒤 다시 시도해 주세요.", Font = new Font("Malgun Gothic", 13f), ForeColor = Ink, AutoSize = true, TextAlign = ContentAlignment.MiddleCenter, Anchor = AnchorStyles.None };
        Button again = new Button { Text = "다시 시도", Font = new Font("Malgun Gothic", 12f, FontStyle.Bold), BackColor = Orange, ForeColor = Ink, FlatStyle = FlatStyle.Flat, Size = new Size(180, 48), Anchor = AnchorStyles.None, Margin = new Padding(0, 20, 0, 0) };
        again.Click += (s, e) => web.CoreWebView2.Navigate(Home);
        TableLayoutPanel box = new TableLayoutPanel { Dock = DockStyle.Fill, RowCount = 4, ColumnCount = 1 };
        box.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
        box.RowStyles.Add(new RowStyle(SizeType.Percent, 50));
        box.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        box.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        box.RowStyles.Add(new RowStyle(SizeType.Percent, 50));
        box.Controls.Add(text, 0, 1);
        box.Controls.Add(again, 0, 2);
        offline.Controls.Add(box);
    }

    static void Outside(string url)
    {
        Uri u;
        if (!Uri.TryCreate(url, UriKind.Absolute, out u) || (u.Scheme != "https" && u.Scheme != "http")) return;
        try { Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true }); } catch (Exception) { }
    }

    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindow(string cls, string title);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int how);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);

    [STAThread]
    static void Main()
    {
        bool first;
        using (Mutex one = new Mutex(true, "MyDaily.App", out first))
        {
            if (!first)
            {
                IntPtr h = FindWindow(null, "나만의 데일리");
                if (h != IntPtr.Zero) { if (IsIconic(h)) ShowWindow(h, 9); SetForegroundWindow(h); }
                return;
            }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new DailyForm());
        }
    }
}
