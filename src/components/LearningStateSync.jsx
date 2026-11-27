import { useEffect } from "react";
import { useSetAtom } from "jotai";
import { useQueryClient } from "@tanstack/react-query";
import { useCart, useEnrollments, useIsStudent } from "../hooks/useLearningData";
import { cartCountAtom, enrolledCourseIdsAtom } from "../store/learningStore";
import { queryKeys } from "../lib/queryClient";

/**
 * Bridges the authoritative React Query data into Jotai so catalog cards and
 * the header cart badge update immediately, including across browser tabs.
 */
export default function LearningStateSync() {
  const { data: enrollments } = useEnrollments();
  const { data: cart } = useCart();
  const isStudent = useIsStudent();
  const setEnrolledIds = useSetAtom(enrolledCourseIdsAtom);
  const setCartCount = useSetAtom(cartCountAtom);
  const queryClient = useQueryClient();

  useEffect(() => {
    setEnrolledIds(
      new Set((enrollments || []).map((enrollment) => enrollment.courseId))
    );
  }, [enrollments, setEnrolledIds]);

  useEffect(() => {
    setCartCount(cart?.itemCount ?? cart?.items?.length ?? 0);
  }, [cart, setCartCount]);

  useEffect(() => {
    if (!isStudent) {
      setEnrolledIds(new Set());
      setCartCount(0);
      return undefined;
    }

    const refreshCart = () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    const refreshEnrollments = () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollments });
      refreshCart();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") refreshEnrollments();
    };

    window.addEventListener("cart:updated", refreshCart);
    window.addEventListener("enrollment:updated", refreshEnrollments);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("cart:updated", refreshCart);
      window.removeEventListener("enrollment:updated", refreshEnrollments);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isStudent, queryClient, setCartCount, setEnrolledIds]);

  return null;
}
