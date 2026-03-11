import React from 'react';

interface PartnerFormProps {
  formData: any;
  setFormData: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  isEditing: boolean;
  uploading: boolean;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function PartnerForm({ formData, setFormData, onSubmit, isEditing, uploading, handleFileUpload }: PartnerFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Logo</label>
        <input type="file" accept="image/*" onChange={handleFileUpload} disabled={uploading} className="w-full text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-cyan-500/10 file:text-cyan-400 hover:file:bg-cyan-500/20" />
        {uploading && <p className="text-xs text-cyan-400 mt-1">Đang tải lên...</p>}
        {formData.logo_url && !uploading && (
          <div className="mt-2 w-16 h-16 bg-white rounded-full flex items-center justify-center p-2">
            <img src={formData.logo_url} alt="Logo preview" className="max-w-full max-h-full object-contain" />
          </div>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Tên *</label>
        <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Danh mục</label>
        <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" placeholder="VD: Đối tác chiến lược, Khách hàng" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Mô tả</label>
        <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50 h-24" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Trang web</label>
          <input type="url" value={formData.website} onChange={e => setFormData({...formData, website: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Email liên hệ</label>
          <input type="email" value={formData.contact_email} onChange={e => setFormData({...formData, contact_email: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
        </div>
      </div>
      <button type="submit" disabled={uploading} className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium py-2.5 rounded-xl transition-colors mt-6">
        {isEditing ? 'Cập nhật đối tác' : 'Lưu đối tác'}
      </button>
    </form>
  );
}
