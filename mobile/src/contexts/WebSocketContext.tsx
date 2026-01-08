import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { websocketService, ResourceUpdate, MemberStatus } from '../services/websocket';
import { useAuth } from './AuthContext';

interface WebSocketContextType {
  isConnected: boolean;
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

  useEffect(() => {
    let mounted = true;

    const initializeWebSocket = async () => {
      if (!isAuthenticated) {
        if (websocketService.isConnected()) {
          websocketService.disconnect();
          setIsConnected(false);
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

        updateConnectionStatus();
      } catch (error) {
        console.error('Failed to initialize WebSocket:', error);
        if (mounted) {
          setIsConnected(false);
        }
      }
    };

    initializeWebSocket();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  const joinWorkspace = async (workspaceId: string) => {
    try {
      await websocketService.joinWorkspace(workspaceId);
    } catch (error) {
      console.error('Failed to join workspace:', error);
      throw error;
    }
  };

  const leaveWorkspace = async (workspaceId: string) => {
    try {
      await websocketService.leaveWorkspace(workspaceId);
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
    joinWorkspace,
    leaveWorkspace,
    onResourceUpdate,
    onMemberStatus,
    off,
  };

  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>;
};
