import { createCrudHooks } from '@/lib/crudFactory';
import { rndService } from '@/services/rndService';
export const { useGetAll: useRndIdeas, useCreate: useCreateRndIdea, useUpdate: useUpdateRndIdea, useDelete: useDeleteRndIdea } = createCrudHooks('rnd_ideas', rndService);
