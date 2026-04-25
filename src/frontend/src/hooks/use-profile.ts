import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserRole } from "../backend";
import type { UserProfile } from "../types";
import { useBackend } from "./use-backend";

export function useProfile() {
  const { actor, isFetching } = useBackend();
  const queryClient = useQueryClient();

  const profileQuery = useQuery<UserProfile | null>({
    queryKey: ["profile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });

  const registerMutation = useMutation({
    mutationFn: async ({
      role,
      displayName,
    }: { role: UserRole; displayName: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.registerProfile(role, displayName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  const updateDisplayNameMutation = useMutation({
    mutationFn: async (newName: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateDisplayName(newName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  return {
    profile: profileQuery.data ?? null,
    isLoading: profileQuery.isLoading,
    isError: profileQuery.isError,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    updateDisplayName: updateDisplayNameMutation.mutateAsync,
    isTeacher: profileQuery.data?.role === UserRole.teacher,
    isStudent: profileQuery.data?.role === UserRole.student,
  };
}
