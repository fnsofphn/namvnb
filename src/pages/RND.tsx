import React, { useState } from 'react';
import { useRndIdeas, useCreateRndIdea, useUpdateRndIdea, useDeleteRndIdea } from '@/hooks/useRndIdeas';
import { GlassCard, GlowCard } from '@/components/ui/Cards';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Lightbulb, Plus, ThumbsUp, Star, Search, Trash2, Edit2 } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function RND() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    author: ''
  });

  const { data: ideas, isLoading } = useRndIdeas();
  const createIdea = useCreateRndIdea();
  const updateIdea = useUpdateRndIdea();
  const deleteIdea = useDeleteRndIdea();

  const handleVote = (id: string, currentVotes: number) => {
    updateIdea.mutate({ id, votes: (currentVotes || 0) + 1 });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateIdea.mutate({ id: editingItem.id, ...formData });
    } else {
      createIdea.mutate({ ...formData, votes: 0 });
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', author: '' });
    setEditingItem(null);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      description: item.description || '',
      author: item.author || ''
    });
    setIsModalOpen(true);
  };

  const filteredIdeas = ideas?.filter((idea: any) => 
    idea.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    idea.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const topIdea = ideas && ideas.length > 0 ? [...ideas].sort((a: any, b: any) => (b.votes || 0) - (a.votes || 0))[0] : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Nghiên cứu & Phát triển
          </h1>
          <p className="text-slate-400 mt-1">Đổi mới, chia sẻ ý tưởng và bình chọn cho ý tưởng tốt nhất.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Tìm kiếm ý tưởng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 bg-slate-900/50 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>
          <button 
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium px-4 py-2 rounded-xl transition-colors shadow-[0_0_15px_rgba(245,158,11,0.3)]"
          >
            <Plus className="w-5 h-5" />
            <span>Ý tưởng mới</span>
          </button>
        </div>
      </header>

      {topIdea && !searchTerm && (
        <GlowCard className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/30 group">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/50 shrink-0">
              <Star className="w-6 h-6 text-amber-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
                  Ý tưởng của tuần
                </span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditModal(topIdea)} className="p-1.5 text-slate-400 hover:text-amber-400 bg-slate-800/50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => { setItemToDelete(topIdea.id); setIsConfirmOpen(true); }} className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800/50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{topIdea.title}</h2>
              <p className="text-slate-300 mb-4">{topIdea.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <span>Bởi {topIdea.author || 'Ẩn danh'}</span>
                  <span>•</span>
                  <span>{format(new Date(topIdea.created_at || Date.now()), 'dd MMM, yyyy', { locale: vi })}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-white/10">
                  <button onClick={() => handleVote(topIdea.id, topIdea.votes)} className="hover:text-amber-400 transition-colors">
                    <ThumbsUp className="w-4 h-4 text-amber-400" />
                  </button>
                  <span className="font-medium text-slate-200">{topIdea.votes || 0} Bình chọn</span>
                </div>
              </div>
            </div>
          </div>
        </GlowCard>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
          </div>
        ) : filteredIdeas.length > 0 ? (
          filteredIdeas.filter((idea: any) => idea.id !== topIdea?.id).map((idea: any) => (
            <GlassCard key={idea.id} className="flex flex-col group">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-slate-200">{idea.title}</h3>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditModal(idea)} className="text-slate-400 hover:text-amber-400">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => { setItemToDelete(idea.id); setIsConfirmOpen(true); }} className="text-slate-400 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-sm text-slate-400 line-clamp-3 mb-4">{idea.description}</p>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                <div className="text-xs text-slate-500">
                  {idea.author || 'Ẩn danh'} • {format(new Date(idea.created_at || Date.now()), 'dd MMM', { locale: vi })}
                </div>
                <button 
                  onClick={() => handleVote(idea.id, idea.votes)}
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-amber-400 bg-slate-800/50 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-white/5 hover:border-amber-500/30 transition-all"
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>{idea.votes || 0}</span>
                </button>
              </div>
            </GlassCard>
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-slate-500 space-y-4">
            <Lightbulb className="w-12 h-12 opacity-20" />
            <p>Không tìm thấy ý tưởng nào. Hãy là người đầu tiên chia sẻ!</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? "Chỉnh sửa ý tưởng" : "Gửi ý tưởng"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tiêu đề *</label>
            <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-amber-500/50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Mô tả *</label>
            <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-amber-500/50 h-32" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tác giả</label>
            <input type="text" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-amber-500/50" />
          </div>
          <button type="submit" className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium py-2.5 rounded-xl transition-colors mt-6">
            {editingItem ? 'Cập nhật ý tưởng' : 'Gửi ý tưởng'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          if (itemToDelete) deleteIdea.mutate(itemToDelete);
        }}
        title="Xóa ý tưởng"
        message="Bạn có chắc chắn muốn xóa ý tưởng này không? Hành động này không thể hoàn tác."
      />
    </div>
  );
}
