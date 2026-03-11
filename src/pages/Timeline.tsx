import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { GlassCard } from '@/components/ui/Cards';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Clock, Plus, Flag, CheckCircle2, Circle, Trash2, Edit2 } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function Timeline() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    type: 'event',
    status: 'pending'
  });

  const { data: events, isLoading } = useQuery({
    queryKey: ['timeline'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('timeline')
        .select('*')
        .order('date', { ascending: false });
      if (error && error.code !== '42P01') throw error;
      return data || [];
    }
  });

  const createEvent = useMutation({
    mutationFn: async (newItem: any) => {
      const { error } = await supabase.from('timeline').insert(newItem);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timeline'] })
  });

  const updateEvent = useMutation({
    mutationFn: async ({ id, ...updates }: any) => {
      const { error } = await supabase.from('timeline').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timeline'] })
  });

  const deleteEvent = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('timeline').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timeline'] })
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateEvent.mutate({ id: editingItem.id, ...formData });
    } else {
      createEvent.mutate(formData);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', date: '', type: 'event', status: 'pending' });
    setEditingItem(null);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      description: item.description || '',
      date: item.date ? new Date(item.date).toISOString().split('T')[0] : '',
      type: item.type || 'event',
      status: item.status || 'pending'
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Dòng thời gian dự án
          </h1>
          <p className="text-slate-400 mt-1">Theo dõi các cột mốc và lịch sử dự án.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium px-4 py-2 rounded-xl transition-colors shadow-[0_0_15px_rgba(34,211,238,0.3)]"
        >
          <Plus className="w-5 h-5" />
          <span>Thêm sự kiện</span>
        </button>
      </header>

      <GlassCard className="p-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : events && events.length > 0 ? (
          <div className="relative border-l-2 border-slate-800 ml-4 md:ml-6 space-y-12">
            {events.map((event: any, index: number) => (
              <div key={event.id} className="relative pl-8 md:pl-12 group">
                {/* Timeline dot */}
                <div className="absolute -left-[11px] top-1 w-5 h-5 rounded-full bg-slate-950 border-2 border-cyan-500 flex items-center justify-center group-hover:scale-125 transition-transform shadow-[0_0_10px_rgba(34,211,238,0.5)]">
                  {event.type === 'milestone' ? (
                    <Flag className="w-2.5 h-2.5 text-cyan-400" />
                  ) : event.status === 'completed' ? (
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                  ) : (
                    <Circle className="w-2.5 h-2.5 text-slate-400" />
                  )}
                </div>
                
                {/* Content */}
                <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 hover:border-white/20 transition-colors relative">
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEditModal(event)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => { setItemToDelete(event.id); setIsConfirmOpen(true); }} className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-lg text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3 pr-20">
                    <h3 className="text-xl font-bold text-slate-200">{event.title}</h3>
                    <span className="text-sm font-medium text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-lg border border-cyan-500/20 w-fit">
                      {format(new Date(event.date || Date.now()), 'dd MMMM, yyyy', { locale: vi })}
                    </span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">{event.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500 space-y-4">
            <Clock className="w-12 h-12 opacity-20" />
            <p>Không tìm thấy sự kiện nào. Hãy thêm cột mốc đầu tiên của bạn!</p>
          </div>
        )}
      </GlassCard>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? "Chỉnh sửa sự kiện" : "Thêm sự kiện"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tiêu đề *</label>
            <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Mô tả</label>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50 h-24" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Ngày *</label>
              <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Loại</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50">
                <option value="event">Sự kiện</option>
                <option value="milestone">Cột mốc</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Trạng thái</label>
            <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50">
              <option value="pending">Đang chờ</option>
              <option value="completed">Đã hoàn thành</option>
            </select>
          </div>
          <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium py-2.5 rounded-xl transition-colors mt-6">
            {editingItem ? 'Cập nhật sự kiện' : 'Thêm sự kiện'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          if (itemToDelete) deleteEvent.mutate(itemToDelete);
        }}
        title="Xóa sự kiện"
        message="Bạn có chắc chắn muốn xóa sự kiện này không? Hành động này không thể hoàn tác."
      />
    </div>
  );
}
