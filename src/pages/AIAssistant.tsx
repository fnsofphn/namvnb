import { useState } from 'react';
import { GlassCard, GlowCard } from '@/components/ui/Cards';
import { Bot, Sparkles, Send, Loader2, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { GoogleGenAI } from '@google/genai';
import { useCreateTask } from '@/hooks/useTasks';
import { useNavigate } from 'react-router-dom';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function AIAssistant() {
  const [goal, setGoal] = useState('');
  const [deadline, setDeadline] = useState('');
  const [resources, setResources] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);
  
  const createTask = useCreateTask();
  const navigate = useNavigate();

  const generatePlan = async () => {
    if (!goal) return;
    
    setIsLoading(true);
    try {
      const prompt = `
        Bạn là một chuyên gia quản lý dự án và lập kế hoạch (Project Manager).
        Hãy lập kế hoạch chi tiết cho mục tiêu sau:
        - Mục tiêu hôm nay: ${goal}
        - Deadline: ${deadline || 'Không có'}
        - Nguồn lực hiện có: ${resources || 'Không xác định'}
        
        Vui lòng trả về kết quả dưới dạng danh sách các task cần làm, mức độ ưu tiên (Cao/Trung bình/Thấp), và thời gian dự kiến cho mỗi task.
        Format kết quả bằng Markdown rõ ràng, dễ đọc.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setPlan(response.text || 'Không thể tạo kế hoạch lúc này.');
    } catch (error) {
      console.error('Error generating plan:', error);
      setPlan('Đã xảy ra lỗi khi kết nối với AI. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToTasks = () => {
    if (!plan) return;
    
    createTask.mutate({
      title: `Kế hoạch AI: ${goal.substring(0, 50)}${goal.length > 50 ? '...' : ''}`,
      description: plan,
      status: 'todo',
      deadline: deadline ? new Date().toISOString().split('T')[0] : null
    }, {
      onSuccess: () => {
        navigate('/tasks');
      }
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <header className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.5)]">
          <Bot className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Trợ lý Lập kế hoạch AI
          </h1>
          <p className="text-slate-400 mt-1">VINABRAIN Intelligence - "Hôm nay làm gì?"</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <div className="lg:col-span-5 space-y-6">
          <GlowCard>
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h2 className="text-xl font-semibold text-white">Thông số đầu vào</h2>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Mục tiêu hôm nay (Goal)</label>
                <textarea 
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="VD: Hoàn thành thiết kế landing page mới..."
                  className="w-full h-24 bg-slate-900/50 border border-white/10 rounded-xl p-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Hạn chót (Deadline)</label>
                <input 
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  placeholder="VD: 17:00 chiều nay"
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Nguồn lực (Resources)</label>
                <input 
                  type="text"
                  value={resources}
                  onChange={(e) => setResources(e.target.value)}
                  placeholder="VD: 2 designer, 1 copywriter"
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                />
              </div>

              <button 
                onClick={generatePlan}
                disabled={!goal || isLoading}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium px-4 py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>Tạo kế hoạch</span>
                  </>
                )}
              </button>
            </div>
          </GlowCard>
        </div>

        {/* Output Area */}
        <div className="lg:col-span-7">
          <GlassCard className="h-full min-h-[500px]">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
              <h2 className="text-xl font-semibold text-white">Kế hoạch do AI tạo</h2>
              {plan && (
                <button 
                  onClick={handleSaveToTasks}
                  disabled={createTask.isPending}
                  className="text-xs font-medium bg-cyan-500/10 text-cyan-400 px-3 py-1.5 rounded-lg border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors disabled:opacity-50"
                >
                  {createTask.isPending ? 'Đang lưu...' : 'Lưu vào Công việc'}
                </button>
              )}
            </div>
            
            <div className="prose prose-invert prose-cyan max-w-none">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-4 text-slate-400">
                  <div className="relative">
                    <div className="w-12 h-12 border-4 border-cyan-500/20 rounded-full"></div>
                    <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
                  </div>
                  <p className="animate-pulse">Đang phân tích thông số và tạo kế hoạch tối ưu...</p>
                </div>
              ) : plan ? (
                <div className="whitespace-pre-wrap text-slate-300 text-sm leading-relaxed">
                  {plan}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 space-y-4 text-slate-500">
                  <Bot className="w-12 h-12 opacity-20" />
                  <p>Nhập thông số của bạn và nhấp vào Tạo để nhận kế hoạch do AI hỗ trợ.</p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
