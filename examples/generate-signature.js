#!/usr/bin/env node

/**
 * Example script to generate HMAC signatures for testing the alerts endpoint
 * 
 * Usage:
 *   node examples/generate-signature.js
 *   GETSHIRTS_API_SECRET=your-secret node examples/generate-signature.js
 */

import crypto from 'crypto';

// Example payload matching the expected alert schema
const examplePayload = {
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

function generateSignature(payload, apiSecret) {
  return crypto
    .createHmac('sha256', apiSecret)
    .update(JSON.stringify(payload))
    .digest('hex');
}

function main() {
  const apiSecret = process.env.GETSHIRTS_API_SECRET || 'test-api-secret-123';
  
  console.log('🔐 HMAC Signature Generator');
  console.log('==========================\n');
  
  console.log('API Secret:', apiSecret);
  console.log('Payload:', JSON.stringify(examplePayload, null, 2));
  
  const signature = generateSignature(examplePayload, apiSecret);
  
  console.log('\n📝 Generated Signature:');
  console.log(signature);
  
  console.log('\n🚀 cURL Command:');
  console.log(`curl -X POST http://localhost:3001/api/alerts \\`);
  console.log(`  -H "Content-Type: application/json" \\`);
  console.log(`  -H "x-hmac-signature: ${signature}" \\`);
  console.log(`  -d '${JSON.stringify(examplePayload)}'`);
  
  console.log('\n🔍 Verification:');
  console.log('You can verify this signature using the PHP hash_hmac function:');
  console.log(`hash_hmac('sha256', json_encode(${JSON.stringify(examplePayload)}), '${apiSecret}')`);
  
  console.log('\n✅ Expected result:', signature);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
