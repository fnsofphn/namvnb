import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center space-y-6">
      <div className="w-24 h-24 rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/50">
        <AlertTriangle className="w-12 h-12 text-red-400" />
      </div>
      <div>
        <h1 className="text-4xl font-bold text-white mb-2">404 - Không tìm thấy trang</h1>
        <p className="text-slate-400 max-w-md mx-auto">
          Trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
        </p>
      </div>
      <Link 
        to="/"
        className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium px-6 py-3 rounded-xl transition-colors shadow-[0_0_15px_rgba(34,211,238,0.3)]"
      >
        <Home className="w-5 h-5" />
        <span>Trở về Bảng điều khiển</span>
      </Link>
    </div>
  );
}
