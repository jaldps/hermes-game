// Brawl Girls for Windows: one file. It holds the games, serves them to this computer only (localhost) and opens them in a window of their own.
using System; using System.Collections.Generic; using System.Diagnostics; using System.IO; using System.IO.Compression; using System.Net; using System.Reflection; using System.Text; using System.Threading; using System.Windows.Forms; using Microsoft.Win32;
[assembly: AssemblyTitle("Brawl Girls")] [assembly: AssemblyProduct("Brawl Girls")] [assembly: AssemblyVersion("1.0.0.0")]
static class Launcher {
  const string Name = "BrawlGirls"; const int Port = 47811;   // always the same address: saved games belong to it
  static ZipArchive zip; static readonly Dictionary<string, ZipArchiveEntry> files = new Dictionary<string, ZipArchiveEntry>(StringComparer.Ordinal);
  // Esc does what the back button does on the phone: closes what is open, then returns to the menu
  const string Keys = "<script>addEventListener('keydown',function(e){if(e.key!=='Escape'||e.defaultPrevented||e.repeat)return;if(window.__onBack&&window.__onBack())return;if(!/^\\/(index\\.html)?$/.test(location.pathname))location.href='/index.html';});</script>";

  [STAThread] static void Main(string[] args) {
    bool quiet = Array.IndexOf(args, "--serve") >= 0, first; var url = "http://localhost:" + Port + "/";
    using (var one = new Mutex(true, Name + "-pc", out first)) {
      if (!first) { Open(url); return; }   // already running: just another window
      zip = new ZipArchive(Assembly.GetExecutingAssembly().GetManifestResourceStream("web.zip"), ZipArchiveMode.Read); foreach (var e in zip.Entries) if (e.Name != "") files[e.FullName] = e;
      var http = new HttpListener(); http.Prefixes.Add(url);
      try { http.Start(); } catch (Exception x) { MessageBox.Show("No se pudo abrir el juego: otro programa usa el puerto " + Port + ".\n\n" + x.Message, "Brawl Girls"); return; }
      new Thread(delegate() { while (true) { HttpListenerContext c; try { c = http.GetContext(); } catch { return; } ThreadPool.QueueUserWorkItem(delegate { Serve(c); }); } }) { IsBackground = true }.Start();
      if (quiet) Thread.Sleep(Timeout.Infinite);
      var p = Open(url); if (p == null) { MessageBox.Show("El juego está abierto en tu navegador.\nCierra este mensaje cuando termines de jugar.", "Brawl Girls"); return; }
      p.WaitForExit(); http.Stop();
    }
  }

  static void Serve(HttpListenerContext c) {
    var r = c.Response; try {
      var path = Uri.UnescapeDataString(c.Request.Url.AbsolutePath).TrimStart('/'); if (path == "" || path.EndsWith("/")) path += "index.html"; ZipArchiveEntry e; byte[] b;
      if (!files.TryGetValue(path, out e)) { r.StatusCode = 404; r.Close(); return; }
      lock (zip) using (var s = e.Open()) using (var m = new MemoryStream((int)e.Length)) { s.CopyTo(m); b = m.ToArray(); }
      if (path.EndsWith(".html")) b = Encoding.UTF8.GetBytes(Encoding.UTF8.GetString(b).Replace("</head>", Keys + "</head>"));
      r.ContentType = Mime(path); r.AddHeader("Cache-Control", "no-cache"); r.ContentLength64 = b.Length; if (c.Request.HttpMethod != "HEAD") r.OutputStream.Write(b, 0, b.Length); r.Close();
    } catch { try { r.Abort(); } catch { } }
  }
  static string Mime(string p) {
    switch (Path.GetExtension(p).ToLowerInvariant()) { case ".html": return "text/html; charset=utf-8"; case ".js": case ".mjs": return "application/javascript; charset=utf-8"; case ".css": return "text/css; charset=utf-8"; case ".json": return "application/json; charset=utf-8"; case ".png": return "image/png"; case ".jpg": return "image/jpeg"; case ".webp": return "image/webp"; case ".svg": return "image/svg+xml"; case ".wasm": return "application/wasm"; case ".woff2": return "font/woff2"; case ".ogg": return "audio/ogg"; case ".mp3": return "audio/mpeg"; case ".wav": return "audio/wav"; case ".md": case ".txt": return "text/plain; charset=utf-8"; default: return "application/octet-stream"; }
  }

  static Process Open(string url) {
    foreach (var app in new[] { "msedge.exe", "chrome.exe" }) foreach (var root in new[] { Registry.CurrentUser, Registry.LocalMachine }) using (var k = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + app)) {
      var exe = k == null ? null : k.GetValue(null) as string; if (exe == null || !File.Exists(exe = exe.Trim('"'))) continue;
      var own = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), Name, Path.GetFileNameWithoutExtension(app));   // a profile of its own: saves stay apart from the user's browser, and the window ends the program
      return Process.Start(new ProcessStartInfo(exe, "--app=" + url + " --user-data-dir=\"" + own + "\" --no-first-run --no-default-browser-check --disable-background-mode --disable-extensions --autoplay-policy=no-user-gesture-required --window-size=1280,860") { UseShellExecute = false });
    }
    Process.Start(url); return null;
  }
}
