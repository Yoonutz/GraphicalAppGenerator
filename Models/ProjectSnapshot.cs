using System.Text.Json.Serialization;
using GAG.App.Models;

namespace GAG.App.Models;

public class ProjectSnapshot
{
    [JsonPropertyName("version")]
    public string Version { get; set; } = "1";

    [JsonPropertyName("debugPath")]
    public string DebugPath { get; set; } = "";

    [JsonPropertyName("releasePath")]
    public string ReleasePath { get; set; } = "";

    [JsonPropertyName("lastReleased")]
    public string? LastReleased { get; set; }

    [JsonPropertyName("nodes")]
    public List<SnapshotNode> Nodes { get; set; } = [];

    [JsonPropertyName("edges")]
    public List<SnapshotEdge> Edges { get; set; } = [];
}

/// <summary>Serialisation-only flat representation of a node (matches the JSON schema).</summary>
public class SnapshotNode
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = "";

    [JsonPropertyName("position")]
    public SnapshotPosition Position { get; set; } = new();

    [JsonPropertyName("data")]
    public FileNodeData Data { get; set; } = new();
}

public class SnapshotPosition
{
    [JsonPropertyName("x")]
    public double X { get; set; }

    [JsonPropertyName("y")]
    public double Y { get; set; }
}

/// <summary>Serialisation-only flat representation of an edge.</summary>
public class SnapshotEdge
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = "";

    [JsonPropertyName("source")]
    public string Source { get; set; } = "";

    [JsonPropertyName("target")]
    public string Target { get; set; } = "";

    [JsonPropertyName("data")]
    public EventEdgeData Data { get; set; } = new();
}
