import { createCrudHooks } from '@/lib/crudFactory';
import { partnerService } from '@/services/partnerService';
export const { useGetAll: usePartners, useCreate: useCreatePartner, useUpdate: useUpdatePartner, useDelete: useDeletePartner } = createCrudHooks('partners', partnerService);
