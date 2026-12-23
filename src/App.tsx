import { Navigate, Route, Routes } from "react-router";
import { entries, pathTo } from "./demos/catalog";
import { AppLayout } from "./layout/AppLayout";
import { ComponentPage } from "./pages/ComponentPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="components" element={<Navigate to={pathTo(entries[0].id)} replace />} />
        <Route path="components/:id" element={<ComponentPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
