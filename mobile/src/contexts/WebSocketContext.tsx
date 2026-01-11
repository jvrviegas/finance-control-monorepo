import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { websocketService, ResourceUpdate, MemberStatus } from '../services/websocket';
import { useAuth } from './AuthContext';

interface WebSocketContextType {
  isConnected: boolean;
  onlineUsers: Set<string>;
  joinWorkspace: (workspaceId: string) => Promise<void>;
  leaveWorkspace: (workspaceId: string) => Promise<void>;
  onResourceUpdate: (callback: (update: ResourceUpdate) => void) => void;
  onMemberStatus: (callback: (status: MemberStatus) => void) => void;
  off: (event: string, callback?: (...args: any[]) => void) => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

interface WebSocketProviderProps {
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;

    const initializeWebSocket = async () => {
      if (!isAuthenticated) {
        if (websocketService.isConnected()) {
          websocketService.disconnect();
          setIsConnected(false);
          setOnlineUsers(new Set());
        }
        return;
      }

      try {
        const socket = await websocketService.connect();

        if (!mounted) return;

        // Update connection status
        const updateConnectionStatus = () => {
          if (mounted) {
            setIsConnected(websocketService.isConnected());
          }
        };

        socket.on('connect', updateConnectionStatus);
        socket.on('disconnect', updateConnectionStatus);

        // Listen for member status updates globally to update state
        const handleMemberStatus = (status: MemberStatus) => {
          if (!mounted) return;
          
          setOnlineUsers((prev) => {
            const next = new Set(prev);
            if (status.status === 'online') {
              next.add(status.userId);
            } else {
              next.delete(status.userId);
            }
            return next;
          });
        };

        socket.on('memberStatus', handleMemberStatus);

        updateConnectionStatus();
        
        return () => {
            socket.off('connect', updateConnectionStatus);
            socket.off('disconnect', updateConnectionStatus);
            socket.off('memberStatus', handleMemberStatus);
        };

      } catch (error) {
        console.error('Failed to initialize WebSocket:', error);
        if (mounted) {
          setIsConnected(false);
        }
      }
    };

    const cleanup = initializeWebSocket();

    return () => {
      mounted = false;
      // We can't await the cleanup of initializeWebSocket here directly, 
      // but the mounted flag handles state updates.
    };
  }, [isAuthenticated]);

  const joinWorkspace = async (workspaceId: string) => {
    try {
      const response = await websocketService.joinWorkspace(workspaceId);
      if (response.onlineUserIds) {
        setOnlineUsers(new Set(response.onlineUserIds));
      }
    } catch (error) {
      console.error('Failed to join workspace:', error);
      throw error;
    }
  };

  const leaveWorkspace = async (workspaceId: string) => {
    try {
      await websocketService.leaveWorkspace(workspaceId);
      setOnlineUsers(new Set());
    } catch (error) {
      console.error('Failed to leave workspace:', error);
      throw error;
    }
  };

  const onResourceUpdate = (callback: (update: ResourceUpdate) => void) => {
    websocketService.onResourceUpdate(callback);
  };

  const onMemberStatus = (callback: (status: MemberStatus) => void) => {
    websocketService.onMemberStatus(callback);
  };

  const off = (event: string, callback?: (...args: any[]) => void) => {
    websocketService.off(event, callback);
  };

  const value: WebSocketContextType = {
    isConnected,
    onlineUsers,
    joinWorkspace,
    leaveWorkspace,
    onResourceUpdate,
    onMemberStatus,
    off,
  };

  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>;
};