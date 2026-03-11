import { createCrudHooks } from '@/lib/crudFactory';
import { designService } from '@/services/designService';
export const { useGetAll: useDesigns, useCreate: useCreateDesign, useUpdate: useUpdateDesign, useDelete: useDeleteDesign } = createCrudHooks('designs', designService);
