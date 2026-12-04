"use client";

import { useCallback } from "react";
import { clearAuth } from "../services/auth";
import { logout } from "../store/features/authSlice";
import { useAppDispatch } from "../store/hooks";

export function useLogout(): () => void {
  const dispatch = useAppDispatch();

  return useCallback((): void => {
    clearAuth();
    dispatch(logout());
  }, [dispatch]);
}
