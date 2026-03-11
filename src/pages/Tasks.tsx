import React, { useState, useEffect } from 'react';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '@/hooks/useTasks';
import { storageService } from '@/services/storageService';
import { GlassCard } from '@/components/ui/Cards';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import TaskForm from '@/components/forms/TaskForm';
import TaskDetailModal from '@/components/ui/TaskDetailModal';
import { Plus, Search, Filter, MoreVertical, Calendar, Paperclip, Trash2, Edit2, CheckSquare } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { motion } from 'motion/react';
import { supabase } from '@/lib/supabaseClient';
import { useQueryClient } from '@tanstack/react-query';

const STATUSES = [
  { id: 'todo', label: 'Cần làm', color: 'bg-slate-500' },
  { id: 'in_progress', label: 'Đang làm', color: 'bg-blue-500' },
  { id: 'review', label: 'Đang duyệt', color: 'bg-purple-500' },
  { id: 'done', label: 'Hoàn thành', color: 'bg-emerald-500' },
];

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  medium: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  urgent: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const PRIORITY_LABELS: Record<string, string> = {
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
  urgent: 'Khẩn cấp',
};

export default function Tasks() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignee: '',
    start_date: '',
    deadline: '',
    priority: 'medium',
    status: 'todo',
    notes: '',
    attachments: [] as string[]
  });
  const [uploading, setUploading] = useState(false);

  const { data: tasks, isLoading } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  useEffect(() => {
    const channel = supabase.channel('tasks_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        queryClient.invalidateQueries({ queryKey: ['tasks'] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const filteredTasks = tasks?.filter((task: any) => 
    task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      updateTask.mutate({ id: taskId, status });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    try {
      const path = `${Date.now()}_${file.name}`;
      const url = await storageService.uploadFile('uploads', path, file);
      setFormData(prev => ({ ...prev, attachments: [...(prev.attachments || []), url] }));
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      updateTask.mutate({ id: editingTask.id, ...formData });
    } else {
      createTask.mutate(formData);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', assignee: '', start_date: '', deadline: '', priority: 'medium', status: 'todo', notes: '', attachments: [] });
    setEditingTask(null);
  };

  const openEditModal = (task: any) => {
    setEditingTask(task);
    setFormData({
      title: task.title || '',
      description: task.description || '',
      assignee: task.assignee || '',
      start_date: task.start_date ? new Date(task.start_date).toISOString().slice(0, 16) : '',
      deadline: task.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : '',
      priority: task.priority || 'medium',
      status: task.status || 'todo',
      notes: task.notes || '',
      attachments: task.attachments || []
    });
    setIsDetailModalOpen(false);
    setIsModalOpen(true);
  };

  const openDetailModal = (task: any) => {
    setSelectedTask(task);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Quản lý công việc
          </h1>
          <p className="text-slate-400 mt-1">Tổ chức và theo dõi tiến độ của nhóm.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Tìm kiếm công việc..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 bg-slate-900/50 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
          </div>
          <button 
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium px-4 py-2 rounded-xl transition-colors shadow-[0_0_15px_rgba(34,211,238,0.3)]"
          >
            <Plus className="w-5 h-5" />
            <span>Công việc mới</span>
          </button>
        </div>
      </header>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-6 overflow-hidden">
          {STATUSES.map(status => (
            <div 
              key={status.id}
              className="flex flex-col h-full bg-slate-900/30 rounded-2xl border border-white/5 overflow-hidden"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status.id)}
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/50">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${status.color}`} />
                  <h3 className="font-semibold text-slate-200">{status.label}</h3>
                  <span className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full">
                    {filteredTasks.filter((t: any) => t.status === status.id).length}
                  </span>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {filteredTasks
                  .filter((task: any) => task.status === status.id)
                  .map((task: any) => {
                    const checkpoints = task.task_checkpoints || [];
                    const completedCheckpoints = checkpoints.filter((c: any) => c.completed).length;
                    const progress = checkpoints.length > 0 ? (completedCheckpoints / checkpoints.length) * 100 : 0;

                    return (
                      <motion.div
                        layoutId={task.id}
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e as any, task.id)}
                        onClick={() => openDetailModal(task)}
                        className="bg-slate-800/50 border border-white/10 rounded-xl p-4 cursor-grab active:cursor-grabbing hover:border-white/20 hover:bg-slate-800 transition-all shadow-lg group relative"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-slate-200 pr-8">{task.title}</h4>
                          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={(e) => { e.stopPropagation(); openEditModal(task); }} className="text-slate-400 hover:text-cyan-400 bg-slate-900/80 p-1.5 rounded-md">
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); setTaskToDelete(task.id); setIsConfirmOpen(true); }} className="text-slate-400 hover:text-red-400 bg-slate-900/80 p-1.5 rounded-md">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-3">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${PRIORITY_COLORS[task.priority || 'medium']}`}>
                            {PRIORITY_LABELS[task.priority || 'medium']}
                          </span>
                        </div>

                        {task.description && (
                          <p className="text-sm text-slate-400 mb-4 line-clamp-2">{task.description}</p>
                        )}

                        {checkpoints.length > 0 && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                              <span className="flex items-center gap-1"><CheckSquare className="w-3 h-3" /> {completedCheckpoints}/{checkpoints.length}</span>
                              <span>{Math.round(progress)}%</span>
                            </div>
                            <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
                              <div 
                                className="bg-cyan-500 h-1 rounded-full transition-all duration-300" 
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-[10px] font-bold text-white" title={task.assignee}>
                              {task.assignee ? task.assignee.substring(0, 2).toUpperCase() : 'UN'}
                            </div>
                            {task.task_proofs && task.task_proofs.length > 0 && (
                              <div className="flex items-center text-xs text-slate-500" title="Proofs attached">
                                <Paperclip className="w-3 h-3 mr-1" />
                                {task.task_proofs.length}
                              </div>
                            )}
                          </div>
                          {task.deadline && (
                            <div className="flex items-center gap-1 text-xs text-slate-400 bg-slate-900/50 px-2 py-1 rounded-md">
                              <Calendar className="w-3 h-3" />
                              {format(new Date(task.deadline), 'dd MMM', { locale: vi })}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingTask ? "Chỉnh sửa công việc" : "Công việc mới"}>
        <TaskForm 
          formData={formData} 
          setFormData={setFormData} 
          onSubmit={handleSubmit} 
          isEditing={!!editingTask} 
          uploading={uploading} 
          handleFileUpload={handleFileUpload} 
        />
      </Modal>

      <TaskDetailModal 
        task={selectedTask} 
        isOpen={isDetailModalOpen} 
        onClose={() => setIsDetailModalOpen(false)} 
        onEdit={() => openEditModal(selectedTask)} 
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          if (taskToDelete) deleteTask.mutate(taskToDelete);
        }}
        title="Xóa công việc"
        message="Bạn có chắc chắn muốn xóa công việc này không? Hành động này không thể hoàn tác."
      />
    </div>
  );
}
