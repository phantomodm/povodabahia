
import { renderHook, act } from '@testing-library/react';
import { useToast, toast } from '@/hooks/use-toast';

describe('useToast', () => {
  it('should add and remove a toast', () => {
    const { result } = renderHook(() => useToast());

    expect(result.current.toasts).toHaveLength(0);

    // Add a toast
    act(() => {
      toast({ title: 'Test Toast', description: 'This is a test.' });
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0].title).toBe('Test Toast');

    // Dismiss the toast
    act(() => {
      result.current.dismiss(result.current.toasts[0].id);
    });

    // The toast is marked as not open but is still in the queue for removal animation
    expect(result.current.toasts[0].open).toBe(false);
  });

    it('should only show one toast at a time by default', () => {
        const { result } = renderHook(() => useToast());

        act(() => {
            toast({ title: 'First Toast' });
            toast({ title: 'Second Toast' });
        });

        expect(result.current.toasts).toHaveLength(1);
        expect(result.current.toasts[0].title).toBe('Second Toast');
    });
});
