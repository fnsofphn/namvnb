import { createCrudHooks } from '@/lib/crudFactory';
import { videoService } from '@/services/videoService';
export const { useGetAll: useVideos, useCreate: useCreateVideo, useUpdate: useUpdateVideo, useDelete: useDeleteVideo } = createCrudHooks('videos', videoService);
