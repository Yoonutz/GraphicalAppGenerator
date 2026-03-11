import { useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import Canvas from './components/Canvas';
import Toolbar from './components/panels/Toolbar';
import NodeEditor from './components/panels/NodeEditor';
import { useGraphStore } from './store/graphStore';

function Toast() {
  const { notification, setNotification } = useGraphStore();

  useEffect(() => {
    if (!notification) return;
    const t = setTimeout(() => setNotification(null), 4500);
    return () => clearTimeout(t);
  }, [notification, setNotification]);

  if (!notification) return null;

  return (
    <div
      className={`
        fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-lg shadow-xl text-sm
        border transition-all
        ${
          notification.type === 'success'
            ? 'bg-gray-900 text-emerald-300 border-emerald-700'
            : 'bg-gray-900 text-red-300 border-red-700'
        }
      `}
    >
      {notification.message}
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <div className="flex flex-col h-screen bg-gray-950 text-white overflow-hidden">
        <Toolbar />
        <div className="flex flex-1 overflow-hidden min-h-0">
          <Canvas />
          <NodeEditor />
        </div>
        <Toast />
      </div>
    </ReactFlowProvider>
  );
}
