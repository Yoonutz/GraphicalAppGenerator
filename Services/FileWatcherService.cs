namespace GAG.App.Services;

/// <summary>
/// Wraps System.IO.FileSystemWatcher to watch the project JSON file for external changes.
/// Scoped service — one instance per circuit (browser tab).
/// </summary>
public sealed class FileWatcherService : IDisposable
{
    private FileSystemWatcher? _watcher;

    /// <summary>Raised when the project file is changed externally (debounced to 400 ms).</summary>
    public event Action? ProjectFileChanged;

    private System.Timers.Timer? _debounce;

    public void WatchProjectFile(string projectPath)
    {
        StopWatching();

        var dir  = Path.GetDirectoryName(projectPath)!;
        var file = Path.GetFileName(projectPath);

        if (!Directory.Exists(dir)) return;

        _watcher = new FileSystemWatcher(dir, file)
        {
            NotifyFilter = NotifyFilters.LastWrite | NotifyFilters.Size,
            EnableRaisingEvents = true,
        };
        _watcher.Changed += OnChanged;
    }

    public void StopWatching()
    {
        if (_watcher is not null)
        {
            _watcher.EnableRaisingEvents = false;
            _watcher.Changed -= OnChanged;
            _watcher.Dispose();
            _watcher = null;
        }
        _debounce?.Dispose();
        _debounce = null;
    }

    private void OnChanged(object sender, FileSystemEventArgs e)
    {
        // Debounce rapid back-to-back events (e.g. editor saving in two passes)
        _debounce?.Dispose();
        _debounce = new System.Timers.Timer(400) { AutoReset = false };
        _debounce.Elapsed += (_, _) => ProjectFileChanged?.Invoke();
        _debounce.Start();
    }

    public void Dispose()
    {
        StopWatching();
    }
}
