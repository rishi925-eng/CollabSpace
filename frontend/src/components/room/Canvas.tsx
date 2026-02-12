'use client';

import { useEffect, useRef, useState } from 'react';
import { fabric } from 'fabric';
import { useRoomStore } from '@/store/room.store';
import { Button } from '@/components/ui/button';
import { Square, Circle, Type, Minus, MousePointer, Trash2 } from 'lucide-react';

interface CanvasProps {
  roomId: string;
  socket: any;
}

export default function Canvas({ roomId, socket }: CanvasProps) {
  const { currentRoom } = useRoomStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const [tool, setTool] = useState<'select' | 'rectangle' | 'circle' | 'text' | 'line'>('select');
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize Fabric.js canvas
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: currentRoom?.canvas?.width || 5000,
      height: currentRoom?.canvas?.height || 5000,
      backgroundColor: '#ffffff',
    });

    fabricCanvasRef.current = canvas;

    // Load existing objects
    if (currentRoom?.canvas?.objects) {
      currentRoom.canvas.objects.forEach((obj: any) => {
        const fabricObj = createFabricObject(obj);
        if (fabricObj) {
          canvas.add(fabricObj);
        }
      });
      canvas.renderAll();
    }

    // Setup event listeners
    canvas.on('object:added', handleObjectAdded);
    canvas.on('object:modified', handleObjectModified);
    canvas.on('object:removed', handleObjectRemoved);
    canvas.on('mouse:move', handleMouseMove);

    return () => {
      canvas.dispose();
    };
  }, [currentRoom]);

  useEffect(() => {
    if (!socket) return;

    socket.on('canvas:object:created', handleRemoteObjectAdd);
    socket.on('canvas:object:updated', handleRemoteObjectUpdate);
    socket.on('canvas:object:deleted', handleRemoteObjectDelete);

    return () => {
      socket.off('canvas:object:created');
      socket.off('canvas:object:updated');
      socket.off('canvas:object:deleted');
    };
  }, [socket]);

  const createFabricObject = (obj: any): fabric.Object | null => {
    switch (obj.type) {
      case 'RECTANGLE':
        return new fabric.Rect({
          left: obj.x,
          top: obj.y,
          width: obj.width,
          height: obj.height,
          fill: obj.fill || '#3B82F6',
          stroke: obj.stroke,
          strokeWidth: obj.strokeWidth || 0,
        });
      case 'CIRCLE':
        return new fabric.Circle({
          left: obj.x,
          top: obj.y,
          radius: obj.width / 2,
          fill: obj.fill || '#10B981',
          stroke: obj.stroke,
          strokeWidth: obj.strokeWidth || 0,
        });
      case 'TEXT':
        return new fabric.Text(obj.data?.text || 'Text', {
          left: obj.x,
          top: obj.y,
          fontSize: 20,
          fill: obj.fill || '#000000',
        });
      case 'LINE':
        return new fabric.Line([obj.x, obj.y, obj.x + obj.width, obj.y + obj.height], {
          stroke: obj.stroke || '#000000',
          strokeWidth: obj.strokeWidth || 2,
        });
      default:
        return null;
    }
  };

  const handleObjectAdded = (e: any) => {
    if (isDrawing) return;

    const obj = e.target;
    const canvasObject = fabricObjectToData(obj);

    socket?.emit('canvas:object:create', canvasObject);
  };

  const handleObjectModified = (e: any) => {
    const obj = e.target;
    const updates = {
      x: obj.left,
      y: obj.top,
      width: obj.width * obj.scaleX,
      height: obj.height * obj.scaleY,
      rotation: obj.angle,
      scaleX: obj.scaleX,
      scaleY: obj.scaleY,
    };

    socket?.emit('canvas:object:update', {
      objectId: obj.id,
      updates,
    });
  };

  const handleObjectRemoved = (e: any) => {
    const obj = e.target;
    socket?.emit('canvas:object:delete', {
      objectId: obj.id,
    });
  };

  const handleMouseMove = (e: any) => {
    const pointer = e.pointer;
    socket?.emit('cursor:move', {
      x: pointer.x,
      y: pointer.y,
      section: 'CANVAS',
    });
  };

  const handleRemoteObjectAdd = ({ object }: any) => {
    const fabricObj = createFabricObject(object);
    if (fabricObj && fabricCanvasRef.current) {
      setIsDrawing(true);
      fabricCanvasRef.current.add(fabricObj);
      fabricCanvasRef.current.renderAll();
      setIsDrawing(false);
    }
  };

  const handleRemoteObjectUpdate = ({ object }: any) => {
    if (!fabricCanvasRef.current) return;

    const fabricObj = fabricCanvasRef.current.getObjects().find((o: any) => o.id === object.id);
    if (fabricObj) {
      fabricObj.set({
        left: object.x,
        top: object.y,
        scaleX: object.scaleX,
        scaleY: object.scaleY,
        angle: object.rotation,
      });
      fabricCanvasRef.current.renderAll();
    }
  };

  const handleRemoteObjectDelete = ({ objectId }: any) => {
    if (!fabricCanvasRef.current) return;

    const fabricObj = fabricCanvasRef.current.getObjects().find((o: any) => o.id === objectId);
    if (fabricObj) {
      fabricCanvasRef.current.remove(fabricObj);
      fabricCanvasRef.current.renderAll();
    }
  };

  const fabricObjectToData = (obj: any) => {
    return {
      type: obj.type.toUpperCase(),
      x: obj.left,
      y: obj.top,
      width: obj.width * (obj.scaleX || 1),
      height: obj.height * (obj.scaleY || 1),
      rotation: obj.angle || 0,
      fill: obj.fill,
      stroke: obj.stroke,
      strokeWidth: obj.strokeWidth,
      data: obj.text ? { text: obj.text } : {},
    };
  };

  const addShape = (shapeType: 'rectangle' | 'circle' | 'text' | 'line') => {
    if (!fabricCanvasRef.current) return;

    let shape: fabric.Object | null = null;

    switch (shapeType) {
      case 'rectangle':
        shape = new fabric.Rect({
          left: 100,
          top: 100,
          width: 150,
          height: 100,
          fill: '#3B82F6',
        });
        break;
      case 'circle':
        shape = new fabric.Circle({
          left: 100,
          top: 100,
          radius: 50,
          fill: '#10B981',
        });
        break;
      case 'text':
        shape = new fabric.Text('Double click to edit', {
          left: 100,
          top: 100,
          fontSize: 20,
        });
        break;
      case 'line':
        shape = new fabric.Line([100, 100, 300, 100], {
          stroke: '#000000',
          strokeWidth: 2,
        });
        break;
    }

    if (shape) {
      fabricCanvasRef.current.add(shape);
      fabricCanvasRef.current.setActiveObject(shape);
      fabricCanvasRef.current.renderAll();
    }
  };

  const deleteSelected = () => {
    if (!fabricCanvasRef.current) return;

    const activeObject = fabricCanvasRef.current.getActiveObject();
    if (activeObject) {
      fabricCanvasRef.current.remove(activeObject);
      fabricCanvasRef.current.renderAll();
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="border-b px-4 py-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">Canvas</h2>
        <div className="flex items-center space-x-1">
          <Button
            variant={tool === 'select' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setTool('select')}
          >
            <MousePointer className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => addShape('rectangle')}>
            <Square className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => addShape('circle')}>
            <Circle className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => addShape('line')}>
            <Minus className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => addShape('text')}>
            <Type className="w-4 h-4" />
          </Button>
          <div className="w-px h-6 bg-gray-300 mx-1" />
          <Button variant="ghost" size="sm" onClick={deleteSelected}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
