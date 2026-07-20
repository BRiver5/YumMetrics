import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from './client';
import type { RecipeDetail, RecipeSummary, RecentRecipe } from '../types';

async function fetchRecipes(scope: 'all' | 'builtin' | 'mine' | 'saved'): Promise<RecipeSummary[]> {
  const { data } = await api.get<RecipeSummary[]>('/api/recipes', { params: { scope } });
  return data;
}

async function fetchRecipe(id: number): Promise<RecipeDetail> {
  const { data } = await api.get<RecipeDetail>(`/api/recipes/${id}`);
  return data;
}

async function fetchRecentRecipe(): Promise<RecentRecipe | null> {
  const { data } = await api.get<RecentRecipe | null>('/api/recipes/recent');
  return data;
}

export interface RecipeInput {
  name: string;
  emoji: string;
  ingredients: { text: string }[];
  steps: { text: string; timer_seconds: number | null }[];
}

export function useRecipes(scope: 'all' | 'builtin' | 'mine' | 'saved' = 'all') {
  return useQuery({ queryKey: ['recipes', scope], queryFn: () => fetchRecipes(scope) });
}

export function useRecipe(id: number) {
  return useQuery({ queryKey: ['recipe', id], queryFn: () => fetchRecipe(id), enabled: !!id });
}

export function useRecentRecipe() {
  return useQuery({ queryKey: ['recipe-recent'], queryFn: fetchRecentRecipe });
}

function useInvalidateRecipes() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['recipes'] });
    queryClient.invalidateQueries({ queryKey: ['recipe'] });
    queryClient.invalidateQueries({ queryKey: ['recipe-recent'] });
  };
}

export function useCreateRecipe() {
  const invalidate = useInvalidateRecipes();
  return useMutation({
    mutationFn: async (payload: RecipeInput) => {
      const { data } = await api.post<RecipeDetail>('/api/recipes', payload);
      return data;
    },
    onSuccess: invalidate,
  });
}

export function useSaveRecipe() {
  const invalidate = useInvalidateRecipes();
  return useMutation({
    mutationFn: async ({ id, saved }: { id: number; saved: boolean }) => {
      if (saved) {
        await api.delete(`/api/recipes/${id}/save`);
      } else {
        await api.post(`/api/recipes/${id}/save`);
      }
    },
    onSuccess: invalidate,
  });
}

export function useSaveAllBuiltin() {
  const invalidate = useInvalidateRecipes();
  return useMutation({
    mutationFn: async () => {
      await api.post('/api/recipes/save-all-builtin');
    },
    onSuccess: invalidate,
  });
}

export function useDeleteRecipe() {
  const invalidate = useInvalidateRecipes();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/recipes/${id}`);
    },
    onSuccess: invalidate,
  });
}

export function useLogRecipeActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, type }: { id: number; type: 'viewed' | 'cooked' }) => {
      await api.post(`/api/recipes/${id}/activity`, { type });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipe-recent'] });
    },
  });
}
