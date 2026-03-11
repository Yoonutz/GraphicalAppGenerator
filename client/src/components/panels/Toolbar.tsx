import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useGraphStore } from '../../store/graphStore';

// Socket is created once at module level — no reconnection loops
const socket: Socket = io('http://localhost:3001');

export default function Toolbar() {
  const { addNode, autoLayout, nodes, edges, outputPath, setOutputPath, setNotification } =
    useGraphStore();

  const [connected, setConnected] = useState(socket.connected);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onSuccess = ({ message }: { message: string }) => {
      setNotification({ type: 'success', message });
      setGenerating(false);
    };
    const onError = ({ error }: { error: string }) => {
      setNotification({ type: 'error', message: `Generation failed: ${error}` });
      setGenerating(false);
    };
    const onFileChanged = ({ filePath }: { filePath: string }) => {
      const name = filePath.replace(/\\/g, '/').split('/').pop() ?? filePath;
      setNotification({ type: 'success', message: `↺ External change: ${name}` });
    };
    const onFileAdded = ({ filePath }: { filePath: string }) => {
      const name = filePath.replace(/\\/g, '/').split('/').pop() ?? filePath;
      setNotification({ type: 'success', message: `+ New file detected: ${name}` });
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('generateSuccess', onSuccess);
    socket.on('generateError', onError);
    socket.on('fileChanged', onFileChanged);
    socket.on('fileAdded', onFileAdded);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('generateSuccess', onSuccess);
      socket.off('generateError', onError);
      socket.off('fileChanged', onFileChanged);
      socket.off('fileAdded', onFileAdded);
    };
  }, [setNotification]);

  const handleAddNode = () => {
    const name = window.prompt('File name (e.g. UserService.ts, Deploy.ps1, main.py):');
    if (name?.trim()) addNode(name.trim());
  };

  const handleGenerate = () => {
    if (!outputPath.trim()) {
      alert('Please enter an output path before generating.');
      return;
    }
    if (nodes.length === 0) {
      alert('No nodes to generate. Add some cards first.');
      return;
    }
    setGenerating(true);
    socket.emit('generate', {
      nodes: nodes.map((n) => ({ id: n.id, data: n.data })),
      edges: edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        data: e.data,
      })),
      outputPath: outputPath.trim(),
    });
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border-b border-gray-700 shadow-md shrink-0">
      {/* Brand */}
      <span className="text-xs font-black text-violet-400 tracking-widest mr-1 shrink-0">GAG</span>

      <div className="w-px h-5 bg-gray-700 mx-0.5" />

      {/* Add Node */}
      <button onClick={handleAddNode} className="btn-primary text-xs px-3 py-1.5 shrink-0">
        + Add Node
      </button>

      {/* Auto Layout */}
      <button onClick={autoLayout} className="btn-secondary text-xs px-3 py-1.5 shrink-0">
        ⊞ Auto Layout
      </button>

      <div className="w-px h-5 bg-gray-700 mx-0.5 shrink-0" />

      {/* Output path */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <label className="text-xs text-gray-400 shrink-0">Output:</label>
        <input
          type="text"
          value={outputPath}
          onChange={(e) => setOutputPath(e.target.value)}
          placeholder="C:\Projects\MyApp\src  or  /home/user/project/src"
          className="input text-xs flex-1 min-w-0"
          spellCheck={false}
        />
      </div>

      {/* Generate */}
      <button
        onClick={handleGenerate}
        disabled={generating || !connected}
        className="btn-success text-xs px-3 py-1.5 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
        title={!connected ? 'Server offline — run: cd server && npm run dev' : ''}
      >
        {generating ? '⏳ Generating…' : '⚙ Generate Files'}
      </button>

      {/* Server status */}
      <div className="flex items-center gap-1.5 shrink-0 ml-1">
        <span
          className={`w-2 h-2 rounded-full transition-colors ${
            connected ? 'bg-green-400' : 'bg-red-500 animate-pulse'
          }`}
        />
        <span className="text-xs text-gray-500">{connected ? 'Server' : 'Offline'}</span>
      </div>

      {/* Node count */}
      <span className="text-xs text-gray-600 shrink-0 ml-1">
        {nodes.length} node{nodes.length !== 1 ? 's' : ''}
      </span>
    </div>
  );
}
