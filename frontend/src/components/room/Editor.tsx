'use client';

import { useEffect, useState, useRef } from 'react';
import { useRoomStore } from '@/store/room.store';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface EditorProps {
  roomId: string;
  socket: any;
}

export default function Editor({ roomId, socket }: EditorProps) {
  const { currentRoom, updateDocument } = useRoomStore();
  const [content, setContent] = useState('');
  const [localVersion, setLocalVersion] = useState(0);
  const quillRef = useRef<any>(null);

  useEffect(() => {
    if (currentRoom?.document) {
      setContent(currentRoom.document.content);
      setLocalVersion(currentRoom.document.version);
    }
  }, [currentRoom]);

  useEffect(() => {
    if (!socket) return;

    // Listen for document operations from other users
    socket.on('document:operation', handleRemoteOperation);

    return () => {
      socket.off('document:operation', handleRemoteOperation);
    };
  }, [socket, content]);

  const handleRemoteOperation = ({ operation }: any) => {
    // Apply remote operation to local document
    const newContent = applyOperation(content, operation);
    setContent(newContent);
    setLocalVersion((v) => v + 1);
  };

  const handleChange = (value: string) => {
    setContent(value);

    // Calculate operation (simplified - in real app, use full OT algorithm)
    const operation = {
      type: 'INSERT',
      position: 0,
      content: value,
      baseVersion: localVersion,
    };

    // Emit operation to server
    socket?.emit('document:operation', {
      roomId,
      operation,
    });
  };

  const applyOperation = (text: string, operation: any): string => {
    switch (operation.type) {
      case 'INSERT':
        return (
          text.slice(0, operation.position) +
          operation.content +
          text.slice(operation.position)
        );
      case 'DELETE':
        return (
          text.slice(0, operation.position) +
          text.slice(operation.position + operation.length)
        );
      default:
        return text;
    }
  };

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ indent: '-1' }, { indent: '+1' }],
      ['link', 'image', 'code-block'],
      [{ color: [] }, { background: [] }],
      ['clean'],
    ],
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="border-b px-4 py-2">
        <h2 className="text-sm font-semibold text-gray-700">Markdown Editor</h2>
      </div>
      <div className="flex-1 overflow-auto">
        <ReactQuill
          ref={quillRef}
          value={content}
          onChange={handleChange}
          modules={modules}
          theme="snow"
          className="h-full"
          placeholder="Start typing your document..."
        />
      </div>
    </div>
  );
}
