import { Navigate, Route, Routes } from "react-router-dom";
import BookingDetail from "../pages/admin/BookingDetail";
import Bookings from "../pages/admin/Bookings";
import AdminCalendar from "../pages/admin/Calendar";
import ClientDetail from "../pages/admin/ClientDetail";
import Clients from "../pages/admin/Clients";
import AdminDashboard from "../pages/admin/Dashboard";
import AdminEventDetail from "../pages/admin/EventDetail";
import AdminEvents from "../pages/admin/Events";
import AdminTasks from "../pages/admin/Tasks";
import Workers from "../pages/admin/Workers";
import WorkerDetail from "../pages/admin/WorkerDetail";
import WorkerCalendar from "../pages/worker/WorkerCalendar";
import WorkerDashboard from "../pages/worker/WorkerDashboard";
import WorkerEventDetail from "../pages/worker/WorkerEventDetail";
import WorkerEvents from "../pages/worker/WorkerEvents";
import WorkerTasks from "../pages/worker/WorkerTasks";

export default function AppRoute({ role, user }) {
  if (role === "worker") {
    return (
      <Routes>
        <Route path="/" element={<WorkerDashboard userId={user.id} />} />
        <Route path="/events" element={<WorkerEvents userId={user.id} />} />
        <Route
          path="/events/:id"
          element={<WorkerEventDetail userId={user.id} />}
        />
        <Route path="/calendar" element={<WorkerCalendar userId={user.id} />} />
        <Route path="/tasks" element={<WorkerTasks userId={user.id} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<AdminDashboard />} />
      <Route path="/events" element={<AdminEvents />} />
      <Route path="/events/:id" element={<AdminEventDetail />} />
      <Route path="/bookings" element={<Bookings />} />
      <Route path="/bookings/:id" element={<BookingDetail />} />
      <Route path="/calendar" element={<AdminCalendar />} />
      <Route path="/clients" element={<Clients />} />
      <Route path="/clients/:id" element={<ClientDetail />} />
      <Route path="/workers" element={<Workers />} />
      <Route path="/workers/:id" element={<WorkerDetail />} />
      <Route path="/tasks" element={<AdminTasks />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
