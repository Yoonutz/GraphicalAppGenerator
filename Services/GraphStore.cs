using Blazor.Diagrams.Core.Models;
using GAG.App.Models;

namespace GAG.App.Services;

/// <summary>
/// Central state for one browser-tab session (scoped).
/// Equivalent to the React Zustand graphStore.
/// </summary>
public class GraphStore
{
    // ── State ────────────────────────────────────────────────────────────────

    public string ProjectPath  { get; private set; } = "";
    public string DebugPath    { get; private set; } = "";
    public string ReleasePath  { get; private set; } = "";
    public string ProjectName  => string.IsNullOrEmpty(ProjectPath) ? "" :
        Path.GetFileNameWithoutExtension(ProjectPath).Replace(".gag", "");

    public bool HasProject => !string.IsNullOrEmpty(ProjectPath);

    public (string Message, bool IsError)? Notification { get; private set; }

    // ── Change notification ──────────────────────────────────────────────────

    /// <summary>Raised whenever any state mutates — components should call StateHasChanged().</summary>
    public event Action? OnChange;

    // ── Mutations ────────────────────────────────────────────────────────────

    public void SetProjectPath(string path)
    {
        ProjectPath = path;
        if (!string.IsNullOrEmpty(path))
            PersistLastPath(path);
        Notify();
    }

    public void SetDebugPath(string path)   { DebugPath   = path; Notify(); }
    public void SetReleasePath(string path) { ReleasePath = path; Notify(); }

    public void SetNotification(string message, bool isError = false)
    {
        Notification = (message, isError);
        Notify();
    }

    public void ClearNotification() { Notification = null; Notify(); }

    // ── last-project persistence (localStorage equivalent via in-memory for server-side) ──
    // We persist to a small JSON sidecar file next to the app.

    private static readonly string LastPathFile =
        Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "GAG", "lastProject.txt");

    public static string? GetLastProjectPath()
    {
        try { return File.Exists(LastPathFile) ? File.ReadAllText(LastPathFile).Trim() : null; }
        catch { return null; }
    }

    private static void PersistLastPath(string path)
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(LastPathFile)!);
            File.WriteAllText(LastPathFile, path);
        }
        catch { /* best-effort */ }
    }

    private void Notify() => OnChange?.Invoke();
}
