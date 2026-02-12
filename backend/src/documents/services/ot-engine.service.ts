import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

interface Operation {
  type: 'INSERT' | 'DELETE' | 'RETAIN';
  position: number;
  content?: string;
  length?: number;
}

@Injectable()
export class OtEngineService {
  constructor(private prisma: PrismaService) {}

  /**
   * Transform operation against concurrent operations
   * Implements Operational Transformation algorithm
   */
  async transform(
    clientOp: Operation,
    baseVersion: number,
    roomId: string,
  ): Promise<Operation> {
    // Get all operations that happened after the client's base version
    const document = await this.prisma.document.findUnique({
      where: { roomId },
      include: {
        operations: {
          where: {
            version: { gt: baseVersion },
          },
          orderBy: { version: 'asc' },
        },
      },
    });

    let transformedOp = { ...clientOp };

    // Transform against each concurrent operation
    for (const serverOp of document.operations) {
      transformedOp = this.transformPair(
        transformedOp,
        this.dbOpToOperation(serverOp),
      );
    }

    return transformedOp;
  }

  /**
   * Apply operation to document content
   */
  apply(content: string, operation: Operation): string {
    switch (operation.type) {
      case 'INSERT':
        return (
          content.slice(0, operation.position) +
          operation.content +
          content.slice(operation.position)
        );

      case 'DELETE':
        return (
          content.slice(0, operation.position) +
          content.slice(operation.position + operation.length)
        );

      case 'RETAIN':
        return content;

      default:
        return content;
    }
  }

  /**
   * Transform one operation against another (OT core algorithm)
   */
  private transformPair(op1: Operation, op2: Operation): Operation {
    // INSERT vs INSERT
    if (op1.type === 'INSERT' && op2.type === 'INSERT') {
      if (op1.position < op2.position) {
        return op1;
      } else if (op1.position > op2.position) {
        return {
          ...op1,
          position: op1.position + op2.content.length,
        };
      } else {
        // Same position - use tiebreaker (left wins)
        return {
          ...op1,
          position: op1.position + op2.content.length,
        };
      }
    }

    // INSERT vs DELETE
    if (op1.type === 'INSERT' && op2.type === 'DELETE') {
      if (op1.position <= op2.position) {
        return op1;
      } else if (op1.position >= op2.position + op2.length) {
        return {
          ...op1,
          position: op1.position - op2.length,
        };
      } else {
        // Insert position is within delete range
        return {
          ...op1,
          position: op2.position,
        };
      }
    }

    // DELETE vs INSERT
    if (op1.type === 'DELETE' && op2.type === 'INSERT') {
      if (op1.position < op2.position) {
        return op1;
      } else {
        return {
          ...op1,
          position: op1.position + op2.content.length,
        };
      }
    }

    // DELETE vs DELETE
    if (op1.type === 'DELETE' && op2.type === 'DELETE') {
      if (op1.position + op1.length <= op2.position) {
        return op1;
      } else if (op1.position >= op2.position + op2.length) {
        return {
          ...op1,
          position: op1.position - op2.length,
        };
      } else {
        // Overlapping deletes
        const start = Math.max(op1.position, op2.position);
        const end1 = op1.position + op1.length;
        const end2 = op2.position + op2.length;
        const end = Math.min(end1, end2);

        if (op1.position < op2.position) {
          if (end1 <= end2) {
            return {
              ...op1,
              length: op2.position - op1.position,
            };
          } else {
            return {
              ...op1,
              length: op1.length - op2.length,
            };
          }
        } else {
          if (end1 <= end2) {
            return {
              ...op1,
              position: op2.position,
              length: 0,
            };
          } else {
            return {
              ...op1,
              position: op2.position,
              length: end1 - end2,
            };
          }
        }
      }
    }

    return op1;
  }

  private dbOpToOperation(dbOp: any): Operation {
    return {
      type: dbOp.type,
      position: dbOp.position,
      content: dbOp.content,
      length: dbOp.length,
    };
  }
}
