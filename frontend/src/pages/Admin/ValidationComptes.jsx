import { useEffect, useState } from "react";
import {
  FaUserClock, FaUserPlus, FaUserShield, FaUserTag, FaCheck, FaTimes,
  FaInfoCircle, FaEye, FaEyeSlash, FaBan, FaUndo, FaTrash, FaUsers,
} from "react-icons/fa";
import api from "../../lib/api";
import ComboboxAgent from "../../components/ComboboxAgent";
import { useAuth } from "../../context/AuthContext";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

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
  active: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  rejected: "bg-red-100 text-red-800",
  suspendu: "bg-gray-200 text-gray-700",
};

const STATUT_LABELS = {
  active: "Actif",
  pending: "En attente",
  rejected: "Refusé",
  suspendu: "Suspendu",
};

// Format attendu : Majuscule + lettres + underscore + au moins 2 chiffres
const PASSWORD_REGEX = /^[A-Z][a-zA-Z]*_[0-9]{2,}$/;

const emptyForm = { name: "", email: "", password: "", password_confirmation: "", role: "admin", personnel_id: null };

async function parseErreur(err) {
  return err.response?.data?.errors
    ? Object.values(err.response.data.errors).flat().join(" ")
    : err.response?.data?.message || "Une erreur est survenue.";
}

function PasswordField({ label, value, onChange, show, setShow, name }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-green-600">
        <input
          type={show ? "text" : "password"}
          className="w-full py-2 text-sm outline-none"
          name={name}
          autoComplete="new-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button type="button" onClick={() => setShow((p) => !p)} className="text-gray-400 hover:text-gray-600 ml-2 shrink-0" tabIndex={-1}>
          {show ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );
}

