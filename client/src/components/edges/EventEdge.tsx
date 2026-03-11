import { memo, useState, useCallback } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  useReactFlow,
  type EdgeProps,
} from '@xyflow/react';
import { type EventEdge } from '../../store/graphStore';

const EventEdgeComponent = memo(
  ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    selected,
    markerEnd,
  }: EdgeProps<EventEdge>) => {
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState(data?.eventName ?? 'event');
    const { setEdges } = useReactFlow();

    const [edgePath, labelX, labelY] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    });

    const commitEdit = useCallback(() => {
      setIsEditing(false);
      const value = draft.trim() || 'event';
      setEdges((edges) =>
        edges.map((e) =>
          e.id === id ? { ...e, data: { ...e.data, eventName: value } } : e
        )
      );
    }, [id, draft, setEdges]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') commitEdit();
        if (e.key === 'Escape') setIsEditing(false);
      },
      [commitEdit]
    );

    return (
      <>
        <BaseEdge
          id={id}
          path={edgePath}
          markerEnd={markerEnd}
          style={{
            stroke: selected ? '#a78bfa' : '#6b7280',
            strokeWidth: selected ? 2.5 : 1.5,
          }}
        />
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className="nodrag nopan"
            onDoubleClick={() => {
              setDraft(data?.eventName ?? 'event');
              setIsEditing(true);
            }}
          >
            {isEditing ? (
              <input
                autoFocus
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={handleKeyDown}
                className="text-xs bg-gray-900 text-white border border-violet-400 rounded-full px-2 py-0.5 outline-none min-w-[80px] text-center"
              />
            ) : (
              <span
                className={`
                  inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full cursor-pointer select-none
                  transition-colors
                  ${
                    selected
                      ? 'bg-violet-900 text-violet-200 border border-violet-500'
                      : 'bg-gray-900/90 text-gray-400 border border-gray-700'
                  }
                  hover:border-violet-500 hover:text-violet-200
                `}
                title="Double-click to rename event"
              >
                ⚡ {data?.eventName ?? 'event'}
              </span>
            )}
          </div>
        </EdgeLabelRenderer>
      </>
    );
  }
);

EventEdgeComponent.displayName = 'EventEdge';
export default EventEdgeComponent;
