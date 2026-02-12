import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkspaceDto, UpdateWorkspaceDto, InviteMemberDto } from './dto/workspace.dto';

@Injectable()
export class WorkspacesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateWorkspaceDto) {
    const workspace = await this.prisma.workspace.create({
      data: {
        name: dto.name,
        description: dto.description,
        icon: dto.icon,
        members: {
          create: {
            userId,
            role: 'OWNER',
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                displayName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return workspace;
  }

  async findAll(userId: string) {
    const workspaces = await this.prisma.workspace.findMany({
      where: {
        members: {
          some: {
            userId,
          },
        },
      },
      include: {
        members: {
          where: { userId },
          select: { role: true },
        },
        _count: {
          select: {
            members: true,
            rooms: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return workspaces.map((ws) => ({
      id: ws.id,
      name: ws.name,
      icon: ws.icon,
      description: ws.description,
      role: ws.members[0]?.role,
      memberCount: ws._count.members,
      roomCount: ws._count.rooms,
      updatedAt: ws.updatedAt,
    }));
  }

  async findOne(workspaceId: string, userId: string) {
    const workspace = await this.prisma.workspace.findFirst({
      where: {
        id: workspaceId,
        members: {
          some: { userId },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                displayName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
        rooms: {
          select: {
            id: true,
            name: true,
            updatedAt: true,
          },
          orderBy: {
            updatedAt: 'desc',
          },
        },
      },
    });

    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return workspace;
  }

  async update(workspaceId: string, userId: string, dto: UpdateWorkspaceDto) {
    await this.checkPermission(workspaceId, userId, ['OWNER', 'ADMIN']);

    return this.prisma.workspace.update({
      where: { id: workspaceId },
      data: dto,
    });
  }

  async delete(workspaceId: string, userId: string) {
    await this.checkPermission(workspaceId, userId, ['OWNER']);

    await this.prisma.workspace.delete({
      where: { id: workspaceId },
    });
  }

  async inviteMember(workspaceId: string, userId: string, dto: InviteMemberDto) {
    await this.checkPermission(workspaceId, userId, ['OWNER', 'ADMIN']);

    // In a real app, you'd send an invitation email here
    // For now, we'll just add the member directly if they exist

    const invitedUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!invitedUser) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId: invitedUser.id,
        role: dto.role || 'MEMBER',
      },
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async removeMember(workspaceId: string, currentUserId: string, targetUserId: string) {
    await this.checkPermission(workspaceId, currentUserId, ['OWNER', 'ADMIN']);

    await this.prisma.workspaceMember.delete({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: targetUserId,
        },
      },
    });
  }

  private async checkPermission(workspaceId: string, userId: string, allowedRoles: string[]) {
    const member = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
    });

    if (!member || !allowedRoles.includes(member.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }
  }
}
