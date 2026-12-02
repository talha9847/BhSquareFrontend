import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LogIn } from "lucide-react";
import Login from "./components/frontweb/Login";
import FrontWeb from "./components/frontweb/FrontWeb";
import Dashboard from "./components/crm/Dashboard";
import Leads from "./components/crm/Leads";
import Customer from "./components/crm/Customer";
import DocumentCollection from "./components/crm/DocumentCollection";
import Registration from "./components/crm/Registration";
import { ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles/notifications.css";
import DocumentCollectionGuard from "./Guards/DocumentCollectionGuard";
import NameChange from "./components/crm/NameChange";
import NameChangeGuard from "./Guards/NameChangeGuard";
import KitReady from "./components/crm/KitReady";
import LoanStep from "./components/crm/LoanStep";
import InventoryManager from "./components/crm/InventoryManger";
import BrandManager from "./components/crm/BrandManager";
import PrepareKit from "./components/crm/PrepareKit";
import Dispatch from "./components/crm/Dispatch";
import Fabrication from "./components/crm/Fabrication";
import FabricatorManager from "./components/crm/FabricatorManager";
import Wiring from "./components/crm/Wiring";
import TechnicianManager from "./components/crm/TechnicianManager";
import WiringInventory from "./components/crm/WiringInventory";
import UpdateWiringLog from "./components/crm/UpdateWiringLog";
import Drivers from "./components/crm/Driver";
import Cars from "./components/crm/Cars";
import FinalStage from "./components/crm/FinalStage";
import CustomerMaster from "./components/crm/CustomerMaster";
import AllCustomers from "./components/crm/AllCustomers";
import RegistrationsManager from "./components/crm/RegistrationsManager";
import AllKitReady from "./components/crm/AllKitReady";
import AllDispatch from "./components/crm/AllDispatch";
import CategoryManager from "./components/crm/CategoryManager";
import BlogManager from "./components/crm/BlogManager";
import FinalizeWiring from "./components/crm/FinalizeWiring";
import UserManagement from "./components/crm/UserManagement";
import ProtectedRoute from "./Guards/ProtectedRoute";
import NotFound from "./Guards/NotFound";
import TWiring from "./components/Technician/TWiring";
import FFabrication from "./components/Fabricator/FFabrication";
import Sources from "./components/crm/Sources";
import SLeads from "./components/Source/SLeads";
import SCustomerMaster from "./components/Source/SCustomerMaster";
import Permissions from "./components/crm/Permissions";
import SCustomers from "./components/Source/SCustomers";
import SNameChange from "./components/Source/SNameChange";
import SourceGuard from "./Guards/SourceGuard";
import SDocumentCollection from "./components/Source/SDocumentCollection";
import SLoanStep from "./components/Source/SLoanStep";
import LoanStepGuard from "./Guards/LoanStepGuard";
import WebLeads from "./components/crm/WebLeads";
import Commissions from "./components/crm/Commissions";
import AllCommission from "./components/crm/AllCommission";
import TFinalizeWiring from "./components/Technician/TFinalizeWiring";
import TUpdateWiringLog from "./components/Technician/TUpdateWiringLog";
import SCommission from "./components/Source/SCommission";
import AllWiring from "./components/crm/AllWiring";
import AllFabrication from "./components/crm/AllFabrication";
import Supervisors from "./components/crm/Supervisors";
import AllSupervisorCommission from "./components/crm/AllSupervisorCommission";
import FabricatorCommission from "./components/crm/FabricatorCommission";
import SuperviCommission from "./components/crm/SuperviCommission";
import AllFabricatorCommission from "./components/crm/AllFabricatorCommission";
import Cost from "./components/crm/Cost";
import Completed from "./components/crm/Completed";
import AllFinalStage from "./components/crm/AllFinalStage";
import FCommission from "./components/Fabricator/FCommission";
import Backup from "./components/crm/Backup";
import TCustomerMaster from "./components/Technician/TCustomerMaster";
import SuperCommission from "./components/Supervisor/SuperCommission";
import FCustomerMaster from "./components/Fabricator/FCustomerMaster";
import EstimationManager from "./components/crm/EstimationManager";
import PhaseTypeManage from "./components/crm/PhaseTypeManage";
import EstimationGenerator from "./components/crm/EstimationGenerator";
import LoanPage from "./components/crm/LoanPage";
import AgencyManager from "./components/crm/AgencyManager";
import AgencyInventoryManager from "./components/crm/AgencyInventoryManager";
import Maintenance from "./Guards/Maintaince";
import FollowUp from "./components/crm/FollowUp";
import SiteSupervisors from "./components/crm/SiteSupervisor";
import SKitReady from "./components/site_supervisor/SKitReady";
import SPrepareKit from "./components/site_supervisor/SPrepareKit";
import SDispatch from "./components/site_supervisor/SDispatch";
import SFabrication from "./components/site_supervisor/SFabrication";
import SWiring from "./components/site_supervisor/SWiring";
import SUpdateWiringLog from "./components/site_supervisor/SUpdateWiringLog";
import SFinalizeWiring from "./components/site_supervisor/SFinalizeWiring";
import SInventoryManager from "./components/site_supervisor/SInventoryManager";
import SWiringInventory from "./components/site_supervisor/SWiringInventory";
import Blog from "./components/frontweb/Blog";
// import Test from "./components/crm/Test";
function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        pauseOnFocusLoss
        draggable
        limit={4}
        theme="light"
        transition={Slide}
      />
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <div className="website-theme">
                <FrontWeb />
              </div>
            }
          />

          {/* <Route path="*" element={<Maintenance />} /> */}

          <Route path="/blogs" element={<Blog />} />
          <Route
            path="/admin/blogs"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <BlogManager />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leads"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Leads />
              </ProtectedRoute>
            }
          />
          <Route
            path="/followup"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <FollowUp />
              </ProtectedRoute>
            }
          />
          <Route
            path="/source/leads"
            element={
              <ProtectedRoute allowedRoles={["source"]}>
                <SLeads />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sources"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Sources />
              </ProtectedRoute>
            }
          />
          <Route
            path="/supervisors"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Supervisors />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisors"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <SiteSupervisors />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Customer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/permissions"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Permissions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/source/customers"
            element={
              <ProtectedRoute allowedRoles={["source"]}>
                <SCustomers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/source/commissions"
            element={
              <ProtectedRoute allowedRoles={["source"]}>
                <SCommission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allcustomers"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllCustomers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/kitready"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <KitReady />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/kitready"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SKitReady />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/preparekit"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SPrepareKit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/dispatch"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SDispatch />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/fabrication"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SFabrication />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/wiring"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SWiring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/updatewiring"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SUpdateWiringLog />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/finalizewiring"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SFinalizeWiring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/inventory"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SInventoryManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/site-supervisor/winventory"
            element={
              <ProtectedRoute allowedRoles={["site_supervisor"]}>
                <SWiringInventory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allkitready"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllKitReady />
              </ProtectedRoute>
            }
          />
          <Route
            path="/loanstep"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <LoanStep />
              </ProtectedRoute>
            }
          />
          <Route
            path="/source/loanstep"
            element={
              <ProtectedRoute allowedRoles={["source"]}>
                <LoanStepGuard>
                  <SourceGuard>
                    <SLoanStep />
                  </SourceGuard>
                </LoanStepGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <InventoryManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/estimationmanage"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <EstimationManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/phasetypes"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <PhaseTypeManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/estimation"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <EstimationGenerator />
              </ProtectedRoute>
            }
          />
          <Route
            path="/brands"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <BrandManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agency"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AgencyManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agencymanager"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AgencyInventoryManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/category"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <CategoryManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/preparekit"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <PrepareKit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dispatch"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Dispatch />
              </ProtectedRoute>
            }
          />
          <Route
            path="/loan"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <LoanPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alldispatch"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllDispatch />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fabrication"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Fabrication />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allfabrication"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllFabrication />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fabricator/fabrication"
            element={
              <ProtectedRoute allowedRoles={["fabricator"]}>
                <FFabrication />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fabricator/commission"
            element={
              <ProtectedRoute allowedRoles={["fabricator"]}>
                <FCommission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fabricator/master"
            element={
              <ProtectedRoute allowedRoles={["fabricator"]}>
                <FCustomerMaster />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fabricators"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <FabricatorManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wiring"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Wiring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allwirings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllWiring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/technician/wiring"
            element={
              <ProtectedRoute allowedRoles={["technician"]}>
                <TWiring />
              </ProtectedRoute>
            }
          />

          <Route
            path="/technician/finalizewiring"
            element={
              <ProtectedRoute allowedRoles={["technician"]}>
                <TFinalizeWiring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/technician/updatewiring"
            element={
              <ProtectedRoute allowedRoles={["technician"]}>
                <TUpdateWiringLog />
              </ProtectedRoute>
            }
          />
          <Route
            path="/technician/master"
            element={
              <ProtectedRoute allowedRoles={["technician"]}>
                <TCustomerMaster />
              </ProtectedRoute>
            }
          />
          <Route
            path="/technicians"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <TechnicianManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/winventory"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <WiringInventory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/updatewiring"
            element={
              <ProtectedRoute allowedRoles={["admin", "technician"]}>
                <UpdateWiringLog />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finalizewiring"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <FinalizeWiring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/drivers"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Drivers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cars"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Cars />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finalstage"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <FinalStage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allfinalstage"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllFinalStage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/master"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <CustomerMaster />
              </ProtectedRoute>
            }
          />
          <Route
            path="/source/master"
            element={
              <ProtectedRoute allowedRoles={["source"]}>
                <SCustomerMaster />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/namechange"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <NameChangeGuard>
                  <NameChange />
                </NameChangeGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/source/namechange"
            element={
              <ProtectedRoute allowedRoles={["source"]}>
                <SourceGuard>
                  <NameChangeGuard>
                    <SNameChange />
                  </NameChangeGuard>
                </SourceGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/documentcollection"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <DocumentCollectionGuard>
                  <DocumentCollection />
                </DocumentCollectionGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/source/documentcollection"
            element={
              <ProtectedRoute allowedRoles={["source"]}>
                <DocumentCollectionGuard>
                  <SourceGuard>
                    <SDocumentCollection />
                  </SourceGuard>
                </DocumentCollectionGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/registration"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Registration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allregistration"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <RegistrationsManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/webleads"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <WebLeads />
              </ProtectedRoute>
            }
          />
          <Route
            path="/commissions"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Commissions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/supercommissions"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <SuperviCommission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allcommissions"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllCommission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fabcommissions"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <FabricatorCommission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allfabcommissions"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllFabricatorCommission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/allsupercommissions"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AllSupervisorCommission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/supervisor/commission"
            element={
              <ProtectedRoute allowedRoles={["supervisor"]}>
                <SuperCommission />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cost"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Cost />
              </ProtectedRoute>
            }
          />
          <Route
            path="/completed"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Completed />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="/testData"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Test />
              </ProtectedRoute>
            }
          /> */}
          <Route
            path="/backup"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Backup />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
