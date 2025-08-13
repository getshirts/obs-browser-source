# GetShirts OBS Browser Source

A real-time sales alert browser source for OBS (Open Broadcaster Software) that displays pop-up notifications when sales are made on print-on-demand platforms.

## Features

- 🚀 **Real-time Alerts**: WebSocket-based real-time notifications
- 🎨 **Beautiful UI**: Modern, animated pop-up notifications with product images and customer messages
- 🔧 **Self-hosted**: Open-source solution for partners to customize and deploy
- 📱 **OBS Ready**: Transparent background perfect for OBS browser sources
- ⚡ **Lightweight**: Fast, responsive React application
- 🛡️ **Type Safe**: Full TypeScript support with validation
- 🧪 **Tested**: Comprehensive test coverage

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd getshirts-browser-source
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3001`
- Frontend development server on `http://localhost:3000`
- WebSocket server on `ws://localhost:3001/ws`

### Building for Production

```bash
npm run build
npm start
```

## Usage

### OBS Setup

1. In OBS, add a **Browser Source**
2. Set the URL to your deployed application (e.g., `http://localhost:3001`)
3. Set width and height as needed (e.g., 1920x1080)
4. Enable **Shutdown source when not visible** for better performance

### API Endpoints

#### POST /api/alerts
Receives purchase alerts and broadcasts them to connected clients.

**⚠️ Security Note**: This endpoint requires HMAC signature verification. See the [HMAC Signature Documentation](docs/HMAC_SIGNATURE.md) for details.

**Required Headers:**
- `Content-Type: application/json`
- `x-hmac-signature: <hex_signature>` - HMAC-SHA256 signature of the request body

**Request Body:**
```json
{
  "event": "purchase_alert",
  "triggered_at": "2024-02-21 22:59:23",
  "order_id": 12345,
  "customer_handle": "Hampe",
  "customer_message": "Geiler Merch!",
  "items": [
    {
      "product_id": 1245322346,
      "sku": "232067-1122-002-L",
      "product_name": "T-Shirt Damen - Frühstückshelden Croissant Rodeo (schwarz)",
      "product_url": "https://getshirts.de/index.php?page=artikel&id=1245322346",
      "motive_name": "Croissant Rodeo",
      "variant": {
        "image_url": "https://cdn.getshirts.de/data/artikel/1245320000/1245322346-1122-002-400.webp",
        "size": "M",
        "color": "Black",
        "base_product_id": "1118"
      },
      "qty": 1,
      "price": 12.99,
      "commission": 4.9
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Alert received and broadcast successfully",
  "connectedClients": 1,
  "alert": {
    "orderId": 12345,
    "customerHandle": "Hampe",
    "itemCount": 1
  }
}
```

#### GET /
Serves the HTML page for the OBS browser source.

#### GET /health
Health check endpoint.

#### POST /api/websocket/reset
Resets all WebSocket connections. Useful for troubleshooting connection issues.

**Response:**
```json
{
  "success": true,
  "message": "WebSocket connections reset successfully",
  "timestamp": "2024-02-21T22:59:23.000Z"
}
```

### WebSocket Events

The application uses WebSocket connections for real-time communication:

- **Connection**: `ws://your-domain/ws`
- **Message Types**:
  - `alert`: New purchase alert
  - `ping`/`pong`: Connection keep-alive

## Development

### Project Structure

```
src/
├── server/           # Backend Express server
│   ├── routes/       # API routes
│   ├── websocket/    # WebSocket handling
│   └── types/        # Server-side types
├── client/           # Frontend React app
│   ├── components/   # React components
│   ├── hooks/        # Custom React hooks
│   └── types/        # Client-side types
└── shared/           # Shared types between client/server
```

### Available Scripts

- `npm run dev` - Start development servers
- `npm run build` - Build for production
- `npm run test` - Run tests
- `npm run test:ui` - Run tests with UI
- `npm run test:coverage` - Run tests with coverage
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Testing

The project includes comprehensive tests:

- **Backend Tests**: API endpoints, validation, WebSocket handling
- **Frontend Tests**: React components, hooks, user interactions

Run tests with:
```bash
npm test
```

### Testing the API

You can test the alerts endpoint using the provided example script:

