import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut } from "@clerk/clerk-react";

import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "primeflex/primeflex.css";

// Pages & Components
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import AddFeed from "./pages/AddFeed";
import AddIngredient from "./pages/AddIngredient";
import UserGuide from "./pages/UserGuide";
import ViewFeedsPage from "./pages/ViewFeedsPage";
import ViewIngredientsMemberPage from "./pages/ViewIngredientsMemberPage";
import Layout from "./components/layout";
import ProtectedRoute from "./pages/ProtectedRoute";
import UserManagement from "./pages/UserManagementPage";
import Home from "./pages/Home";
import About from "./pages/AboutPage";
import Logs from "./pages/Logs";
import SpeciesPage from "./pages/SpeciesPage";
import ViewIngredientsAdminPage from "./pages/ViewIngredientsAdminPage";
import SpeciesManagement from "./pages/SpeciesManagement";
import ViewSpeciesPage from './pages/ViewSpeciesPage';
import SpeciesInformationPage from './pages/SpeciesInformationPage';
import EditFeed from './pages/EditFeed';
import { FontSizeProvider } from './contexts/FontSizeContext';
import FontSizeDropdown from './components/FontSizeDropdown';import TeamListPage from "./pages/TeamListPage";
import TrashPage from "./pages/TrashPage";
import Unauthorised from "./pages/UnauthorisedAccess";
import AddSpecies from "./components/AddSpecies";
import AdminPage from './pages/AdminPage';
import EditSpecies from "./components/EditSpecies";
import TeamsPage from "./pages/TeamsPage";
import FeedFormulationPage from "./pages/FeedFormulationPage.js";

const FallbackRedirect = () => {
  return (
    <>
      <SignedIn>
        <Navigate to="/dashboard" replace />
      </SignedIn>
      <SignedOut>
        <Navigate to="/" replace />
      </SignedOut>
    </>
  );
};

function App() {
  return (
      <FontSizeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout><Home /></Layout>} />

          <Route
            path="/"
            element={
              <Layout>
                <Home />
              </Layout>
            }
          />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route
          path="/about"
          element={
            <Layout>
              <About />
            </Layout>
          }
        />

        <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["Guest", "Admin", "Member"]}>
              <Layout>
                <FontSizeDropdown />   {/* Moved here */}
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/view-feeds"
          element={
            <ProtectedRoute allowedRoles={["Member", "Admin"]}>
              <Layout>
                <ViewFeedsPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-feed/:id?"
          element={
            <ProtectedRoute allowedRoles={["Member", "Admin"]}>
              <Layout>
                <AddFeed />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
        path="/edit-feed/:feedId?"
        element={
          <ProtectedRoute allowedRoles={['Member','Admin']}>
            <Layout><EditFeed /></Layout>
          </ProtectedRoute>
        }
        />
        <Route
          path="/user-guide"
          element={
            <ProtectedRoute allowedRoles={["Member", "Admin"]}>
              <Layout>
                <UserGuide />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/view-ingredients-admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <Layout>
                <ViewIngredientsAdminPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/view-ingredients"
          element={
            <ProtectedRoute allowedRoles={["Member"]}>
              <Layout>
                <ViewIngredientsMemberPage />
              </Layout>
            </ProtectedRoute>
          }
        />
         <Route
          path="/view-species"
          element={
            <ProtectedRoute allowedRoles={['Member', 'Admin']}>
              <Layout><ViewSpeciesPage /></Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-species"
          element={
            <ProtectedRoute allowedRoles={['Member', 'Admin']}>
              <Layout><AddSpecies /></Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/edit-species/:speciesId"
          element={
            <ProtectedRoute allowedRoles={['Member', 'Admin']}>
              <Layout><EditSpecies /></Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/species/:speciesId"
          element={
            <ProtectedRoute allowedRoles={['Member','Admin','SuperAdmin']}>
              <Layout><SpeciesInformationPage /></Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user-management"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <Layout>
                <UserManagement />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/logs"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <Layout>
                <Logs />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-ingredient"
          element={
            <ProtectedRoute allowedRoles={["Member", "Admin"]}>
              <Layout>
                <AddIngredient />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/unauthorised"
          element={
            <ProtectedRoute allowedRoles={["Guest", "Member", "Admin"]}>
              <Layout>
                <Unauthorised />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/species"
          element={
            <ProtectedRoute allowedRoles={["Member", "Admin", "SuperAdmin"]}>
              <Layout>
                <SpeciesPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/species-management"
          element={
            <ProtectedRoute allowedRoles={["Member", "Admin", "SuperAdmin"]}>
              <Layout>
                <SpeciesManagement />
              </Layout>
            </ProtectedRoute>
          }
        />
         <Route
          path="/team-members"
          element={
            <ProtectedRoute allowedRoles={['Member', 'Admin']}>
              <Layout><TeamsPage /></Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-report"
          element={
            <ProtectedRoute allowedRoles={['Member', 'Admin']}>
              <Layout><AdminPage /></Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/teams"
          element={
           <ProtectedRoute allowedRoles={['Guest', 'Member', 'Admin']}>
             <Layout><TeamListPage /></Layout>
          </ProtectedRoute>
         }
        />
        <Route
          path="/trash"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <Layout>
                <TrashPage />
              </Layout>
            </ProtectedRoute>
          }
        />
          <Route
          path="/cal"
          element={
            <ProtectedRoute allowedRoles={['Member', 'Admin']}>
              <Layout><FeedFormulationPage /></Layout>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </Router>
    </FontSizeProvider>
  );
}

export default App;
