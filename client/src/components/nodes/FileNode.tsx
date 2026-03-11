import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { type FileNode, useGraphStore } from '../../store/graphStore';
import { type FileExtension } from '../../types';

interface TypeStyle {
  bg: string;
  border: string;
  headerBg: string;
  badge: string;
  label: string;
}

const TYPE_STYLES: Record<FileExtension, TypeStyle> = {
  js:      { bg: 'bg-amber-950',  border: 'border-amber-500',  headerBg: 'bg-amber-900/40',  badge: 'bg-amber-500 text-black',   label: 'JS'   },
  ts:      { bg: 'bg-blue-950',   border: 'border-blue-500',   headerBg: 'bg-blue-900/40',   badge: 'bg-blue-500 text-white',    label: 'TS'   },
  jsx:     { bg: 'bg-amber-950',  border: 'border-amber-400',  headerBg: 'bg-amber-900/40',  badge: 'bg-amber-400 text-black',   label: 'JSX'  },
  tsx:     { bg: 'bg-cyan-950',   border: 'border-cyan-400',   headerBg: 'bg-cyan-900/40',   badge: 'bg-cyan-400 text-black',    label: 'TSX'  },
  cs:      { bg: 'bg-purple-950', border: 'border-purple-500', headerBg: 'bg-purple-900/40', badge: 'bg-purple-500 text-white',  label: 'C#'   },
  ps1:     { bg: 'bg-indigo-950', border: 'border-indigo-400', headerBg: 'bg-indigo-900/40', badge: 'bg-indigo-400 text-white',  label: 'PS1'  },
  py:      { bg: 'bg-green-950',  border: 'border-green-500',  headerBg: 'bg-green-900/40',  badge: 'bg-green-500 text-white',   label: 'PY'   },
  sh:      { bg: 'bg-zinc-900',   border: 'border-zinc-500',   headerBg: 'bg-zinc-800/60',   badge: 'bg-zinc-500 text-white',    label: 'SH'   },
  json:    { bg: 'bg-orange-950', border: 'border-orange-400', headerBg: 'bg-orange-900/40', badge: 'bg-orange-400 text-black',  label: 'JSON' },
  yaml:    { bg: 'bg-rose-950',   border: 'border-rose-400',   headerBg: 'bg-rose-900/40',   badge: 'bg-rose-400 text-white',    label: 'YAML' },
  yml:     { bg: 'bg-rose-950',   border: 'border-rose-400',   headerBg: 'bg-rose-900/40',   badge: 'bg-rose-400 text-white',    label: 'YML'  },
  unknown: { bg: 'bg-gray-900',   border: 'border-gray-600',   headerBg: 'bg-gray-800/40',   badge: 'bg-gray-600 text-white',    label: '?'    },
};

const FileNodeComponent = memo(({ data, selected, id }: NodeProps<FileNode>) => {
  const setSelectedNode = useGraphStore((s) => s.setSelectedNode);
  const s = TYPE_STYLES[data.fileType] ?? TYPE_STYLES.unknown;

  return (
    <div
      className={`
        relative rounded-lg border-2 ${s.border} ${s.bg}
        min-w-[240px] text-white shadow-xl cursor-pointer select-none
        transition-shadow duration-150
        ${selected ? 'shadow-[0_0_0_2px_rgba(255,255,255,0.6)]' : ''}
      `}
      onClick={() => setSelectedNode(id)}
    >
      {/* IN handle */}
      <Handle
        type="target"
        position={Position.Left}
        id="in"
        className="!w-3.5 !h-3.5 !bg-gray-500 !border-2 !border-gray-700 hover:!bg-white !transition-colors"
      />

      {/* Card Header */}
      <div className={`flex items-center gap-2 px-3 py-2 ${s.headerBg} border-b ${s.border} rounded-t-lg`}>
        <span className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 ${s.badge}`}>
          {s.label}
        </span>
        <span className="text-sm font-semibold truncate text-white" title={data.fileName}>
          {data.fileName || 'Unnamed'}
        </span>
      </div>

      {/* Card Body */}
      <div className="px-3 py-2.5 space-y-2">
        {data.description && (
          <p className="text-xs text-gray-400 line-clamp-2 italic">{data.description}</p>
        )}

        {/* Emitted events */}
        {data.emittedEvents.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {data.emittedEvents.map((ev) => (
              <span
                key={ev}
                className="text-xs bg-emerald-900/60 text-emerald-300 border border-emerald-700/50 px-1.5 py-0.5 rounded-full"
              >
                ↑ {ev}
              </span>
            ))}
          </div>
        )}

        {/* Handled events */}
        {data.handledEvents.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {data.handledEvents.map((ev) => (
              <span
                key={ev}
                className="text-xs bg-sky-900/60 text-sky-300 border border-sky-700/50 px-1.5 py-0.5 rounded-full"
              >
                ↓ {ev}
              </span>
            ))}
          </div>
        )}

        {/* Properties */}
        {data.properties.length > 0 && (
          <div className="space-y-0.5 border-t border-gray-700/50 pt-1.5">
            {data.properties.slice(0, 4).map((p) => (
              <div key={p.key} className="flex gap-1 text-xs">
                <span className="text-gray-500 shrink-0 min-w-[50px] truncate">{p.key}:</span>
                <span className="text-gray-300 truncate">{p.value}</span>
              </div>
            ))}
            {data.properties.length > 4 && (
              <span className="text-xs text-gray-600">+{data.properties.length - 4} more</span>
            )}
          </div>
        )}

        {/* Empty state */}
        {!data.description && data.emittedEvents.length === 0 && data.handledEvents.length === 0 && data.properties.length === 0 && (
          <p className="text-xs text-gray-600 italic">Click to edit…</p>
        )}
      </div>

      {/* OUT handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="out"
        className="!w-3.5 !h-3.5 !bg-gray-500 !border-2 !border-gray-700 hover:!bg-white !transition-colors"
      />
    </div>
  );
});

FileNodeComponent.displayName = 'FileNode';
export default FileNodeComponent;
