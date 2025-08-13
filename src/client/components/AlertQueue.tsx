import React, { useState, useEffect, useCallback } from 'react';
import { PurchaseAlert } from '../../shared/types';
import { AlertQueueItem } from '../types/alert';
import { AlertPopup } from './AlertPopup';

interface AlertQueueProps {
  alerts: PurchaseAlert[];
}

export const AlertQueue: React.FC<AlertQueueProps> = ({ alerts }) => {
  const [queue, setQueue] = useState<AlertQueueItem[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<AlertQueueItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Add new alerts to the queue
  useEffect(() => {
    if (alerts.length > 0) {
      const newAlerts: AlertQueueItem[] = alerts.map(alert => ({
        ...alert,
        id: `${alert.order_id}-${Date.now()}-${Math.random()}`,
        timestamp: Date.now(),
        isDisplaying: false,
      }));

      setQueue(prev => [...prev, ...newAlerts]);
    }
  }, [alerts]);

  // Process queue with randomized timing
  const processQueue = useCallback(() => {
    if (isProcessing || queue.length === 0) {
      return;
    }

    setIsProcessing(true);
    
    // Random delay between 1-5 seconds
    const delay = Math.random() * 4000 + 1000; // 1000ms to 5000ms
    
    setTimeout(() => {
      const nextAlert = queue[0];
      if (nextAlert) {
        // Add to active alerts instead of replacing
        setActiveAlerts(prev => [...prev, nextAlert]);
        setQueue(prev => prev.slice(1));
      }
      setIsProcessing(false);
    }, delay);
  }, [queue, isProcessing]);

  // Process queue when conditions are met
  useEffect(() => {
    if (queue.length > 0 && !isProcessing) {
      processQueue();
    }
  }, [queue, isProcessing, processQueue]);

  // Handle alert completion
  const handleAlertComplete = useCallback((alertId: string) => {
    setActiveAlerts(prev => prev.filter(alert => alert.id !== alertId));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none">
      {activeAlerts.map((alert, index) => (
        <AlertPopup
          key={alert.id}
          alert={alert}
          onComplete={() => handleAlertComplete(alert.id)}
          position={index}
        />
      ))}
      
      {/* Debug info (only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-4 left-4 bg-black/80 text-white p-2 rounded text-xs pointer-events-auto">
          <div>Queue: {queue.length}</div>
          <div>Processing: {isProcessing ? 'Yes' : 'No'}</div>
          <div>Active: {activeAlerts.length}</div>
        </div>
      )}
    </div>
  );
};
