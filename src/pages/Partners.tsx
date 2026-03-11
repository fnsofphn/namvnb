import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { storageService } from '@/services/storageService';
import { GlassCard } from '@/components/ui/Cards';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import PartnerForm from '@/components/forms/PartnerForm';
import { Handshake, Plus, ExternalLink, X, Trash2, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Partners() {
  const queryClient = useQueryClient();
  const [selectedPartner, setSelectedPartner] = useState<any | null>(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    website: '',
    contact_email: '',
    logo_url: ''
  });
  const [uploading, setUploading] = useState(false);

  const { data: partners, isLoading } = useQuery({
    queryKey: ['partners'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('partners')
        .select('*')
        .order('name', { ascending: true });
      if (error && error.code !== '42P01') throw error;
      return data || [];
    }
  });

  const createPartner = useMutation({
    mutationFn: async (newItem: any) => {
      const { error } = await supabase.from('partners').insert(newItem);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['partners'] })
  });

  const updatePartner = useMutation({
    mutationFn: async ({ id, ...updates }: any) => {
      const { error } = await supabase.from('partners').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setSelectedPartner(null);
    }
  });

  const deletePartner = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('partners').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setSelectedPartner(null);
    }
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    try {
      const path = `${Date.now()}_${file.name}`;
      const url = await storageService.uploadFile('partner-logos', path, file);
      setFormData(prev => ({ ...prev, logo_url: url }));
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updatePartner.mutate({ id: editingItem.id, ...formData });
    } else {
      createPartner.mutate(formData);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ name: '', category: '', description: '', website: '', contact_email: '', logo_url: '' });
    setEditingItem(null);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      category: item.category || '',
      description: item.description || '',
      website: item.website || '',
      contact_email: item.contact_email || '',
      logo_url: item.logo_url || ''
    });
    setIsModalOpen(true);
    setSelectedPartner(null); // Close detail view if open
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Mạng lưới đối tác
          </h1>
          <p className="text-slate-400 mt-1">Những cộng tác viên và khách hàng đáng tin cậy của chúng tôi.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium px-4 py-2 rounded-xl transition-colors shadow-[0_0_15px_rgba(34,211,238,0.3)]"
        >
          <Plus className="w-5 h-5" />
          <span>Thêm đối tác</span>
        </button>
      </header>

      <GlassCard className="flex-1 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {partners && partners.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {partners.map((partner: any) => (
                  <div 
                    key={partner.id} 
                    onClick={() => setSelectedPartner(partner)}
                    className="group relative flex flex-col items-center justify-center p-6 bg-slate-900/50 border border-white/5 rounded-2xl hover:border-cyan-500/50 hover:bg-slate-800/80 transition-all cursor-pointer shadow-lg hover:shadow-[0_0_20px_rgba(34,211,238,0.15)]"
                  >
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); openEditModal(partner); }} className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setItemToDelete(partner.id); setIsConfirmOpen(true); }} className="p-1.5 bg-red-500/20 hover:bg-red-500/40 rounded-lg text-red-400 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center p-4 mb-4 shadow-inner">
                      {partner.logo_url ? (
                        <img src={partner.logo_url} alt={partner.name} className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                      ) : (
                        <Handshake className="w-10 h-10 text-slate-300" />
                      )}
                    </div>
                    <h3 className="font-bold text-slate-200 text-center group-hover:text-cyan-400 transition-colors">{partner.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{partner.category || 'Đối tác'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4">
                <Handshake className="w-12 h-12 opacity-20" />
                <p>Không tìm thấy đối tác nào. Hãy thêm đối tác đầu tiên của bạn!</p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Partner Detail Modal */}
      <AnimatePresence>
        {selectedPartner && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPartner(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-3xl p-8 shadow-2xl z-10"
            >
              <button 
                onClick={() => setSelectedPartner(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex flex-col items-center mb-6">
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center p-6 mb-4 shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                  {selectedPartner.logo_url ? (
                    <img src={selectedPartner.logo_url} alt={selectedPartner.name} className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                  ) : (
                    <Handshake className="w-12 h-12 text-slate-300" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-white text-center">{selectedPartner.name}</h2>
                <span className="text-sm font-medium text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20 mt-2">
                  {selectedPartner.category || 'Đối tác chiến lược'}
                </span>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Mô tả</h4>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {selectedPartner.description || 'Không có mô tả cho đối tác này.'}
                  </p>
                </div>
                
                {selectedPartner.website && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Trang web</h4>
                    <a 
                      href={selectedPartner.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 text-sm"
                    >
                      {selectedPartner.website}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
                
                {selectedPartner.contact_email && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Liên hệ</h4>
                    <p className="text-slate-300 text-sm">{selectedPartner.contact_email}</p>
                  </div>
                )}
              </div>
              
              <div className="mt-8 flex gap-3">
                <button 
                  onClick={() => openEditModal(selectedPartner)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-xl transition-colors"
                >
                  Chỉnh sửa chi tiết
                </button>
                <button 
                  onClick={() => { setItemToDelete(selectedPartner.id); setIsConfirmOpen(true); }}
                  className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-medium py-2.5 rounded-xl transition-colors"
                >
                  Xóa đối tác
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? "Chỉnh sửa đối tác" : "Thêm đối tác"}>
        <PartnerForm 
          formData={formData} 
          setFormData={setFormData} 
          onSubmit={handleSubmit} 
          isEditing={!!editingItem} 
          uploading={uploading} 
          handleFileUpload={handleFileUpload} 
        />
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          if (itemToDelete) deletePartner.mutate(itemToDelete);
        }}
        title="Xóa đối tác"
        message="Bạn có chắc chắn muốn xóa đối tác này không? Hành động này không thể hoàn tác."
      />
    </div>
  );
}
