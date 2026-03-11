import { createCrudHooks } from '@/lib/crudFactory';
import { scriptService } from '@/services/scriptService';
export const { useGetAll: useScripts, useCreate: useCreateScript, useUpdate: useUpdateScript, useDelete: useDeleteScript } = createCrudHooks('scripts', scriptService);
