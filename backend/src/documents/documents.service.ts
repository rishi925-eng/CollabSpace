import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OtEngineService } from './services/ot-engine.service';

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    private otEngine: OtEngineService,
  ) {}

  async getDocument(roomId: string) {
    const document = await this.prisma.document.findUnique({
      where: { roomId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return document;
  }

  async applyOperation(roomId: string, userId: string, operation: any) {
    const document = await this.getDocument(roomId);

    // Transform operation against concurrent operations
    const transformedOp = await this.otEngine.transform(
      operation,
      document.version,
      roomId,
    );

    // Apply operation to document
    const newContent = this.otEngine.apply(document.content, transformedOp);

    // Save operation and update document
    const [savedOp, updatedDoc] = await this.prisma.$transaction([
      this.prisma.operation.create({
        data: {
          documentId: document.id,
          userId,
          type: transformedOp.type,
          position: transformedOp.position,
          text: transformedOp.content || '',
          length: transformedOp.length || 0,
          version: document.version + 1,
        },
      }),
      this.prisma.document.update({
        where: { id: document.id },
        data: {
          content: newContent,
          version: { increment: 1 },
        },
      }),
    ]);

    return {
      operation: savedOp,
      document: updatedDoc,
    };
  }

  async getOperations(roomId: string, fromVersion: number) {
    const document = await this.getDocument(roomId);

    return this.prisma.operation.findMany({
      where: {
        documentId: document.id,
        version: { gt: fromVersion },
      },
      orderBy: { version: 'asc' },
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
}
