import {
  FaUsers,
  FaUserCheck,
  FaCalendarAlt,
  FaChartLine,
  FaArrowUp,
  FaArrowDown,
  FaUserPlus,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle
} from "react-icons/fa"

export default function Dashboard() {

  const stats = [
    { title: "Personnel total", value: "1 247", icon: <FaUsers className="text-blue-500 text-2xl" />, change: "+12%", changeType: "up" },
    { title: "Titularisations", value: "89", icon: <FaUserCheck className="text-green-500 text-2xl" />, change: "+5%", changeType: "up" },
    { title: "Congés en cours", value: "34", icon: <FaCalendarAlt className="text-yellow-500 text-2xl" />, change: "-3%", changeType: "down" },
    { title: "Avancements", value: "23", icon: <FaChartLine className="text-purple-500 text-2xl" />, change: "+8%", changeType: "up" }
  ]

  return (
    <div className="p-6">
      <div className="bg-white rounded-2xl shadow p-8 mb-6">
        <h1 className="text-4xl font-bold text-green-900 flex items-center gap-3">
          <FaUserCheck className="text-green-700" />
          Bienvenue sur e-DRSP
        </h1>
        <p className="mt-2 text-gray-600">
          Plateforme moderne de gestion des ressources humaines
        </p>
        
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-2xl shadow p-6 hover:shadow-lg transition">

            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-gray-50">
                {stat.icon}
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1 ${
                stat.changeType === "up" 
                  ? "bg-green-100 text-green-700" 
                  : "bg-red-100 text-red-700"
              }`}>
                {stat.changeType === "up" 
                  ? <FaArrowUp className="text-xs" /> 
                  : <FaArrowDown className="text-xs" />
                }
                {stat.change}
              </span>
            </div>

            <p className="text-3xl font-bold text-gray-800 mt-3">
              {stat.value}
            </p>

            <p className="text-sm text-gray-500">
              {stat.title}
            </p>

          </div>
        ))}

      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <button className="bg-white rounded-2xl shadow p-4 hover:shadow-lg transition flex items-center gap-3">
          <div className="bg-green-100 p-2 rounded-lg">
            <FaUserPlus className="text-green-600 text-lg" />
          </div>
          <span className="text-sm font-medium text-gray-700">Nouveau personnel</span>
        </button>

        <button className="bg-white rounded-2xl shadow p-4 hover:shadow-lg transition flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <FaUserCheck className="text-blue-600 text-lg" />
          </div>
          <span className="text-sm font-medium text-gray-700">Titularisation</span>
        </button>

        <button className="bg-white rounded-2xl shadow p-4 hover:shadow-lg transition flex items-center gap-3">
          <div className="bg-purple-100 p-2 rounded-lg">
            <FaChartLine className="text-purple-600 text-lg" />
          </div>
          <span className="text-sm font-medium text-gray-700">Avancement</span>
        </button>

        <button className="bg-white rounded-2xl shadow p-4 hover:shadow-lg transition flex items-center gap-3">
          <div className="bg-red-100 p-2 rounded-lg">
            <FaExclamationTriangle className="text-red-600 text-lg" />
          </div>
          <span className="text-sm font-medium text-gray-700">Alertes</span>
        </button>

      </div>

    </div>
  )
}