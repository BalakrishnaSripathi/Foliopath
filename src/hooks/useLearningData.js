import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAtomValue } from "jotai";
import { useAuth } from "../context/AuthContext";
import { getMyEnrollments } from "../api/enrollmentService";
import {
  getCart,
  addToCart,
  addKitToCart,
  removeCartItem,
  clearCart,
} from "../api/cartService";
import { queryKeys, notifyCartChanged } from "../lib/queryClient";
import { enrolledCourseIdsAtom } from "../store/learningStore";

const activeEnrollments = (list) =>
  (Array.isArray(list) ? list : []).filter(
    (item) => item?.enrollmentStatus !== "DROPPED"
  );

export const useIsStudent = () => {
  const { isAuthenticated, role } = useAuth();
  return isAuthenticated && role === "STUDENT";
};

/** Authoritative enrollment list, cached and shared by every student page. */
export function useEnrollments() {
  const enabled = useIsStudent();
  return useQuery({
    queryKey: queryKeys.enrollments,
    queryFn: async () => (await getMyEnrollments()).data ?? [],
    select: activeEnrollments,
    enabled,
  });
}

/** Instant lookup backed by Jotai, populated from the enrollment query. */
export function useIsEnrolled(courseId) {
  const ids = useAtomValue(enrolledCourseIdsAtom);
  return Boolean(courseId) && ids.has(courseId);
}

export function useCart() {
  const enabled = useIsStudent();
  return useQuery({
    queryKey: queryKeys.cart,
    queryFn: async () => (await getCart()).data ?? null,
    enabled,
  });
}

export function useCartMutations() {
  const queryClient = useQueryClient();

  const syncCart = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    notifyCartChanged();
  };

  const add = useMutation({
    mutationFn: ({ courseId, kitId }) =>
      courseId ? addToCart(courseId) : addKitToCart(kitId),
    onSuccess: syncCart,
  });

  const remove = useMutation({
    mutationFn: removeCartItem,
    onSuccess: syncCart,
  });

  const clear = useMutation({
    mutationFn: clearCart,
    onSuccess: syncCart,
  });

  return { add, remove, clear, syncCart };
}

/** Invalidates every cached view that depends on the enrollment state. */
export function useEnrollmentSyncActions() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollments }),
      queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
      queryClient.invalidateQueries({ queryKey: queryKeys.orders }),
    ]);
    notifyCartChanged();
  };
}
