import { useCallback } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ConnectionLineType,
  type NodeTypes,
  type EdgeTypes,
} from '@xyflow/react';
import { useGraphStore, type FileNode } from '../store/graphStore';
import FileNodeComponent from './nodes/FileNode';
import EventEdgeComponent from './edges/EventEdge';

const nodeTypes: NodeTypes = {
  fileNode: FileNodeComponent,
};

const edgeTypes: EdgeTypes = {
  eventEdge: EventEdgeComponent,
};

const nodeColor = (node: FileNode) => {
  const colors: Record<string, string> = {
    js: '#f59e0b', ts: '#3b82f6', jsx: '#fbbf24', tsx: '#22d3ee',
    cs: '#9333ea', ps1: '#818cf8', py: '#22c55e', sh: '#71717a',
    json: '#f97316', yaml: '#f43f5e', yml: '#f43f5e', unknown: '#6b7280',
  };
  return colors[(node.data as { fileType: string }).fileType] ?? '#6b7280';
};

export default function Canvas() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, setSelectedNode } =
    useGraphStore();

  const handlePaneClick = useCallback(() => setSelectedNode(null), [setSelectedNode]);

  return (
    <div className="flex-1 h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionLineType={ConnectionLineType.Bezier}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.08}
        maxZoom={4}
        deleteKeyCode="Delete"
        multiSelectionKeyCode="Shift"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#374151"
        />
        <Controls
          className="[&>button]:!bg-gray-800 [&>button]:!border-gray-700 [&>button]:!text-gray-300 [&>button:hover]:!bg-gray-700"
        />
        <MiniMap
          nodeColor={nodeColor}
          className="!bg-gray-900 !border !border-gray-700 !rounded-lg"
          maskColor="rgba(0,0,0,0.5)"
        />
      </ReactFlow>
    </div>
  );
}
