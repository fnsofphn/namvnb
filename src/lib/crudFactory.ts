import { supabase } from '@/lib/supabaseClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function createCrudService(tableName: string) {
  return {
    async getAll() {
      const { data, error } = await supabase.from(tableName).select('*').order('created_at', { ascending: false });
      if (error && error.code !== '42P01') throw error;
      return data || [];
    },
    async create(item: any) {
      const { data, error } = await supabase.from(tableName).insert(item).select().single();
      if (error) throw error;
      return data;
    },
    async update(id: string, updates: any) {
      const { data, error } = await supabase.from(tableName).update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async delete(id: string) {
      const { error } = await supabase.from(tableName).delete().eq('id', id);
      if (error) throw error;
      return true;
    }
  };
}

export function createCrudHooks(tableName: string, service: ReturnType<typeof createCrudService>) {
  return {
    useGetAll: () => useQuery({
      queryKey: [tableName],
      queryFn: service.getAll,
    }),
    useCreate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: service.create,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [tableName] }),
      });
    },
    useUpdate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: ({ id, ...updates }: { id: string } & any) => service.update(id, updates),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [tableName] }),
      });
    },
    useDelete: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: service.delete,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [tableName] }),
      });
    }
  };
}
