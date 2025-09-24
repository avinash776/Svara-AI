'use client';

import TaskModal from '@/components/TaskModal';
import Button from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { apiClient } from '@/lib/api';
import { formatDate, getPriorityColor } from '@/lib/utils';
import { ApiResponse, Task } from '@/types';
import {
    closestCorners,
    DndContext,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';

interface KanbanColumnProps {
  title: string;
  status: Task['status'];
  tasks: Task[];
  onTaskCreate: (status: Task['status']) => void;
}

interface TaskCardProps {
  task: Task;
  isDragging?: boolean;
}

interface KanbanBoardProps {
  projectId?: string;
}

// Task Card Component
function TaskCard({ task, isDragging }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({
    id: task._id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging || isSortableDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group cursor-grab active:cursor-grabbing"
    >
      <Card className="mb-3 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-l-4 border-l-primary-300 group-hover:border-l-primary-500 bg-gradient-to-r from-white to-secondary-50/30">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <h4 className="text-sm font-semibold text-secondary-900 line-clamp-2 flex-1 group-hover:text-primary-700 transition-colors">
              {task.title}
            </h4>
            <div className={`ml-2 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </div>
          </div>
          
          {task.description && (
            <p className="text-xs text-secondary-600 mb-3 line-clamp-2">
              {task.description}
            </p>
          )}
          
          <div className="flex items-center justify-between text-xs text-secondary-500">
            <span>{formatDate(task.createdAt)}</span>
            {task.deadline && (
              <span className={task.isOverdue ? 'text-danger-600 font-medium' : ''}>
                Due: {formatDate(task.deadline)}
              </span>
            )}
          </div>
          
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {task.tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded text-xs bg-secondary-100 text-secondary-700"
                >
                  {tag}
                </span>
              ))}
              {task.tags.length > 3 && (
                <span className="text-xs text-secondary-500">+{task.tags.length - 3}</span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Kanban Column Component
function KanbanColumn({ title, status, tasks, onTaskCreate }: KanbanColumnProps) {
  const columnColors = {
    todo: 'border-secondary-300/50 bg-gradient-to-br from-secondary-50/80 to-secondary-100/50',
    'in-progress': 'border-primary-300/50 bg-gradient-to-br from-primary-50/80 to-primary-100/50',
    done: 'border-success-300/50 bg-gradient-to-br from-success-50/80 to-success-100/50',
  };

  const headerColors = {
    todo: 'text-secondary-800',
    'in-progress': 'text-primary-800',
    done: 'text-success-800',
  };

  return (
    <div className={`group flex-1 min-w-80 p-6 rounded-2xl border-2 backdrop-blur-sm transition-all duration-300 hover:shadow-lg ${columnColors[status]}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <h3 className={`font-bold text-lg ${headerColors[status]}`}>{title}</h3>
          <span className="bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-semibold text-secondary-700 shadow-sm">
            {tasks.length}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onTaskCreate(status)}
          className="opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </Button>
      </div>
      
      <SortableContext items={tasks.map(task => task._id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2 min-h-32">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
          {tasks.length === 0 && (
            <div className="text-center py-8 text-secondary-400">
              <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-sm">No tasks</p>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

// Main Kanban Board Component
export default function KanbanBoard({ projectId }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskModalStatus, setTaskModalStatus] = useState<Task['status']>('todo');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const url = projectId ? `/tasks/all?projectId=${projectId}` : '/tasks/all';
      const response = await apiClient.get<ApiResponse<Task[]>>(url);
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      toast.error('Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find(t => t._id === active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || active.id === over.id) return;

    const activeTask = tasks.find(t => t._id === active.id);
    const overTask = tasks.find(t => t._id === over.id);

    if (!activeTask) return;

    // Determine the new status based on which column the task was dropped
    let newStatus: Task['status'] = activeTask.status;
    
    if (overTask) {
      newStatus = overTask.status;
    } else {
      // If dropped on a column header or empty area, determine status from container
      const overContainer = over.data?.current?.sortable?.containerId;
      if (overContainer) {
        newStatus = overContainer as Task['status'];
      }
    }

    // Only update if status actually changed
    if (newStatus !== activeTask.status) {
      try {
        // Optimistically update the UI
        setTasks(prev => prev.map(task => 
          task._id === activeTask._id 
            ? { ...task, status: newStatus }
            : task
        ));

        // Update on server
        await apiClient.put(`/tasks/${activeTask._id}`, { status: newStatus });
        toast.success('Task moved successfully');
      } catch (error) {
        // Revert on error
        setTasks(prev => prev.map(task => 
          task._id === activeTask._id 
            ? { ...task, status: activeTask.status }
            : task
        ));
        toast.error('Failed to move task');
      }
    }
  };

  const handleTaskCreate = (status: Task['status']) => {
    setTaskModalStatus(status);
    setShowTaskModal(true);
  };

  const handleTaskCreated = (newTask: Task) => {
    setTasks(prev => [newTask, ...prev]);
  };

  const todoTasks = tasks.filter(task => task.status === 'todo');
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress');
  const doneTasks = tasks.filter(task => task.status === 'done');

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="flex space-x-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex-1">
                <div className="h-6 bg-secondary-200 rounded mb-4"></div>
                <div className="space-y-3">
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className="h-32 bg-secondary-200 rounded-xl"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex space-x-6 overflow-x-auto min-h-96">
          <div className="group">
            <KanbanColumn
              title="To Do"
              status="todo"
              tasks={todoTasks}
              onTaskCreate={handleTaskCreate}
            />
          </div>
          
          <div className="group">
            <KanbanColumn
              title="In Progress"
              status="in-progress"
              tasks={inProgressTasks}
              onTaskCreate={handleTaskCreate}
            />
          </div>
          
          <div className="group">
            <KanbanColumn
              title="Done"
              status="done"
              tasks={doneTasks}
              onTaskCreate={handleTaskCreate}
            />
          </div>
        </div>

        <DragOverlay>
          {activeTask && <TaskCard task={activeTask} isDragging />}
        </DragOverlay>
      </DndContext>

      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        onTaskCreated={handleTaskCreated}
        initialStatus={taskModalStatus}
        projectId={projectId}
      />
    </div>
  );
}