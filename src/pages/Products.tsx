import React, { useState } from 'react';
import { useVideos, useCreateVideo, useUpdateVideo, useDeleteVideo } from '@/hooks/useVideos';
import { useCharacters, useCreateCharacter, useUpdateCharacter, useDeleteCharacter } from '@/hooks/useCharacters';
import { useScripts, useCreateScript, useUpdateScript, useDeleteScript } from '@/hooks/useScripts';
import { useDesigns, useCreateDesign, useUpdateDesign, useDeleteDesign } from '@/hooks/useDesigns';
import { GlassCard } from '@/components/ui/Cards';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import ProductForm from '@/components/forms/ProductForm';
import { Package, Video, Users, FileText, PenTool, Plus, Trash2, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'videos', label: 'Videos', icon: Video, singular: 'Video' },
  { id: 'characters', label: 'Nhân vật', icon: Users, singular: 'Nhân vật' },
  { id: 'scripts', label: 'Kịch bản', icon: FileText, singular: 'Kịch bản' },
  { id: 'designs', label: 'Thiết kế', icon: PenTool, singular: 'Thiết kế' },
];

export default function Products() {
  const [activeTab, setActiveTab] = useState('videos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    thumbnail_url: '',
    image_url: ''
  });

  const videos = useVideos();
  const characters = useCharacters();
  const scripts = useScripts();
  const designs = useDesigns();

  const createVideo = useCreateVideo();
  const updateVideo = useUpdateVideo();
  const deleteVideo = useDeleteVideo();

  const createCharacter = useCreateCharacter();
  const updateCharacter = useUpdateCharacter();
  const deleteCharacter = useDeleteCharacter();

  const createScript = useCreateScript();
  const updateScript = useUpdateScript();
  const deleteScript = useDeleteScript();

  const createDesign = useCreateDesign();
  const updateDesign = useUpdateDesign();
  const deleteDesign = useDeleteDesign();

  const getActiveData = () => {
    switch (activeTab) {
      case 'videos': return videos;
      case 'characters': return characters;
      case 'scripts': return scripts;
      case 'designs': return designs;
      default: return videos;
    }
  };

  const getActiveMutations = () => {
    switch (activeTab) {
      case 'videos': return { create: createVideo, update: updateVideo, remove: deleteVideo };
      case 'characters': return { create: createCharacter, update: updateCharacter, remove: deleteCharacter };
      case 'scripts': return { create: createScript, update: updateScript, remove: deleteScript };
      case 'designs': return { create: createDesign, update: updateDesign, remove: deleteDesign };
      default: return { create: createVideo, update: updateVideo, remove: deleteVideo };
    }
  };

  const { data, isLoading } = getActiveData();
  const { create, update, remove } = getActiveMutations();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      update.mutate({ id: editingItem.id, ...formData });
    } else {
      create.mutate(formData);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', thumbnail_url: '', image_url: '' });
    setEditingItem(null);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({
      title: item.title || item.name || '',
      description: item.description || '',
      thumbnail_url: item.thumbnail_url || '',
      image_url: item.image_url || ''
    });
    setIsModalOpen(true);
  };

  const currentTab = TABS.find(t => t.id === activeTab);

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Quản lý sản phẩm
          </h1>
          <p className="text-slate-400 mt-1">Quản lý tài sản kỹ thuật số và sản phẩm bàn giao.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium px-4 py-2 rounded-xl transition-colors shadow-[0_0_15px_rgba(34,211,238,0.3)]"
        >
          <Plus className="w-5 h-5" />
          <span>Thêm {currentTab?.singular.toLowerCase()}</span>
        </button>
      </header>

      <div className="flex space-x-2 p-1 bg-slate-900/50 rounded-2xl border border-white/5 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "relative px-4 py-2 text-sm font-medium rounded-xl flex items-center gap-2 transition-colors",
              activeTab === tab.id ? "text-white" : "text-slate-400 hover:text-slate-200"
            )}
          >
            {activeTab === tab.id && (
              <motion.div
                layoutId="active-tab"
                className="absolute inset-0 bg-slate-800 border border-white/10 rounded-xl"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      <GlassCard className="flex-1 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {data && data.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {data.map((item: any) => (
                  <div key={item.id} className="bg-slate-900/50 border border-white/5 rounded-xl p-4 hover:border-white/20 transition-colors group">
                    <div className="aspect-video bg-slate-800 rounded-lg mb-4 overflow-hidden relative">
                      {item.thumbnail_url || item.image_url ? (
                        <img src={item.thumbnail_url || item.image_url} alt={item.title || item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600">
                          <Package className="w-8 h-8" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 backdrop-blur-sm">
                        <button onClick={() => openEditModal(item)} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg text-sm font-medium border border-white/10 hover:bg-slate-800 flex items-center gap-2">
                          <Edit2 className="w-4 h-4" /> Chỉnh sửa
                        </button>
                        <button onClick={() => { setItemToDelete(item.id); setIsConfirmOpen(true); }} className="bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-sm font-medium border border-red-500/20 hover:bg-red-500/40 flex items-center gap-2">
                          <Trash2 className="w-4 h-4" /> Xóa
                        </button>
                      </div>
                    </div>
                    <h3 className="font-medium text-slate-200 truncate">{item.title || item.name || 'Không có tiêu đề'}</h3>
                    <p className="text-sm text-slate-500 mt-1 truncate">{item.description || 'Không có mô tả'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4">
                <Package className="w-12 h-12 opacity-20" />
                <p>Không tìm thấy {currentTab?.label.toLowerCase()}. Hãy tạo mới để bắt đầu.</p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? `Chỉnh sửa ${currentTab?.singular.toLowerCase()}` : `Thêm ${currentTab?.singular.toLowerCase()}`}>
        <ProductForm 
          formData={formData} 
          setFormData={setFormData} 
          onSubmit={handleSubmit} 
          isEditing={!!editingItem} 
          activeTabLabel={currentTab?.singular || 'Sản phẩm'} 
        />
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          if (itemToDelete) remove.mutate(itemToDelete);
        }}
        title="Xóa mục"
        message="Bạn có chắc chắn muốn xóa mục này không? Hành động này không thể hoàn tác."
      />
    </div>
  );
}
