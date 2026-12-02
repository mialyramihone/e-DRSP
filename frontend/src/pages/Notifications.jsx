import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import {
  FaBell,
  FaCheckDouble,
  FaCheck,
  FaSyncAlt,
  FaTrashAlt,
  FaInbox,
  FaSpinner,
  FaCalendarAlt,
  FaUserPlus,
  FaCog,
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
} from "react-icons/fa";

const TYPE_ICONS = {
  conge: FaCalendarAlt,
  compte: FaUserPlus,
  validation: FaCheckCircle,
  alerte: FaExclamationTriangle,
  systeme: FaCog,
  info: FaInfoCircle,
};

function timeAgo(iso) {
  if (!iso) return "";
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)} j`;
  return new Date(iso).toLocaleDateString("fr-FR");
}

const notifyChange = () => window.dispatchEvent(new Event("notifications:changed"));

export default function Notifications() {
  const navigate = useNavigate();

  const [filter, setFilter] = useState("all"); 
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (pageToLoad = 1) => {
      try {
        if (pageToLoad === 1) setLoading(true);
        else setLoadingMore(true);

        const { data } = await api.get("/notifications", {
          params: {
            page: pageToLoad,
            per_page: 20,
            unread: filter === "unread" ? 1 : 0,
          },
        });

        setItems((prev) => (pageToLoad === 1 ? data.data : [...prev, ...data.data]));
        setPage(data.current_page ?? pageToLoad);
        setLastPage(data.last_page ?? 1);
        setTotal(data.total ?? 0);
        setUnreadCount(data.unread_count ?? 0);
        setError(null);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Erreur lors du chargement des notifications");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filter]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const markRead = async (n) => {
    if (n.read) return;
    try {
      await api.patch(`/notifications/${n.id}/read`);
      setUnreadCount((c) => Math.max(0, c - 1));
      setItems((prev) =>
        filter === "unread"
          ? prev.filter((x) => x.id !== n.id)
          : prev.map((x) => (x.id === n.id ? { ...x, read: true } : x))
      );
      notifyChange();
    } catch (err) {
      console.error(err);
      setError("Impossible de marquer la notification comme lue");
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setUnreadCount(0);
      setItems((prev) => (filter === "unread" ? [] : prev.map((x) => ({ ...x, read: true }))));
      notifyChange();
    } catch (err) {
      console.error(err);
      setError("Impossible de marquer les notifications comme lues");
    }
  };

  const remove = async (n) => {
    try {
      await api.delete(`/notifications/${n.id}`);
      setItems((prev) => prev.filter((x) => x.id !== n.id));
      setTotal((t) => Math.max(0, t - 1));
      if (!n.read) setUnreadCount((c) => Math.max(0, c - 1));
      notifyChange();
    } catch (err) {
      console.error(err);
      setError("Impossible de supprimer la notification");
    }
  };

  const open = async (n) => {
    await markRead(n);
    if (n.link) navigate(n.link);
  };

  const tabClass = (active) =>
    `inline-flex items-center gap-2 px-4 h-10 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "bg-emerald-600 text-white"
        : "border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaBell className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Notifications
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {unreadCount > 0
                    ? `${unreadCount} notification(s) non lue(s)`
                    : "Vous êtes à jour"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                title="Actualiser"
                onClick={() => load(1)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <FaSyncAlt className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FaCheckDouble className="w-3.5 h-3.5" />
                Tout marquer comme lu
              </button>
            </div>
          </div>
        </div>

        {/* FILTRES */}
        <div className="flex items-center gap-2">
          <button onClick={() => setFilter("all")} className={tabClass(filter === "all")}>
            Toutes
          </button>
          <button onClick={() => setFilter("unread")} className={tabClass(filter === "unread")}>
            Non lues
            {unreadCount > 0 && (
              <span
                className={`inline-flex items-center justify-center text-[10px] font-bold rounded-full min-w-4.5 h-4.5 px-1 ${
                  filter === "unread" ? "bg-white text-emerald-700" : "bg-red-600 text-white"
                }`}
              >
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {/* LISTE */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          {loading ? (
            <div className="px-4 py-16 text-center text-sm text-gray-400 dark:text-gray-500">
              <FaSpinner className="animate-spin mx-auto mb-2 w-5 h-5" />
              Chargement…
            </div>
          ) : items.length === 0 ? (
            <div className="px-4 py-16 text-center text-sm text-gray-400 dark:text-gray-500">
              <FaInbox className="mx-auto mb-2 w-6 h-6 text-gray-300 dark:text-gray-600" />
              {filter === "unread" ? "Aucune notification non lue" : "Aucune notification"}
            </div>
          ) : (
            <ul>
              {items.map((n) => {
                const Icon = TYPE_ICONS[n.type] || FaInfoCircle;
                return (
                  <li
                    key={n.id}
                    onClick={() => open(n)}
                    className={`group flex items-start gap-3 px-4 py-4 border-b border-gray-100 dark:border-gray-800 last:border-0 transition-colors ${
                      n.link ? "cursor-pointer" : ""
                    } ${
                      !n.read
                        ? "bg-emerald-50/50 dark:bg-emerald-500/5 hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
                        : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {!n.read && <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />}
                        <p
                          className={`text-sm truncate ${
                            !n.read
                              ? "font-semibold text-gray-900 dark:text-gray-100"
                              : "font-medium text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {n.title}
                        </p>
                      </div>
                      {n.message && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{n.message}</p>
                      )}
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {timeAgo(n.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!n.read && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            markRead(n);
                          }}
                          title="Marquer comme lue"
                          className="p-1.5 rounded text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors"
                        >
                          <FaCheck className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          remove(n);
                        }}
                        title="Supprimer"
                        className="p-1.5 rounded text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                      >
                        <FaTrashAlt className="w-3 h-3" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {!loading && items.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
              <span className="text-gray-500 dark:text-gray-400">
                {items.length} sur {total} notification(s)
              </span>
              {page < lastPage && (
                <button
                  onClick={() => load(page + 1)}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
                >
                  {loadingMore && <FaSpinner className="animate-spin w-3 h-3" />}
                  Charger plus
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}