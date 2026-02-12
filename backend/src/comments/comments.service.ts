import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto, UpdateCommentDto, AddReactionDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateCommentDto) {
    const comment = await this.prisma.comment.create({
      data: {
        roomId: dto.roomId,
        userId,
        content: dto.content,
        documentId: dto.documentId,
        startPos: dto.startPos,
        endPos: dto.endPos,
        canvasId: dto.canvasId,
        objectId: dto.objectId,
        x: dto.x,
        y: dto.y,
        resolved: false,
      },
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
    });

    return comment;
  }

  async findByRoom(roomId: string) {
    return this.prisma.comment.findMany({
      where: {
        roomId,
        parentId: null, // Only top-level comments
      },
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        replies: {
          include: {
            user: {
              select: {
                id: true,
                displayName: true,
                avatarUrl: true,
              },
            },
            reactions: true,
          },
        },
        reactions: true,
        _count: {
          select: {
            replies: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async addReply(userId: string, commentId: string, content: string) {
    const parent = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!parent) {
      throw new NotFoundException('Parent comment not found');
    }

    return this.prisma.comment.create({
      data: {
        roomId: parent.roomId,
        userId,
        content,
        parentId: commentId,
        documentId: parent.documentId,
        canvasId: parent.canvasId,
        objectId: parent.objectId,
        x: parent.x,
        y: parent.y,
      },
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async update(commentId: string, userId: string, dto: UpdateCommentDto) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new Error('Unauthorized');
    }

    return this.prisma.comment.update({
      where: { id: commentId },
      data: dto,
    });
  }

  async delete(commentId: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new Error('Unauthorized');
    }

    await this.prisma.comment.delete({
      where: { id: commentId },
    });
  }

  async addReaction(userId: string, dto: AddReactionDto) {
    // Check if reaction already exists
    const existing = await this.prisma.commentReaction.findUnique({
      where: {
        commentId_userId_emoji: {
          commentId: dto.commentId,
          userId,
          emoji: dto.emoji,
        },
      },
    });

    if (existing) {
      // Remove reaction if it exists (toggle)
      await this.prisma.commentReaction.delete({
        where: { id: existing.id },
      });
      return { action: 'removed' };
    } else {
      // Add reaction
      await this.prisma.commentReaction.create({
        data: {
          commentId: dto.commentId,
          userId,
          emoji: dto.emoji,
        },
      });
      return { action: 'added' };
    }
  }

  async resolve(commentId: string, userId: string) {
    return this.prisma.comment.update({
      where: { id: commentId },
      data: { resolved: true },
    });
  }
}
