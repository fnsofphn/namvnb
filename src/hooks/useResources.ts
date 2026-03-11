import { createCrudHooks } from '@/lib/crudFactory';
import { resourceService } from '@/services/resourceService';
export const { useGetAll: useResources, useCreate: useCreateResource, useUpdate: useUpdateResource, useDelete: useDeleteResource } = createCrudHooks('resources', resourceService);
