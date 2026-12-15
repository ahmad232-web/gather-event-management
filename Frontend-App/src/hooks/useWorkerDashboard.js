import { useDashboardCore } from "./useAdminDashboard";

export default function useWorkerDashboard({ userId = "" } = {}) {
  return useDashboardCore("worker", userId);
}
