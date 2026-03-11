import { useGraphStore } from '../../store/graphStore';
import { detectFileType, type NodeProperty } from '../../types';

export default function NodeEditor() {
  const { nodes, selectedNodeId, updateNodeData, deleteNode, setSelectedNode } = useGraphStore();
  const node = nodes.find((n) => n.id === selectedNodeId);

  if (!node) return null;

  const { data } = node;

  const handleFileNameChange = (fileName: string) => {
    updateNodeData(node.id, { fileName, fileType: detectFileType(fileName) });
  };

  const handleAddProperty = () => {
    const key = window.prompt('Property name:');
    if (!key?.trim()) return;
    const value = window.prompt(`Value for "${key.trim()}":`) ?? '';
    updateNodeData(node.id, {
      properties: [...data.properties, { key: key.trim(), value }],
    });
  };

  const handleUpdateProperty = (index: number, field: keyof NodeProperty, val: string) => {
    updateNodeData(node.id, {
      properties: data.properties.map((p, i) => (i === index ? { ...p, [field]: val } : p)),
    });
  };

  const handleRemoveProperty = (index: number) => {
    updateNodeData(node.id, { properties: data.properties.filter((_, i) => i !== index) });
  };

  const handleAddEvent = (type: 'emittedEvents' | 'handledEvents') => {
    const label = type === 'emittedEvents' ? 'Event this file emits:' : 'Event this file handles:';
    const name = window.prompt(label);
    if (!name?.trim()) return;
    updateNodeData(node.id, { [type]: [...(data[type] as string[]), name.trim()] });
  };

  const handleRemoveEvent = (type: 'emittedEvents' | 'handledEvents', index: number) => {
    updateNodeData(node.id, { [type]: (data[type] as string[]).filter((_, i) => i !== index) });
  };

  return (
    <div className="w-80 h-full bg-gray-900 border-l border-gray-700 flex flex-col shadow-2xl">
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700 shrink-0">
        <h2 className="text-sm font-semibold text-white">Node Editor</h2>
        <button
          onClick={() => setSelectedNode(null)}
          className="text-gray-500 hover:text-white text-xl leading-none transition-colors"
          title="Close"
        >
          ×
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">

        {/* File Name */}
        <Section title="File Name">
          <input
            type="text"
            value={data.fileName}
            onChange={(e) => handleFileNameChange(e.target.value)}
            className="input w-full"
            placeholder="e.g. UserService.ts"
            spellCheck={false}
          />
          <p className="text-xs text-gray-600 mt-1">
            Extension auto-detects the file type and generator
          </p>
        </Section>

        {/* Description */}
        <Section title="Description">
          <textarea
            value={data.description}
            onChange={(e) => updateNodeData(node.id, { description: e.target.value })}
            className="input w-full resize-none"
            rows={3}
            placeholder="What does this file do?"
          />
        </Section>

        {/* Properties */}
        <Section title="Properties" action={<AddBtn onClick={handleAddProperty} />}>
          {data.properties.length === 0 ? (
            <Empty text="No properties. Click + Add to define key-value pairs." />
          ) : (
            <div className="space-y-1.5">
              {data.properties.map((p, i) => (
                <div key={i} className="flex gap-1 items-center">
                  <input
                    type="text"
                    value={p.key}
                    onChange={(e) => handleUpdateProperty(i, 'key', e.target.value)}
                    className="input flex-1 text-xs min-w-0"
                    placeholder="key"
                  />
                  <input
                    type="text"
                    value={p.value}
                    onChange={(e) => handleUpdateProperty(i, 'value', e.target.value)}
                    className="input flex-1 text-xs min-w-0"
                    placeholder="value"
                  />
                  <button
                    onClick={() => handleRemoveProperty(i)}
                    className="text-red-500 hover:text-red-300 px-1 text-sm shrink-0 transition-colors"
                    title="Remove"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Emitted Events */}
        <Section title="Emits Events" action={<AddBtn onClick={() => handleAddEvent('emittedEvents')} />}>
          <EventBadges
            events={data.emittedEvents}
            onRemove={(i) => handleRemoveEvent('emittedEvents', i)}
            color="emerald"
            prefix="↑"
            empty="No emitted events."
          />
        </Section>

        {/* Handled Events */}
        <Section title="Handles Events" action={<AddBtn onClick={() => handleAddEvent('handledEvents')} />}>
          <EventBadges
            events={data.handledEvents}
            onRemove={(i) => handleRemoveEvent('handledEvents', i)}
            color="sky"
            prefix="↓"
            empty="No handled events."
          />
        </Section>

        {/* Code Template */}
        <Section title="Code Template / Notes">
          <textarea
            value={data.content}
            onChange={(e) => updateNodeData(node.id, { content: e.target.value })}
            className="input w-full resize-none font-mono text-xs leading-relaxed"
            rows={10}
            placeholder={"Paste code snippets, templates, or implementation notes.\nIf filled, this content is prepended to the generated file."}
            spellCheck={false}
          />
        </Section>

      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-700 shrink-0">
        <button
          onClick={() => deleteNode(node.id)}
          className="btn-danger w-full py-1.5 text-sm"
        >
          Delete Node
        </button>
      </div>
    </div>
  );
}

/* ── helpers ────────────────────────────────────────────── */

function Section({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function AddBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-xs text-violet-400 hover:text-violet-200 transition-colors"
    >
      + Add
    </button>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-xs text-gray-600 italic">{text}</p>;
}

function EventBadges({
  events,
  onRemove,
  color,
  prefix,
  empty,
}: {
  events: string[];
  onRemove: (i: number) => void;
  color: 'emerald' | 'sky';
  prefix: string;
  empty: string;
}) {
  if (events.length === 0) return <Empty text={empty} />;
  const cls =
    color === 'emerald'
      ? 'bg-emerald-900/60 text-emerald-300 border-emerald-700/50'
      : 'bg-sky-900/60 text-sky-300 border-sky-700/50';
  return (
    <div className="flex flex-wrap gap-1.5">
      {events.map((ev, i) => (
        <span key={i} className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${cls}`}>
          {prefix} {ev}
          <button
            onClick={() => onRemove(i)}
            className="opacity-50 hover:opacity-100 ml-0.5 transition-opacity"
          >
            ×
          </button>
        </span>
      ))}
    </div>
  );
}
