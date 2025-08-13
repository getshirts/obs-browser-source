import { Router, Request, Response } from 'express';
import { validateAlert } from '../types/alert';
import { WebSocketHandler } from '../websocket/handler';
import { PurchaseAlert } from '../../shared/types';
import { verifyHmacSignature } from '../utils/hmac';

export function createAlertsRouter(wsHandler: WebSocketHandler): Router {
  const router = Router();

  router.post('/alerts', async (req: Request, res: Response) => {
    try {
      console.log('Received alert request:', JSON.stringify(req.body, null, 2));

      // Get API secret from environment variable
      const apiSecret = process.env.GETSHIRTS_API_SECRET;
      if (!apiSecret) {
        console.error('GETSHIRTS_API_SECRET environment variable is not set');
        return res.status(500).json({
          success: false,
          error: 'Server configuration error',
        });
      }

      // Extract signature from header
      const signature = req.headers['x-hmac-signature'] as string;
      if (!signature) {
        console.error('Missing x-hmac-signature header');
        return res.status(401).json({
          success: false,
          error: 'Missing signature header',
        });
      }

      // Verify HMAC signature
      const isValidSignature = verifyHmacSignature(req.body, signature, apiSecret);
      if (!isValidSignature) {
        console.error('Invalid HMAC signature');
        return res.status(401).json({
          success: false,
          error: 'Invalid signature',
        });
      }

      console.log('HMAC signature verified successfully');

      // Validate the incoming alert data
      const validatedAlert: PurchaseAlert = validateAlert(req.body);

      // Broadcast the alert to all connected WebSocket clients
      wsHandler.broadcastAlert(validatedAlert);

      // Return success response
      res.status(200).json({
        success: true,
        message: 'Alert received and broadcast successfully',
        connectedClients: wsHandler.getConnectedClientsCount(),
        alert: {
          orderId: validatedAlert.order_id,
          customerHandle: validatedAlert.customer_handle,
          itemCount: validatedAlert.items.length,
        },
      });
    } catch (error) {
      console.error('Error processing alert:', error);
      
      if (error instanceof Error) {
        res.status(400).json({
          success: false,
          error: 'Invalid alert data',
          details: error.message,
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Internal server error',
        });
      }
    }
  });

  return router;
}
