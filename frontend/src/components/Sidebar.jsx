import { useState, useEffect, isValidElement } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaCog,
  FaChevronRight,
  FaUserCheck,
  FaUserCog,
  FaChevronDown,
  FaChartBar,
  FaUsers,
  FaUserFriends,
  FaCalendarAlt,
  FaClipboardList,
  FaFileAlt,
  FaUserTie,
  FaBuilding,
  FaRegClock,
  FaRegBell,
  FaPalette,
} from "react-icons/fa";
import { menuRH } from "../data/menuRH";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";


function NavItem({ item, activeId, onSelect, level = 0, isCollapsed, isLastChild }) {
  const isActive = activeId === item.id;
  const hasChildren = !!(item.children && item.children.length > 0);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  
  useEffect(() => {
    if (hasChildren && item.children?.some(child => child.id === activeId)) {
      setIsOpen(true);
    }
  }, [activeId, hasChildren, item.children]);

  const handleClick = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
    } else if (item.id?.startsWith('/')) {
      navigate(item.id);
      onSelect(item.id);
    } else {
      onSelect(item.id);
    }
  };

  const paddingLeft = `${level * 16 + 12}px`;

  const renderIcon = () => {
    if (isValidElement(item.icon)) {
      return item.icon;
    }
    const IconComponent = item.icon;
    return <IconComponent className="w-4 h-4 shrink-0" />;
  };

  
  if (!hasChildren && item.id?.startsWith('/')) {
    return (
      <Link to={item.id} className="flex flex-col w-full no-underline">
        <div
          className={`
            group relative flex items-center justify-between px-3 py-2 rounded-lg 
            transition-all duration-200 ease-in-out cursor-pointer
            ${isActive 
              ? 'bg-white/15 text-white shadow-sm' 
              : 'text-white/70 hover:bg-white/10 hover:text-white'
            }
          `}
          style={{ paddingLeft }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className={`${isActive ? 'text-white' : 'text-white/60 group-hover:text-white'} transition-colors`}>
              {renderIcon()}
            </span>
            {!isCollapsed && (
              <span className="text-sm font-medium truncate">
                {item.title}
              </span>
            )}
          </div>

          {!isCollapsed && item.badge > 0 && (
            <span className="flex items-center justify-center min-w-5 h-5 px-1.5 text-[10px] font-bold rounded-full bg-linear-to-r from-red-500 to-red-600 text-white shadow-sm">
              {item.badge}
            </span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <div className="flex flex-col w-full">
      <div
        className={`
          group relative flex items-center justify-between px-3 py-2 rounded-lg 
          transition-all duration-200 ease-in-out cursor-pointer select-none
          ${isActive 
            ? 'bg-white/15 text-white shadow-sm' 
            : 'text-white/70 hover:bg-white/10 hover:text-white'
          }
        `}
        style={{ paddingLeft }}
        onClick={handleClick}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className={`${isActive ? 'text-white' : 'text-white/60 group-hover:text-white'} transition-colors`}>
            {renderIcon()}
          </span>
          {!isCollapsed && (
            <span className="text-sm font-medium truncate">
              {item.title}
            </span>
          )}
        </div>

        {!isCollapsed && (
          <div className="flex items-center gap-2 shrink-0">
            {item.badge > 0 && (
              <span className="flex items-center justify-center min-w-5 h-5 px-1.5 text-[10px] font-bold rounded-full bg-linear-to-r from-red-500 to-red-600 text-white shadow-sm">
                {item.badge}
              </span>
            )}
            {hasChildren && (
              <FaChevronDown
                className={`
                  w-3 h-3 transition-all duration-300 ease-in-out
                  ${isOpen ? 'rotate-180 text-white' : 'text-white/40 group-hover:text-white/80'}
                `}
              />
            )}
          </div>
        )}
      </div>

      {!isCollapsed && hasChildren && (
        <div
          className={`
            overflow-hidden transition-all duration-300 ease-in-out
            ${isOpen ? 'max-h-250 opacity-100' : 'max-h-0 opacity-0'}
          `}
        >
          <div className="relative pl-4 ml-3 border-l border-white/10">
            {item.children.map((child, index) => (
              <NavItem
                key={child.id}
                item={child}
                activeId={activeId}
                onSelect={onSelect}
                level={level + 1}
                isCollapsed={isCollapsed}
                isLastChild={index === item.children.length - 1}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


function SectionHeader({ title, isCollapsed }) {
  if (isCollapsed) return null;
  
  return (
    <div className="px-3 pt-4 pb-1.5">
      <span className="text-[10px] font-semibold tracking-widest uppercase text-white/30">
        {title}
      </span>
    </div>
  );
}

export default function Sidebar({ isCollapsed }) {
  const location = useLocation();
  const auth = useAuth();
  const user = auth?.user;
  const hasRole = auth?.hasRole || (() => false);
  const navigate = useNavigate();

  const [activeId, setActiveId] = useState('home');
  const [pendingCount, setPendingCount] = useState(0);
  const [notifications, setNotifications] = useState(0);

  
  useEffect(() => {
    if (!hasRole(["super_admin", "admin"])) return;
    let cancelled = false;

    const fetchCount = () => {
      api.get("/admin/users/pending")
        .then((res) => { if (!cancelled) setPendingCount(res.data.length); })
        .catch(() => {});
    };

    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [user?.role, hasRole]);

  
  const navGroups = [
    {
      id: 'general',
      heading: 'Général',
      items: [
        { 
          id: '/', 
          title: 'Tableau de bord', 
          icon: FaChartBar,
        },
      ]
    },
    {
      id: 'rh',
      heading: 'Gestion RH',
      items: menuRH.map(menu => ({
        id: menu.title,
        title: menu.title,
        icon: menu.icon || FaUsers,
        children: menu.children?.map(child => ({
          id: child.path,
          title: child.title,
          icon: FaChevronRight,
        }))
      }))
    }
  ];

  
  if (hasRole(["super_admin", "admin"])) {
    const adminItems = [
      {
        id: '/admin/validation',
        title: 'Validation des comptes',
        icon: FaUserCheck,
        badge: pendingCount,
      },
    ];

    if (hasRole(["super_admin"])) {
      adminItems.push({
        id: '/admin/acces',
        title: "Validation d'accès",
        icon: FaUserCog,
      });
    }

    navGroups.push({
      id: 'administration',
      heading: 'Administration',
      items: adminItems,
    });
  }
  
  useEffect(() => {
    const currentPath = location.pathname;
    const allItems = navGroups.flatMap(group =>
      group.items.flatMap(item => {
        if (item.children) return [item, ...item.children];
        return [item];
      })
    );
    
    const found = allItems.find(item => item.id === currentPath);
    if (found) {
      setActiveId(found.id);
    } else {
      
      setActiveId(prev => prev);
    }
  }, [location.pathname]);

  const handleSelect = (id) => {
    setActiveId(id);
  };

  
  const ROLE_LABELS = {
    super_admin: "Super Administrateur",
    admin: "Administrateur",
    directeur: "Directeur",
    chef_rh: "Chef RH",
    responsable_RH: "Responsable RH",
    consultation: "Consultation",
  };

  
  const ROLE_COLORS = {
    super_admin: "from-amber-500 to-yellow-500",
    admin: "from-blue-500 to-indigo-500",
    directeur: "from-emerald-500 to-green-500",
    chef_rh: "from-purple-500 to-violet-500",
    responsable_RH: "from-pink-500 to-rose-500",
    consultation: "from-gray-400 to-gray-500",
  };

  const userRole = user?.role || "consultation";
  const roleColor = ROLE_COLORS[userRole] || ROLE_COLORS.consultation;

  return (
    <div className={`
      flex flex-col h-full bg-linear-to-b from-gray-900 via-gray-800 to-gray-900
      text-white shadow-2xl
      ${isCollapsed ? 'w-16' : 'w-64'}
      transition-all duration-300 ease-in-out shrink-0
      relative
    `}>
      
      <div className="absolute inset-y-0 right-0 w-px bg-linear-to-b from-transparent via-white/10 to-transparent" />


      <div className="px-3 py-4 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <div className={`
            relative w-10 h-10 rounded-xl flex items-center justify-center
            bg-linear-to-br ${roleColor}
            shadow-lg shadow-black/20
            ${isCollapsed ? 'mx-auto' : ''}
          `}>
            <img 
              src="/LOGO DRSP 1.svg" 
              className="w-6 h-6 filter brightness-0 invert"
              alt="Logo DRSP" 
            />
            {!isCollapsed && (
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-gray-800 animate-pulse" />
            )}
          </div>

          {!isCollapsed && (
            <div className="flex flex-col overflow-hidden flex-1">
              <span className="text-sm font-semibold text-white truncate tracking-tight">
                e-DRSP HM
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`
                  inline-block w-1.5 h-1.5 rounded-full bg-linear-to-r ${roleColor}
                `} />
                <span className="text-[10px] text-white/60 truncate">
                  {ROLE_LABELS[userRole] || userRole || "Invité"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>


      <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        <div className="flex flex-col gap-1">
          {navGroups.map((group) => (
            <div key={group.id} className="flex flex-col">
              <SectionHeader title={group.heading} isCollapsed={isCollapsed} />
              {group.items.map((item) => (
                <NavItem
                  key={item.id}
                  item={item}
                  activeId={activeId}
                  onSelect={handleSelect}
                  isCollapsed={isCollapsed}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      
      <div className="px-3 py-3 border-t border-white/5 shrink-0">
        {!isCollapsed ? (
          <div className="flex flex-col gap-2">
            <Link to="/parametres" className="no-underline">
              <div
                className={`
                  group flex items-center gap-3 px-3 py-2 rounded-lg
                  transition-all duration-200 cursor-pointer
                  ${activeId === 'settings' 
                    ? 'bg-white/15 text-white' 
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                  }
                `}
              >
                <FaCog className="w-4 h-4" />
                <span className="text-sm font-medium">Paramètres</span>
                <span className="ml-auto text-[10px] text-white/20 group-hover:text-white/40">
                  ⌘,
                </span>
              </div>
            </Link>
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] text-white/20">v2.0.0</span>
              <div className="flex items-center gap-1">
                <span className="inline-block w-1 h-1 rounded-full bg-green-400/30" />
                <span className="text-[8px] text-white/10">SYNC</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Link to="/parametres">
              <div className="p-2.5 rounded-lg hover:bg-white/10 transition-colors text-white/40 hover:text-white cursor-pointer">
                <FaCog className="w-4 h-4" />
              </div>
            </Link>
            <span className="text-[8px] text-white/10">v1.0.0</span>
          </div>
        )}
      </div>
    </div>
  );
}