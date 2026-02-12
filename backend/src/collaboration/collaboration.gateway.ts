import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DocumentsService } from '../documents/documents.service';
import { CanvasService } from '../canvas/canvas.service';
import { PrismaService } from '../prisma/prisma.service';

interface UserPresence {
  userId: string;
  displayName: string;
  avatarUrl: string;
  cursor?: {
    x: number;
    y: number;
    section: 'EDITOR' | 'CANVAS';
  };
  selection?: {
    start: number;
    end: number;
  };
  color: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class CollaborationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private roomUsers: Map<string, Map<string, UserPresence>> = new Map();

  constructor(
    private jwtService: JwtService,
    private documentsService: DocumentsService,
    private canvasService: CanvasService,
    private prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      client.data.userId = payload.sub;

      console.log(`Client connected: ${client.id}, userId: ${payload.sub}`);
    } catch (error) {
      console.error('WebSocket auth error:', error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    const roomId = client.data.roomId;

    if (roomId && userId) {
      this.removeUserFromRoom(roomId, userId);
      this.server.to(roomId).emit('user:left', { userId });
    }

    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    const { roomId } = data;

    // Leave previous room
    if (client.data.roomId) {
      client.leave(client.data.roomId);
      this.removeUserFromRoom(client.data.roomId, userId);
    }

    // Join new room
    client.join(roomId);
    client.data.roomId = roomId;

    // Get user info
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        displayName: true,
        avatarUrl: true,
      },
    });

    // Add user to room presence
    const color = this.generateUserColor(userId);
    const presence: UserPresence = {
      userId,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      color,
    };

    this.addUserToRoom(roomId, userId, presence);

    // Send current users to new user
    client.emit('room:users', {
      users: Array.from(this.roomUsers.get(roomId)?.values() || []),
    });

    // Notify others about new user
    client.to(roomId).emit('user:joined', presence);

    return { success: true };
  }

  @SubscribeMessage('document:operation')
  async handleDocumentOperation(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    const roomId = client.data.roomId;

    try {
      const result = await this.documentsService.applyOperation(
        roomId,
        userId,
        data.operation,
      );

      // Broadcast to all clients in room except sender
      client.to(roomId).emit('document:operation', {
        operation: result.operation,
        userId,
      });

      return { success: true, operation: result.operation };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('canvas:object:create')
  async handleCanvasObjectCreate(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    const roomId = client.data.roomId;

    try {
      const object = await this.canvasService.createObject(roomId, userId, data);

      // Broadcast to all clients in room
      this.server.to(roomId).emit('canvas:object:created', {
        object,
        userId,
      });

      return { success: true, object };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('canvas:object:update')
  async handleCanvasObjectUpdate(
    @MessageBody() data: { objectId: string; updates: any },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    const roomId = client.data.roomId;

    try {
      const object = await this.canvasService.updateObject(data.objectId, data.updates);

      // Broadcast to all clients in room except sender
      client.to(roomId).emit('canvas:object:updated', {
        object,
        userId,
      });

      return { success: true, object };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('canvas:object:delete')
  async handleCanvasObjectDelete(
    @MessageBody() data: { objectId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    const roomId = client.data.roomId;

    try {
      await this.canvasService.deleteObject(data.objectId);

      // Broadcast to all clients in room
      this.server.to(roomId).emit('canvas:object:deleted', {
        objectId: data.objectId,
        userId,
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('cursor:move')
  handleCursorMove(
    @MessageBody() data: { x: number; y: number; section: 'EDITOR' | 'CANVAS' },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    const roomId = client.data.roomId;

    if (!roomId) return;

    // Update user presence
    const roomPresence = this.roomUsers.get(roomId);
    if (roomPresence) {
      const userPresence = roomPresence.get(userId);
      if (userPresence) {
        userPresence.cursor = data;
      }
    }

    // Broadcast cursor position to others
    client.to(roomId).emit('cursor:moved', {
      userId,
      cursor: data,
    });
  }

  @SubscribeMessage('selection:change')
  handleSelectionChange(
    @MessageBody() data: { start: number; end: number },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    const roomId = client.data.roomId;

    if (!roomId) return;

    // Update user presence
    const roomPresence = this.roomUsers.get(roomId);
    if (roomPresence) {
      const userPresence = roomPresence.get(userId);
      if (userPresence) {
        userPresence.selection = data;
      }
    }

    // Broadcast selection to others
    client.to(roomId).emit('selection:changed', {
      userId,
      selection: data,
    });
  }

  private addUserToRoom(roomId: string, userId: string, presence: UserPresence) {
    if (!this.roomUsers.has(roomId)) {
      this.roomUsers.set(roomId, new Map());
    }
    this.roomUsers.get(roomId).set(userId, presence);
  }

  private removeUserFromRoom(roomId: string, userId: string) {
    const roomPresence = this.roomUsers.get(roomId);
    if (roomPresence) {
      roomPresence.delete(userId);
      if (roomPresence.size === 0) {
        this.roomUsers.delete(roomId);
      }
    }
  }

  private generateUserColor(userId: string): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
      '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788',
    ];

    // Generate consistent color based on userId
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }

    return colors[Math.abs(hash) % colors.length];
  }
}
