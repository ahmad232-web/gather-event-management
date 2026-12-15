import { useEventsCore } from "./useAdminEvent";

export default function useWorkerEvents({ userId = "", ...options } = {}) {
  return useEventsCore({ ...options, role: "worker", userId });
}
