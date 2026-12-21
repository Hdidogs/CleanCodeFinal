import { AppRoutes } from "./AppRoutes";
import { ToastProvider } from "./notifications/ToastProvider";

export function App() {
  return (
    <ToastProvider>
      <AppRoutes />
    </ToastProvider>
  );
}
