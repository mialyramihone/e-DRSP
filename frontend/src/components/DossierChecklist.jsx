import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

export default function DossierChecklist({ items, value = {}, onChange, readOnly = false }) {
  const obligatoires = items.filter((p) => p.obligatoire);
  const fournies = obligatoires.filter((p) => value[p.id]).length;
  const complet = fournies === obligatoires.length;

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-700 dark:text-gray-300">Pièces du dossier</p>
        <span
          className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md ${
            complet
              ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
          }`}
        >
          {fournies}/{obligatoires.length} obligatoires
        </span>
      </div>

      <ul className="space-y-1">
        {items.map((p) => {
          const checked = !!value[p.id];
          return (
            <li key={p.id}>
              <button
                type="button"
                disabled={readOnly}
                onClick={() => onChange?.({ ...value, [p.id]: !checked })}
                className={`w-full flex items-start gap-2 text-left px-2 py-1.5 rounded-md transition-colors ${
                  readOnly ? "cursor-default" : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                }`}
              >
                {checked ? (
                  <FaCheckCircle className="w-3.5 h-3.5 mt-0.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <FaRegCircle className="w-3.5 h-3.5 mt-0.5 text-gray-400 dark:text-gray-500 shrink-0" />
                )}
                <span className="text-xs text-gray-700 dark:text-gray-300">
                  {p.label}
                  {p.obligatoire && <span className="text-red-500 ml-1">*</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}