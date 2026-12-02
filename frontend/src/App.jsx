import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Suspense, lazy } from "react";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { LoadingProvider } from "./context/LoadingContext";

import Notifications from "./pages/Notifications";

import AppLoader from "./components/AppLoader";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";

import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

const Dashboard = lazy(() => import("./pages/Dashboard/index"));
const Profil = lazy(() => import("./pages/Compte/Profil"));
const Parametres = lazy(() => import("./pages/Parametres/Parametres"));
const Aide = lazy(() => import("./pages/Aide/Aide"));

const AdminDashboard = lazy(() => import("./pages/Admin/Dashboard"));
const ValidationComptes = lazy(() => import("./pages/Admin/ValidationComptes"));
const GestionAcces = lazy(() => import("./pages/Admin/GestionAcces"));

const Personnel = lazy(() => import("./pages/RH/Personnel/Personnel/Personnel"));
const PersonnelListe = lazy(() => import("./pages/RH/Personnel/Personnel/Liste"));
const PersonnelAjouter = lazy(() => import("./pages/RH/Personnel/Personnel/Ajouter"));
const PersonnelModifier = lazy(() => import("./pages/RH/Personnel/Personnel/Modifier"));

const Mouvement = lazy(() => import("./pages/RH/Mouvements/Mouvement"));

const Integration = lazy(() => import("./pages/RH/Integration/Integration"));

const Titularisation = lazy(() => import("./pages/RH/Titularisation/Titularisation"));

const Avancement = lazy(() => import("./pages/RH/Avancement/Avancement"));

const Conges = lazy(() => import("./pages/RH/Conges/Conges"));

const Candidatures = lazy(() => import("./pages/RH/OrdreNational/Candidatures"));
const Distinctions = lazy(() => import("./pages/RH/OrdreNational/Distinctions"));

const Retraite = lazy(() => import("./pages/RH/Retraite/Retraite"));

const Statistiques = lazy(() => import("./pages/Rapports/Statistiques"));
const Effectifs = lazy(() => import("./pages/Rapports/Effectifs"));
const RapportsAvancements = lazy(() => import("./pages/Rapports/Avancements"));
const RapportsConges = lazy(() => import("./pages/Rapports/Conges"));
const RapportsRetraites = lazy(() => import("./pages/Rapports/Retraites"));

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <LoadingProvider>
            <AuthProvider>
              <Suspense fallback={<AppLoader />}>
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />

                  <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>
                      <Route
                        path="/*"
                        element={
                          <Suspense fallback={<AppLoader />}>
                            <Routes>
                              <Route path="/" element={<Dashboard />} />
                              <Route path="/profil" element={<Profil />} />
                              <Route path="/notifications" element={<Notifications />} />
                              <Route path="/parametres" element={<Parametres />} />
                              <Route path="/aide" element={<Aide />} />

                              <Route path="/admin/dashboard" element={<AdminDashboard />} />
                              <Route path="/admin/validation" element={<ValidationComptes />} />
                              <Route path="/admin/acces" element={<GestionAcces />} />

                              <Route path="/rh/personnel" element={<Personnel />} />
                              <Route path="/rh/personnel/liste" element={<PersonnelListe />} />
                              <Route path="/rh/personnel/ajouter" element={<PersonnelAjouter />} />
                              <Route path="/rh/personnel/modifier/:id" element={<PersonnelModifier />} />

                              <Route path="/rh/mouvement" element={<Mouvement />} />
                              <Route path="/rh/personnel/affectation" element={<Navigate to="/rh/mouvement?onglet=affectation" replace />} />
                              <Route path="/rh/personnel/mutation" element={<Navigate to="/rh/mouvement?onglet=mutation" replace />} />

                              <Route path="/rh/integration" element={<Integration />} />
                              <Route path="/rh/integration/nouveau" element={<Navigate to="/rh/integration?onglet=declarations" replace />} />
                              <Route path="/rh/integration/dossiers" element={<Navigate to="/rh/integration?onglet=dossiers" replace />} />
                              <Route path="/rh/integration/validation" element={<Navigate to="/rh/integration?onglet=validation" replace />} />

                              <Route path="/rh/titularisation" element={<Titularisation />} />
                              <Route path="/rh/titularisation/stagiaires" element={<Navigate to="/rh/titularisation?onglet=stagiaires" replace />} />
                              <Route path="/rh/titularisation/echeances" element={<Navigate to="/rh/titularisation?onglet=echeances" replace />} />
                              <Route path="/rh/titularisation/decisions" element={<Navigate to="/rh/titularisation?onglet=decisions" replace />} />

                              <Route path="/rh/avancement" element={<Avancement />} />
                              <Route path="/rh/avancement/echelon" element={<Navigate to="/rh/avancement?section=echelon" replace />} />
                              <Route path="/rh/avancement/classe" element={<Navigate to="/rh/avancement?section=classe" replace />} />
                              <Route path="/rh/avancement/notation" element={<Navigate to="/rh/avancement?section=notation" replace />} />
                              <Route path="/rh/avancement/tableau-annuel" element={<Navigate to="/rh/avancement?section=tableau" replace />} />
                              
                              <Route path="/rh/conges" element={<Conges />} />
                              <Route path="/rh/conges/demandes" element={<Navigate to="/rh/conges?onglet=demandes" replace />} />
                              <Route path="/rh/conges/validation" element={<Navigate to="/rh/conges?onglet=validation" replace />} />
                              <Route path="/rh/conges/calendrier" element={<Navigate to="/rh/conges?onglet=calendrier" replace />} />
                              <Route path="/rh/conges/solde" element={<Navigate to="/rh/conges?onglet=solde" replace />} />

                              <Route path="/rh/ordre-national/candidatures" element={<Candidatures />} />
                              <Route path="/rh/ordre-national/distinctions" element={<Distinctions />} />

                              <Route path="/rh/retraite" element={<Retraite />} />
                              <Route path="/rh/pension/prevision" element={<Navigate to="/rh/retraite?section=previsions" replace />} />
                              <Route path="/rh/pension/dossiers" element={<Navigate to="/rh/retraite?section=dossiers" replace />} />
                              <Route path="/rh/pension/depart" element={<Navigate to="/rh/retraite?section=admission" replace />} />

                              <Route path="/rh/rapports/statistiques" element={<Statistiques />} />
                              <Route path="/rh/rapports/effectifs" element={<Effectifs />} />
                              <Route path="/rh/rapports/avancements" element={<RapportsAvancements />} />
                              <Route path="/rh/rapports/conges" element={<RapportsConges />} />
                              <Route path="/rh/rapports/retraites" element={<RapportsRetraites />} />
                            </Routes>
                          </Suspense>
                        }
                      />
                    </Route>
                  </Route>
                </Routes>
              </Suspense>
            </AuthProvider>
          </LoadingProvider>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;