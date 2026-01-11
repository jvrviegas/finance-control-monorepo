import { io, Socket } from 'socket.io-client';
import { supabase } from '../lib/supabase';

const WS_URL = process.env.EXPO_PUBLIC_API_URL?.replace('http', 'ws') || 'ws://localhost:3000';

export interface ResourceUpdate {
  resourceType: string;
  action: 'created' | 'updated' | 'deleted';
  data: any;
  timestamp: string;
}

export interface MemberStatus {
  userId: string;
  status: 'online' | 'offline';
  timestamp: string;
}

class WebSocketService {
  private socket: Socket | null = null;
  private currentWorkspaceId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  async connect(): Promise<Socket> {
    if (this.socket?.connected) {
      return this.socket;
    }

    try {
      // Get auth token from Supabase
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error('No authentication token available');
      }

      // Create socket connection
      this.socket = io(`${WS_URL}/workspace`, {
        auth: {
          token: session.access_token,
        },
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: this.reconnectDelay,
        reconnectionAttempts: this.maxReconnectAttempts,
      });

      this.setupEventHandlers();

      return this.socket;
    } catch (error) {
      console.error('WebSocket connection error:', error);
      throw error;
    }
  }

  private setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected:', this.socket?.id);
      this.reconnectAttempts = 0;

      // Rejoin workspace if previously connected
      if (this.currentWorkspaceId) {
        this.joinWorkspace(this.currentWorkspaceId);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error.message);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.disconnect();
      }
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  }

  joinWorkspace(workspaceId: string): Promise<{ success: boolean; workspaceId: string; onlineUserIds: string[] }> {
    return new Promise((resolve, reject) => {
      if (!this.socket?.connected) {
        reject(new Error('Socket not connected'));
        return;
      }

      this.currentWorkspaceId = workspaceId;

      this.socket.emit('joinWorkspace', { workspaceId }, (response: any) => {
        if (response?.success) {
          console.log(`📡 Joined workspace: ${workspaceId} with ${response.onlineUserIds?.length || 0} online users`);
          resolve(response);
        } else {
          console.error('Failed to join workspace:', response);
          reject(new Error('Failed to join workspace'));
        }
      });
    });
  }

  leaveWorkspace(workspaceId: string): Promise<{ success: boolean; workspaceId: string }> {
    return new Promise((resolve, reject) => {
      if (!this.socket?.connected) {
        console.log('Socket not connected, treating leaveWorkspace as success');
        resolve({ success: true, workspaceId });
        return;
      }

      this.socket.emit('leaveWorkspace', { workspaceId }, (response: any) => {
        if (response?.success) {
          console.log(`📡 Left workspace: ${workspaceId}`);
          this.currentWorkspaceId = null;
          resolve(response);
        } else {
          console.error('Failed to leave workspace:', response);
          reject(new Error('Failed to leave workspace'));
        }
      });
    });
  }

  onResourceUpdate(callback: (update: ResourceUpdate) => void) {
    if (!this.socket) return;

    this.socket.on('resourceUpdate', callback);
  }

  onMemberStatus(callback: (status: MemberStatus) => void) {
    if (!this.socket) return;

    this.socket.on('memberStatus', callback);
  }

  off(event: string, callback?: (...args: any[]) => void) {
    if (!this.socket) return;

    if (callback) {
      this.socket.off(event, callback);
    } else {
      this.socket.off(event);
    }
  }

  disconnect() {
    if (this.socket) {
      console.log('Disconnecting WebSocket...');
      this.socket.disconnect();
      this.socket = null;
      this.currentWorkspaceId = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  getCurrentWorkspaceId(): string | null {
    return this.currentWorkspaceId;
  }
}

export const websocketService = new WebSocketService();
