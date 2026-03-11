import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import chokidar, { type FSWatcher } from 'chokidar';
import { generateFile, type NodePayload, type EdgePayload } from './fileWriter';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

let watcher: FSWatcher | null = null;

interface GeneratePayload {
  nodes: NodePayload[];
  edges: EdgePayload[];
  outputPath: string;
}

io.on('connection', (socket) => {
  console.log(`[GAG] Client connected  — ${socket.id}`);

  socket.on('generate', async ({ nodes, edges, outputPath }: GeneratePayload) => {
    console.log(`[GAG] Generating ${nodes.length} file(s) → ${outputPath}`);

    try {
      const generated: string[] = [];

      for (const node of nodes) {
        const filePath = await generateFile(node, edges, outputPath);
        generated.push(filePath);
        console.log(`[GAG]   ✓  ${node.data.fileName}`);
      }

      socket.emit('generateSuccess', {
        message: `✓ Generated ${generated.length} file${generated.length !== 1 ? 's' : ''}.`,
        files: generated,
      });

      // ── Watch the output directory for external edits ──────
      if (watcher) {
        await watcher.close();
        watcher = null;
      }

      watcher = chokidar.watch(outputPath, {
        ignoreInitial: true,
        awaitWriteFinish: { stabilityThreshold: 400, pollInterval: 100 },
        // Ignore our own tmp files
        ignored: /\.gag_tmp$/,
      });

      watcher.on('change', (filePath) => {
        console.log(`[Watcher] Changed: ${filePath}`);
        socket.emit('fileChanged', { filePath });
      });

      watcher.on('add', (filePath) => {
        console.log(`[Watcher] Added:   ${filePath}`);
        socket.emit('fileAdded', { filePath });
      });

      watcher.on('unlink', (filePath) => {
        console.log(`[Watcher] Removed: ${filePath}`);
        socket.emit('fileRemoved', { filePath });
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[GAG] Error: ${message}`);
      socket.emit('generateError', { error: message });
    }
  });

  socket.on('disconnect', () => {
    console.log(`[GAG] Client disconnected — ${socket.id}`);
  });
});

const PORT = parseInt(process.env.PORT ?? '3001', 10);

httpServer.listen(PORT, () => {
  console.log(`[GAG] Server running on http://localhost:${PORT}`);
  console.log(`[GAG] Waiting for connections from http://localhost:5173`);
});
