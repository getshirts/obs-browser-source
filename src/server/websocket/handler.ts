import { WebSocket, WebSocketServer } from 'ws';
import { PurchaseAlert, WebSocketMessage } from '../../shared/types';

let wsHandlerInstance: WebSocketHandler | null = null;

export class WebSocketHandler {
  private wss: WebSocketServer;
  private clients: Set<WebSocket> = new Set();

  constructor(server: any) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.setupWebSocketServer();
    wsHandlerInstance = this;
  }

  private setupWebSocketServer(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      console.log('New WebSocket connection established');
      this.clients.add(ws);

      // Send initial ping to establish connection
      this.sendMessage(ws, { type: 'ping' });

      ws.on('message', (message: string) => {
        try {
          const parsedMessage: WebSocketMessage = JSON.parse(message);
          if (parsedMessage.type === 'pong') {
            console.log('Received pong from client');
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        console.log('WebSocket connection closed');
        this.clients.delete(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });
    });

    console.log('WebSocket server started on /ws');
  }

  private sendMessage(ws: WebSocket, message: WebSocketMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  public broadcastAlert(alert: PurchaseAlert): void {
    const message: WebSocketMessage = {
      type: 'alert',
      data: alert,
    };

    console.log(`Broadcasting alert to ${this.clients.size} connected clients`);
    
    this.clients.forEach((client) => {
      this.sendMessage(client, message);
    });
  }

  public closeAllConnections(): void {
    console.log(`Closing ${this.clients.size} WebSocket connections`);
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.close(1000, 'Server reset');
      }
    });
    this.clients.clear();
  }

  public getConnectedClientsCount(): number {
    return this.clients.size;
  }
}

// Export function to get the WebSocket handler instance
export function getWebSocketHandler(): WebSocketHandler | null {
  return wsHandlerInstance;
}
