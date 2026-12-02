import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Drawer, Badge, IconButton, Tooltip } from "@mui/material";
import { Menu, ShoppingCart, LogOut } from "lucide-react";
import Sidebar from "../components/common/Sidebar";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import type { UserRole } from "../types/auth.types";

type DashboardLayoutProps = {
  role: UserRole;
  children: ReactNode;
};

function DashboardLayout({ role, children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const { showInfo } = useToast();

  const sidebarWidth = collapsed ? "w-20" : "w-64";
  const contentMargin = collapsed ? "md:ml-20" : "md:ml-64";

  const handleConfirmLogout = () => {
    setShowLogout(false);
    logout();
    showInfo("You have been logged out.");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-40 hidden h-screen border-r border-slate-200 bg-white transition-all duration-300 md:block ${sidebarWidth}`}
      >
        <Sidebar
          role={role}
          userName={user?.name}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
          onRequestLogout={() => setShowLogout(true)}
        />
      </aside>

      {/* Mobile Drawer Sidebar */}
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 264 } }}
      >
        <Sidebar
          role={role}
          userName={user?.name}
          onItemClick={() => setMobileOpen(false)}
          onRequestLogout={() => {
            setMobileOpen(false);
            setShowLogout(true);
          }}
        />
      </Drawer>

      {/* Main Content Area */}
      <div className={`transition-all duration-300 ${contentMargin}`}>
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 transition hover:bg-blue-50 hover:text-blue-700 md:hidden"
              aria-label="Open navigation drawer"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-base font-bold text-slate-800 sm:text-lg">
                {role} Workspace
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {role === "User" && (
              <Tooltip title="View Cart">
                <IconButton
                  onClick={() => navigate("/user/cart")}
                  aria-label="Open meal cart"
                  sx={{
                    color: "#1976D2",
                    backgroundColor: "#EFF6FF",
                    "&:hover": { backgroundColor: "#DBEAFE" },
                  }}
                >
                  <Badge badgeContent={totalItems} color="primary">
                    <ShoppingCart size={20} />
                  </Badge>
                </IconButton>
              </Tooltip>
            )}

            <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                {(user?.name || role).charAt(0).toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold leading-tight text-slate-800">
                  {user?.name || role}
                </p>
                <p className="text-[10px] font-medium text-blue-600">{role}</p>
              </div>
            </div>

            <Tooltip title="Logout">
              <IconButton
                onClick={() => setShowLogout(true)}
                aria-label="Logout"
                size="small"
                sx={{ color: "#DC2626" }}
              >
                <LogOut size={18} />
              </IconButton>
            </Tooltip>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-h-[calc(100vh-4rem)] p-4 md:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        open={showLogout}
        title="Confirm Logout"
        message="Are you sure you want to log out of your CareMeal session?"
        confirmLabel="Logout"
        confirmColor="error"
        onConfirm={handleConfirmLogout}
        onClose={() => setShowLogout(false)}
      />
    </div>
  );
}

export default DashboardLayout;
