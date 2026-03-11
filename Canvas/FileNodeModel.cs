using Blazor.Diagrams.Core.Models;
using Blazor.Diagrams.Core.Geometry;
using GAG.App.Models;

namespace GAG.App.Canvas;

/// <summary>
/// Diagram node that carries GAG FileNodeData.
/// The two ports are pre-attached: Left = IN, Right = OUT.
/// </summary>
public class FileNodeModel : NodeModel
{
    public FileNodeData Data { get; set; }

    public FileNodeModel(string id, FileNodeData data, Point? position = null)
        : base(id, position ?? Point.Zero)
    {
        Data = data;
        AddPort(PortAlignment.Left);   // IN
        AddPort(PortAlignment.Right);  // OUT
    }

    public PortModel InPort  => Ports[0];
    public PortModel OutPort => Ports[1];
}
