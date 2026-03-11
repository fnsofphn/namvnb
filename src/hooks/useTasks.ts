import { createCrudHooks } from '@/lib/crudFactory';
import { taskService } from '@/services/taskService';
export const { useGetAll: useTasks, useCreate: useCreateTask, useUpdate: useUpdateTask, useDelete: useDeleteTask } = createCrudHooks('tasks', taskService);
