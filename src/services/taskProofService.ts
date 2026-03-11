import { supabase } from '@/lib/supabaseClient';

export const taskProofService = {
  async getByTaskId(taskId: string) {
    const { data, error } = await supabase
      .from('task_proofs')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: false });
    if (error && error.code !== '42P01') throw error;
    return data || [];
  },
  async create(item: any) {
    const { data, error } = await supabase.from('task_proofs').insert(item).select().single();
    if (error) throw error;
    return data;
  },
  async delete(id: string) {
    const { error } = await supabase.from('task_proofs').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
};
