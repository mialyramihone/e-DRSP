import { FaUser, FaIdCard, FaCalendarAlt, FaVenusMars } from "react-icons/fa"

export default function InfosAgent() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <FaUser className="text-green-600" /> Nom *
        </label>
        <input type="text" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <FaUser className="text-green-600" /> Prénom(s) *
        </label>
        <input type="text" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <FaIdCard className="text-green-600" /> Matricule *
        </label>
        <input type="text" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <FaIdCard className="text-green-600" /> CIN
        </label>
        <input type="text" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <FaCalendarAlt className="text-green-600" /> Date de naissance
        </label>
        <input type="date" className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500" />
      </div>
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <FaVenusMars className="text-green-600" /> Sexe
        </label>
        <select className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-green-500 focus:border-green-500">
          <option value="">Sélectionner</option>
          <option value="M">Masculin</option>
          <option value="F">Féminin</option>
        </select>
      </div>
    </div>
  )
}