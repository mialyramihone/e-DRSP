export default function InfosStage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Corps *</label>
        <input type="text" placeholder="ex: Attaché d'Administration" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Cadre / Échelle *</label>
        <select className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500">
          <option value="">Sélectionner</option>
          <option value="A1">A1</option>
          <option value="A2">A2</option>
          <option value="B1">B1</option>
          <option value="B2">B2</option>
          <option value="C">C</option>
          <option value="D">D</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Date de début de stage *</label>
        <input type="date" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Date de fin de stage (prévue) *</label>
        <input type="date" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700">Supérieur hiérarchique direct *</label>
        <input type="text" placeholder="Nom et titre du supérieur" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
    </div>
  )
}