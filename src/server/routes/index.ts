import { Router, Request, Response } from 'express';
import path from 'path';

export function createIndexRouter(): Router {
  const router = Router();

  router.get('/', (req: Request, res: Response) => {
    // Serve the HTML page with transparent background for OBS
    res.sendFile(path.join(process.cwd(), 'index.html'));
  });

  // WebSocket reset endpoint
  router.post('/api/websocket/reset', (req: Request, res: Response) => {
    try {
      // Get the WebSocket handler instance
      const { getWebSocketHandler } = require('../websocket/handler');
      const wsHandler = getWebSocketHandler();
      
      if (wsHandler) {
        // Close all existing connections
        wsHandler.closeAllConnections();
        res.json({ 
          success: true, 
          message: 'WebSocket connections reset successfully',
          timestamp: new Date().toISOString()
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: 'WebSocket handler not available' 
        });
      }
    } catch (error) {
      console.error('Error resetting WebSocket connections:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to reset WebSocket connections' 
      });
    }
  });

  return router;
}
