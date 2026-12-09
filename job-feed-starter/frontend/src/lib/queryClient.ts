import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000, // cached pages are reused for 5 minutes
      gcTime: 30 * 60_000, // cached pages survive navigation away and back
      refetchOnWindowFocus: false, // window focus does not refetch loaded pages
      retry: 1,
    },
  },
});
