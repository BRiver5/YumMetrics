import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from './client';
import type { DaySummary, FoodLogEntry, MealType, TodaySummary, WeeklySummary } from '../types';

async function fetchForDate(date?: string): Promise<DaySummary> {
  const { data } = await api.get<DaySummary>('/api/food-logs', { params: date ? { date_: date } : {} });
  return data;
}

async function fetchTodaySummary(): Promise<TodaySummary> {
  const { data } = await api.get<TodaySummary>('/api/food-logs/summary/today');
  return data;
}

async function fetchWeeklySummary(): Promise<WeeklySummary> {
  const { data } = await api.get<WeeklySummary>('/api/food-logs/summary/weekly');
  return data;
}

export function useDayLogs(date?: string) {
  return useQuery({ queryKey: ['food-logs', date ?? 'today'], queryFn: () => fetchForDate(date) });
}

export function useTodaySummary() {
  return useQuery({ queryKey: ['food-logs-summary-today'], queryFn: fetchTodaySummary });
}

export function useWeeklySummary() {
  return useQuery({ queryKey: ['food-logs-summary-weekly'], queryFn: fetchWeeklySummary });
}

function useInvalidateFoodLogs() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['food-logs'] });
    queryClient.invalidateQueries({ queryKey: ['food-logs-summary-today'] });
    queryClient.invalidateQueries({ queryKey: ['food-logs-summary-weekly'] });
  };
}

export interface FoodLogInput {
  food_name: string;
  meal_type: MealType;
  calories: number;
}

export function useCreateFoodLog() {
  const invalidate = useInvalidateFoodLogs();
  return useMutation({
    mutationFn: async (payload: FoodLogInput) => {
      const { data } = await api.post<FoodLogEntry>('/api/food-logs', payload);
      return data;
    },
    onSuccess: invalidate,
  });
}

export function useUpdateFoodLog() {
  const invalidate = useInvalidateFoodLogs();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<FoodLogInput> & { id: number }) => {
      const { data } = await api.patch<FoodLogEntry>(`/api/food-logs/${id}`, payload);
      return data;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteFoodLog() {
  const invalidate = useInvalidateFoodLogs();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/food-logs/${id}`);
    },
    onSuccess: invalidate,
  });
}
