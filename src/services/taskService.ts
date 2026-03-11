import { createCrudService } from '@/lib/crudFactory';
import { supabase } from '@/lib/supabaseClient';

const baseService = createCrudService('tasks');

export const taskService = {
  ...baseService,
  getAll: async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        task_checkpoints (*),
        task_proofs (*)
      `)
      .order('created_at', { ascending: false });
    if (error && error.code !== '42P01') throw error;
    return data || [];
  },
  getTasks: async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        task_checkpoints (*),
        task_proofs (*)
      `)
      .order('created_at', { ascending: false });
    if (error && error.code !== '42P01') throw error;
    return data || [];
  },
  createTask: baseService.create,
  updateTask: baseService.update,
  deleteTask: baseService.delete,
};

