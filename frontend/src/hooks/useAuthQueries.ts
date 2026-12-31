import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LoginFormData, RegisterFormData } from '@/schemas/auth.schema';
import { getMeApi, mapApiUserToFrontendUser } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';

export const AUTH_QUERY_KEYS = {
  me: ['auth', 'me'] as const,
};

/**
 * Bootstraps authentication on initial page load / browser refresh by calling
 * POST /auth/refresh (via HTTP-only cookie) and then GET /auth/me.
 */
export function useAuthBootstrap(): boolean {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const queryClient = useQueryClient();
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let active = true;
    void initializeAuth()
      .then((user) => {
        if (active && user) {
          queryClient.setQueryData(AUTH_QUERY_KEYS.me, user);
        }
      })
      .finally(() => {
        if (active) {
          setIsBootstrapping(false);
        }
      });

    return () => {
      active = false;
    };
  }, [initializeAuth, queryClient]);

  return isBootstrapping;
}

export function useLoginMutation() {
  const login = useAuthStore((state) => state.login);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginFormData) => login(credentials),
    onSuccess: (success) => {
      if (success && !useAuthStore.getState().pendingOtp) {
        void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.me });
      }
    },
  });
}

export function useVerifyOtpMutation() {
  const verifyOtp = useAuthStore((state) => state.verifyOtp);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (otp: string) => verifyOtp(otp),
    onSuccess: (result) => {
      if (result.success) {
        void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.me });
      }
    },
  });
}

export function useResendOtpMutation() {
  const resendOtp = useAuthStore((state) => state.resendOtp);

  return useMutation({
    mutationFn: () => resendOtp(),
  });
}

export function useRegisterMutation() {
  const registerUser = useAuthStore((state) => state.register);

  return useMutation({
    mutationFn: (data: RegisterFormData) => registerUser(data),
  });
}

export function useLogoutMutation() {
  const logout = useAuthStore((state) => state.logout);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => logout(),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.me });
    },
  });
}

export function useCurrentUserQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const updateUser = useAuthStore((state) => state.updateUser);

  return useQuery({
    queryKey: AUTH_QUERY_KEYS.me,
    queryFn: async () => {
      const data = await getMeApi();
      const mapped = mapApiUserToFrontendUser(data.user);
      updateUser(mapped);
      return mapped;
    },
    enabled: Boolean(accessToken),
  });
}
