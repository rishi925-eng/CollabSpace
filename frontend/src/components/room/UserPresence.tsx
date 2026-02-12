'use client';

import { UserPresence as UserPresenceType } from '@/store/room.store';
import { Users } from 'lucide-react';

interface UserPresenceProps {
  users: UserPresenceType[];
}

export default function UserPresence({ users }: UserPresenceProps) {
  return (
    <div className="flex items-center space-x-2">
      <div className="flex -space-x-2">
        {users.slice(0, 5).map((user) => (
          <div
            key={user.userId}
            className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-semibold"
            style={{ backgroundColor: user.color }}
            title={user.displayName}
          >
            {user.displayName[0].toUpperCase()}
          </div>
        ))}
        {users.length > 5 && (
          <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-500 flex items-center justify-center text-white text-xs font-semibold">
            +{users.length - 5}
          </div>
        )}
      </div>
      <div className="flex items-center space-x-1 text-sm text-muted-foreground">
        <Users className="w-4 h-4" />
        <span>{users.length}</span>
      </div>
    </div>
  );
}
