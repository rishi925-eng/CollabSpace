'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useRoomStore } from '@/store/room.store';
import apiClient from '@/lib/api-client';
import { socketService } from '@/lib/socket';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Users, Maximize2, Minimize2, Eye } from 'lucide-react';
import dynamic from 'next/dynamic';

const Editor = dynamic(() => import('@/components/room/Editor'), { ssr: false });
const Canvas = dynamic(() => import('@/components/room/Canvas'), { ssr: false });
const UserPresence = dynamic(() => import('@/components/room/UserPresence'), { ssr: false });

export default function RoomPage() {
  const router = useRouter();
  const params = useParams();
  const roomId = params.id as string;
  const { isAuthenticated, accessToken } = useAuthStore();
  const { currentRoom, setCurrentRoom, activeUsers, setActiveUsers, addActiveUser, removeActiveUser } = useRoomStore();
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'SPLIT' | 'FULLSCREEN_EDITOR' | 'FULLSCREEN_CANVAS'>('SPLIT');
  const socketRef = useRef<any>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    initializeRoom();

    return () => {
      // Cleanup WebSocket
      if (socketRef.current) {
        socketRef.current.emit('room:leave', { roomId });
      }
    };
  }, [roomId, isAuthenticated]);

  const initializeRoom = async () => {
    try {
      // Fetch room data
      const response = await apiClient.get(`/api/rooms/${roomId}`);
      setCurrentRoom(response.data);
      setViewMode(response.data.viewMode || 'SPLIT');

      // Connect WebSocket
      const socket = socketService.connect(accessToken!);
      socketRef.current = socket;

      // Join room
      socket.emit('room:join', { roomId });

      // Setup WebSocket listeners
      setupWebSocketListeners(socket);

      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize room:', error);
      router.push('/dashboard');
    }
  };

  const setupWebSocketListeners = (socket: any) => {
    // Room users
    socket.on('room:users', ({ users }: any) => {
      setActiveUsers(users);
    });

    socket.on('user:joined', (user: any) => {
      addActiveUser(user);
    });

    socket.on('user:left', ({ userId }: any) => {
      removeActiveUser(userId);
    });

    // Document operations
    socket.on('document:operation', ({ operation, userId }: any) => {
      // Will be handled by Editor component
    });

    // Canvas operations
    socket.on('canvas:object:created', ({ object, userId }: any) => {
      // Will be handled by Canvas component
    });

    socket.on('canvas:object:updated', ({ object, userId }: any) => {
      // Will be handled by Canvas component
    });

    socket.on('canvas:object:deleted', ({ objectId, userId }: any) => {
      // Will be handled by Canvas component
    });

    // Cursor and selection
    socket.on('cursor:moved', ({ userId, cursor }: any) => {
      // Will be handled by Editor/Canvas components
    });

    socket.on('selection:changed', ({ userId, selection }: any) => {
      // Will be handled by Editor component
    });
  };

  const toggleViewMode = () => {
    const modes: Array<'SPLIT' | 'FULLSCREEN_EDITOR' | 'FULLSCREEN_CANVAS'> = 
      ['SPLIT', 'FULLSCREEN_EDITOR', 'FULLSCREEN_CANVAS'];
    const currentIndex = modes.indexOf(viewMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setViewMode(nextMode);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">{currentRoom?.name}</h1>
            <p className="text-xs text-muted-foreground">
              {currentRoom?.description || 'Collaborative room'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <UserPresence users={activeUsers} />
          <Button variant="outline" size="sm" onClick={toggleViewMode}>
            {viewMode === 'SPLIT' ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor */}
        {(viewMode === 'SPLIT' || viewMode === 'FULLSCREEN_EDITOR') && (
          <div className={`${viewMode === 'SPLIT' ? 'w-1/2' : 'w-full'} border-r flex flex-col`}>
            <div className="flex-1 overflow-auto">
              <Editor roomId={roomId} socket={socketRef.current} />
            </div>
          </div>
        )}

        {/* Canvas */}
        {(viewMode === 'SPLIT' || viewMode === 'FULLSCREEN_CANVAS') && (
          <div className={`${viewMode === 'SPLIT' ? 'w-1/2' : 'w-full'} flex flex-col`}>
            <div className="flex-1 overflow-hidden bg-gray-50">
              <Canvas roomId={roomId} socket={socketRef.current} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
