import { PurchaseAlert } from '../../shared/types';

export interface AlertQueueItem extends PurchaseAlert {
  id: string;
  timestamp: number;
  isDisplaying: boolean;
}

export interface AlertDisplayState {
  isVisible: boolean;
  isAnimating: boolean;
}
