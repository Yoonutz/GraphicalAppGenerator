using System.Diagnostics;

namespace GAG.App.Services;

/// <summary>
/// Runs PowerShell dialogs server-side (Blazor Server / Windows only).
/// </summary>
public class FolderPickerService
{
    public async Task<string?> PickFolderAsync()
    {
        const string script = """
            Add-Type -AssemblyName System.Windows.Forms
            $d = New-Object System.Windows.Forms.FolderBrowserDialog
            $d.Description = 'Select a root folder for your GAG project'
            $d.ShowNewFolderButton = $true
            if ($d.ShowDialog() -eq 'OK') { Write-Output $d.SelectedPath }
            """;
        return await RunPsAsync(script);
    }

    public async Task<string?> PickFileAsync()
    {
        const string script = """
            Add-Type -AssemblyName System.Windows.Forms
            $d = New-Object System.Windows.Forms.OpenFileDialog
            $d.Title = 'Open GAG Project'
            $d.Filter = 'GAG project files (*.gag.json)|*.gag.json|All files (*.*)|*.*'
            $d.Multiselect = $false
            if ($d.ShowDialog() -eq 'OK') { Write-Output $d.FileName }
            """;
        return await RunPsAsync(script);
    }

    public static void OpenFolderInExplorer(string path)
    {
        if (!Directory.Exists(path)) return;
        Process.Start(new ProcessStartInfo("explorer.exe", $"\"{path}\"") { UseShellExecute = true });
    }

    private static async Task<string?> RunPsAsync(string script)
    {
        var tmp = Path.Combine(Path.GetTempPath(), $"gag_{Guid.NewGuid():N}.ps1");
        try
        {
            await File.WriteAllTextAsync(tmp, script);
            var psi = new ProcessStartInfo
            {
                FileName = "powershell.exe",
                Arguments = $"-NoProfile -ExecutionPolicy Bypass -File \"{tmp}\"",
                RedirectStandardOutput = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            };
            using var proc = Process.Start(psi)!;
            var output = await proc.StandardOutput.ReadToEndAsync();
            await proc.WaitForExitAsync();
            return string.IsNullOrWhiteSpace(output) ? null : output.Trim();
        }
        finally
        {
            try { File.Delete(tmp); } catch { /* best-effort */ }
        }
    }
}
