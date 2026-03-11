import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CheckSquare, Square, Trash2, Plus, Paperclip, Calendar, Clock, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { checkpointService } from '@/services/checkpointService';
import { taskProofService } from '@/services/taskProofService';
import { storageService } from '@/services/storageService';
import { useQueryClient } from '@tanstack/react-query';

interface TaskDetailModalProps {
  task: any;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
}

export default function TaskDetailModal({ task, isOpen, onClose, onEdit }: TaskDetailModalProps) {
  const queryClient = useQueryClient();
  const [newCheckpoint, setNewCheckpoint] = useState('');
  const [uploading, setUploading] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'checkpoint' | 'proof', id: string } | null>(null);

  if (!task) return null;

  const checkpoints = task.task_checkpoints || [];
  const proofs = task.task_proofs || [];

  const completedCheckpoints = checkpoints.filter((c: any) => c.completed).length;
  const progress = checkpoints.length > 0 ? (completedCheckpoints / checkpoints.length) * 100 : 0;

  const handleAddCheckpoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckpoint.trim()) return;
    try {
      await checkpointService.create({ task_id: task.id, title: newCheckpoint, completed: false });
      setNewCheckpoint('');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    } catch (error) {
      console.error('Failed to add checkpoint:', error);
    }
  };

  const handleToggleCheckpoint = async (checkpoint: any) => {
    try {
      await checkpointService.update(checkpoint.id, { completed: !checkpoint.completed });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    } catch (error) {
      console.error('Failed to toggle checkpoint:', error);
    }
  };

  const handleDeleteItem = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'checkpoint') {
        await checkpointService.delete(itemToDelete.id);
      } else {
        await taskProofService.delete(itemToDelete.id);
      }
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setItemToDelete(null);
    } catch (error) {
      console.error(`Failed to delete ${itemToDelete.type}:`, error);
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    try {
      const path = `${Date.now()}_${file.name}`;
      const url = await storageService.uploadFile('task-proofs', path, file);
      await taskProofService.create({ task_id: task.id, file_url: url, file_name: file.name });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const priorityColors: Record<string, string> = {
    low: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    medium: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    urgent: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const statusColors: Record<string, string> = {
    todo: 'bg-slate-500',
    in_progress: 'bg-blue-500',
    review: 'bg-purple-500',
    done: 'bg-emerald-500',
  };

  const PRIORITY_LABELS: Record<string, string> = {
    low: 'Thấp',
    medium: 'Trung bình',
    high: 'Cao',
    urgent: 'Khẩn cấp',
  };

  const STATUS_LABELS: Record<string, string> = {
    todo: 'Cần làm',
    in_progress: 'Đang làm',
    review: 'Đang duyệt',
    done: 'Hoàn thành',
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Chi tiết công việc">
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white mb-2">{task.title}</h2>
              <div className="flex flex-wrap gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${priorityColors[task.priority || 'medium']}`}>
                  Ưu tiên: {PRIORITY_LABELS[task.priority || 'medium']}
                </span>
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                  <div className={`w-2 h-2 rounded-full ${statusColors[task.status || 'todo']}`} />
                  {STATUS_LABELS[task.status || 'todo']}
                </span>
              </div>
            </div>
            <button onClick={onEdit} className="text-sm font-medium text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-1.5 rounded-lg transition-colors">
              Chỉnh sửa
            </button>
          </div>

          {task.description && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-1">Mô tả</h3>
              <p className="text-slate-200 text-sm whitespace-pre-wrap">{task.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 bg-slate-900/50 p-4 rounded-xl border border-white/5">
            <div>
              <h3 className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Ngày bắt đầu
              </h3>
              <p className="text-sm text-slate-300">
                {task.start_date ? format(new Date(task.start_date), 'dd MMM, yyyy HH:mm', { locale: vi }) : 'Chưa đặt'}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Hạn hoàn thành
              </h3>
              <p className="text-sm text-slate-300">
                {task.deadline ? format(new Date(task.deadline), 'dd MMM, yyyy HH:mm', { locale: vi }) : 'Chưa đặt'}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-cyan-400" />
                Checkpoints
              </h3>
              <span className="text-xs text-slate-500">{completedCheckpoints} / {checkpoints.length}</span>
            </div>
            
            {checkpoints.length > 0 && (
              <div className="w-full bg-slate-800 rounded-full h-1.5 mb-4 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-2">
              {checkpoints.map((cp: any) => (
                <div key={cp.id} className="flex items-center justify-between group bg-slate-900/50 p-2 rounded-lg border border-white/5 hover:border-white/10 transition-colors">
                  <button 
                    onClick={() => handleToggleCheckpoint(cp)}
                    className="flex items-center gap-3 flex-1 text-left"
                  >
                    {cp.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span className={`text-sm ${cp.completed ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                      {cp.title}
                    </span>
                  </button>
                  <button 
                    onClick={() => setItemToDelete({ type: 'checkpoint', id: cp.id })}
                    className="p-1.5 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity rounded-md hover:bg-slate-800"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddCheckpoint} className="flex gap-2">
              <input 
                type="text" 
                value={newCheckpoint}
                onChange={(e) => setNewCheckpoint(e.target.value)}
                placeholder="Thêm checkpoint..."
                className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
              <button 
                type="submit"
                disabled={!newCheckpoint.trim()}
                className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors border border-white/5"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
              <Paperclip className="w-4 h-4 text-purple-400" />
              Minh chứng hoàn thành
            </h3>
            
            <div className="space-y-2 mb-4">
              {proofs.map((proof: any) => (
                <div key={proof.id} className="flex items-center justify-between group bg-slate-900/50 p-2.5 rounded-lg border border-white/5 hover:border-white/10 transition-colors">
                  <a 
                    href={proof.file_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 truncate"
                  >
                    <Paperclip className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{proof.file_name}</span>
                  </a>
                  <button 
                    onClick={() => setItemToDelete({ type: 'proof', id: proof.id })}
                    className="p-1.5 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity rounded-md hover:bg-slate-800 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {proofs.length === 0 && (
                <p className="text-xs text-slate-500 italic">Chưa có minh chứng nào được tải lên.</p>
              )}
            </div>

            <div className="relative">
              <input 
                type="file" 
                onChange={handleProofUpload} 
                disabled={uploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed" 
              />
              <div className={`flex items-center justify-center gap-2 w-full border-2 border-dashed ${uploading ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-slate-700 hover:border-slate-500 bg-slate-900/50 hover:bg-slate-800/50'} rounded-xl p-4 transition-colors`}>
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                    <span className="text-sm text-cyan-400 font-medium">Đang tải lên...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-400 font-medium">Tải lên tệp minh chứng</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleDeleteItem}
        title={`Xóa ${itemToDelete?.type === 'checkpoint' ? 'Checkpoint' : 'Minh chứng'}`}
        message={`Bạn có chắc chắn muốn xóa ${itemToDelete?.type === 'checkpoint' ? 'checkpoint' : 'minh chứng'} này không? Hành động này không thể hoàn tác.`}
      />
    </>
  );
}
