import { BrowserRouter, Routes, Route, Outlet, Link } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

// Public pages
import Home from "../pages/Home";
import About from "../pages/About";
import Contact from "../pages/Contact";
import LoginSelection from "../pages/LoginSelection";
import Services from "../pages/Services";
import Register from "../pages/auth/Register";

// Authentication pages
import UserLogin from "../pages/auth/UserLogin";
import AdminLogin from "../pages/auth/AdminLogin";
import DeliveryLogin from "../pages/auth/DeliveryLogin";
import KitchenLogin from "../pages/kitchen/KitchenLogin";
import KitchenRegister from "../pages/kitchen/KitchenRegister";
import DeliveryRegister from "../pages/delivery/DeliveryRegister";

// User pages
import UserDashboard from "../pages/user/UserDashboard";
import FoodMenu from "../pages/user/FoodMenu";
import Cart from "../pages/user/Cart";
import PatientProfile from "../pages/user/PatientProfile";
import DietPlan from "../pages/user/DietPlan";
import MealSchedule from "../pages/user/MealSchedule";
import MyOrders from "../pages/user/MyOrders";

// Admin pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import ManageHospitals from "../pages/admin/ManageHospitals";
import ManageKitchens from "../pages/admin/ManageKitchens";
import ManagePatients from "../pages/admin/ManagePatients";
import ManageMeals from "../pages/admin/ManageMeals";
import ManageOrders from "../pages/admin/ManageOrders";
import ManageDeliverystaff from "../pages/admin/ManageDeliverystaff";
import ManageUsers from "../pages/admin/ManageUsers";

// Kitchen pages
import KitchenDashboard from "../pages/kitchen/KitchenDashboard";
import IncomingOrders from "../pages/kitchen/IncomingOrders";
import ManageMenu from "../pages/kitchen/ManageMenu";
import KitchenProfile from "../pages/kitchen/KitchenProfile";

// Delivery pages
import DeliveryDashboard from "../pages/delivery/DeliveryDashboard";
import DeliveryDetails from "../pages/delivery/DeliveryDetails";
import DeliveryProfile from "../pages/delivery/DeliveryProfile";
import AssignedOrders from "../pages/delivery/AssignedOrders";

// Layout and Context
import DashboardLayout from "../layouts/DashboardLayout";
import { CartProvider } from "../components/CartContext";

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-blue-50 to-white">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <span className="rounded-full bg-blue-100 px-4 py-1 text-xs font-bold uppercase tracking-widest text-blue-700">
          404 Error
        </span>
        <h1 className="mt-4 text-4xl font-extrabold text-slate-900 md:text-5xl">
          Page Not Found
        </h1>
        <p className="mt-3 max-w-md text-sm text-slate-600">
          The CareMeal page you are looking for does not exist or may have been
          moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Back to Home
          </Link>
          <Link
            to="/login"
            className="rounded-xl border border-blue-200 bg-white px-6 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Go to Portals
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<LoginSelection />} />
          <Route path="/services" element={<Services />} />
          <Route path="/register" element={<Register />} />

          {/* Authentication */}
          <Route path="/user-login" element={<UserLogin />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/delivery-login" element={<DeliveryLogin />} />
          <Route path="/kitchen-login" element={<KitchenLogin />} />
          <Route path="/kitchen-register" element={<KitchenRegister />} />
          <Route path="/delivery-register" element={<DeliveryRegister />} />

          {/* Protected User Routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={["User"]}>
                <DashboardLayout role="User">
                  <Outlet />
                </DashboardLayout>
              </ProtectedRoute>
            }
          >
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/profile" element={<PatientProfile />} />
            <Route path="/user/diet-plans" element={<DietPlan />} />
            <Route path="/user/meal-schedules" element={<MealSchedule />} />
            <Route path="/user/kitchens" element={<FoodMenu />} />
            <Route path="/user/food-menu" element={<FoodMenu />} />
            <Route path="/user/cart" element={<Cart />} />
            <Route path="/user/orders" element={<MyOrders />} />
          </Route>

          {/* Protected Admin Routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <DashboardLayout role="Admin">
                  <Outlet />
                </DashboardLayout>
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/admin/hospitals" element={<ManageHospitals />} />
            <Route path="/admin/kitchens" element={<ManageKitchens />} />
            <Route path="/admin/patients" element={<ManagePatients />} />
            <Route path="/admin/meals" element={<ManageMeals />} />
            <Route path="/admin/orders" element={<ManageOrders />} />
            <Route path="/admin/delivery" element={<ManageDeliverystaff />} />
          </Route>

          {/* Protected Kitchen Routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={["Kitchen"]}>
                <DashboardLayout role="Kitchen">
                  <Outlet />
                </DashboardLayout>
              </ProtectedRoute>
            }
          >
            <Route path="/kitchen/dashboard" element={<KitchenDashboard />} />
            <Route path="/kitchen/orders" element={<IncomingOrders />} />
            <Route path="/kitchen/menu" element={<ManageMenu />} />
            <Route path="/kitchen/profile" element={<KitchenProfile />} />
          </Route>

          {/* Protected Delivery Routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={["Delivery"]}>
                <DashboardLayout role="Delivery">
                  <Outlet />
                </DashboardLayout>
              </ProtectedRoute>
            }
          >
            <Route
              path="/delivery/dashboard"
              element={<DeliveryDashboard />}
            />
            <Route path="/delivery/history" element={<DeliveryDetails />} />
            <Route path="/delivery/profile" element={<DeliveryProfile />} />
            <Route
              path="/delivery/assigned-orders"
              element={<AssignedOrders />}
            />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </CartProvider>
    </BrowserRouter>
  );
}

export default AppRoutes;
