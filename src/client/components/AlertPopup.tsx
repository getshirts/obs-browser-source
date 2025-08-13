import React, { useEffect, useState } from 'react';
import { PurchaseAlert } from '../../shared/types';

interface AlertPopupProps {
  alert: PurchaseAlert;
  onComplete: () => void;
  position?: number;
}

export const AlertPopup: React.FC<AlertPopupProps> = ({ alert, onComplete, position = 0 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Start the animation sequence
    const timer = setTimeout(() => {
      setIsVisible(true);
      setIsAnimating(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Complete the animation after 2 seconds (display time)
    const timer = setTimeout(() => {
      setIsAnimating(false);
      setIsVisible(false);
      
      // Call onComplete after fade out animation
      setTimeout(onComplete, 2000);
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const totalPrice = alert.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalCommission = alert.items.reduce((sum, item) => sum + item.commission * item.qty, 0);

  // Calculate position for stacking multiple alerts
  const bottomOffset = 1 + (position * 80); // 1rem + 80px per alert (matches pushUp animation)
  const rightOffset = 1; // Fixed right offset
  const zIndex = 1000 + position; // Higher z-index for newer alerts

  return (
    <div
      className={`
        fixed w-80 bg-white/95 backdrop-blur-sm rounded-lg shadow-2xl border border-gray-200
        transform transition-all duration-300 ease-out
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        ${isAnimating ? 'animate-fade-out' : ''}
        ${position > 0 ? 'animate-push-up' : ''}
      `}
      style={{ 
        bottom: `${bottomOffset}px`, 
        right: `${rightOffset}rem`,
        zIndex
      }}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
            <span className="font-semibold text-sm">New Sale!</span>
          </div>
          <span className="text-xs opacity-90">#{alert.order_id}</span>
        </div>
        <div className="mt-1 text-xs opacity-90">
          {alert.customer_handle} • {new Date(alert.triggered_at).toLocaleTimeString()}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Product Image */}
        {alert.items[0]?.variant.image_url && (
          <div className="mb-3">
            <img
              src={alert.items[0].variant.image_url}
              alt={alert.items[0].product_name}
              className="w-full h-32 object-cover rounded-lg border border-gray-200"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Product Details */}
        <div className="space-y-2">
          <h3 className="font-medium text-gray-900 text-sm line-clamp-2">
            {alert.items[0]?.product_name || 'Product'}
          </h3>
          
          <div className="flex justify-between text-xs text-gray-600">
            <span>Size: {alert.items[0]?.variant.size}</span>
            <span>Color: {alert.items[0]?.variant.color}</span>
          </div>

          {/* Customer Message */}
          {alert.customer_message && (
            <div className="mt-2 p-2 bg-blue-50 rounded border-l-4 border-blue-400">
              <p className="text-xs text-blue-800 italic">
                "{alert.customer_message}"
              </p>
            </div>
          )}

          {/* Financial Info */}
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total:</span>
              <span className="font-semibold text-green-600">€{totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Commission:</span>
              <span className="text-emerald-600">€{totalCommission.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
