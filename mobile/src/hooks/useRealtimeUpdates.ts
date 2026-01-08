import { useEffect } from 'react';
import { useWebSocket } from '../contexts/WebSocketContext';
import { ResourceUpdate } from '../services/websocket';

interface UseRealtimeUpdatesOptions {
  resourceType?: string;
  onCreated?: (data: any) => void;
  onUpdated?: (data: any) => void;
  onDeleted?: (data: any) => void;
  onAnyUpdate?: (update: ResourceUpdate) => void;
}

/**
 * Hook to listen for real-time updates for specific resource types
 * 
 * @example
 * ```tsx
 * useRealtimeUpdates({
 *   resourceType: 'bank_account',
 *   onCreated: (account) => {
 *     console.log('New account:', account);
 *     refreshAccounts();
 *   },
 *   onUpdated: (account) => {
 *     console.log('Account updated:', account);
 *     refreshAccounts();
 *   },
 *   onDeleted: (account) => {
 *     console.log('Account deleted:', account);
 *     refreshAccounts();
 *   },
 * });
 * ```
 */
export const useRealtimeUpdates = (options: UseRealtimeUpdatesOptions) => {
  const webSocket = useWebSocket();
  const { resourceType, onCreated, onUpdated, onDeleted, onAnyUpdate } = options;

  useEffect(() => {
    if (!webSocket.isConnected) {
      return;
    }

    const handleResourceUpdate = (update: ResourceUpdate) => {
      // Call general handler if provided
      if (onAnyUpdate) {
        onAnyUpdate(update);
      }

      // Filter by resource type if specified
      if (resourceType && update.resourceType !== resourceType) {
        return;
      }

      // Call specific action handlers
      switch (update.action) {
        case 'created':
          if (onCreated) onCreated(update.data);
          break;
        case 'updated':
          if (onUpdated) onUpdated(update.data);
          break;
        case 'deleted':
          if (onDeleted) onDeleted(update.data);
          break;
      }
    };

    webSocket.onResourceUpdate(handleResourceUpdate);

    return () => {
      webSocket.off('resourceUpdate', handleResourceUpdate);
    };
  }, [webSocket.isConnected, resourceType, onCreated, onUpdated, onDeleted, onAnyUpdate]);
};

/**
 * Hook to listen for member online/offline status changes
 * 
 * @example
 * ```tsx
 * useMemberStatus((status) => {
 *   console.log(`User ${status.userId} is now ${status.status}`);
 *   setOnlineMembers(prev => {
 *     if (status.status === 'online') {
 *       return [...prev, status.userId];
 *     } else {
 *       return prev.filter(id => id !== status.userId);
 *     }
 *   });
 * });
 * ```
 */
export const useMemberStatus = (
  onStatusChange: (status: { userId: string; status: 'online' | 'offline'; timestamp: string }) => void,
) => {
  const webSocket = useWebSocket();

  useEffect(() => {
    if (!webSocket.isConnected) {
      return;
    }

    webSocket.onMemberStatus(onStatusChange);

    return () => {
      webSocket.off('memberStatus', onStatusChange);
    };
  }, [webSocket.isConnected, onStatusChange]);
};
