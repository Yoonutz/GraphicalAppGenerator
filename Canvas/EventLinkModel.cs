using Blazor.Diagrams.Core.Models;
using GAG.App.Models;

namespace GAG.App.Canvas;

/// <summary>
/// Diagram link that carries a GAG EventEdgeData label.
/// </summary>
public class EventLinkModel : LinkModel
{
    public EventEdgeData Data { get; set; }

    public EventLinkModel(string id, PortModel source, PortModel target, EventEdgeData? data = null)
        : base(id, source, target)
    {
        Data = data ?? new EventEdgeData();
    }
}
