export default function DecisionTitularisation() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Avis de la CAP *</label>
          <select className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500">
            <option value="favorable">Favorable (Titularisation)</option>
            <option value="defavorable_stage">Défavorable - Redoublement du stage</option>
            <option value="defavorable_licenciement">Défavorable - Licenciement</option>
          </select>
          </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Décision finale *</label>
          <select className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500">
            <option value="titularisation">✅ Titularisation</option>
            <option value="redoublement">🔄 Prolongation de stage (1 an)</option>
            <option value="licenciement">❌ Licenciement</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Observations / Motif</label>
        <textarea rows="3" placeholder="Préciser le motif de redoublement ou de licenciement..." className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500"></textarea>
        <p className="text-xs text-gray-400 mt-1">* En cas de redoublement, le motif doit être notifié et le stage ne doit pas se faire sous l'autorité du même supérieur hiérarchique.</p>
      </div>
    </div>
  )
}