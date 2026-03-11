import React, { useState } from 'react';
import { useResources, useCreateResource, useUpdateResource, useDeleteResource } from '@/hooks/useResources';
import { storageService } from '@/services/storageService';
import { GlassCard } from '@/components/ui/Cards';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Library, Plus, Search, FileText, Image as ImageIcon, FileVideo, Download, ExternalLink, Trash2, Edit2 } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    type: 'document',
    url: '',
    size: ''
  });
  const [uploading, setUploading] = useState(false);

  const { data: resources, isLoading } = useResources();
  const createResource = useCreateResource();
  const updateResource = useUpdateResource();
  const deleteResource = useDeleteResource();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    try {
      const path = `${Date.now()}_${file.name}`;
      const url = await storageService.uploadFile('uploads', path, file);
      
      let type = 'document';
      if (file.type.includes('image')) type = 'image';
      if (file.type.includes('video')) type = 'video';
      if (file.type.includes('pdf')) type = 'pdf';

      const size = (file.size / 1024 / 1024).toFixed(2) + ' MB';

      setFormData(prev => ({ 
        ...prev, 
        url,
        type,
        size,
        title: prev.title || file.name
      }));
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateResource.mutate({ id: editingItem.id, ...formData });
    } else {
      createResource.mutate(formData);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ title: '', type: 'document', url: '', size: '' });
    setEditingItem(null);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      type: item.type || 'document',
      url: item.url || '',
      size: item.size || ''
    });
    setIsModalOpen(true);
  };

  const filteredResources = resources?.filter((res: any) => 
    res.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    res.type?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="w-8 h-8 text-red-400" />;
      case 'image': return <ImageIcon className="w-8 h-8 text-blue-400" />;
      case 'video': return <FileVideo className="w-8 h-8 text-purple-400" />;
      default: return <FileText className="w-8 h-8 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Thư viện tài nguyên
          </h1>
          <p className="text-slate-400 mt-1">Trung tâm lưu trữ tất cả tài sản và tài liệu của nhóm.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Tìm kiếm tài nguyên..."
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
            <span>Tải lên</span>
          </button>
        </div>
      </header>

      <GlassCard className="flex-1 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {filteredResources.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredResources.map((resource: any) => (
                  <div key={resource.id} className="bg-slate-900/50 border border-white/5 rounded-xl p-4 hover:border-white/20 transition-all group flex flex-col">
                    <div className="aspect-square bg-slate-800/50 rounded-lg mb-4 flex items-center justify-center relative overflow-hidden">
                      {resource.type === 'image' && resource.url ? (
                        <img src={resource.url} alt={resource.title} className="w-full h-full object-cover" />
                      ) : (
                        getIcon(resource.type)
                      )}
                      <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-sm">
                        {resource.url && (
                          <>
                            <a href={resource.url} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors" title="Xem trước">
                              <ExternalLink className="w-5 h-5" />
                            </a>
                            <a href={resource.url} download className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors" title="Tải xuống">
                              <Download className="w-5 h-5" />
                            </a>
                          </>
                        )}
                        <button onClick={() => openEditModal(resource)} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors" title="Chỉnh sửa">
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button onClick={() => { setItemToDelete(resource.id); setIsConfirmOpen(true); }} className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-lg text-red-400 transition-colors" title="Xóa">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-slate-200 truncate" title={resource.title}>{resource.title}</h3>
                      <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                        <span className="uppercase font-medium">{resource.type}</span>
                        <span>{resource.size || 'Kích thước không rõ'}</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        Đã thêm {format(new Date(resource.created_at || Date.now()), 'dd MMM, yyyy', { locale: vi })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4">
                <Library className="w-12 h-12 opacity-20" />
                <p>Không tìm thấy tài nguyên. Hãy tải tệp lên để xây dựng thư viện của bạn.</p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? "Chỉnh sửa tài nguyên" : "Tải lên tài nguyên"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tệp</label>
            <input type="file" onChange={handleFileUpload} disabled={uploading} className="w-full text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-cyan-500/10 file:text-cyan-400 hover:file:bg-cyan-500/20" />
            {uploading && <p className="text-xs text-cyan-400 mt-1">Đang tải lên...</p>}
            {formData.url && !uploading && (
              <p className="text-xs text-slate-400 mt-1 truncate">Tệp hiện tại: {formData.url}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tiêu đề *</label>
            <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Loại</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50">
                <option value="document">Tài liệu</option>
                <option value="pdf">PDF</option>
                <option value="image">Hình ảnh</option>
                <option value="video">Video</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Kích thước</label>
              <input type="text" value={formData.size} onChange={e => setFormData({...formData, size: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" placeholder="VD: 2.5 MB" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">URL</label>
            <input type="url" value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
          </div>
          <button type="submit" disabled={uploading} className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium py-2.5 rounded-xl transition-colors mt-6">
            {editingItem ? 'Cập nhật tài nguyên' : 'Lưu tài nguyên'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          if (itemToDelete) deleteResource.mutate(itemToDelete);
        }}
        title="Xóa tài nguyên"
        message="Bạn có chắc chắn muốn xóa tài nguyên này không? Hành động này không thể hoàn tác."
      />
    </div>
  );
}
