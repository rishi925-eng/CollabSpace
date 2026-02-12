import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto, UpdateRoomDto } from './dto/room.dto';

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateRoomDto) {
    // Check if user is member of workspace
    const member = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: dto.workspaceId,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this workspace');
    }

    const room = await this.prisma.room.create({
      data: {
        workspaceId: dto.workspaceId,
        name: dto.name,
        description: dto.description,
        viewMode: (dto.viewMode as any) || 'SPLIT',
        createdById: userId,
        document: {
          create: {
            content: '',
            version: 0,
          },
        },
        canvas: {
          create: {
            width: 5000,
            height: 5000,
          },
        },
        permissions: {
          create: {
            userId,
            permission: 'ADMIN',
          },
        },
      },
      include: {
        document: true,
        canvas: true,
      },
    });

    return room;
  }

  async findByWorkspace(workspaceId: string, userId: string) {
    // Check access
    const member = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this workspace');
    }

    return this.prisma.room.findMany({
      where: { workspaceId },
      select: {
        id: true,
        name: true,
        description: true,
        viewMode: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  async findOne(roomId: string, userId: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        document: true,
        canvas: {
          include: {
            objects: {
              orderBy: { zIndex: 'asc' },
            },
          },
        },
        workspace: {
          select: {
            id: true,
            name: true,
          },
        },
        permissions: {
          where: { userId },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    // Check access
    const canAccess = await this.checkAccess(roomId, userId);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    const permission = room.permissions[0]?.permission || 'VIEW';

    return {
      ...room,
      permissions: {
        canRead: true,
        canComment: ['COMMENT', 'EDIT', 'ADMIN'].includes(permission),
        canEdit: ['EDIT', 'ADMIN'].includes(permission),
        canDelete: permission === 'ADMIN',
        canInvite: permission === 'ADMIN',
      },
    };
  }

  async update(roomId: string, userId: string, dto: UpdateRoomDto) {
    await this.checkPermission(roomId, userId, ['EDIT', 'ADMIN']);

    return this.prisma.room.update({
      where: { id: roomId },
      data: {
        name: dto.name,
        description: dto.description,
        viewMode: dto.viewMode as any,
      },
    });
  }

  async delete(roomId: string, userId: string) {
    await this.checkPermission(roomId, userId, ['ADMIN']);

    await this.prisma.room.delete({
      where: { id: roomId },
    });
  }

  private async checkAccess(roomId: string, userId: string): Promise<boolean> {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId },
            },
          },
        },
      },
    });

    return room?.workspace.members.length > 0;
  }

  private async checkPermission(roomId: string, userId: string, allowedPermissions: string[]) {
    const permission = await this.prisma.roomPermission.findFirst({
      where: {
        roomId,
        userId,
      },
    });

    if (!permission || !allowedPermissions.includes(permission.permission)) {
      throw new ForbiddenException('Insufficient permissions');
    }
  }
}
