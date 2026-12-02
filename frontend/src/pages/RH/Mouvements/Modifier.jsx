import { useEffect, useState } from "react";
import { FaSave, FaTimes } from "react-icons/fa";
import api from "../../../lib/api";
import {
  API_MOUVEMENTS,
  MOTIFS,
  BASES_JURIDIQUES,
  STATUTS,
  toInputDate,
  formatDate,
} from "./constants";
import InformationsGeographiques from "../Personnel/components/InformationsGeographiques";

export default function Modifier({ id, close, refresh }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get(`${API_MOUVEMENTS}/${id}`)
      .then((r) => setData(r.data.data ?? r.data))
      .catch(() => setError("Erreur de chargement"))
      .finally(() => setLoading(false));
  }, [id]);

  const update = (key, value) => setData((prev) => ({ ...prev, [key]: value }));

  const modifiable = data?.statut === "proposee";

  const save = async () => {
    setSaving(true);
    setError(null);

    try {
      const payload = modifiable
        ? {
            motif: data.motif,
            motif_detail: data.motif_detail,
            numero_decision: data.numero_decision,
            date_decision: data.date_decision,
            date_notification: data.date_notification,
            date_prise_fonction_effective:
              data.date_prise_fonction_effective || null,
            credit_disponible: data.credit_disponible,
            tient_compte_vacances_scolaires: data.tient_compte_vacances_scolaires,
            indemnite_transport: data.indemnite_transport,
            indemnite_demenagement: data.indemnite_demenagement,
            indemnite_eloignement: data.indemnite_eloignement,
            observations: data.observations,
            statut: data.statut,
          }
        : {
            date_notification: data.date_notification,
            date_prise_fonction_effective:
              data.date_prise_fonction_effective || null,
            credit_disponible: data.credit_disponible,
            observations: data.observations,
            statut: data.statut,
          };

      await api.put(`${API_MOUVEMENTS}/${id}`, payload);
      await refresh();
      close();
    } catch (e) {
      setError(
        e.response?.data?.message || "Impossible d'enregistrer la modification."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputBase =
    "border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-green-600 disabled:bg-gray-100";

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex justify-between items-center">
          <h2 className="font-bold text-lg text-green-800">Modifier</h2>
          <button
            onClick={close}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-md"
          >
            <FaTimes />
          </button>
        </div>

        {loading && (
          <div className="flex justify-center py-10 text-gray-400 gap-2 text-sm">
            <span className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            Chargement...
          </div>
        )}

        {!loading && data && (
          <>
            <p className="text-sm text-gray-500 mt-2">
              Agent :{" "}
              <span className="font-medium text-gray-800">
                {data.agent?.nom} {data.agent?.prenom}
              </span>
              {" — "}
              {data.ancien_service || "—"} → {data.nouveau_service || "—"}
            </p>

            {!modifiable && (
              <div className="bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded-lg p-3 mt-3">
                Statut «{" "}
                {STATUTS.find((s) => s.value === data.statut)?.label} » : seuls
                le suivi (statut, dates, crédits, observations) reste modifiable.
              </div>
            )}

            <div className="mt-4">
              <InformationsGeographiques
                value={{
                  region: data.nouveau_region || "HAUTE MATSIATRA",
                  district: data.nouveau_district || "",
                  commune: data.nouveau_commune || "",
                  nomFS: data.nouveau_nom_formation_sanitaire || "",
                  typeFS: data.nouveau_type_formation_sanitaire || "",
                  service: data.nouveau_service || "",
                }}
                onChange={(k, v) => {
                  const map = {
                    region: "nouveau_region",
                    district: "nouveau_district",
                    commune: "nouveau_commune",
                    nomFS: "nouveau_nom_formation_sanitaire",
                    typeFS: "nouveau_type_formation_sanitaire",
                    service: "nouveau_service",
                  };
                  update(map[k], v);
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <div>
                <label className="text-xs font-medium text-gray-600">Motif</label>
                <select
                  disabled={!modifiable}
                  className={inputBase + " mt-1"}
                  value={data.motif ?? ""}
                  onChange={(e) => update("motif", e.target.value)}
                >
                  <option value="">Choisir motif</option>
                  {MOTIFS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">
                  Base juridique
                </label>
                <select
                  disabled={!modifiable}
                  className={inputBase + " mt-1"}
                  value={data.base_juridique ?? "decision_reglementaire"}
                  onChange={(e) => update("base_juridique", e.target.value)}
                >
                  {BASES_JURIDIQUES.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">
                  Numéro décision
                </label>
                <input
                  disabled={!modifiable}
                  className={inputBase + " mt-1"}
                  value={data.numero_decision ?? ""}
                  onChange={(e) => update("numero_decision", e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">
                  Date décision
                </label>
                <input
                  type="date"
                  disabled={!modifiable}
                  className={inputBase + " mt-1"}
                  value={toInputDate(data.date_decision)}
                  onChange={(e) => update("date_decision", e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">
                  Date de notification
                </label>
                <input
                  type="date"
                  className={inputBase + " mt-1"}
                  value={toInputDate(data.date_notification)}
                  onChange={(e) => update("date_notification", e.target.value)}
                />
                {data.date_limite_prise_fonction && (
                  <p className="text-[10px] text-gray-400 mt-1">
                    Délai limite (art. 12) :{" "}
                    {formatDate(data.date_limite_prise_fonction)}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">
                  Date de prise de fonction
                </label>
                <input
                  type="date"
                  className={inputBase + " mt-1"}
                  value={toInputDate(data.date_prise_fonction_effective)}
                  onChange={(e) =>
                    update("date_prise_fonction_effective", e.target.value)
                  }
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-600">
                  Statut
                </label>
                <select
                  className={inputBase + " mt-1"}
                  value={data.statut ?? "proposee"}
                  onChange={(e) => update("statut", e.target.value)}
                >
                  {STATUTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {data.is_geographique && (
              <label className="flex items-center gap-2 mt-4 text-sm">
                <input
                  type="checkbox"
                  checked={!!data.credit_disponible}
                  onChange={(e) => update("credit_disponible", e.target.checked)}
                />
                Crédits disponibles (art. 7)
              </label>
            )}

            <textarea
              className={inputBase + " mt-4"}
              rows={2}
              placeholder="Observations"
              value={data.observations ?? ""}
              onChange={(e) => update("observations", e.target.value)}
            />

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-2.5 mt-4">
                {error}
              </div>
            )}

            <div className="flex justify-end mt-5 gap-3">
              <button
                onClick={close}
                className="border border-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
                disabled={saving}
              >
                Annuler
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 text-sm font-medium"
              >
                <FaSave />
                {saving ? "Enregistrement..." : "Modifier"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}