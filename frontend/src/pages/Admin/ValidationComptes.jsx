import { useEffect, useState } from "react";
import {
  FaUserClock, FaUserPlus, FaCheck, FaTimes,
  FaInfoCircle, FaEye, FaEyeSlash, FaBan, FaUndo, FaTrash, FaUsers,
} from "react-icons/fa";
import api from "../../lib/api";
import ComboboxAgent from "../../components/ComboboxAgent";
import { useAuth } from "../../context/AuthContext";
import Skeleton from "../../components/Skeleton";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all";

const ROLE_LABELS = {
  super_admin: "Super Administrateur",
  admin: "Administrateur",
  directeur: "Directeur",
  chef_rh: "Chef RH",
  responsable_RH: "Responsable RH",
  consultation: "Consultation",
};

const ROLES_CREATABLES = [
  { value: "admin", label: "Administrateur" },
  { value: "directeur", label: "Directeur" },
  { value: "chef_rh", label: "Chef RH" },
  { value: "responsable_RH", label: "Responsable RH" },
  { value: "consultation", label: "Consultation" },
];

const STATUT_STYLES = {
  active: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  pending: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400",
  rejected: "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400",
  suspendu: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
};

const STATUT_LABELS = {
  active: "Actif",
  pending: "En attente",
  rejected: "Refusé",
  suspendu: "Suspendu",
};

const PASSWORD_REGEX = /^[A-Z][a-zA-Z]*_[0-9]{2,}$/;

const emptyForm = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  role: "admin",
  personnel_id: null,
};

async function parseErreur(err) {
  return err.response?.data?.errors
    ? Object.values(err.response.data.errors).flat().join(" ")
    : err.response?.data?.message || "Une erreur est survenue.";
}

function PasswordField({ label, value, onChange, show, setShow, name }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}
      </label>
      <div className="flex items-center border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-lg px-3 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-transparent transition-all">
        <input
          type={show ? "text" : "password"}
          className="w-full py-2.5 text-sm bg-transparent text-gray-900 dark:text-gray-100 outline-none"
          name={name}
          autoComplete="new-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button type="button" onClick={() => setShow((p) => !p)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 ml-2 shrink-0" tabIndex={-1}>
          {show ? <FaEyeSlash className="w-3.5 h-3.5" /> : <FaEye className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}

