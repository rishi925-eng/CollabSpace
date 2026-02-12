# 🚀 CollabSpace: Real-Time Collaborative Workspace

A production-ready real-time collaborative workspace combining Markdown editor with vector whiteboard.

## Quick Start

```bash
# Start all services with Docker
docker-compose up -d

# Or run manually:

# 1. Start PostgreSQL and Redis
docker-compose up -d postgres redis

# 2. Setup backend
cd backend
npm install
npx prisma migrate dev
npm run start:dev

# 3. Setup frontend
cd frontend
npm install
npm run dev

# 4. Open browser
open http://localhost:3000
```

## Architecture

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Nest.js 10 + TypeScript + Socket.io
- **Database**: PostgreSQL 15 + Redis 7
- **Real-Time**: Custom Operational Transformation algorithm

## Features

✅ Real-time collaborative Markdown editor
✅ Vector whiteboard with shapes and connectors
✅ Live cursors and presence awareness
✅ Session replay (time travel)
✅ Comments and annotations
✅ Granular permissions
✅ Binary protocol optimization (MessagePack)

## Documentation

- [Complete Design](../CollabSpace_Project_Design.md)
- [Implementation Guide](../IMPLEMENTATION_GUIDE.md)
- [API Reference](../API_REFERENCE.md)

## Tech Stack

- Next.js 14, TypeScript, Tailwind CSS, Fabric.js
- Nest.js, Prisma, Socket.io, Bull
- PostgreSQL, Redis, AWS S3

## License

MIT
