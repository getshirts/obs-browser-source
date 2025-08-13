import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AlertPopup } from '../../src/client/components/AlertPopup';
import { PurchaseAlert } from '../../src/shared/types';

// Mock timers
vi.useFakeTimers({ shouldAdvanceTime: true });

const mockAlert: PurchaseAlert = {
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
        image_url: 'https://picsum.photos/400/400?random=test',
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

describe('AlertPopup', () => {
  beforeEach(() => {
    vi.clearAllTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
  });

  it('should render alert information correctly', async () => {
    const onComplete = vi.fn();
    
    render(<AlertPopup alert={mockAlert} onComplete={onComplete} />);

    // Wait for the popup to become visible
    await waitFor(() => {
      expect(screen.getByText('New Sale!')).toBeInTheDocument();
    }, { timeout: 1000 });

    expect(screen.getByText('#12345')).toBeInTheDocument();
    expect(screen.getByText(/Hampe/)).toBeInTheDocument();
    expect(screen.getByText(/Geiler Merch!/)).toBeInTheDocument();
    expect(screen.getByText('€12.99')).toBeInTheDocument();
    expect(screen.getByText('€4.90')).toBeInTheDocument();
    expect(screen.getByText('Size: M')).toBeInTheDocument();
    expect(screen.getByText('Color: Black')).toBeInTheDocument();
  });

  it('should handle alert without customer message', async () => {
    const alertWithoutMessage = {
      ...mockAlert,
      customer_message: undefined,
    };
    
    const onComplete = vi.fn();
    
    render(<AlertPopup alert={alertWithoutMessage} onComplete={onComplete} />);

    await waitFor(() => {
      expect(screen.getByText('New Sale!')).toBeInTheDocument();
    }, { timeout: 1000 });

    // Should not show customer message section
    expect(screen.queryByText('Geiler Merch!')).not.toBeInTheDocument();
  });

  it('should handle alert without product image', async () => {
    const alertWithoutImage = {
      ...mockAlert,
      items: [
        {
          ...mockAlert.items[0],
          variant: {
            ...mockAlert.items[0].variant,
            image_url: '',
          },
        },
      ],
    };
    
    const onComplete = vi.fn();
    
    render(<AlertPopup alert={alertWithoutImage} onComplete={onComplete} />);

    await waitFor(() => {
      expect(screen.getByText('New Sale!')).toBeInTheDocument();
    }, { timeout: 1000 });

    // Should not show image
    expect(screen.queryByAltText('T-Shirt Damen - Frühstückshelden Croissant Rodeo (schwarz)')).not.toBeInTheDocument();
  });

  it('should call onComplete after animation sequence', async () => {
    const onComplete = vi.fn();
    
    render(<AlertPopup alert={mockAlert} onComplete={onComplete} />);

    // Wait for initial visibility
    await waitFor(() => {
      expect(screen.getByText('New Sale!')).toBeInTheDocument();
    }, { timeout: 1000 });

    // Fast-forward through the animation sequence
    vi.advanceTimersByTime(3000); // Animation duration
    vi.advanceTimersByTime(2000); // Fade out duration

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1);
    }, { timeout: 1000 });
  });

  it('should calculate total price correctly for multiple items', async () => {
    const multiItemAlert = {
      ...mockAlert,
      items: [
        mockAlert.items[0],
        {
          ...mockAlert.items[0],
          product_id: 1245322347,
          qty: 2,
          price: 15.99,
          commission: 6.0,
        },
      ],
    };
    
    const onComplete = vi.fn();
    
    render(<AlertPopup alert={multiItemAlert} onComplete={onComplete} />);

    await waitFor(() => {
      expect(screen.getByText('New Sale!')).toBeInTheDocument();
    }, { timeout: 1000 });

    // Total should be: 12.99 + (15.99 * 2) = 44.97
    expect(screen.getByText('€44.97')).toBeInTheDocument();
    // Commission should be: 4.9 + (6.0 * 2) = 16.9
    expect(screen.getByText('€16.90')).toBeInTheDocument();
  });

  it('should apply correct CSS classes for animations', async () => {
    const onComplete = vi.fn();
    
    const { container } = render(<AlertPopup alert={mockAlert} onComplete={onComplete} />);

    await waitFor(() => {
      expect(screen.getByText('New Sale!')).toBeInTheDocument();
    }, { timeout: 1000 });

    const popup = container.querySelector('.fixed');
    // Check that the popup has the basic classes
    expect(popup).toHaveClass('fixed');
    expect(popup).toHaveClass('transform');
    expect(popup).toHaveClass('transition-all');
    expect(popup).toHaveClass('w-80');
  });
});