```bash
# Generate a test signature and cURL command
node examples/generate-signature.js

# Or with a custom API secret
GETSHIRTS_API_SECRET=your-secret node examples/generate-signature.js
```

### Customization

#### Styling
The application uses TailwindCSS. Customize styles in:
- `tailwind.config.js` - Tailwind configuration
- `src/client/styles/index.css` - Global styles

#### Alert Display
Modify the alert popup appearance in:
- `src/client/components/AlertPopup.tsx` - Alert component
- `src/client/components/AlertQueue.tsx` - Queue management

#### Product Images
The alert displays product images from the `variant.image_url` field:
- Images are displayed at 400x128px with rounded corners
- If an image fails to load, it's automatically hidden
- Supports any image format (JPG, PNG, WebP, etc.)
- Images are loaded from external URLs (ensure CORS is enabled)

#### Animation Timing
Adjust animation durations in:
- `tailwind.config.js` - Animation keyframes
- `src/client/components/AlertPopup.tsx` - Animation timing

#### Stack Animation
The alerts use a clean stack-based animation system:
- **Slide In**: Alerts slide in from the right with a smooth transition
- **Display Time**: Each alert stays visible for exactly 2 seconds
- **Stack Behavior**: New alerts push existing ones upward like a stack
- **Fade Out**: Alerts fade out upward after their display time
- **Simultaneous Display**: Multiple alerts can be displayed at once
- **Smooth Transitions**: All animations use hardware-accelerated transforms for optimal performance

## Deployment

### Environment Variables

- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `GETSHIRTS_API_SECRET` - **Required**: API secret for HMAC signature verification

### Docker Deployment

#### Using Docker Compose (Recommended)

1. **Build and run with Docker Compose:**
   ```bash
   docker-compose up -d
   ```

2. **For development with hot reload:**
   ```bash
   docker-compose --profile dev up -d
   ```

3. **View logs:**
   ```bash
   docker-compose logs -f
   ```

#### Using Docker directly

1. **Build the image:**
   ```bash
   docker build -t getshirts-browser-source .
   ```

2. **Run the container:**
   ```bash
   docker run -d -p 3001:3001 --name getshirts-alerts getshirts-browser-source
   ```

3. **Access the application:**
   - Browser Source URL: http://localhost:3001

### Cloud Deployment Options

#### DigitalOcean Droplet

1. **Create a Droplet:**
   - Choose Ubuntu 22.04 LTS
   - Select your preferred size (Basic plan works fine)
   - Add your SSH key

2. **Connect and setup:**
   ```bash
   ssh root@your-droplet-ip
   
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   
   # Install Docker Compose
   sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

3. **Deploy the application:**
   ```bash
   # Clone your repository
   git clone <your-repo-url>
   cd getshirts-browser-source
   
   # Start the application
   docker-compose up -d
   ```

4. **Setup Nginx (optional):**
   ```bash
   sudo apt install nginx
   sudo nano /etc/nginx/sites-available/getshirts
   ```

   Add this configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   Enable the site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/getshirts /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

#### AWS EC2

1. **Launch an EC2 instance:**
   - Choose Amazon Linux 2 or Ubuntu
   - Configure security groups to allow HTTP (80) and HTTPS (443)
   - Launch and connect via SSH

2. **Install Docker:**
   ```bash
   # For Amazon Linux 2
   sudo yum update -y
   sudo yum install -y docker
   sudo service docker start
   sudo usermod -a -G docker ec2-user
   
   # For Ubuntu
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   ```

3. **Deploy the application:**
   ```bash
   git clone <your-repo-url>
   cd getshirts-browser-source
   docker-compose up -d
   ```

#### Google Cloud Platform

1. **Create a Compute Engine instance:**
   - Choose Ubuntu 22.04 LTS
   - Allow HTTP/HTTPS traffic
   - Create and connect via SSH

2. **Deploy using the same steps as DigitalOcean**

#### Vercel (Frontend Only)

For the frontend only (requires separate backend):

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel
   ```

### Reverse Proxy Setup

For production, use a reverse proxy (nginx, Apache) to serve the application:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### SSL/HTTPS Setup

For production, enable HTTPS using Let's Encrypt:

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

---

Built with ❤️ for the GetShirts community
