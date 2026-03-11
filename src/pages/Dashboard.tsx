import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { GlassCard, GlowCard } from '@/components/ui/Cards';
import { 
  Activity, 
  CheckCircle2, 
  DollarSign, 
  Lightbulb, 
  MessageSquare, 
  Users,
  Package,
  Handshake,
  ListTodo
} from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function Dashboard() {
  const { data: tasks } = useQuery({
    queryKey: ['tasks', 'upcoming'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('deadline', { ascending: true })
        .limit(5);
      if (error) throw error;
      return data;
    }
  });

  const { data: stats } = useQuery({
    queryKey: ['dashboard_stats'],
    queryFn: async () => {
      const [
        { count: tasksCount },
        { count: partnersCount },
        { count: videosCount },
        { count: charsCount },
        { count: scriptsCount },
        { count: designsCount }
      ] = await Promise.all([
        supabase.from('tasks').select('*', { count: 'exact', head: true }),
        supabase.from('partners').select('*', { count: 'exact', head: true }),
        supabase.from('videos').select('*', { count: 'exact', head: true }),
        supabase.from('characters').select('*', { count: 'exact', head: true }),
        supabase.from('scripts').select('*', { count: 'exact', head: true }),
        supabase.from('designs').select('*', { count: 'exact', head: true })
      ]);

      return {
        tasks: tasksCount || 0,
        partners: partnersCount || 0,
        products: (videosCount || 0) + (charsCount || 0) + (scriptsCount || 0) + (designsCount || 0)
      };
    }
  });

  const { data: recentActivity } = useQuery({
    queryKey: ['recent_activity'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    }
  });

  const { data: rndIdeas } = useQuery({
    queryKey: ['rnd_ideas', 'weekly'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rnd_ideas')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3);
      if (error) throw error;
      return data;
    }
  });

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Tổng quan nhóm
          </h1>
          <p className="text-slate-400 mt-1">Chào mừng trở lại, Alpha Team.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-slate-400">{format(new Date(), 'EEEE, dd MMMM', { locale: vi })}</p>
            <p className="font-medium text-cyan-400">Hệ thống trực tuyến</p>
          </div>
        </div>
      </header>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-500/50">
            <ListTodo className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Tổng công việc</p>
            <p className="text-2xl font-bold text-white">{stats?.tasks || 0}</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-500/50">
            <Package className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Tổng sản phẩm</p>
            <p className="text-2xl font-bold text-white">{stats?.products || 0}</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50">
            <Handshake className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Tổng đối tác</p>
            <p className="text-2xl font-bold text-white">{stats?.partners || 0}</p>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Team Image / Status */}
        <GlowCard className="col-span-1 md:col-span-2 lg:col-span-2 h-64 p-0">
          <div className="relative h-full w-full rounded-2xl overflow-hidden group">
            <img 
              src="https://picsum.photos/seed/techteam/1200/600" 
              alt="Team" 
              className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-500/50 backdrop-blur-md">
                  <Users className="w-5 h-5 text-cyan-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Alpha Squad</h2>
              </div>
              <p className="text-slate-300 max-w-md">
                "Sự đổi mới là điều tạo ra sự khác biệt giữa người lãnh đạo và kẻ theo sau."
              </p>
            </div>
          </div>
        </GlowCard>

        {/* Weekly R&D Ideas */}
        <GlassCard delay={0.3}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              R&D Hàng tuần
            </h3>
          </div>
          <div className="space-y-4">
            {rndIdeas && rndIdeas.length > 0 ? (
              rndIdeas.map((idea: any) => (
                <div key={idea.id} className="group relative pl-4 border-l-2 border-amber-500/30 hover:border-amber-500 transition-colors">
                  <h4 className="font-medium text-slate-200 group-hover:text-amber-400 transition-colors">{idea.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{idea.description}</p>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-sm">Chưa có ý tưởng mới tuần này.</p>
            )}
          </div>
        </GlassCard>

        {/* Upcoming Tasks */}
        <GlassCard delay={0.2} className="col-span-1 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-cyan-400" />
              Công việc sắp tới
            </h3>
          </div>
          <div className="space-y-3">
            {tasks && tasks.length > 0 ? (
              tasks.map((task: any) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-white/5 hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${task.status === 'done' ? 'bg-emerald-500' : task.status === 'in_progress' ? 'bg-blue-500' : 'bg-slate-500'}`} />
                    <span className="font-medium text-slate-200">{task.title}</span>
                  </div>
                  <span className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded-md">
                    {task.deadline ? format(new Date(task.deadline), 'dd MMM', { locale: vi }) : 'Không có ngày'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-sm">Không có công việc sắp tới.</p>
            )}
          </div>
        </GlassCard>

        {/* Recent Activity */}
        <GlassCard delay={0.5} className="col-span-1 lg:col-span-1">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Hoạt động gần đây
            </h3>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
          </div>
          <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-700 before:to-transparent">
            {recentActivity && recentActivity.length > 0 ? (
              recentActivity.map((activity: any) => (
                <div key={activity.id} className="relative flex items-center justify-between group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-slate-900 text-slate-500 group-[.is-active]:text-emerald-500 shadow shrink-0 z-10">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="w-[calc(100%-3rem)] p-3 rounded-xl border border-white/10 bg-slate-800/50 shadow ml-4">
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-bold text-slate-200 text-sm truncate">{activity.title}</div>
                      <time className="text-xs font-medium text-slate-500 shrink-0 ml-2">
                        {format(new Date(activity.created_at), 'dd MMM', { locale: vi })}
                      </time>
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      Công việc {activity.status === 'done' ? 'đã hoàn thành' : 'đã cập nhật'}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-sm pl-12">Không có hoạt động gần đây.</p>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
