namespace GAG.App.Models;

public enum FileType
{
    JavaScript, TypeScript, JSX, TSX,
    CSharp, PowerShell, Python, Shell,
    Json, Yaml, Text, Unknown
}

public class FileNodeData
{
    public string FileName { get; set; } = "NewFile.ts";
    public string Description { get; set; } = "";
    public List<NodeProperty> Properties { get; set; } = [];
    public List<string> EmittedEvents { get; set; } = [];
    public List<string> HandledEvents { get; set; } = [];
    public string Content { get; set; } = "";

    public FileType DetectFileType()
    {
        var ext = Path.GetExtension(FileName).TrimStart('.').ToLowerInvariant();
        return ext switch
        {
            "js"   => FileType.JavaScript,
            "ts"   => FileType.TypeScript,
            "jsx"  => FileType.JSX,
            "tsx"  => FileType.TSX,
            "cs"   => FileType.CSharp,
            "ps1"  => FileType.PowerShell,
            "py"   => FileType.Python,
            "sh"   => FileType.Shell,
            "json" => FileType.Json,
            "yaml" or "yml" => FileType.Yaml,
            "txt" or "md"   => FileType.Text,
            _      => FileType.Unknown,
        };
    }

    /// <summary>Returns a Tailwind-style CSS class for the node's accent colour.</summary>
    public string AccentClass() => DetectFileType() switch
    {
        FileType.JavaScript  => "gag-node-js",
        FileType.TypeScript  => "gag-node-ts",
        FileType.JSX         => "gag-node-jsx",
        FileType.TSX         => "gag-node-tsx",
        FileType.CSharp      => "gag-node-cs",
        FileType.PowerShell  => "gag-node-ps1",
        FileType.Python      => "gag-node-py",
        FileType.Shell       => "gag-node-sh",
        FileType.Json        => "gag-node-json",
        FileType.Yaml        => "gag-node-yaml",
        FileType.Text        => "gag-node-txt",
        _                    => "gag-node-unknown",
    };
}
