using System.Text.Json;
using GAG.App.Models;

namespace GAG.App.Services;

/// <summary>Loads and saves project JSON files atomically.</summary>
public class ProjectService
{
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        WriteIndented = true,
        PropertyNameCaseInsensitive = true,
    };

    public async Task<ProjectSnapshot?> LoadAsync(string projectPath)
    {
        if (!File.Exists(projectPath)) return null;
        var json = await File.ReadAllTextAsync(projectPath);
        return JsonSerializer.Deserialize<ProjectSnapshot>(json, JsonOpts);
    }

    public async Task SaveAsync(string projectPath, ProjectSnapshot snapshot)
    {
        var dir = Path.GetDirectoryName(projectPath)!;
        Directory.CreateDirectory(dir);

        var tmp = projectPath + ".gag_tmp";
        var json = JsonSerializer.Serialize(snapshot, JsonOpts);
        await File.WriteAllTextAsync(tmp, json);
        File.Move(tmp, projectPath, overwrite: true);
    }

    /// <summary>
    /// Creates the standard folder layout under rootPath:
    ///   rootPath/Debug/Data/{projectName}.gag.json
    ///   rootPath/Debug/
    ///   rootPath/Release/
    /// Returns the project file path, plus debug and release paths.
    /// Writes an initial snapshot JSON only if the file does not already exist.
    /// </summary>
    public async Task<(string ProjectFile, string DebugPath, string ReleasePath)>
        InitProjectAsync(string rootPath, string projectName)
    {
        var debugPath   = Path.Combine(rootPath, "Debug");
        var dataPath    = Path.Combine(debugPath, "Data");
        var releasePath = Path.Combine(rootPath, "Release");
        var projectFile = Path.Combine(dataPath, $"{projectName}.gag.json");

        Directory.CreateDirectory(debugPath);
        Directory.CreateDirectory(dataPath);
        Directory.CreateDirectory(releasePath);

        if (!File.Exists(projectFile))
        {
            var initial = new ProjectSnapshot
            {
                DebugPath   = debugPath,
                ReleasePath = releasePath,
            };
            await SaveAsync(projectFile, initial);
        }

        return (projectFile, debugPath, releasePath);
    }
}
