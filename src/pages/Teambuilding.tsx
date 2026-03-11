import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { storageService } from '@/services/storageService';
import { GlassCard } from '@/components/ui/Cards';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Users, Plus, Image as ImageIcon, Trash2, Edit2 } from 'lucide-react';

export default function Teambuilding() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    photo_count: 0,
    cover_url: ''
  });
  const [uploading, setUploading] = useState(false);

  const { data: albums, isLoading } = useQuery({
    queryKey: ['teambuilding'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('teambuilding')
        .select('*')
        .order('created_at', { ascending: false });
      if (error && error.code !== '42P01') throw error;
      return data || [];
    }
  });

  const createAlbum = useMutation({
    mutationFn: async (newItem: any) => {
      const { error } = await supabase.from('teambuilding').insert(newItem);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teambuilding'] })
  });

  const updateAlbum = useMutation({
    mutationFn: async ({ id, ...updates }: any) => {
      const { error } = await supabase.from('teambuilding').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teambuilding'] })
  });

  const deleteAlbum = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('teambuilding').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teambuilding'] })
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    try {
      const path = `${Date.now()}_${file.name}`;
      const url = await storageService.uploadFile('teambuilding-albums', path, file);
      setFormData(prev => ({ ...prev, cover_url: url }));
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateAlbum.mutate({ id: editingItem.id, ...formData });
    } else {
      createAlbum.mutate(formData);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ title: '', photo_count: 0, cover_url: '' });
    setEditingItem(null);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      photo_count: item.photo_count || 0,
      cover_url: item.cover_url || ''
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Teambuilding
          </h1>
          <p className="text-slate-400 mt-1">Những kỷ niệm và sự kiện của nhóm chúng ta.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium px-4 py-2 rounded-xl transition-colors shadow-[0_0_15px_rgba(34,211,238,0.3)]"
        >
          <Plus className="w-5 h-5" />
          <span>Album mới</span>
        </button>
      </header>

      <GlassCard className="flex-1 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {albums && albums.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {albums.map((album: any) => (
                  <div key={album.id} className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer">
                    {album.cover_url ? (
                      <img 
                        src={album.cover_url} 
                        alt={album.title} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                        <ImageIcon className="w-12 h-12 text-slate-600" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                    
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <button onClick={(e) => { e.stopPropagation(); openEditModal(album); }} className="p-2 bg-slate-900/80 hover:bg-slate-800 rounded-lg text-white transition-colors backdrop-blur-sm">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setItemToDelete(album.id); setIsConfirmOpen(true); }} className="p-2 bg-red-500/80 hover:bg-red-500 rounded-lg text-white transition-colors backdrop-blur-sm">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform">
                      <h3 className="text-lg font-bold text-white mb-1">{album.title}</h3>
                      <p className="text-sm text-slate-300">{album.photo_count || 0} ảnh</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4">
                <Users className="w-12 h-12 opacity-20" />
                <p>Không tìm thấy album teambuilding nào. Hãy tạo một album để chia sẻ kỷ niệm!</p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? "Chỉnh sửa Album" : "Album mới"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Ảnh bìa</label>
            <input type="file" accept="image/*" onChange={handleFileUpload} disabled={uploading} className="w-full text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-cyan-500/10 file:text-cyan-400 hover:file:bg-cyan-500/20" />
            {uploading && <p className="text-xs text-cyan-400 mt-1">Đang tải lên...</p>}
            {formData.cover_url && !uploading && (
              <div className="mt-2 relative w-full h-32 rounded-xl overflow-hidden border border-white/10">
                <img src={formData.cover_url} alt="Cover preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tiêu đề *</label>
            <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Số lượng ảnh</label>
            <input type="number" value={formData.photo_count} onChange={e => setFormData({...formData, photo_count: parseInt(e.target.value) || 0})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
          </div>
          <button type="submit" disabled={uploading} className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium py-2.5 rounded-xl transition-colors mt-6">
            {editingItem ? 'Cập nhật Album' : 'Tạo Album'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          if (itemToDelete) deleteAlbum.mutate(itemToDelete);
        }}
        title="Xóa Album"
        message="Bạn có chắc chắn muốn xóa album này không? Hành động này không thể hoàn tác."
      />
    </div>
  );
}
