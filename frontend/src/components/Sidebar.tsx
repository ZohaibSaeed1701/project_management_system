import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const adminLinks = [{ label: "Add Manager", anchor: "#add-manager" }];
const managerLinks = [{ label: "Add Developer", anchor: "#add-developer" }];

export const Sidebar = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const links =
    user?.role === "admin"
      ? adminLinks
      : user?.role === "project_manager"
        ? managerLinks
        : [];

  if (!user) return null;

  return (
    <aside className="card p-4 sticky top-4 w-64 h-fit">
      <div className="mb-4">
        <p className="text-sm text-slate-500">Signed in as</p>
        <p className="font-semibold">{user.name}</p>
        <p className="text-xs text-slate-500">{user.role}</p>
      </div>
      <div className="space-y-2">
        <Link
          to={pathname}
          className="text-sm text-primary underline underline-offset-4"
        >
          Dashboard
        </Link>
        {links.map((l) => (
          <a
            key={l.anchor}
            href={l.anchor}
            className="block text-sm text-slate-700 hover:text-primary"
          >
            {l.label}
          </a>
        ))}
      </div>
    </aside>
  );
};

