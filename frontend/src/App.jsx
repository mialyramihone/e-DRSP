import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard/index";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Profil from "./pages/Compte/Profil";
import Parametres from "./pages/Parametres/Parametres";

import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";

// Admin
import ValidationComptes from "./pages/Admin/ValidationComptes";
import GestionAcces from "./pages/Admin/GestionAcces";

// Personnel
import Personnel from "./pages/RH/Personnel/Personnel/Personnel";
import PersonnelListe from "./pages/RH/Personnel/Personnel/Liste";
import PersonnelAjouter from "./pages/RH/Personnel/Personnel/Ajouter";
import PersonnelModifier from "./pages/RH/Personnel/Personnel/Modifier";

// Affectation
import Affectation from "./pages/RH/Personnel/Affectation/Affectation";
import AffectationListe from "./pages/RH/Personnel/Affectation/Liste";
import AffectationAjouter from "./pages/RH/Personnel/Affectation/Ajouter";
import AffectationModifier from "./pages/RH/Personnel/Affectation/Modifier";

// Mutation
import Mutation from "./pages/RH/Personnel/Mutation/Mutation";
import MutationListe from "./pages/RH/Personnel/Mutation/Liste";
import MutationAjouter from "./pages/RH/Personnel/Mutation/Ajouter";
import MutationModifier from "./pages/RH/Personnel/Mutation/Modifier";

// Integration
import IntegrationNouveau from "./pages/RH/Integration/NouvelIntegre";
import IntegrationDossiers from "./pages/RH/Integration/Dossiers";
import IntegrationValidation from "./pages/RH/Integration/Validation";

// Titularisation
import TitularisationStagiaires from "./pages/RH/Titularisation/AgentsStagiaires";
import TitularisationEcheances from "./pages/RH/Titularisation/Echeances";
import TitularisationDecisions from "./pages/RH/Titularisation/Decisions";

// Avancement
import AvancementEchelon from "./pages/RH/Avancement/Echelon";
import AvancementClasse from "./pages/RH/Avancement/Classe";
import AvancementNotation from "./pages/RH/Avancement/Notation";
import AvancementTableau from "./pages/RH/Avancement/TableauAnnuel";

// Congés
import CongeDemandes from "./pages/RH/Conges/Demandes";
import CongeValidation from "./pages/RH/Conges/Validation";
import CongeCalendrier from "./pages/RH/Conges/Calendrier";
import CongeSolde from "./pages/RH/Conges/SoldeConges";

// Ordre National
import Candidatures from "./pages/RH/OrdreNational/Candidatures";
import Distinctions from "./pages/RH/OrdreNational/Distinctions";

// Pension
import PrevisionRetraite from "./pages/RH/Pension/PrevisionRetraite";
import DossiersPension from "./pages/RH/Pension/DossiersPension";
import DepartRetraite from "./pages/RH/Pension/DepartRetraite";

// Rapports
import Statistiques from "./pages/Rapports/Statistiques";
import Effectifs from "./pages/Rapports/Effectifs";
import RapportsAvancements from "./pages/Rapports/Avancements";
import RapportsConges from "./pages/Rapports/Conges";
import RapportsRetraites from "./pages/Rapports/Retraites";

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/profil" element={<Profil />} />
                  <Route path="/parametres" element={<Parametres />} />

                  {/* Admin */}
                  <Route path="/admin/validation" element={<ValidationComptes />} />
                  <Route path="/admin/acces" element={<GestionAcces />} />

                  {/* Personnel */}
                  <Route path="/rh/personnel" element={<Personnel />} />
                  <Route path="/rh/personnel/liste" element={<PersonnelListe />} />
                  <Route path="/rh/personnel/ajouter" element={<PersonnelAjouter />} />
                  <Route path="/rh/personnel/modifier/:id" element={<PersonnelModifier />} />

                  {/* Affectation */}
                  <Route path="/rh/personnel/affectation" element={<Affectation />} />
                  <Route path="/rh/personnel/affectation/liste" element={<AffectationListe />} />
                  <Route path="/rh/personnel/affectation/ajouter" element={<AffectationAjouter />} />
                  <Route path="/rh/personnel/affectation/modifier/:id" element={<AffectationModifier />} />

                  {/* Mutation */}
                  <Route path="/rh/personnel/mutation" element={<Mutation />} />
                  <Route path="/rh/personnel/mutation/liste" element={<MutationListe />} />
                  <Route path="/rh/personnel/mutation/ajouter" element={<MutationAjouter />} />
                  <Route path="/rh/personnel/mutation/modifier/:id" element={<MutationModifier />} />

                  {/* Integration */}
                  <Route path="/rh/integration/nouveau" element={<IntegrationNouveau />} />
                  <Route path="/rh/integration/dossiers" element={<IntegrationDossiers />} />
                  <Route path="/rh/integration/validation" element={<IntegrationValidation />} />

                  {/* Titularisation */}
                  <Route path="/rh/titularisation/stagiaires" element={<TitularisationStagiaires />} />
                  <Route path="/rh/titularisation/echeances" element={<TitularisationEcheances />} />
                  <Route path="/rh/titularisation/decisions" element={<TitularisationDecisions />} />

                  {/* Avancement */}
                  <Route path="/rh/avancement/echelon" element={<AvancementEchelon />} />
                  <Route path="/rh/avancement/classe" element={<AvancementClasse />} />
                  <Route path="/rh/avancement/notation" element={<AvancementNotation />} />
                  <Route path="/rh/avancement/tableau-annuel" element={<AvancementTableau />} />

                  {/* Congés */}
                  <Route path="/rh/conges/demandes" element={<CongeDemandes />} />
                  <Route path="/rh/conges/validation" element={<CongeValidation />} />
                  <Route path="/rh/conges/calendrier" element={<CongeCalendrier />} />
                  <Route path="/rh/conges/solde" element={<CongeSolde />} />

                  {/* Ordre National */}
                  <Route path="/rh/ordre-national/candidatures" element={<Candidatures />} />
                  <Route path="/rh/ordre-national/distinctions" element={<Distinctions />} />

                  {/* Pension */}
                  <Route path="/rh/pension/prevision" element={<PrevisionRetraite />} />
                  <Route path="/rh/pension/dossiers" element={<DossiersPension />} />
                  <Route path="/rh/pension/depart" element={<DepartRetraite />} />

                  {/* Rapports */}
                  <Route path="/rh/rapports/statistiques" element={<Statistiques />} />
                  <Route path="/rh/rapports/effectifs" element={<Effectifs />} />
                  <Route path="/rh/rapports/avancements" element={<RapportsAvancements />} />
                  <Route path="/rh/rapports/conges" element={<RapportsConges />} />
                  <Route path="/rh/rapports/retraites" element={<RapportsRetraites />} />
                </Route>
              </Route>
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;