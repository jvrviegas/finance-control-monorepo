import { useState, useCallback } from 'react';
import { Alert } from 'react-native';

export interface OptimisticItem {
  id: string;
  _optimistic?: boolean;
  _error?: boolean;
}

interface UseOptimisticUpdateOptions<T extends OptimisticItem> {
  items: T[];
  setItems: React.Dispatch<React.SetStateAction<T[]>>;
}

/**
 * Hook for managing optimistic UI updates with automatic rollback on error
 * 
 * @example
 * ```tsx
 * const [accounts, setAccounts] = useState([]);
 * const optimistic = useOptimisticUpdate({ items: accounts, setItems: setAccounts });
 * 
 * const handleCreate = async (data) => {
 *   await optimistic.create(
 *     { ...data, name: 'New Account' },
 *     (item) => bankAccountsApi.create(workspaceId, item)
 *   );
 * };
 * ```
 */
export function useOptimisticUpdate<T extends OptimisticItem>({
  items,
  setItems,
}: UseOptimisticUpdateOptions<T>) {
  const [pendingOperations, setPendingOperations] = useState<Set<string>>(new Set());

  /**
   * Generate a temporary ID for optimistic updates
   */
  const generateTempId = useCallback(() => {
    return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  /**
   * Optimistically create an item
   */
  const create = useCallback(
    async <TData extends Partial<T>>(
      itemData: TData,
      apiCall: (data: TData) => Promise<T>,
      options?: {
        onSuccess?: (item: T) => void;
        onError?: (error: Error) => void;
        showErrorAlert?: boolean;
      }
    ): Promise<T | null> => {
      const tempId = generateTempId();
      const optimisticItem = {
        ...itemData,
        id: tempId,
        _optimistic: true,
      } as unknown as T;

      // Add optimistic item immediately
      setItems((prev) => [...prev, optimisticItem]);
      setPendingOperations((prev) => new Set(prev).add(tempId));

      try {
        // Call API
        const savedItem = await apiCall(itemData);

        // Replace optimistic item with real item
        setItems((prev) =>
          prev.map((item) => (item.id === tempId ? savedItem : item))
        );
        setPendingOperations((prev) => {
          const next = new Set(prev);
          next.delete(tempId);
          return next;
        });

        if (options?.onSuccess) {
          options.onSuccess(savedItem);
        }

        return savedItem;
      } catch (error) {
        console.error('Optimistic create failed:', error);

        // Remove optimistic item
        setItems((prev) => prev.filter((item) => item.id !== tempId));
        setPendingOperations((prev) => {
          const next = new Set(prev);
          next.delete(tempId);
          return next;
        });

        // Show error
        const errorMessage = error instanceof Error ? error.message : 'Failed to create item';
        if (options?.showErrorAlert !== false) {
          Alert.alert('Error', errorMessage);
        }

        if (options?.onError) {
          options.onError(error instanceof Error ? error : new Error(errorMessage));
        }

        return null;
      }
    },
    [generateTempId, setItems]
  );

  /**
   * Optimistically update an item
   */
  const update = useCallback(
    async <TData extends Partial<T>>(
      itemId: string,
      updates: TData,
      apiCall: (id: string, data: TData) => Promise<T>,
      options?: {
        onSuccess?: (item: T) => void;
        onError?: (error: Error) => void;
        showErrorAlert?: boolean;
      }
    ): Promise<T | null> => {
      // Store original item for rollback
      const originalItem = items.find((item) => item.id === itemId);
      if (!originalItem) {
        console.error('Item not found for optimistic update:', itemId);
        return null;
      }

      // Apply optimistic update
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, ...updates, _optimistic: true }
            : item
        )
      );
      setPendingOperations((prev) => new Set(prev).add(itemId));

      try {
        // Call API
        const updatedItem = await apiCall(itemId, updates);

        // Replace with real data
        setItems((prev) =>
          prev.map((item) => (item.id === itemId ? updatedItem : item))
        );
        setPendingOperations((prev) => {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        });

        if (options?.onSuccess) {
          options.onSuccess(updatedItem);
        }

        return updatedItem;
      } catch (error) {
        console.error('Optimistic update failed:', error);

        // Rollback to original
        setItems((prev) =>
          prev.map((item) => (item.id === itemId ? originalItem : item))
        );
        setPendingOperations((prev) => {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        });

        // Show error
        const errorMessage = error instanceof Error ? error.message : 'Failed to update item';
        if (options?.showErrorAlert !== false) {
          Alert.alert('Error', errorMessage);
        }

        if (options?.onError) {
          options.onError(error instanceof Error ? error : new Error(errorMessage));
        }

        return null;
      }
    },
    [items, setItems]
  );

  /**
   * Optimistically delete an item
   */
  const remove = useCallback(
    async (
      itemId: string,
      apiCall: (id: string) => Promise<void>,
      options?: {
        onSuccess?: () => void;
        onError?: (error: Error) => void;
        showErrorAlert?: boolean;
      }
    ): Promise<boolean> => {
      // Store original item for rollback
      const originalItem = items.find((item) => item.id === itemId);
      if (!originalItem) {
        console.error('Item not found for optimistic delete:', itemId);
        return false;
      }

      // Remove optimistically
      setItems((prev) => prev.filter((item) => item.id !== itemId));
      setPendingOperations((prev) => new Set(prev).add(itemId));

      try {
        // Call API
        await apiCall(itemId);

        setPendingOperations((prev) => {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        });

        if (options?.onSuccess) {
          options.onSuccess();
        }

        return true;
      } catch (error) {
        console.error('Optimistic delete failed:', error);

        // Rollback - restore item
        setItems((prev) => [...prev, originalItem]);
        setPendingOperations((prev) => {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        });

        // Show error
        const errorMessage = error instanceof Error ? error.message : 'Failed to delete item';
        if (options?.showErrorAlert !== false) {
          Alert.alert('Error', errorMessage);
        }

        if (options?.onError) {
          options.onError(error instanceof Error ? error : new Error(errorMessage));
        }

        return false;
      }
    },
    [items, setItems]
  );

  /**
   * Check if an item has a pending operation
   */
  const isPending = useCallback(
    (itemId: string) => {
      return pendingOperations.has(itemId);
    },
    [pendingOperations]
  );

  /**
   * Check if any operation is pending
   */
  const hasPendingOperations = pendingOperations.size > 0;

  return {
    create,
    update,
    remove,
    isPending,
    hasPendingOperations,
    pendingOperations,
  };
}
