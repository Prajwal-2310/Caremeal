import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Hospital,
  Utensils,
  ShoppingBag,
  ShoppingCart,
  User,
  Truck,
  ChevronLeft,
  ChevronRight,
  LogOut,
  PackageCheck,
  UserRound,
  Package,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "../../types/auth.types";
import logo from "../../assets/images/caremeal-logo.png";

interface SidebarMenuItem {
  title: string;
  path: string;
  icon: LucideIcon;
}

const ROLE_MENU_ITEMS: Record<UserRole, SidebarMenuItem[]> = {
  User: [
    { title: "Dashboard", path: "/user/dashboard", icon: LayoutDashboard },
    { title: "My Patients", path: "/user/profile", icon: User },
    { title: "Diet Plans", path: "/user/diet-plans", icon: PackageCheck },
    { title: "Meal Schedules", path: "/user/meal-schedules", icon: Package },
    { title: "Browse Meals", path: "/user/food-menu", icon: Utensils },
    { title: "My Cart", path: "/user/cart", icon: ShoppingCart },
    { title: "My Orders", path: "/user/orders", icon: ShoppingBag },
  ],
  Admin: [
    { title: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Manage Users", path: "/admin/users", icon: Users },
    { title: "Hospitals", path: "/admin/hospitals", icon: Hospital },
    { title: "Kitchens", path: "/admin/kitchens", icon: Utensils },
    { title: "Manage Meals", path: "/admin/meals", icon: ClipboardList },
    { title: "Manage Orders", path: "/admin/orders", icon: ShoppingBag },
    { title: "Manage Patients", path: "/admin/patients", icon: UserRound },
    { title: "Delivery Staff", path: "/admin/delivery", icon: Truck },
  ],
  Kitchen: [
    { title: "Dashboard", path: "/kitchen/dashboard", icon: LayoutDashboard },
    { title: "Incoming Orders", path: "/kitchen/orders", icon: ShoppingBag },
    { title: "Manage Menu", path: "/kitchen/menu", icon: Utensils },
    { title: "Kitchen Profile", path: "/kitchen/profile", icon: UserRound },
  ],
  Delivery: [
    { title: "Dashboard", path: "/delivery/dashboard", icon: LayoutDashboard },
    {
      title: "Assigned Orders",
      path: "/delivery/assigned-orders",
      icon: Package,
    },
    {
      title: "Delivery History",
      path: "/delivery/history",
      icon: PackageCheck,
    },
    { title: "My Profile", path: "/delivery/profile", icon: UserRound },
  ],
};

interface SidebarProps {
  role: UserRole;
  userName?: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onItemClick?: () => void;
  onRequestLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  userName,
  collapsed = false,
  onToggleCollapse,
  onItemClick,
  onRequestLogout,
}) => {
  const items = ROLE_MENU_ITEMS[role] || [];

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <img
              src={logo}
              alt="CareMeal"
              className="h-8 w-auto object-contain"
            />
            <span className="text-xl font-extrabold tracking-tight text-blue-700">
              CareMeal
            </span>
          </div>
        )}

        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        )}
      </div>

      {/* Role & User Pill */}
      <div className="border-b border-slate-100 px-4 py-4">
        {!collapsed ? (
          <div className="rounded-xl bg-gradient-to-r from-blue-50 to-sky-50 px-3.5 py-2.5 border border-blue-100">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
              {role} Portal
            </p>
            <p className="mt-0.5 truncate text-sm font-bold text-slate-800">
              {userName || role}
            </p>
          </div>
        ) : (
          <div
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700"
            title={`${userName || role} (${role})`}
          >
            {(userName || role).charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navigation
          </p>
        )}

        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onItemClick}
              title={collapsed ? item.title : ""}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                }`
              }
            >
              <Icon size={19} className="shrink-0" />
              {!collapsed && <span className="truncate">{item.title}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Logout */}
      <div className="border-t border-slate-100 p-3">
        <button
          onClick={onRequestLogout}
          title={collapsed ? "Logout" : ""}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
        >
          <LogOut size={19} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
