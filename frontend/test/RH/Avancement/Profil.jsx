import {
  FaUserCircle,
  FaCalendarAlt,
  FaArrowUp,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaIdBadge,
  FaBuilding,
  FaLayerGroup,
  FaChartLine,
  FaFileAlt,
  FaDownload,
  FaPrint,
  FaEdit,
  FaUserTie,
  FaBriefcase,
  FaEnvelope,
  FaPhone,
  FaRegCalendarAlt,
  FaHistory,
  FaInfoCircle
} from "react-icons/fa"
import { TYPES_AVANCEMENT, CLASSES } from "./constants/avancement"

export default function ProfilAvancement({ demande }) {
  if (!demande) return null

  const formatDate = (date) => {
    if (!date) return "—"
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    })
  }

  const formatDateShort = (date) => {
    if (!date) return "—"
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })
  }

  const getStatutConfig = (statut) => {
    const configs = {
      "Validé": { 
        icon: FaCheckCircle, 
        color: "emerald", 
        bg: "bg-emerald-50", 
        text: "text-emerald-700",
        label: "Validé"
      },
      "Rejeté": { 
        icon: FaTimesCircle, 
        color: "rose", 
        bg: "bg-rose-50", 
        text: "text-rose-700",
        label: "Rejeté"
      },
      "En attente": { 
        icon: FaClock, 
        color: "amber", 
        bg: "bg-amber-50", 
        text: "text-amber-700",
        label: "En attente"
      },
      "Avis CAP favorable": { 
        icon: FaCheckCircle, 
        color: "blue", 
        bg: "bg-blue-50", 
        text: "text-blue-700",
        label: "Avis CAP favorable"
      },
      "Avis CAP défavorable": { 
        icon: FaTimesCircle, 
        color: "orange", 
        bg: "bg-orange-50", 
        text: "text-orange-700",
        label: "Avis CAP défavorable"
      },
      "En cours": { 
        icon: FaClock, 
        color: "indigo", 
        bg: "bg-indigo-50", 
        text: "text-indigo-700",
        label: "En cours"
      }
    }
    return configs[statut] || { 
      icon: FaInfoCircle, 
      color: "gray", 
      bg: "bg-gray-50", 
      text: "text-gray-700",
      label: statut
    }
  }

  const statutConfig = getStatutConfig(demande.statut)
  const StatusIcon = statutConfig.icon

  const getClasseLabel = (classeId) => {
    return CLASSES.find((c) => c.id === classeId)?.label || classeId
  }

  const getGradeColor = (classeId) => {
    const colors = {
      A1: "bg-purple-100 text-purple-700 border-purple-200",
      A2: "bg-blue-100 text-blue-700 border-blue-200",
      B1: "bg-emerald-100 text-emerald-700 border-emerald-200",
      B2: "bg-teal-100 text-teal-700 border-teal-200",
      C1: "bg-amber-100 text-amber-700 border-amber-200",
      C2: "bg-orange-100 text-orange-700 border-orange-200",
      D: "bg-rose-100 text-rose-700 border-rose-200"
    }
    return colors[classeId] || "bg-gray-100 text-gray-700 border-gray-200"
  }

  const agent = {
    nom: demande.nom || "Rakoto",
    prenom: demande.prenom || "Jean",
    im: demande.im || "10245",
    email: "jean.rakoto@exemple.com",
    telephone: "+261 34 00 000 00",
    dateNaissance: "12/05/1990",
    sexe: "Masculin",
    service: "Ressources Humaines",
    anciennete: "5 ans",
    statut: "Titulaire"
  }

  return (
    <div className="p-6 space-y-6">
      
      {/* EN-TÊTE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-linear-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200">
              <FaUserTie className="text-white text-3xl" />
            </div>
            <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center ${statutConfig.bg}`}>
              <StatusIcon className={`text-${statutConfig.color}-500 text-xs`} />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {agent.nom} {agent.prenom}
            </h2>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <span className="text-sm text-gray-500">IM {agent.im}</span>
              <span className="w-1 h-1 rounded-full bg-gray-300" />
              <span className="text-sm text-gray-500">{agent.service}</span>
              <span className="w-1 h-1 rounded-full bg-gray-300" />
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-medium ${getGradeColor(demande.classeActuelle)} border`}>
                {getClasseLabel(demande.classeActuelle)}
              </span>
            </div>
          </div>
        </div>

        <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl ${statutConfig.bg} border border-${statutConfig.color}-200`}>
          <StatusIcon className={`text-${statutConfig.color}-500 text-lg`} />
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider">Statut</p>
            <p className={`font-semibold ${statutConfig.text}`}>{statutConfig.label}</p>
          </div>
        </div>

      </div>

      {/* ACTIONS RAPIDES */}
      <div className="flex flex-wrap gap-2">
        <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm hover:shadow">
          <FaEdit /> Modifier
        </button>
        <button className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm font-medium transition">
          <FaPrint /> Imprimer
        </button>
        <button className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm font-medium transition">
          <FaFileAlt /> Télécharger
        </button>
      </div>

      {/* GRILLE DES INFORMATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        <InfoCard 
          icon={<FaUserCircle className="text-emerald-600" />}
          title="Identité"
          items={[
            { label: "Nom", value: agent.nom },
            { label: "Prénom", value: agent.prenom },
            { label: "IM", value: agent.im },
            { label: "Sexe", value: agent.sexe }
          ]}
        />

        <InfoCard 
          icon={<FaBriefcase className="text-emerald-600" />}
          title="Profession"
          items={[
            { label: "Service", value: agent.service },
            { label: "Grade", value: getClasseLabel(demande.classeActuelle) },
            { label: "Échelon", value: demande.echelonActuel },
            { label: "Ancienneté", value: agent.anciennete }
          ]}
        />

        <InfoCard 
          icon={<FaArrowUp className="text-emerald-600" />}
          title="Demande d'avancement"
          items={[
            { label: "Type", value: TYPES_AVANCEMENT[demande.type]?.label || demande.type },
            { label: "Classe visée", value: getClasseLabel(demande.classeVisee) },
            { label: "Échelon visé", value: demande.echelonVise || demande.echelonActuel + 1 },
            { label: "Date de demande", value: formatDate(demande.dateDemande) }
          ]}
        />

      </div>

      {/* SECTION DÉTAIL */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        <div className="bg-gray-50/60 rounded-xl p-5 border border-gray-100/80">
          <div className="flex items-center gap-2 mb-3">
            <FaInfoCircle className="text-emerald-600" />
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Observations
            </h4>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {demande.observation || "Aucune observation particulière."}
          </p>
        </div>

        <div className="bg-gray-50/60 rounded-xl p-5 border border-gray-100/80">
          <div className="flex items-center gap-2 mb-3">
            <FaEnvelope className="text-emerald-600" />
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Contact
            </h4>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-sm">
              <FaEnvelope className="text-gray-300 text-xs" />
              <span className="text-gray-600">{agent.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <FaPhone className="text-gray-300 text-xs" />
              <span className="text-gray-600">{agent.telephone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <FaRegCalendarAlt className="text-gray-300 text-xs" />
              <span className="text-gray-600">Né le {agent.dateNaissance}</span>
            </div>
          </div>
        </div>

      </div>

      {/* HISTORIQUE */}
      <div className="pt-4 border-t border-gray-100">
        
        <div className="flex items-center gap-2 mb-4">
          <FaHistory className="text-emerald-600" />
          <h3 className="text-sm font-semibold text-gray-700">Historique de la demande</h3>
        </div>

        <div className="relative pl-6 space-y-4">
          
          <TimelineItem 
            icon={<FaFileAlt className="text-emerald-500 text-xs" />}
            title="Demande déposée"
            date={formatDateShort(demande.dateDemande)}
            description="Dossier soumis par l'agent"
            isFirst
          />

          {demande.dateValidationChef && (
            <TimelineItem 
              icon={<FaUserCircle className="text-blue-500 text-xs" />}
              title="Validation chef de service"
              date={formatDateShort(demande.dateValidationChef)}
              description="Avis favorable"
            />
          )}

          {demande.dateCAP && (
            <TimelineItem 
              icon={<FaLayerGroup className="text-purple-500 text-xs" />}
              title="Avis de la CAP"
              date={formatDateShort(demande.dateCAP)}
              description={demande.statut === "Avis CAP favorable" ? "Avis favorable" : "Avis défavorable"}
            />
          )}

          <TimelineItem 
            icon={<StatusIcon className={`text-${statutConfig.color}-500 text-xs`} />}
            title={demande.statut}
            date={formatDateShort(demande.dateValidation || demande.dateDemande)}
            description={demande.statut === "Validé" 
              ? "Demande approuvée - Avancement accordé" 
              : demande.statut === "Rejeté" 
                ? "Demande rejetée" 
                : "En cours de traitement"
            }
            isLast
          />

        </div>

      </div>

      {/* PIÈCES JOINTES */}
      <div className="pt-4 border-t border-gray-100">
        
        <div className="flex items-center gap-2 mb-4">
          <FaFileAlt className="text-emerald-600" />
          <h3 className="text-sm font-semibold text-gray-700">Pièces jointes</h3>
        </div>

        <div className="flex flex-wrap gap-3">
          <DocumentItem 
            name="Demande d'avancement" 
            size="245 Ko" 
            date="02/07/2026"
          />
          <DocumentItem 
            name="Bulletin de salaire" 
            size="1.1 Mo" 
            date="02/07/2026"
          />
          <DocumentItem 
            name="Attestation de service" 
            size="189 Ko" 
            date="01/07/2026"
          />
          <DocumentItem 
            name="Avis CAP" 
            size="324 Ko" 
            date="30/06/2026"
          />
        </div>

      </div>

      {/* PIED */}
      <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
        <span>Dernière mise à jour : {formatDate(new Date())}</span>
        <span className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${demande.statut === "Validé" ? "bg-emerald-400" : demande.statut === "Rejeté" ? "bg-rose-400" : "bg-amber-400"} animate-pulse`} />
          {demande.statut}
        </span>
      </div>

    </div>
  )
}

// ============================================================
// SOUS-COMPOSANTS
// ============================================================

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

function TimelineItem({ icon, title, date, description, isFirst, isLast }) {
  return (
    <div className="relative pl-6">
      {!isLast && (
        <div className="absolute -left-1.5 top-6 bottom-0 w-0.5 bg-gray-200" />
      )}
      <div className="flex gap-4">
        <div className={`w-7 h-7 rounded-full ${isFirst ? 'bg-emerald-50' : 'bg-gray-50'} flex items-center justify-center shrink-0 border ${isFirst ? 'border-emerald-200' : 'border-gray-200'}`}>
          {icon}
        </div>
        <div className="pb-3">
          <p className="text-sm font-semibold text-gray-700">{title}</p>
          <p className="text-xs text-gray-400">{date}</p>
          {description && (
            <p className="text-xs text-gray-500 mt-0.5">{description}</p>
          )}
        </div>
      </div>
    </div>
  )
}

function DocumentItem({ name, size, date }) {
  return (
    <button className="group flex items-center gap-3 bg-white border border-gray-200 px-4 py-2.5 rounded-xl hover:border-emerald-300 hover:shadow-sm transition-all">
      <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center group-hover:bg-red-100 transition">
        <FaFileAlt className="text-red-500 text-sm" />
      </div>
      <div className="text-left min-w-25">
        <p className="text-sm font-medium text-gray-700 truncate max-w-30">{name}</p>
        <div className="flex items-center gap-2">
          <p className="text-[10px] text-gray-400">{size}</p>
          {date && (
            <>
              <span className="text-[10px] text-gray-300">·</span>
              <p className="text-[10px] text-gray-400">{date}</p>
            </>
          )}
        </div>
      </div>
      <FaDownload className="text-gray-300 group-hover:text-emerald-500 transition text-xs ml-1" />
    </button>
  )
}