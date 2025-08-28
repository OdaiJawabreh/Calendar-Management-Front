import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { googleApi } from '@/api/google';
import { DateRange } from '@/types/event';

export const useGoogleStatus = () => {
  return useQuery({
    queryKey: ['google', 'status'],
    queryFn: googleApi.getStatus,
    retry: 2,
  });
};

export const useGoogleOAuthUrl = () => {
  return useMutation({
    mutationFn: googleApi.getOAuthUrl,
  });
};

export const useSyncFromGoogle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { userId: string; accessToken: string; from?: string; to?: string }) => 
      googleApi.syncFromGoogle(params.userId, params.accessToken, { from: params.from, to: params.to }),
    onSuccess: () => {
      // Refresh events and Google status - invalidate all events queries regardless of date range
      queryClient.invalidateQueries({ queryKey: ['events'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['google', 'status'] });
    },
  });
};

export const useSyncToGoogle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { eventId: string; accessToken: string }) => 
      googleApi.syncToGoogle(params.eventId, params.accessToken),
    onSuccess: () => {
      // Refresh events and Google status - invalidate all events queries regardless of date range
      queryClient.invalidateQueries({ queryKey: ['events'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['google', 'status'] });
    },
  });
};