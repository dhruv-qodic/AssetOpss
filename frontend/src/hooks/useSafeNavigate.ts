import { useNavigate } from 'react-router-dom';

/**
 * @description: Safely retrieve react-router useNavigate hook, or return a safe fallback for isolated environments
 * @returns {(to: string) => void} Navigation function
 */
export function useSafeNavigate() {
  try {
    return useNavigate();
  } catch {
    return (to: string) => {
      if (typeof window !== 'undefined') {
        window.location.href = to;
      }
    };
  }
}

export default useSafeNavigate;
