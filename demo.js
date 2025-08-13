#!/usr/bin/env node

/**
 * Demo script to test the GetShirts OBS Browser Source
 * 
 * This script sends sample alerts to the application to test the functionality.
 * Make sure the server is running on http://localhost:3001 before running this script.
 */

const http = require('http');

const sampleAlerts = [
  {
    event: 'purchase_alert',
    triggered_at: '2024-02-21 22:59:23',
    order_id: 12345,
    customer_handle: 'Hampe',
    customer_message: 'Geiler Merch!',
    items: [
      {
        product_id: 1245322346,
        sku: '232067-1122-002-L',
        product_name: 'T-Shirt Damen - Frühstückshelden Croissant Rodeo (schwarz)',
        product_url: 'https://getshirts.de/index.php?page=artikel&id=1245322346',
        motive_name: 'Croissant Rodeo',
        variant: {
          image_url: 'https://picsum.photos/400/400?random=1',
          size: 'M',
          color: 'Black',
          base_product_id: '1118'
        },
        qty: 1,
        price: 12.99,
        commission: 4.9
      }
    ]
  },
  {
    event: 'purchase_alert',
    triggered_at: '2024-02-21 23:15:45',
    order_id: 12346,
    customer_handle: 'Sarah',
    customer_message: 'Perfect for my morning routine!',
    items: [
      {
        product_id: 1245322347,
        sku: '232067-1122-003-XL',
        product_name: 'T-Shirt Herren - Frühstückshelden Croissant Rodeo (weiß)',
        product_url: 'https://getshirts.de/index.php?page=artikel&id=1245322347',
        motive_name: 'Croissant Rodeo',
        variant: {
          image_url: 'https://picsum.photos/400/400?random=2',
          size: 'XL',
          color: 'White',
          base_product_id: '1118'
        },
        qty: 2,
        price: 15.99,
        commission: 6.0
      }
    ]
  },
  {
    event: 'purchase_alert',
    triggered_at: '2024-02-21 23:30:12',
    order_id: 12347,
    customer_handle: 'Mike',
    items: [
      {
        product_id: 1245322348,
        sku: '232067-1123-001-S',
        product_name: 'Hoodie - Frühstückshelden Croissant Rodeo (grau)',
        product_url: 'https://getshirts.de/index.php?page=artikel&id=1245322348',
        motive_name: 'Croissant Rodeo',
        variant: {
          image_url: 'https://picsum.photos/400/400?random=3',
          size: 'S',
          color: 'Gray',
          base_product_id: '1119'
        },
        qty: 1,
        price: 29.99,
        commission: 12.0
      }
    ]
  }
];

function sendAlert(alert, index) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(alert);
    
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/alerts',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          console.log(`✅ Alert ${index + 1} sent successfully:`);
          console.log(`   Order ID: ${response.alert.orderId}`);
          console.log(`   Customer: ${response.alert.customerHandle}`);
          console.log(`   Connected clients: ${response.connectedClients}`);
          console.log('');
          resolve(response);
        } catch (error) {
          console.error(`❌ Failed to parse response for alert ${index + 1}:`, error);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      console.error(`❌ Failed to send alert ${index + 1}:`, error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

async function runDemo() {
  console.log('🚀 GetShirts OBS Browser Source Demo');
  console.log('=====================================');
  console.log('');
  console.log('Make sure the server is running on http://localhost:3001');
  console.log('Open http://localhost:3001 in your browser to see the alerts');
  console.log('');
  
  // Wait a moment for the user to read the instructions
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  for (let i = 0; i < sampleAlerts.length; i++) {
    try {
      await sendAlert(sampleAlerts[i], i);
      
      // Wait between alerts to see them appear one by one
      if (i < sampleAlerts.length - 1) {
        console.log('⏳ Waiting 3 seconds before sending next alert...');
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    } catch (error) {
      console.error(`Failed to send alert ${i + 1}:`, error);
    }
  }
  
  console.log('🎉 Demo completed!');
  console.log('');
  console.log('You should have seen 3 alerts appear in your browser:');
  console.log('1. Hampe\'s T-Shirt order with a customer message');
  console.log('2. Sarah\'s T-Shirt order (2 items) with a customer message');
  console.log('3. Mike\'s Hoodie order without a customer message');
  console.log('');
  console.log('Each alert should have appeared with a random delay (1-5 seconds)');
  console.log('and animated from the bottom-right to the center of the screen.');
}

// Check if server is running before starting demo
function checkServer() {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3001,
      path: '/health',
      method: 'GET'
    }, (res) => {
      resolve(res.statusCode === 200);
    });
    
    req.on('error', () => {
      resolve(false);
    });
    
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
    
    req.end();
  });
}

async function main() {
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.error('❌ Server is not running on http://localhost:3001');
    console.log('');
    console.log('Please start the server first:');
    console.log('  npm run dev');
    console.log('');
    console.log('Or in production:');
    console.log('  npm run build');
    console.log('  npm start');
    process.exit(1);
  }
  
  await runDemo();
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { sendAlert, sampleAlerts };
