import React from 'react';

interface TaskFormProps {
  formData: any;
  setFormData: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  isEditing: boolean;
  uploading: boolean;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function TaskForm({ formData, setFormData, onSubmit, isEditing, uploading, handleFileUpload }: TaskFormProps) {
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
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Ngày bắt đầu</label>
          <input type="datetime-local" value={formData.start_date || ''} onChange={e => setFormData({...formData, start_date: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50 [color-scheme:dark]" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Hạn hoàn thành</label>
          <input type="datetime-local" value={formData.deadline || ''} onChange={e => setFormData({...formData, deadline: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50 [color-scheme:dark]" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Trạng thái</label>
          <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50">
            <option value="todo">Cần làm</option>
            <option value="in_progress">Đang làm</option>
            <option value="review">Đang duyệt</option>
            <option value="done">Hoàn thành</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Mức độ ưu tiên</label>
          <select value={formData.priority || 'medium'} onChange={e => setFormData({...formData, priority: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50">
            <option value="low">Thấp</option>
            <option value="medium">Trung bình</option>
            <option value="high">Cao</option>
            <option value="urgent">Khẩn cấp</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Người thực hiện</label>
        <input type="text" value={formData.assignee || ''} onChange={e => setFormData({...formData, assignee: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-cyan-500/50" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Đính kèm</label>
        <input type="file" onChange={handleFileUpload} disabled={uploading} className="w-full text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-cyan-500/10 file:text-cyan-400 hover:file:bg-cyan-500/20" />
        {uploading && <p className="text-xs text-cyan-400 mt-1">Đang tải lên...</p>}
        {formData.attachments?.length > 0 && (
          <div className="mt-2 text-xs text-slate-400">
            {formData.attachments.length} tệp đính kèm
          </div>
        )}
      </div>
      <button type="submit" disabled={uploading} className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium py-2.5 rounded-xl transition-colors mt-6">
        {isEditing ? 'Cập nhật công việc' : 'Tạo công việc'}
      </button>
    </form>
  );
}
