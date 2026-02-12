import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SessionReplayService {
  constructor(private prisma: PrismaService) {}

  async recordEvent(roomId: string, userId: string, eventType: string, data: any) {
    return this.prisma.sessionEvent.create({
      data: {
        roomId,
        userId,
        type: eventType,
        data,
      },
    });
  }

  async getEvents(roomId: string, startTime?: number, endTime?: number) {
    return this.prisma.sessionEvent.findMany({
      where: {
        roomId,
        ...(startTime && { timestamp: { gte: new Date(startTime) } }),
        ...(endTime && { timestamp: { lte: new Date(endTime) } }),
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
      orderBy: {
        timestamp: 'asc',
      },
    });
  }

  async getSessionSummary(roomId: string, startTime: number, endTime: number) {
    const events = await this.getEvents(roomId, startTime, endTime);

    const users = new Set(events.map((e) => e.userId));
    const eventsByType = events.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {});

    return {
      roomId,
      startTime,
      endTime,
      duration: endTime - startTime,
      totalEvents: events.length,
      uniqueUsers: users.size,
      eventsByType,
    };
  }

  async exportSession(roomId: string, startTime: number, endTime: number) {
    const events = await this.getEvents(roomId, startTime, endTime);
    const summary = await this.getSessionSummary(roomId, startTime, endTime);

    return {
      metadata: summary,
      events,
    };
  }
}
