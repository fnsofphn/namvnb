import React from 'react';

interface ProductFormProps {
  formData: any;
  setFormData: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  isEditing: boolean;
  activeTabLabel: string;
}

export default function ProductForm({ formData, setFormData, onSubmit, isEditing, activeTabLabel }: ProductFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Tiêu đề *</label>
        <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Mô tả</label>
        <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50 h-24" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">URL Hình ảnh/Thumbnail</label>
        <input type="url" value={formData.thumbnail_url || formData.image_url} onChange={e => setFormData({...formData, thumbnail_url: e.target.value, image_url: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
      </div>
      <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium py-2.5 rounded-xl transition-colors mt-6">
        {isEditing ? `Cập nhật ${activeTabLabel.toLowerCase()}` : `Tạo ${activeTabLabel.toLowerCase()}`}
      </button>
    </form>
  );
}
