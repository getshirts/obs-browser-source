import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createAlertsRouter } from '../../src/server/routes/alerts';
import { WebSocketHandler } from '../../src/server/websocket/handler';
import { createServer } from 'http';
import { getHmacSignature } from '../../src/server/utils/hmac';

describe('Alerts Endpoint Integration Tests', () => {
  let app: express.Application;
  let server: any;
  let wsHandler: WebSocketHandler;

  beforeAll(() => {
    // Set up test environment
    process.env.GETSHIRTS_API_SECRET = 'test-api-secret-123';
    
    app = express();
    server = createServer(app);
    wsHandler = new WebSocketHandler(server);
    
    app.use(express.json());
    app.use('/api', createAlertsRouter(wsHandler));
  });

  afterAll(() => {
    server.close();
    delete process.env.GETSHIRTS_API_SECRET;
  });

  const validAlertPayload = {
    event: 'purchase_alert',
    triggered_at: '2024-02-21 22:59:23',
    order_id: 12345,
    customer_handle: '@testuser',
    customer_message: 'Test message',
    items: [
      {
        product_id: 1245322346,
        sku: '232067-1122-002-L',
        product_name: 'T-Shirt Damen - Frühstückshelden Croissant Rodeo (schwarz)',
        product_url: 'https://getshirts.de/index.php?page=artikel&id=1245322346',
        motive_name: 'Croissant Rodeo',
        variant: {
          image_url: 'https://cdn.getshirts.de/data/artikel/1245320000/1245322346-1122-002-400.webp',
          size: 'M',
          color: 'Black',
          base_product_id: '1118',
        },
        qty: 1,
        price: 12.99,
        commission: 4.9,
      },
    ],
  };

  describe('POST /api/alerts', () => {
    it('should accept request with valid HMAC signature', async () => {
      const signature = getHmacSignature(validAlertPayload, 'test-api-secret-123');
      
      const response = await request(app)
        .post('/api/alerts')
        .set('Content-Type', 'application/json')
        .set('x-hmac-signature', signature)
        .send(validAlertPayload);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Alert received and broadcast successfully');
      expect(response.body.alert).toBeDefined();
      expect(response.body.alert.orderId).toBe(12345);
    });

    it('should reject request without HMAC signature header', async () => {
      const response = await request(app)
        .post('/api/alerts')
        .set('Content-Type', 'application/json')
        .send(validAlertPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Missing signature header');
    });

    it('should reject request with invalid HMAC signature', async () => {
      const response = await request(app)
        .post('/api/alerts')
        .set('Content-Type', 'application/json')
        .set('x-hmac-signature', 'invalid-signature')
        .send(validAlertPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid signature');
    });

    it('should reject request with signature generated with wrong secret', async () => {
      const signature = getHmacSignature(validAlertPayload, 'wrong-secret');
      
      const response = await request(app)
        .post('/api/alerts')
        .set('Content-Type', 'application/json')
        .set('x-hmac-signature', signature)
        .send(validAlertPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid signature');
    });

    it('should reject request with modified payload', async () => {
      const signature = getHmacSignature(validAlertPayload, 'test-api-secret-123');
      const modifiedPayload = { ...validAlertPayload, order_id: '67890' };
      
      const response = await request(app)
        .post('/api/alerts')
        .set('Content-Type', 'application/json')
        .set('x-hmac-signature', signature)
        .send(modifiedPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid signature');
    });

    it('should handle malformed signature gracefully', async () => {
      const response = await request(app)
        .post('/api/alerts')
        .set('Content-Type', 'application/json')
        .set('x-hmac-signature', 'not-a-hex-string')
        .send(validAlertPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid signature');
    });

    it('should still validate alert data after signature verification', async () => {
      const invalidPayload = {
        // Missing required fields
        event: 'purchase_alert',
        triggered_at: '2024-02-21 22:59:23',
        order_id: 12345,
        // customer_handle is missing
        items: [], // Empty items array
      };
      
      const signature = getHmacSignature(invalidPayload, 'test-api-secret-123');
      
      const response = await request(app)
        .post('/api/alerts')
        .set('Content-Type', 'application/json')
        .set('x-hmac-signature', signature)
        .send(invalidPayload);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid alert data');
    });
  });

  describe('Environment Variable Handling', () => {
    it('should return 500 when GETSHIRTS_API_SECRET is not set', async () => {
      // Temporarily remove the environment variable
      const originalSecret = process.env.GETSHIRTS_API_SECRET;
      delete process.env.GETSHIRTS_API_SECRET;
      
      const signature = getHmacSignature(validAlertPayload, 'test-api-secret-123');
      
      const response = await request(app)
        .post('/api/alerts')
        .set('Content-Type', 'application/json')
        .set('x-hmac-signature', signature)
        .send(validAlertPayload);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Server configuration error');
      
      // Restore the environment variable
      process.env.GETSHIRTS_API_SECRET = originalSecret;
    });
  });
});
