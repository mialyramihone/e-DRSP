import { FaFileAlt, FaUpload, FaTimes, FaFilePdf, FaFileWord, FaImage } from "react-icons/fa"

export default function DocumentsTitularisation() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-green-500 transition cursor-pointer group">
          <FaUpload className="text-4xl text-gray-400 mx-auto mb-3 group-hover:text-green-500 transition" />
          <p className="text-sm font-medium text-gray-600">Déposer l'arrêté de titularisation</p>
          <p className="text-xs text-gray-400 mt-1">PDF, DOC, JPG - Max 5 Mo</p>
          <input type="file" className="hidden" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-50">
                <FaFilePdf className="text-red-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Avis CAP</p>
                <p className="text-xs text-gray-400">PDF - 180 Ko</p>
              </div>
            </div>
            <button className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition">
              <FaTimes />
            </button>
          </div>
          <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50">
                <FaFileWord className="text-blue-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Rapport de stage</p>
                <p className="text-xs text-gray-400">DOCX - 420 Ko</p>
              </div>
            </div>
            <button className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition">
              <FaTimes />
            </button>
          </div>
          <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-green-50">
                <FaFileAlt className="text-green-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Arrêté de nomination</p>
                <p className="text-xs text-gray-400">PDF - 250 Ko</p>
              </div>
            </div>
            <button className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition">
              <FaTimes />
            </button>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 justify-end">
        <button className="flex items-center gap-1 text-sm font-medium text-green-600 hover:text-green-700">
          <FaUpload className="text-xs" /> Ajouter un document
        </button>
      </div>
    </div>
  )
}