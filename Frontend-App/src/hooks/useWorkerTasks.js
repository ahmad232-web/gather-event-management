import { useTasksCore } from "./useAdminTask";

export default function useWorkerTasks({ userId = "", ...options } = {}) {
  return useTasksCore({ ...options, role: "worker", userId });
}
