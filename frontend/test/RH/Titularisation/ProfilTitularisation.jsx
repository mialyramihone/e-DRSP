import {
  FaUserTie,
  FaEdit,
  FaPrint,
  FaFilePdf,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaIdBadge,
  FaLayerGroup,
  FaBuilding,
  FaCheckCircle,
  FaFileAlt,
  FaDownload,
  FaChevronRight,
  FaClock,
  FaBriefcase,
  FaGavel,
  FaUserGraduate,
  FaTimesCircle,
  FaHourglassHalf,
  FaInfoCircle
} from "react-icons/fa"

export default function ProfilTitularisation({ personnel }) {
  return (
    <div className="max-w-5xl mx-auto p-4">
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        {/* ===== EN-TÊTE ===== */}
        <div className="relative bg-linear-to-r from-green-50 to-emerald-50/30 px-6 py-5 border-b">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

            <div className="flex items-center gap-5">
              
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-linear-to-br from-green-600 to-emerald-600 flex items-center justify-center shadow-md">
                  <FaUserTie className="text-white text-2xl" />
                </div>
                <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                  <FaCheckCircle className="text-white text-[10px]" />
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
                  {personnel?.nom || "Nom de l'agent"}
                </h2>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-sm text-gray-500">Matricule: {personnel?.matricule || "---"}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300" />
                  <span className="text-sm text-gray-500">{personnel?.corps || "Corps"}</span>
                </div>
              </div>

            </div>

            <div className="flex gap-2">
              <ActionButton icon={<FaEdit />} label="Modifier" primary />
              <ActionButton icon={<FaPrint />} label="Imprimer" />
              <ActionButton icon={<FaFilePdf />} label="PDF" />
            </div>

          </div>
        </div>

        {/* ===== CORPS ===== */}
        <div className="p-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

            {/* COLONNE GAUCHE */}
            <div className="lg:col-span-2 space-y-5">

              <InfoCard 
                icon={<FaUserTie className="text-emerald-600" />}
                title="Identité"
                items={[
                  { label: "Nom", value: personnel?.nom || "---" },
                  { label: "Matricule", value: personnel?.matricule || "---" },
                  { label: "Sexe", value: personnel?.sexe === "M" ? "Masculin" : "Féminin" },
                  { label: "Date de naissance", value: "12 mai 1990" }
                ]}
              />

              <InfoCard 
                icon={<FaGavel className="text-emerald-600" />}
                title="Stage"
                items={[
                  { label: "Date de début", value: personnel?.dateDebutStage || "---" },
                  { label: "Date de fin", value: personnel?.dateFinStage || "---" },
                  { label: "Durée", value: "1 an" },
                  { label: "Statut", value: personnel?.statut || "---" }
                ]}
              />

            </div>

            {/* COLONNE DROITE */}
            <div className="lg:col-span-3 space-y-5">

              <InfoCard 
                icon={<FaBriefcase className="text-emerald-600" />}
                title="Poste"
                items={[
                  { label: "Corps", value: personnel?.corps || "---" },
                  { label: "Cadre / Échelle", value: personnel?.cadre || "---" },
                  { label: "Supérieur hiérarchique", value: "Andrianary L. - Chef de service" },
                  { label: "Ancienneté", value: "1 an de stage" }
                ]}
              />

              <InfoCard 
                icon={<FaUserGraduate className="text-emerald-600" />}
                title="Décision "
                items={[
                  { label: "Avis CAP", value: "Favorable" },
                  { label: "Décision finale", value: personnel?.decision || "En attente" },
                  { label: "Date de décision", value: "15/06/2026" },
                  { label: "Arrêté N°", value: "2026-045/PRM/SFP" }
                ]}
              />

            </div>

          </div>

          {/* ===== OBSERVATIONS ===== */}
          {personnel?.decision === "Prolongation" && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-start gap-3">
              <FaHourglassHalf className="text-yellow-600 text-lg mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Motif de prolongation</p>
                <p className="text-sm text-yellow-700">
                  Stage jugé insuffisant. Nouvelle période de stage d'un an à effectuer sous l'autorité d'un supérieur hiérarchique différent.
                </p>
              </div>
            </div>
          )}

          {personnel?.decision === "Licencié" && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <FaTimesCircle className="text-red-600 text-lg mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800">Motif de licenciement</p>
                <p className="text-sm text-red-700">
                  Stage non validé après la période de redoublement conformément à l'article 22.
                </p>
              </div>
            </div>
          )}

          {personnel?.decision === "Titularisé" && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
              <FaCheckCircle className="text-green-600 text-lg mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-800">Titularisation validée</p>
                <p className="text-sm text-green-700">
                  L'agent a validé sa période de stage probatoire d'un an. Arrêté de titularisation signé.
                </p>
              </div>
            </div>
          )}

          {/* ===== TIMELINE ===== */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            
            <div className="flex items-center gap-2 mb-4">
              <FaClock className="text-emerald-600" />
              <h3 className="font-semibold text-gray-700">Parcours de stage</h3>
            </div>

            <div className="relative">
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200" />
              <div className="relative flex justify-between">
                
                <TimelineDot 
                  year="2025" 
                  label="Début stage" 
                  active 
                />
                
                <TimelineDot 
                  year="2026" 
                  label="Évaluation" 
                />
                
                <TimelineDot 
                  year="2026" 
                  label="Titularisation" 
                  last 
                  active={personnel?.decision === "Titularisé"}
                />

              </div>
            </div>

          </div>

          {/* ===== DOCUMENTS ===== */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            
            <div className="flex items-center gap-2 mb-3">
              <FaFileAlt className="text-emerald-600" />
              <h3 className="font-semibold text-gray-700">Documents de titularisation</h3>
            </div>

            <div className="flex flex-wrap gap-3">
              <DocItem icon={<FaFileAlt />} name="Arrêté de nomination" size="250 Ko" color="red" />
              <DocItem icon={<FaFileAlt />} name="Avis CAP" size="180 Ko" color="blue" />
              <DocItem icon={<FaFileAlt />} name="Rapport de stage" size="420 Ko" color="purple" />
              <DocItem icon={<FaFileAlt />} name="Décision de titularisation" size="310 Ko" color="green" />
            </div>

          </div>

        </div>

        {/* ===== FOOTER ===== */}
        <div className="px-6 py-3 bg-gray-50/50 border-t flex justify-between items-center text-xs text-gray-400">
          <span>Dernière mise à jour : 02/07/2026</span>
          <span className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full animate-pulse ${
              personnel?.decision === "Titularisé" ? "bg-emerald-400" :
              personnel?.decision === "Prolongation" ? "bg-yellow-400" :
              personnel?.decision === "Licencié" ? "bg-red-400" :
              "bg-blue-400"
            }`} />
            {personnel?.decision || "En attente"}
          </span>
        </div>

      </div>

    </div>
  )
}

// ============================================================
// SOUS-COMPOSANTS
// ============================================================

function ActionButton({ icon, label, primary }) {
  return (
    <button className={`
      flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all
      ${primary 
        ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm hover:shadow' 
        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }
    `}>
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}

function InfoCard({ icon, title, items }) {
  return (
    <div className="bg-gray-50/60 rounded-xl p-4 border border-gray-100/80">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm">{icon}</span>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {title}
        </h4>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex justify-between items-center border-b border-gray-100/80 pb-1.5 last:border-0 last:pb-0">
            <span className="text-xs text-gray-400">{item.label}</span>
            <span className="text-sm text-gray-700 font-medium">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TimelineDot({ year, label, active, last }) {
  return (
    <div className="flex flex-col items-center relative z-10 flex-1">
      <div className={`
        w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold
        ${active 
          ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-200' 
          : 'bg-white border-gray-300 text-gray-400'
        }
      `}>
        {active ? <FaChevronRight className="text-white text-xs" /> : year.slice(-2)}
      </div>
      <p className="text-xs font-semibold text-gray-700 mt-2">{year}</p>
      <p className="text-[11px] text-gray-400 text-center">{label}</p>
      {!last && (
        <div className="absolute top-5 left-1/2 right-0 h-0.5 bg-gray-200 -z-10" />
      )}
    </div>
  )
}

function DocItem({ icon, name, size, color }) {
  const colorMap = {
    red: "bg-red-50 group-hover:bg-red-100 text-red-500",
    blue: "bg-blue-50 group-hover:bg-blue-100 text-blue-500",
    green: "bg-green-50 group-hover:bg-green-100 text-green-500",
    purple: "bg-purple-50 group-hover:bg-purple-100 text-purple-500"
  }

  return (
    <button className="group flex items-center gap-3 bg-white border border-gray-200 px-4 py-2.5 rounded-xl hover:border-emerald-300 hover:shadow-sm transition-all">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${colorMap[color] || colorMap.red}`}>
        {icon}
      </div>
      <div className="text-left">
        <p className="text-sm font-medium text-gray-700">{name}</p>
        <p className="text-[10px] text-gray-400">{size}</p>
      </div>
      <FaDownload className="text-gray-300 group-hover:text-emerald-500 transition text-xs ml-1" />
    </button>
  )
}