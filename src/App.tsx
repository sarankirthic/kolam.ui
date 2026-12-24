import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { entries, pathTo } from "./demos/catalog";
import { AppLayout } from "./layout/AppLayout";
import { ErrorBoundary } from "./layout/ErrorBoundary";
import { ComponentPage } from "./pages/ComponentPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

/* Brings in the editor and every source file, so it loads only when opened. */
const PlaygroundPage = lazy(() => import("./pages/PlaygroundPage"));
const playground = (
  <ErrorBoundary>
    <Suspense>
      <PlaygroundPage />
    </Suspense>
  </ErrorBoundary>
);

export function App() {
  return (
    <Routes>
      <Route path="playground/:id?" element={playground} />
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="components" element={<Navigate to={pathTo(entries[0].id)} replace />} />
        <Route path="components/:id" element={<ComponentPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
