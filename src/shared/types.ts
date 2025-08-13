export interface AlertItem {
  product_id: number;
  sku: string;
  product_name: string;
  product_url: string;
  motive_name: string;
  variant: {
    image_url: string;
    size: string;
    color: string;
    base_product_id: string;
  };
  qty: number;
  price: number;
  commission: number;
}

export interface PurchaseAlert {
  event: 'purchase_alert';
  triggered_at: string;
  order_id: number;
  customer_handle: string;
  customer_message?: string;
  items: AlertItem[];
}

export interface WebSocketMessage {
  type: 'alert' | 'ping' | 'pong';
  data?: PurchaseAlert;
}