export default function ValidationComptes() {
  const { user: currentUser } = useAuth();

  const [tab, setTab] = useState("pending"); // "pending" | "tous"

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
      .then((res) => {
        // On masque le compte de l'utilisateur actuellement connecté
        const filtered = res.data.filter((u) => u.id !== currentUser?.id);
        setAllUsers(filtered);
      })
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

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
      personnel_id: form.personnel_id?.id ?? null,
    };

    setSaving(true);
    setSaveError(null);
    try {
      await api.post("/admin/users/create", payload);
      confirmClose();
      refreshAll();
    } catch (err) {
      setSaveError(await parseErreur(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaUserClock className="text-green-700" />
            Gestion des comptes utilisateurs
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {pending.length} demande(s) en attente · {allUsers.length} compte(s) au total
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openModal}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-xl shadow"
          >
            <FaUserPlus /> Nouveau compte
          </button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setTab("pending")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === "pending" ? "border-green-700 text-green-800" : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <FaUserClock className="inline mr-1.5 mb-0.5" /> En attente
        </button>
        <button
          onClick={() => setTab("tous")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === "tous" ? "border-green-700 text-green-800" : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <FaUsers className="inline mr-1.5 mb-0.5" /> Tous les comptes
        </button>
      </div>

      {tab === "pending" && (
        <>
          {loadErrorPending && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-4">{loadErrorPending}</div>
          )}
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-green-50 text-green-800">
                <tr>
                  <th className="text-left px-4 py-3">Nom</th>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3">Rôle demandé</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingPending && (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">Chargement...</td></tr>
                )}
                {!loadingPending && !loadErrorPending && pending.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">Aucune demande en attente</td></tr>
                )}
                {pending.map((u) => (
                  <tr key={u.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-800">{u.name}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                        {ROLE_LABELS[u.role_demande] || u.role_demande}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button disabled={busyId === u.id} onClick={() => approve(u.id)}
                          className="flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white px-3 py-1.5 rounded-lg text-xs disabled:opacity-50">
                          <FaCheck /> Valider
                        </button>
                        <button disabled={busyId === u.id} onClick={() => reject(u.id)}
                          className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs disabled:opacity-50">
                          <FaTimes /> Refuser
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "tous" && (
        <>
          {loadErrorAll && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-4">{loadErrorAll}</div>
          )}
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-green-50 text-green-800">
                <tr>
                  <th className="text-left px-4 py-3">Nom</th>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3">Rôle</th>
                  <th className="text-left px-4 py-3">Statut</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingAll && (
                  <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Chargement...</td></tr>
                )}
                {!loadingAll && !loadErrorAll && allUsers.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Aucun compte</td></tr>
                )}
                {allUsers.map((u) => (
                  <tr key={u.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-800">{u.name}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3 text-gray-600">{ROLE_LABELS[u.role] || u.role || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${STATUT_STYLES[u.statut] || "bg-gray-100 text-gray-700"}`}>
                        {STATUT_LABELS[u.statut] || u.statut}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.role === "super_admin" ? (
                        <span className="text-xs text-gray-400 italic">Protégé</span>
                      ) : (
                        <div className="flex justify-end gap-2">
                          {u.statut === "suspendu" ? (
                            <button disabled={busyId === u.id} onClick={() => reactivate(u.id)}
                              className="flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white px-3 py-1.5 rounded-lg text-xs disabled:opacity-50">
                              <FaUndo /> Réactiver
                            </button>
                          ) : u.statut === "active" ? (
                            <button disabled={busyId === u.id} onClick={() => suspend(u.id)}
                              className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs disabled:opacity-50">
                              <FaBan /> Suspendre
                            </button>
                          ) : null}
                          <button disabled={busyId === u.id} onClick={() => destroy(u.id)}
                            className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs disabled:opacity-50">
                            <FaTrash /> Supprimer
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <h2 className="text-lg font-semibold text-green-800 flex items-center gap-2">
                <FaUserPlus />
                Nouveau compte utilisateur
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4" autoComplete="off">
              <p className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
                <FaInfoCircle className="mt-0.5 shrink-0" />
                <span>Ce compte sera créé directement avec le statut « actif » — pas besoin d'approbation.</span>
              </p>

              {/* Champs leurres invisibles : empêchent Chrome de proposer un compte déjà enregistré */}
              <input type="text" name="fake-username" autoComplete="username" className="hidden" tabIndex={-1} />
              <input type="password" name="fake-password" autoComplete="new-password" className="hidden" tabIndex={-1} />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
                <select
                  className={inputBase}
                  name="new_account_role"
                  value={form.role}
                  onChange={(e) => updateForm({ role: e.target.value })}
                >
                  {ROLES_CREATABLES.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>

              {form.role !== "admin" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lier à une fiche agent (optionnel)</label>
                  <ComboboxAgent
                    value={form.personnel_id}
                    onSelect={(agent) => {
                      if (agent) {
                        const agentEmail =
                          agent.email ??
                          agent.email_pro ??
                          agent.email_professionnel ??
                          agent.contact_email ??
                          agent.mail ??
                          "";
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
                  <p className="text-xs text-gray-400 mt-1">
                    Le nom et l'email seront pré-remplis automatiquement depuis la fiche agent.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                <input
                  className={`${inputBase} ${form.personnel_id ? "bg-gray-100 text-gray-500 cursor-not-allowed" : ""}`}
                  name="new_account_name"
                  autoComplete="off"
                  readOnly={!!form.personnel_id}
                  value={form.name}
                  onChange={(e) => updateForm({ name: e.target.value })}
                />
                {form.personnel_id && (
                  <p className="text-xs text-gray-400 mt-1">Rempli automatiquement depuis la fiche agent.</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  className={`${inputBase} ${form.personnel_id ? "bg-gray-100 text-gray-500 cursor-not-allowed" : ""}`}
                  name="new_account_email"
                  autoComplete="off"
                  readOnly={!!form.personnel_id}
                  value={form.email}
                  onChange={(e) => updateForm({ email: e.target.value })}
                />
                {form.personnel_id && (
                  <p className="text-xs text-gray-400 mt-1">Rempli automatiquement depuis la fiche agent.</p>
                )}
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
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{saveError}</p>
              )}
            </div>

            <div className="border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button onClick={requestClose} disabled={saving}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50">
                Annuler
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white disabled:opacity-50">
                {saving ? "Création..." : "Créer le compte"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4">
            <p className="text-sm text-gray-700">
              Des modifications non enregistrées seront perdues. Confirmer la fermeture ?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowConfirmClose(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">
                Continuer la saisie
              </button>
              <button onClick={confirmClose}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white">
                Fermer sans enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}