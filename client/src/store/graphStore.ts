import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react';
import dagre from '@dagrejs/dagre';
import { type FileNodeData, type EventEdgeData, detectFileType } from '../types';

export type FileNode = Node<FileNodeData, 'fileNode'>;
export type EventEdge = Edge<EventEdgeData>;

const NODE_W = 260;
const NODE_H = 230;

export interface Notification {
  type: 'success' | 'error';
  message: string;
}

interface GraphStore {
  nodes: FileNode[];
  edges: EventEdge[];
  selectedNodeId: string | null;
  outputPath: string;
  notification: Notification | null;

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;

  addNode: (fileName: string) => void;
  updateNodeData: (id: string, data: Partial<FileNodeData>) => void;
  deleteNode: (id: string) => void;
  setSelectedNode: (id: string | null) => void;

  autoLayout: () => void;
  setOutputPath: (path: string) => void;
  setNotification: (n: Notification | null) => void;
}

export const useGraphStore = create<GraphStore>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  outputPath: '',
  notification: null,

  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) as FileNode[] }),

  onEdgesChange: (changes) =>
    set({ edges: applyEdgeChanges(changes, get().edges) as EventEdge[] }),

  onConnect: (connection) => {
    const eventName = window.prompt('Event name for this wire:', 'event');
    if (eventName === null) return; // user cancelled
    const edge: EventEdge = {
      ...connection,
      id: `e-${connection.source}-${connection.target}-${Date.now()}`,
      type: 'eventEdge',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#6b7280' },
      data: { eventName: eventName.trim() || 'event' },
    } as EventEdge;
    set({ edges: addEdge(edge, get().edges) as EventEdge[] });
  },

  addNode: (fileName: string) => {
    const id = `node-${Date.now()}`;
    const newNode: FileNode = {
      id,
      type: 'fileNode',
      position: { x: 100 + Math.random() * 300, y: 100 + Math.random() * 200 },
      data: {
        fileName,
        fileType: detectFileType(fileName),
        description: '',
        properties: [],
        emittedEvents: [],
        handledEvents: [],
        content: '',
      },
    };
    set({ nodes: [...get().nodes, newNode], selectedNodeId: id });
  },

  updateNodeData: (id, patch) =>
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...patch } } : n
      ),
    }),

  deleteNode: (id) =>
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
    }),

  setSelectedNode: (id) => set({ selectedNodeId: id }),

  autoLayout: () => {
    const { nodes, edges } = get();
    if (nodes.length === 0) return;

    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: 'LR', nodesep: 80, ranksep: 130 });

    nodes.forEach((n) => g.setNode(n.id, { width: NODE_W, height: NODE_H }));
    edges.forEach((e) => g.setEdge(e.source, e.target));

    dagre.layout(g);

    set({
      nodes: nodes.map((n) => {
        const pos = g.node(n.id);
        return { ...n, position: { x: pos.x - NODE_W / 2, y: pos.y - NODE_H / 2 } };
      }),
    });
  },

  setOutputPath: (path) => set({ outputPath: path }),
  setNotification: (n) => set({ notification: n }),
}));
