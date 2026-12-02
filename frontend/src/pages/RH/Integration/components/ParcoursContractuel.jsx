import { FaPlus, FaTrash } from "react-icons/fa";
import { ancienneteAnnees } from "../constants/integration";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

function Liste({ titre, labelInfo, items = [], onChange }) {
  const update = (i, patch) =>
    onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  const add = () => onChange([...items, { date: "", info: "" }]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
          {titre} <span className="text-gray-400">({items.length})</span>
        </p>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
        >
          <FaPlus className="w-2.5 h-2.5" /> Ajouter
        </button>
      </div>
      {items.map((it, i) => (
        <div key={i} className="grid grid-cols-[9rem_1fr_auto] gap-2 items-center">
          <input
            type="date"
            className={inputBase}
            value={it.date}
            onChange={(e) => update(i, { date: e.target.value })}
          />
          <input
            className={inputBase}
            placeholder={labelInfo}
            value={it.info}
            onChange={(e) => update(i, { info: e.target.value })}
          />
          <button
            type="button"
            onClick={() => remove(i)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
          >
            <FaTrash className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function ParcoursContractuel({ value, onChange }) {
  const anciennete = ancienneteAnnees(value.dateEngagement);

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3 space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        Parcours contractuel
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Date d'engagement (ECD)
          </label>
          <input
            type="date"
            className={inputBase}
            value={value.dateEngagement}
            onChange={(e) => onChange({ dateEngagement: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Référence du contrat d'engagement
          </label>
          <input
            className={inputBase}
            value={value.referenceEngagement}
            onChange={(e) => onChange({ referenceEngagement: e.target.value })}
          />
        </div>
      </div>

      {value.dateEngagement && (
        <p className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-lg p-3">
          Ancienneté calculée :{" "}
          <span className="font-semibold text-gray-700 dark:text-gray-300">{anciennete} an(s)</span>
        </p>
      )}

      <Liste
        titre="Avenants au contrat"
        labelInfo="Objet de l'avenant"
        items={value.avenants}
        onChange={(avenants) => onChange({ avenants })}
      />
      <Liste
        titre="Renouvellements de contrat"
        labelInfo="Durée / référence de la décision"
        items={value.renouvellements}
        onChange={(renouvellements) => onChange({ renouvellements })}
      />
    </div>
  );
}