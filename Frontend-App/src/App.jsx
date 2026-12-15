import { BrowserRouter } from "react-router-dom";
import AppLayout from "./components/shared/AppLayout";

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
