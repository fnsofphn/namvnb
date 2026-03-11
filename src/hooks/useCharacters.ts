import { createCrudHooks } from '@/lib/crudFactory';
import { characterService } from '@/services/characterService';
export const { useGetAll: useCharacters, useCreate: useCreateCharacter, useUpdate: useUpdateCharacter, useDelete: useDeleteCharacter } = createCrudHooks('characters', characterService);
