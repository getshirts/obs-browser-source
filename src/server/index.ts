import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketHandler } from './websocket/handler';
import { createAlertsRouter } from './routes/alerts';
import { createIndexRouter } from './routes/index';

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('dist/client'));

// Initialize WebSocket handler
const wsHandler = new WebSocketHandler(server);

// Routes
app.use('/api', createAlertsRouter(wsHandler));
app.use('/', createIndexRouter());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    connectedClients: wsHandler.getConnectedClientsCount(),
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket available at ws://localhost:${PORT}/ws`);
  console.log(`📨 Alerts endpoint: POST http://localhost:${PORT}/api/alerts`);
  console.log(`🌐 Browser source: http://localhost:${PORT}/`);
});
