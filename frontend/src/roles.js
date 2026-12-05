import {
  CalendarClock, ChartColumn, ClipboardList, LayoutDashboard, ListChecks,
  Megaphone, ScanSearch, Sprout, Tractor, TriangleAlert, Users, Wheat, Wrench,
} from "lucide-react";

export const ROLE_HOME = {
  farmer: "/farmer",
  manager: "/manager",
  officer: "/officer",
  worker: "/worker",
  admin: "/admin",
};

export const ROLES = ["farmer", "manager", "officer", "worker", "admin"];

// Sidebar links for each role. "label" is a translation key: t(`nav.${label}`).
export const NAV = {
  farmer: [
    { to: "/farmer", label: "dashboard", icon: LayoutDashboard },
    { to: "/farmer/farms", label: "farms", icon: Tractor },
    { to: "/farmer/crop", label: "crop", icon: Sprout },
    { to: "/farmer/disease", label: "disease", icon: ScanSearch },
  ],
  manager: [
    { to: "/manager", label: "dashboard", icon: LayoutDashboard },
    { to: "/manager/tasks", label: "tasks", icon: ListChecks },
    { to: "/manager/schedules", label: "schedules", icon: CalendarClock },
    { to: "/manager/equipment", label: "equipment", icon: Wrench },
    { to: "/manager/production", label: "production", icon: ChartColumn },
    { to: "/manager/disease", label: "disease", icon: ScanSearch },
  ],
  officer: [
    { to: "/officer", label: "dashboard", icon: LayoutDashboard },
    { to: "/officer/reports", label: "reports", icon: ClipboardList },
    { to: "/officer/advisories", label: "advisories", icon: Megaphone },
  ],
  worker: [
    { to: "/worker", label: "myTasks", icon: ListChecks },
    { to: "/worker/equipment", label: "equipment", icon: Wrench },
    { to: "/worker/disease", label: "reportProblem", icon: TriangleAlert },
  ],
  admin: [
    { to: "/admin", label: "overview", icon: LayoutDashboard },
    { to: "/admin/users", label: "users", icon: Users },
    { to: "/admin/crops", label: "crops", icon: Wheat },
  ],
};
