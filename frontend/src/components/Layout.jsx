import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { NAV, ROLE_LABEL } from "../roles";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = NAV[user.role];

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="flex items-center justify-between bg-green-700 px-6 py-3 text-white shadow">
        <h1 className="text-lg font-semibold">Farm Management</h1>
        <div className="flex items-center gap-4 text-sm">
          <span>
            {user.name}
            <span className="ml-2 rounded bg-green-900 px-2 py-0.5 text-xs">
              {ROLE_LABEL[user.role]}
            </span>
          </span>
          <button onClick={handleLogout} className="rounded bg-white/20 px-3 py-1 hover:bg-white/30">
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row">
        <nav className="border-b bg-white p-3 md:min-h-[calc(100vh-52px)] md:w-60 md:border-b-0 md:border-r md:p-4">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {links.map((link) => (
              <li key={link.to} className="shrink-0">
                <NavLink
                  to={link.to}
                  end
                  className={({ isActive }) =>
                    `block rounded px-3 py-2 text-sm ${
                      isActive ? "bg-green-100 font-medium text-green-800" : "text-gray-600 hover:bg-gray-100"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}