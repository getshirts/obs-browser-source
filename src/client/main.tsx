import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { PurchaseAlert } from '../shared/types';
import { useWebSocket } from './hooks/useWebSocket';
import { AlertQueue } from './components/AlertQueue';
import './styles/index.css';

function App() {
  const [alerts, setAlerts] = useState<PurchaseAlert[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');

  const { isConnected } = useWebSocket({
    url: `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`,
    onAlert: (alert: PurchaseAlert) => {
      console.log('New alert received:', alert);
      setAlerts(prev => [...prev, alert]);
    },
    onConnect: () => {
      console.log('WebSocket connected');
      setConnectionStatus('connected');
    },
    onDisconnect: () => {
      console.log('WebSocket disconnected');
      setConnectionStatus('disconnected');
    },
    onError: (error) => {
      console.error('WebSocket error:', error);
      setConnectionStatus('disconnected');
    },
  });

  return (
    <div className="min-h-screen bg-transparent">
      {/* Connection Status Indicator (only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-4 right-4 z-50">
          <div className={`
            px-3 py-1 rounded-full text-xs font-medium text-white
            ${connectionStatus === 'connected' ? 'bg-green-500' : 
              connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'}
          `}>
            {connectionStatus === 'connected' && '🟢 Connected'}
            {connectionStatus === 'connecting' && '🟡 Connecting...'}
            {connectionStatus === 'disconnected' && '🔴 Disconnected'}
          </div>
        </div>
      )}

      {/* Alert Queue */}
      <AlertQueue alerts={alerts} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