export default function ValidationComptes() {
  const { user: currentUser } = useAuth();

  const [tab, setTab] = useState("pending");
  const [pending, setPending] = useState([]);
  const [loadingPending, setLoadingPending] = useState(true);
  const [loadErrorPending, setLoadErrorPending] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingAll, setLoadingAll] = useState(true);
  const [loadErrorAll, setLoadErrorAll] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const fetchPending = () => {
    setLoadingPending(true);
    setLoadErrorPending(null);
    api.get("/admin/users/pending")
      .then((res) => setPending(res.data))
      .catch((err) => setLoadErrorPending(err.response?.data?.message || "Impossible de charger les demandes."))
      .finally(() => setLoadingPending(false));
  };

  const fetchAllUsers = () => {
    setLoadingAll(true);
    setLoadErrorAll(null);
    api.get("/admin/users")
      .then((res) => setAllUsers(res.data.filter((u) => u.id !== currentUser?.id)))
      .catch((err) => setLoadErrorAll(err.response?.data?.message || "Impossible de charger les comptes."))
      .finally(() => setLoadingAll(false));
  };

  useEffect(() => {
    fetchPending();
    fetchAllUsers();
  }, []);

  const refreshAll = () => { fetchPending(); fetchAllUsers(); };

  const approve = async (id) => {
    setBusyId(id);
    try {
      await api.post(`/admin/users/${id}/approve`);
      refreshAll();
    } finally { setBusyId(null); }
  };

  const reject = async (id) => {
    if (!confirm("Refuser cette demande de compte ?")) return;
    setBusyId(id);
    try {
      await api.post(`/admin/users/${id}/reject`);
      refreshAll();
    } finally { setBusyId(null); }
  };

  const suspend = async (id) => {
    if (!confirm("Suspendre ce compte ?")) return;
    setBusyId(id);
    try {
      await api.post(`/admin/users/${id}/suspend`);
      fetchAllUsers();
    } catch (err) {
      alert(await parseErreur(err));
    } finally { setBusyId(null); }
  };

  const reactivate = async (id) => {
    setBusyId(id);
    try {
      await api.post(`/admin/users/${id}/reactivate`);
      fetchAllUsers();
    } finally { setBusyId(null); }
  };

  const destroy = async (id) => {
    if (!confirm("Supprimer définitivement ce compte ? Cette action est irréversible.")) return;
    setBusyId(id);
    try {
      await api.delete(`/admin/users/${id}`);
      fetchAllUsers();
    } catch (err) {
      alert(await parseErreur(err));
    } finally { setBusyId(null); }
  };

  function updateForm(patch) {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
    setSaveError(null);
  }

  function openModal() {
    setForm(emptyForm);
    setDirty(false);
    setSaveError(null);
    setShowPassword(false);
    setShowPasswordConfirm(false);
    setShowModal(true);
  }

  function requestClose() {
    dirty ? setShowConfirmClose(true) : setShowModal(false);
  }

  function confirmClose() {
    setShowConfirmClose(false);
    setShowModal(false);
    setForm(emptyForm);
    setDirty(false);
    setSaveError(null);
  }

  async function handleSave() {
    if (!form.name || !form.email || !form.password || !form.role) {
      setSaveError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (!PASSWORD_REGEX.test(form.password)) {
      setSaveError("Le mot de passe est trop faible ou mal formé.");
      return;
    }
    if (form.password !== form.password_confirmation) {
      setSaveError("Les mots de passe ne correspondent pas.");
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      await api.post("/admin/users/create", {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        personnel_id: form.personnel_id?.id ?? null,
      });
      confirmClose();
      refreshAll();
    } catch (err) {
      setSaveError(await parseErreur(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        <div className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaUserClock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Gestion des comptes utilisateurs
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {pending.length} demande(s) en attente · {allUsers.length} compte(s) au total
                </p>
              </div>
            </div>
            <button onClick={openModal} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors shrink-0">
              <FaUserPlus className="w-3.5 h-3.5" />
              Nouveau compte
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-1.5 mb-5 flex gap-1">
          <button
            onClick={() => setTab("pending")}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === "pending" ? "bg-emerald-600 text-white" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
            }`}
          >
            <FaUserClock className="w-3.5 h-3.5" />
            En attente
            {pending.length > 0 && (
              <span className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                tab === "pending" ? "bg-white/20 text-white" : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              }`}>
                {pending.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab("tous")}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === "tous" ? "bg-emerald-600 text-white" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
            }`}
          >
            <FaUsers className="w-3.5 h-3.5" />
            Tous les comptes
          </button>
        </div>

        {tab === "pending" && (
          <>
            {loadErrorPending && (
              <div className="mb-5 flex items-center gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20 text-xs font-medium">
                <FaTimes className="w-3.5 h-3.5" />
                {loadErrorPending}
              </div>
            )}
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                    <tr>
                      <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Nom</th>
                      <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Email</th>
                      <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Rôle demandé</th>
                      <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingPending ? (
                      <tr>
                        <td colSpan={4} className="p-0">
                          <Skeleton variant="table" rows={5} cols={4} />
                        </td>
                      </tr>
                    ) : !loadErrorPending && pending.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">Aucune demande en attente</td>
                      </tr>
                    ) : (
                      pending.map((u) => (
                        <tr key={u.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{u.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{u.email}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold uppercase tracking-wide">
                              {ROLE_LABELS[u.role_demande] || u.role_demande}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-2">
                              <button disabled={busyId === u.id} onClick={() => approve(u.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50">
                                <FaCheck className="w-2.5 h-2.5" /> Valider
                              </button>
                              <button disabled={busyId === u.id} onClick={() => reject(u.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50">
                                <FaTimes className="w-2.5 h-2.5" /> Refuser
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === "tous" && (
          <>
            {loadErrorAll && (
              <div className="mb-5 flex items-center gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20 text-xs font-medium">
                <FaTimes className="w-3.5 h-3.5" />
                {loadErrorAll}
              </div>
            )}
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                    <tr>
                      <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Nom</th>
                      <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Email</th>
                      <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Rôle</th>
                      <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Statut</th>
                      <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingAll ? (
                      <tr>
                        <td colSpan={5} className="p-0">
                          <Skeleton variant="table" rows={8} cols={5} />
                        </td>
                      </tr>
                    ) : !loadErrorAll && allUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">Aucun compte</td>
                      </tr>
                    ) : (
                      allUsers.map((u) => (
                        <tr key={u.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{u.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{u.email}</td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{ROLE_LABELS[u.role] || u.role || "—"}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${STATUT_STYLES[u.statut] || "bg-gray-100 text-gray-700"}`}>
                              {STATUT_LABELS[u.statut] || u.statut}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {u.role === "super_admin" ? (
                              <span className="text-xs text-gray-400 dark:text-gray-500 italic">Protégé</span>
                            ) : (
                              <div className="flex justify-end gap-2">
                                {u.statut === "suspendu" ? (
                                  <button disabled={busyId === u.id} onClick={() => reactivate(u.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50">
                                    <FaUndo className="w-2.5 h-2.5" /> Réactiver
                                  </button>
                                ) : u.statut === "active" ? (
                                  <button disabled={busyId === u.id} onClick={() => suspend(u.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50">
                                    <FaBan className="w-2.5 h-2.5" /> Suspendre
                                  </button>
                                ) : null}
                                <button disabled={busyId === u.id} onClick={() => destroy(u.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50">
                                  <FaTrash className="w-2.5 h-2.5" /> Supprimer
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-lg max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaUserPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Nouveau compte utilisateur</h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <p className="flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400 bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/10 rounded-lg p-3">
                <FaInfoCircle className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400 w-3.5 h-3.5" />
                <span>Ce compte sera créé directement avec le statut « actif » — pas besoin d'approbation.</span>
              </p>

              <input type="text" name="fake-username" autoComplete="username" className="hidden" tabIndex={-1} />
              <input type="password" name="fake-password" autoComplete="new-password" className="hidden" tabIndex={-1} />

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Rôle</label>
                <select className={`${inputBase} appearance-none`} name="new_account_role" value={form.role} onChange={(e) => updateForm({ role: e.target.value })}>
                  {ROLES_CREATABLES.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>

              {form.role !== "admin" && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Lier à une fiche agent (optionnel)</label>
                  <ComboboxAgent
                    value={form.personnel_id}
                    onSelect={(agent) => {
                      if (agent) {
                        const agentEmail = agent.email ?? agent.email_pro ?? agent.email_professionnel ?? agent.contact_email ?? agent.mail ?? "";
                        updateForm({
                          personnel_id: agent,
                          name: `${agent.prenom ?? ""} ${agent.nom ?? ""}`.trim(),
                          email: agentEmail || form.email,
                        });
                      } else {
                        updateForm({ personnel_id: null });
                      }
                    }}
                  />
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5">
                    Le nom et l'email seront pré-remplis automatiquement depuis la fiche agent.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Nom complet</label>
                <input
                  className={`${inputBase} ${form.personnel_id ? "bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed" : ""}`}
                  name="new_account_name"
                  autoComplete="off"
                  readOnly={!!form.personnel_id}
                  value={form.name}
                  onChange={(e) => updateForm({ name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
                <input
                  type="email"
                  className={`${inputBase} ${form.personnel_id ? "bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed" : ""}`}
                  name="new_account_email"
                  autoComplete="off"
                  readOnly={!!form.personnel_id}
                  value={form.email}
                  onChange={(e) => updateForm({ email: e.target.value })}
                />
              </div>

              <PasswordField
                label="Mot de passe"
                name="new_account_password"
                value={form.password}
                onChange={(v) => updateForm({ password: v })}
                show={showPassword}
                setShow={setShowPassword}
              />

              <PasswordField
                label="Confirmer le mot de passe"
                name="new_account_password_confirmation"
                value={form.password_confirmation}
                onChange={(v) => updateForm({ password_confirmation: v })}
                show={showPasswordConfirm}
                setShow={setShowPasswordConfirm}
              />

              {saveError && (
                <p className="flex items-center gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                  <FaTimes className="w-3 h-3 shrink-0" />
                  {saveError}
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
              <button onClick={requestClose} disabled={saving} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50">
                Annuler
              </button>
              <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {saving ? "Création..." : "Créer le compte"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Des modifications non enregistrées seront perdues. Confirmer la fermeture ?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowConfirmClose(false)} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Continuer la saisie
              </button>
              <button onClick={confirmClose} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors">
                Fermer sans enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}