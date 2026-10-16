import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PublicHome from "./pages/PublicHome.jsx";

// Carga perezosa (Lazy Loading) de rutas pesadas y administrativas para máxima velocidad móvil
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const QuotesPage = lazy(() => import("./pages/QuotesPage.jsx"));
const ClientsPage = lazy(() => import("./pages/ClientsPage.jsx"));
const VehiclesPage = lazy(() => import("./pages/VehiclesPage.jsx"));
const PrivateRoute = lazy(() => import("./components/PrivateRoute.jsx"));
const AdminLayout = lazy(() => import("./components/AdminLayout.jsx"));
const GalleryPage = lazy(() => import("./pages/GalleryPage.jsx"));
const ShowroomPage = lazy(() => import("./pages/ShowroomPage.jsx"));
const MagicLinksStudioPage = lazy(() => import("./pages/MagicLinksStudioPage.jsx"));
const InventoryPage = lazy(() => import("./pages/InventoryPage.jsx"));
const WorkshopPage = lazy(() => import("./pages/WorkshopPage.jsx"));
const LandingEditorPage = lazy(() => import("./pages/LandingEditorPage.jsx"));

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-carbon-950 flex flex-col items-center justify-center p-4">
      <div className="w-10 h-10 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
      <p className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
        Cargando Mellos Truck...
      </p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<PublicHome />} />
          <Route path="/galeria/:slug" element={<ShowroomPage />} />
          <Route path="/showroom/:slug" element={<ShowroomPage />} />
          <Route path="/admin/login" element={<LoginPage />} />

          <Route
            path="/admin"
            element={
              <PrivateRoute>
                <AdminLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="workshop" element={<WorkshopPage />} />
            <Route path="orders" element={<WorkshopPage />} />
            <Route path="landing" element={<LandingEditorPage />} />
            <Route path="hotspots" element={<LandingEditorPage defaultTab="hotspots" />} />
            <Route path="settings" element={<LandingEditorPage />} />
            <Route path="studio" element={<MagicLinksStudioPage />} />
            <Route path="magic-links" element={<MagicLinksStudioPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="quotes" element={<QuotesPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="vehicles" element={<VehiclesPage />} />
            <Route path="gallery" element={<GalleryPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;