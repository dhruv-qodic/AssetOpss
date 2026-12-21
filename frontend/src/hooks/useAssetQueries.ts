import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateAssetInput, UpdateAssetInput } from '@/types/asset';
import {
  bulkUpdateAssetStatusApi,
  createAssetApi,
  deleteAssetApi,
  fetchAllAssetsApi,
  getAssetByIdApi,
  isMongoObjectId,
  updateAssetApi,
  type BulkUpdateAssetStatusApiPayload,
  type ListAssetsQueryParams,
} from '@/services/assetService';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';

export const ASSET_QUERY_KEYS = {
  all: ['assets'] as const,
  list: (params?: ListAssetsQueryParams) => ['assets', 'list', params ?? {}] as const,
  detail: (id: string) => ['assets', 'detail', id] as const,
};

export function useAssetsQuery(params?: Omit<ListAssetsQueryParams, 'page' | 'limit'>) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userRole = useAuthStore((state) => state.user?.role);
  const canListAssets = Boolean(
    accessToken && (userRole === 'ADMIN' || userRole === 'MANAGER'),
  );

  return useQuery({
    queryKey: ASSET_QUERY_KEYS.list(params),
    queryFn: async () => {
      const assets = await fetchAllAssetsApi(params);
      useAssetStore.setState({ assets, isLoading: false, error: null });
      return assets;
    },
    enabled: canListAssets,
  });
}

export function useAssetDetailQuery(assetId: string) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isValidId = isMongoObjectId(assetId);

  return useQuery({
    queryKey: ASSET_QUERY_KEYS.detail(assetId),
    queryFn: async () => {
      const asset = await getAssetByIdApi(assetId);
      useAssetStore.setState((state) => {
        const exists = state.assets.some((item) => item.id === asset.id);
        return {
          assets: exists
            ? state.assets.map((item) => (item.id === asset.id ? asset : item))
            : [asset, ...state.assets],
        };
      });
      return asset;
    },
    enabled: Boolean(accessToken && isValidId),
  });
}

export function useCreateAssetMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateAssetInput) => createAssetApi(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.all });
    },
  });
}

export function useUpdateAssetMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<UpdateAssetInput> }) =>
      updateAssetApi(id, updates),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.detail(updated.id) });
    },
  });
}

export function useBulkUpdateAssetStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BulkUpdateAssetStatusApiPayload) => bulkUpdateAssetStatusApi(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.all });
    },
  });
}

export function useDeleteAssetMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAssetApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.all });
    },
  });
}
