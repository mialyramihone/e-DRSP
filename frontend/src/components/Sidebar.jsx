import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaCog, FaUserCheck, FaChartBar, FaUsers, FaUserPlus,
  FaCalendarAlt, FaRandom, FaBalanceScale,
  FaHandHoldingUsd, FaGraduationCap, FaClipboardCheck, FaFileAlt,
  FaUserShield, FaQuestionCircle, FaSignOutAlt, FaChevronDown,
  FaTachometerAlt, FaKey,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const ROLE_LABELS = {
  super_admin: "Super Administrateur",
  admin: "Administrateur",
  directeur: "Directeur",
  chef_rh: "Chef RH",
  responsable_RH: "Responsable RH",
  consultation: "Consultation",
};

function NavItem({ item, isActive, isCollapsed }) {
  const Icon = item.icon;
  return (
    <Link to={item.to} className="no-underline block" title={isCollapsed ? item.label : undefined}>
      <div
        className={`flex items-center gap-3 rounded-md text-sm transition-all duration-150 ${
          isCollapsed ? "justify-center h-10 w-10 mx-auto" : "px-3 py-2"
        }`}
        style={
          isActive
            ? {
                background: "var(--sidebar-active-bg, #dcfce7)",
                color: "var(--sidebar-active-text, #166534)",
                fontWeight: 600,
                borderLeft: isCollapsed ? "none" : "3px solid #16a34a",
                paddingLeft: isCollapsed ? undefined : "calc(0.75rem - 3px)",
              }
            : {
                color: "var(--text)",
                borderLeft: isCollapsed ? "none" : "3px solid transparent",
                paddingLeft: isCollapsed ? undefined : "calc(0.75rem - 3px)",
              }
        }
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.background = "var(--sidebar-hover-bg, #f0fdf4)";
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.background = "transparent";
        }}
      >
        <Icon
          className={`shrink-0 ${isCollapsed ? "w-4 h-4" : "w-3.5 h-3.5"}`}
          style={isActive ? { color: "#16a34a" } : undefined}
        />
        {!isCollapsed && <span className="truncate">{item.label}</span>}
      </div>
    </Link>
  );
}

function NavSection({ heading, items, isCollapsed, activePath }) {
  const [open, setOpen] = useState(true);

  if (isCollapsed) {
    return (
      <div className="flex flex-col gap-1 mb-3">
        {items.map((item) => (
          <NavItem key={item.to} item={item} isActive={item.to === activePath} isCollapsed />
        ))}
      </div>
    );
  }

  return (
    <div className="mb-5">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 mb-1"
      >
        <span
          className="text-[10px] font-semibold tracking-wider uppercase"
          style={{ color: "#15803d", opacity: 0.85 }}
        >
          {heading}
        </span>
        <FaChevronDown
          className="w-2 h-2 transition-transform duration-200"
          style={{
            color: "#15803d",
            opacity: 0.6,
            transform: open ? "rotate(0deg)" : "rotate(-90deg)",
          }}
        />
      </button>
      {open && (
        <div className="flex flex-col">
          {items.map((item) => (
            <NavItem
              key={item.to}
              item={item}
              isActive={item.to === activePath}
              isCollapsed={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ isCollapsed }) {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useAuth();
  const hasRole = auth?.hasRole || (() => false);
  const logout = auth?.logout || (async () => {});

  const navGroups = [
    {
      heading: "Principale",
      items: [
        { to: "/", label: "Tableau de bord", icon: FaChartBar },
        { to: "/rh/personnel", label: "Personnel", icon: FaUsers },
      ],
    },
    {
      heading: "Gestion administrative",
      items: [
        { to: "/rh/integration", label: "Intégration", icon: FaUserPlus },
        { to: "/rh/titularisation", label: "Titularisation", icon: FaUserCheck },
        { to: "/rh/avancement", label: "Avancement", icon: FaChartBar },
        { to: "/rh/conges", label: "Congé", icon: FaCalendarAlt },
        { to: "/rh/mouvement", label: "Mouvement", icon: FaRandom },
        { to: "/rh/ordre-national/candidatures", label: "Ordre national", icon: FaBalanceScale },
        { to: "/rh/retraite", label: "Retraite", icon: FaHandHoldingUsd },
      ],
    },
    {
      heading: "Développement RH",
      items: [
        { to: "/rh/formation", label: "Formation", icon: FaGraduationCap },
        { to: "/rh/evaluation", label: "Évaluation", icon: FaClipboardCheck },
        { to: "/rh/documents", label: "Document", icon: FaFileAlt },
      ],
    },
  ];

  if (hasRole(["super_admin", "admin"])) {
    const adminItems = [
      { to: "/admin/dashboard", label: "Tableau de bord admin", icon: FaTachometerAlt },
      { to: "/admin/validation", label: "Utilisateurs", icon: FaUserShield },
    ];
    if (hasRole(["super_admin"])) {
      adminItems.push({ to: "/admin/acces", label: "Validation d'accès", icon: FaKey });
    }
    adminItems.push({ to: "/parametres", label: "Paramètres", icon: FaCog });
    navGroups.push({ heading: "Administration", items: adminItems });
  }

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside
      className={`flex flex-col h-full shrink-0 transition-all duration-200 ${
        isCollapsed ? "w-16" : "w-64"
      }`}
      style={{
        background: "var(--sidebar-bg, #ffffff)",
        borderRight: "1px solid var(--sidebar-border, #e5e7eb)",
      }}
    >
      <div
        className={`h-16 shrink-0 flex items-center gap-3 border-b ${
          isCollapsed ? "justify-center px-0" : "px-4"
        }`}
        style={{
          borderColor: "var(--sidebar-border, #e5e7eb)",
          background: "var(--sidebar-header-bg, #f0fdf4)",
        }}
      >
        <div className="h-12 w-12 shrink-0 rounded-md flex items-center justify-center">
          <img
            src="/LOGO DRSP 1.svg"
            className="w-29 h-29"
            alt="Logo DRSP"
          />
        </div>
        {!isCollapsed && (
          <div className="leading-tight overflow-hidden">
            <p className="font-semibold text-sm truncate" style={{ color: "#14532d" }}>
              e-DRSP
            </p>
            <p className="text-[11px] truncate" style={{ color: "#15803d" }}>
              Haute Matsiatra
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <NavSection
            key={group.heading}
            heading={group.heading}
            items={group.items}
            isCollapsed={isCollapsed}
            activePath={location.pathname}
          />
        ))}
      </nav>

      <div
        className="shrink-0 border-t px-3 py-3 flex flex-col gap-1"
        style={{ borderColor: "var(--sidebar-border, #e5e7eb)" }}
      >
        <NavItem
          item={{ to: "/aide", label: "Aide", icon: FaQuestionCircle }}
          isActive={location.pathname === "/aide"}
          isCollapsed={isCollapsed}
        />
        <button
          onClick={handleLogout}
          title={isCollapsed ? "Déconnexion" : undefined}
          className={`flex items-center gap-3 rounded-md text-sm transition-all duration-150 ${
            isCollapsed ? "justify-center h-10 w-10 mx-auto" : "px-3 py-2"
          }`}
          style={{
            color: "#b91c1c",
            borderLeft: isCollapsed ? "none" : "3px solid transparent",
            paddingLeft: isCollapsed ? undefined : "calc(0.75rem - 3px)",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#fef2f2")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <FaSignOutAlt className={`shrink-0 ${isCollapsed ? "w-4 h-4" : "w-3.5 h-3.5"}`} />
          {!isCollapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
}