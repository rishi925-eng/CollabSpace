import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCanvasObjectDto, UpdateCanvasObjectDto } from './dto/canvas-object.dto';

@Injectable()
export class CanvasService {
  constructor(private prisma: PrismaService) {}

  async getCanvas(roomId: string) {
    const canvas = await this.prisma.canvas.findUnique({
      where: { roomId },
      include: {
        objects: {
          orderBy: { zIndex: 'asc' },
        },
      },
    });

    if (!canvas) {
      throw new NotFoundException('Canvas not found');
    }

    return canvas;
  }

  async createObject(roomId: string, userId: string, dto: CreateCanvasObjectDto) {
    const canvas = await this.prisma.canvas.findUnique({
      where: { roomId },
    });

    if (!canvas) {
      throw new NotFoundException('Canvas not found');
    }

    // Get max zIndex
    const maxZ = await this.prisma.canvasObject.findFirst({
      where: { canvasId: canvas.id },
      orderBy: { zIndex: 'desc' },
      select: { zIndex: true },
    });

    const canvasObject = await this.prisma.canvasObject.create({
      data: {
        canvasId: canvas.id,
        type: dto.type,
        data: {
          x: dto.x,
          y: dto.y,
          width: dto.width ?? 100,
          height: dto.height ?? 100,
          rotation: dto.rotation ?? 0,
          scaleX: dto.scaleX ?? 1,
          scaleY: dto.scaleY ?? 1,
          fill: dto.fill,
          stroke: dto.stroke,
          strokeWidth: dto.strokeWidth ?? 1,
          ...dto.data,
        },
        zIndex: (maxZ?.zIndex ?? 0) + 1,
        userId,
      },
    });

    return canvasObject;
  }

  async updateObject(objectId: string, dto: UpdateCanvasObjectDto) {
    return this.prisma.canvasObject.update({
      where: { id: objectId },
      data: dto,
    });
  }

  async deleteObject(objectId: string) {
    await this.prisma.canvasObject.delete({
      where: { id: objectId },
    });
  }

  async updateObjectsOrder(canvasId: string, objectIds: string[]) {
    // Update zIndex for each object based on array position
    const updates = objectIds.map((id, index) =>
      this.prisma.canvasObject.update({
        where: { id },
        data: { zIndex: index },
      }),
    );

    await this.prisma.$transaction(updates);
  }

  async bulkUpdate(roomId: string, updates: Array<{ id: string; data: any }>) {
    const canvas = await this.prisma.canvas.findUnique({
      where: { roomId },
    });

    if (!canvas) {
      throw new NotFoundException('Canvas not found');
    }

    const operations = updates.map((update) =>
      this.prisma.canvasObject.update({
        where: { id: update.id },
        data: update.data,
      }),
    );

    await this.prisma.$transaction(operations);
  }
}
