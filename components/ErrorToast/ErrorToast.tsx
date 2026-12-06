"use client";

import { useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { clearError } from "../../store/features/favoritesSlice";

export default function ErrorToast() {
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) => state.favorites.error);

  useEffect(() => {
    if (!error) return;

    toast.error(error, { toastId: error });
    dispatch(clearError());
  }, [error, dispatch]);

  return (
    <ToastContainer
      position="top-center"
      autoClose={4000}
      theme="dark"
      hideProgressBar
      limit={3}
    />
  );
}
