import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { WsAuthGuard } from './guards/ws-auth.guard';
import { WsUser } from './decorators/ws-user.decorator';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  email?: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:8081',
    credentials: true,
  },
  namespace: '/workspace',
})
export class WorkspaceGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('WorkspaceGateway');
  private userWorkspaceMap = new Map<string, Set<string>>(); // userId -> Set of workspaceIds

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: AuthenticatedSocket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    
    // Clean up user from all workspace rooms
    if (client.userId) {
      const workspaceIds = this.userWorkspaceMap.get(client.userId);
      if (workspaceIds) {
        workspaceIds.forEach((workspaceId) => {
          client.leave(`workspace:${workspaceId}`);
          this.emitMemberStatus(workspaceId, client.userId!, 'offline');
        });
        this.userWorkspaceMap.delete(client.userId);
      }
    }
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('joinWorkspace')
  async handleJoinWorkspace(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { workspaceId: string },
    @WsUser() user: { userId: string; email: string },
  ) {
    const { workspaceId } = data;
    const roomName = `workspace:${workspaceId}`;

    // Join the workspace room
    client.join(roomName);
    
    // Track user's workspace membership
    if (!this.userWorkspaceMap.has(user.userId)) {
      this.userWorkspaceMap.set(user.userId, new Set());
    }
    this.userWorkspaceMap.get(user.userId)!.add(workspaceId);

    // Store user info on socket for cleanup
    client.userId = user.userId;
    client.email = user.email;

    this.logger.log(
      `User ${user.email} joined workspace ${workspaceId} (room: ${roomName})`,
    );

    // Notify other members
    this.emitMemberStatus(workspaceId, user.userId, 'online');

    // Get list of currently online users in this workspace
    const onlineUserIds: string[] = [];
    // When using namespaces, 'server' is actually the Namespace instance
    const server = this.server as any;
    const roomSockets = server.adapter.rooms.get(roomName);
    
    if (roomSockets) {
      for (const socketId of roomSockets) {
        // server.sockets is a Map<string, Socket> in v4
        const socket = server.sockets.get(socketId) as AuthenticatedSocket;
        if (socket && socket.userId) {
          onlineUserIds.push(socket.userId);
        }
      }
    }

    return { success: true, workspaceId, onlineUserIds };
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('leaveWorkspace')
  handleLeaveWorkspace(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { workspaceId: string },
    @WsUser() user: { userId: string; email: string },
  ) {
    const { workspaceId } = data;
    const roomName = `workspace:${workspaceId}`;

    // Leave the workspace room
    client.leave(roomName);
    
    // Remove from tracking
    const workspaceIds = this.userWorkspaceMap.get(user.userId);
    if (workspaceIds) {
      workspaceIds.delete(workspaceId);
      if (workspaceIds.size === 0) {
        this.userWorkspaceMap.delete(user.userId);
      }
    }

    this.logger.log(
      `User ${user.email} left workspace ${workspaceId} (room: ${roomName})`,
    );

    // Notify other members
    this.emitMemberStatus(workspaceId, user.userId, 'offline');

    return { success: true, workspaceId };
  }

  // Emit events to workspace rooms
  emitToWorkspace(workspaceId: string, event: string, data: any) {
    const roomName = `workspace:${workspaceId}`;
    this.server.to(roomName).emit(event, data);
    this.logger.debug(`Emitted ${event} to ${roomName}`, data);
  }

  // Emit member status changes
  private emitMemberStatus(
    workspaceId: string,
    userId: string,
    status: 'online' | 'offline',
  ) {
    this.emitToWorkspace(workspaceId, 'memberStatus', {
      userId,
      status,
      timestamp: new Date().toISOString(),
    });
  }

  // Emit resource updates
  emitResourceUpdate(
    workspaceId: string,
    resourceType: string,
    action: 'created' | 'updated' | 'deleted',
    data: any,
  ) {
    this.emitToWorkspace(workspaceId, 'resourceUpdate', {
      resourceType,
      action,
      data,
      timestamp: new Date().toISOString(),
    });
  }
}
