import { Navigate, Route, Routes } from "react-router";
import { Layout } from "./layout/Layout";
import { CardsPage } from "./pages/CardsPage";
import { ReviewSessionPage } from "./pages/ReviewSessionPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CardsPage />} />
        <Route path="review-sessions" element={<ReviewSessionPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
