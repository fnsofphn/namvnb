import { supabase } from '@/lib/supabaseClient';

export const checkpointService = {
  async getByTaskId(taskId: string) {
    const { data, error } = await supabase
      .from('task_checkpoints')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });
    if (error && error.code !== '42P01') throw error;
    return data || [];
  },
  async create(item: any) {
    const { data, error } = await supabase.from('task_checkpoints').insert(item).select().single();
    if (error) throw error;
    return data;
  },
  async update(id: string, updates: any) {
    const { data, error } = await supabase.from('task_checkpoints').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },
  async delete(id: string) {
    const { error } = await supabase.from('task_checkpoints').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
};
