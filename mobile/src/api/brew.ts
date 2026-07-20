import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from './client';
import type { BrewHistoryEntry, BrewPreset } from '../types';

async function fetchPresets(): Promise<BrewPreset[]> {
  const { data } = await api.get<BrewPreset[]>('/api/brew/presets');
  return data;
}

async function fetchLastBrew(): Promise<BrewHistoryEntry | null> {
  const { data } = await api.get<BrewHistoryEntry | null>('/api/brew/history/last');
  return data;
}

export function useBrewPresets() {
  return useQuery({ queryKey: ['brew-presets'], queryFn: fetchPresets });
}

export function useLastBrew() {
  return useQuery({ queryKey: ['brew-last'], queryFn: fetchLastBrew });
}

export function useUpdateBrewDefaultDuration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ presetId, durationSeconds }: { presetId: number; durationSeconds: number }) => {
      const { data } = await api.patch<BrewPreset>(`/api/brew/presets/${presetId}/default-duration`, {
        duration_seconds: durationSeconds,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brew-presets'] });
    },
  });
}

export function useLogBrewHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { drink_name: string; emoji: string; duration_seconds: number }) => {
      const { data } = await api.post<BrewHistoryEntry>('/api/brew/history', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brew-last'] });
    },
  });
}
