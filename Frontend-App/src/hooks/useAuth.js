import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "./apiClient";

async function getCurrentUser() {
  const { data } = await apiClient.get("/api/v1/auth/me");
  return data.user;
}

async function authenticate(path, credentials) {
  const { data } = await apiClient.post(path, credentials);
  return data.user;
}

export default function useAuth() {
  const queryClient = useQueryClient();
  const sessionQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: (credentials) =>
      authenticate("/api/v1/auth/login", credentials),
    onSuccess: (user) => {
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "currentUser",
      });
      queryClient.setQueryData(["currentUser"], user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiClient.post("/api/v1/auth/logout"),
    onSuccess: () => {
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "currentUser",
      });
      queryClient.setQueryData(["currentUser"], null);
    },
  });

  return {
    user: sessionQuery.data,
    isLoading: sessionQuery.isPending,
    error: sessionQuery.error?.status === 401 ? null : sessionQuery.error,
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
  };
}

export function useAuthForm({ onLogin, initialError = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await onLogin({ email, password });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The request could not be completed.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return {
    email,
    setEmail,
    password,
    setPassword,
    error,
    submitting,
    handleSubmit,
  };
}
