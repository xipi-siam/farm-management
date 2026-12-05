import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminCrops from "./pages/AdminCrops";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import CropRecommendation from "./pages/CropRecommendation";
import DiseaseDetection from "./pages/DiseaseDetection";
import FarmerDashboard from "./pages/FarmerDashboard";
import Farms from "./pages/Farms";
import Login from "./pages/Login";
import ManagerDashboard from "./pages/ManagerDashboard";
import ManagerEquipment from "./pages/ManagerEquipment";
import ManagerProduction from "./pages/ManagerProduction";
import ManagerSchedules from "./pages/ManagerSchedules";
import ManagerTasks from "./pages/ManagerTasks";
import OfficerAdvisories from "./pages/OfficerAdvisories";
import OfficerDashboard from "./pages/OfficerDashboard";
import OfficerReports from "./pages/OfficerReports";
import Register from "./pages/Register";
import WorkerDashboard from "./pages/WorkerDashboard";
import WorkerEquipment from "./pages/WorkerEquipment";

// Wraps a page in the login check and the page layout
function Page({ roles, children }) {
  return (
    <ProtectedRoute roles={roles}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Farmer */}
      <Route path="/farmer" element={<Page roles={["farmer"]}><FarmerDashboard /></Page>} />
      <Route path="/farmer/farms" element={<Page roles={["farmer"]}><Farms /></Page>} />
      <Route path="/farmer/crop" element={<Page roles={["farmer"]}><CropRecommendation /></Page>} />
      <Route path="/farmer/disease" element={<Page roles={["farmer"]}><DiseaseDetection /></Page>} />

      {/* Farm manager */}
      <Route path="/manager" element={<Page roles={["manager"]}><ManagerDashboard /></Page>} />
      <Route path="/manager/tasks" element={<Page roles={["manager"]}><ManagerTasks /></Page>} />
      <Route path="/manager/schedules" element={<Page roles={["manager"]}><ManagerSchedules /></Page>} />
      <Route path="/manager/equipment" element={<Page roles={["manager"]}><ManagerEquipment /></Page>} />
      <Route path="/manager/production" element={<Page roles={["manager"]}><ManagerProduction /></Page>} />
      <Route path="/manager/disease" element={<Page roles={["manager"]}><DiseaseDetection /></Page>} />

      {/* Agricultural officer */}
      <Route path="/officer" element={<Page roles={["officer"]}><OfficerDashboard /></Page>} />
      <Route path="/officer/reports" element={<Page roles={["officer"]}><OfficerReports /></Page>} />
      <Route path="/officer/advisories" element={<Page roles={["officer"]}><OfficerAdvisories /></Page>} />

      {/* Field worker */}
      <Route path="/worker" element={<Page roles={["worker"]}><WorkerDashboard /></Page>} />
      <Route path="/worker/equipment" element={<Page roles={["worker"]}><WorkerEquipment /></Page>} />
      <Route path="/worker/disease" element={<Page roles={["worker"]}><DiseaseDetection /></Page>} />

      {/* Administrator */}
      <Route path="/admin" element={<Page roles={["admin"]}><AdminDashboard /></Page>} />
      <Route path="/admin/users" element={<Page roles={["admin"]}><AdminUsers /></Page>} />
      <Route path="/admin/crops" element={<Page roles={["admin"]}><AdminCrops /></Page>} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}