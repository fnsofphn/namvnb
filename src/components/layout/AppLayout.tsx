import { Outlet, NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Package, 
  Lightbulb, 
  Library, 
  Users, 
  Clock, 
  Handshake, 
  Bot 
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Bảng điều khiển', path: '/', icon: LayoutDashboard },
  { name: 'Công việc', path: '/tasks', icon: CheckSquare },
  { name: 'Sản phẩm', path: '/products', icon: Package },
  { name: 'Nghiên cứu & Phát triển', path: '/rnd', icon: Lightbulb },
  { name: 'Tài nguyên', path: '/resources', icon: Library },
  { name: 'Teambuilding', path: '/teambuilding', icon: Users },
  { name: 'Dòng thời gian', path: '/timeline', icon: Clock },
  { name: 'Đối tác', path: '/partners', icon: Handshake },
  { name: 'Trợ lý AI', path: '/ai', icon: Bot },
];

export default function AppLayout() {
  return (
    <div className="flex h-screen bg-slate-950 text-slate-50 overflow-hidden font-sans selection:bg-cyan-500/30">
      {/* Sidebar */}
      <motion.aside 
        initial={{ x: -250 }}
        animate={{ x: 0 }}
        className="w-64 border-r border-white/10 bg-slate-900/50 backdrop-blur-xl flex flex-col"
      >
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.5)]">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
            VINABRAIN
          </h1>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-cyan-500/10 text-cyan-400 shadow-[inset_0_0_20px_rgba(34,211,238,0.1)] border border-cyan-500/20" 
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
              )}
            >
              <item.icon className={cn("w-5 h-5 transition-colors", "group-hover:text-cyan-400")} />
              <span className="font-medium text-sm tracking-wide">{item.name}</span>
            </NavLink>
          ))}
        </nav>
        
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-white/20">
              <Users className="w-4 h-4 text-slate-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">Alpha Team</p>
              <p className="text-xs text-slate-500 truncate">Trực tuyến</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none"></div>
        <div className="flex-1 overflow-y-auto p-8 relative z-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
