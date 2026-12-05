export const ROLE_HOME = {
  farmer: "/farmer",
  manager: "/manager",
  officer: "/officer",
  worker: "/worker",
  admin: "/admin",
};

export const ROLE_LABEL = {
  farmer: "Farmer",
  manager: "Farm manager",
  officer: "Agricultural officer",
  worker: "Field worker",
  admin: "Administrator",
};

// Sidebar links for each role. We add more as we build the pages.
export const NAV = {
  farmer: [
    { to: "/farmer", label: "Dashboard" },
    { to: "/farmer/farms", label: "My Farms" },
    { to: "/farmer/crop", label: "Crop Recommendation" },
    { to: "/farmer/disease", label: "Disease Detection" },
  ],
  manager: [
    { to: "/manager", label: "Dashboard" },
    { to: "/manager/tasks", label: "Tasks" },
    { to: "/manager/schedules", label: "Schedules" },
    { to: "/manager/equipment", label: "Equipment" },
    { to: "/manager/production", label: "Production" },
    { to: "/manager/disease", label: "Disease Detection" },
  ],
  officer: [
    { to: "/officer", label: "Dashboard" },
    { to: "/officer/reports", label: "Disease Reports" },
    { to: "/officer/advisories", label: "Advisories" },
  ],
   worker: [
    { to: "/worker", label: "My Tasks" },
    { to: "/worker/equipment", label: "Equipment" },
    { to: "/worker/disease", label: "Report a Problem" },
  ],
  admin: [
    { to: "/admin", label: "Overview" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/crops", label: "Crops" },
  ],
};