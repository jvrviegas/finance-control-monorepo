import { useInfiniteQuery } from '@tanstack/react-query';
import { activityLogApi, ActivityLog } from '../services/api/activityLog';
import { PaginatedResponse } from '../services/api/types';

export function useActivityLog(workspaceId: string | undefined) {
  return useInfiniteQuery<PaginatedResponse<ActivityLog>>({
    queryKey: ['activity-log', workspaceId],
    queryFn: ({ pageParam = 1 }) => 
      activityLogApi.getAll(workspaceId!, { page: pageParam as number, limit: 20 }),
    getNextPageParam: (lastPage) => 
      lastPage.meta.currentPage < lastPage.meta.totalPages 
        ? lastPage.meta.currentPage + 1 
        : undefined,
    enabled: !!workspaceId,
    initialPageParam: 1,
  });
}
