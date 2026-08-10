import {
  FaUser,
  FaCalendarCheck,
  FaClock,
  FaTag,
  FaInfoCircle,
  FaPaperclip,
  FaCheck,
  FaTimes,
  FaSpinner
} from "react-icons/fa"
import { TYPES_CONGE } from "./constants/typesConge"

// Composant principal - approche "carte" minimaliste
export default function Profil({ conge }) {
  if (!conge) return null

  const statutConfig = {
    "Validé": { icon: FaCheck, color: "emerald" },
    "Rejeté": { icon: FaTimes, color: "rose" },
    "En attente": { icon: FaSpinner, color: "amber" },
    "Avis favorable direction": { icon: FaCheck, color: "blue" },
    "Avis défavorable direction": { icon: FaTimes, color: "orange" }
  }

  const config = statutConfig[conge.statut] || { icon: FaInfoCircle, color: "gray" }
  const StatusIcon = config.icon

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }) : "—"

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-4">
      
      
      <div className="bg-white rounded-xl shadow-sm border p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-linear-to-br from-emerald-50 to-emerald-100 flex items-center justify-center">
              <FaUser className="text-emerald-600 text-xl" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                {conge.prenom} {conge.nom}
              </h2>
              <p className="text-sm text-gray-500">IM {conge.im}</p>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-${config.color}-50 text-${config.color}-600`}>
            <StatusIcon className="text-xs" />
            {conge.statut}
          </span>
        </div>
      </div>


      <div className="grid md:grid-cols-2 gap-4">
        
        
        <Card>
          <CardHeader icon={<FaCalendarCheck />} title="Congé" />
          <CardContent>
            <InfoRow 
              label="Type" 
              value={TYPES_CONGE[conge.type]?.label || conge.type}
            />
            <InfoRow 
              label="Durée" 
              value={`${conge.nombreJours} jour${conge.nombreJours > 1 ? 's' : ''}`}
            />
            <InfoRow 
              label="Du" 
              value={formatDate(conge.dateDepart)}
            />
            <InfoRow 
              label="Au" 
              value={formatDate(conge.dateRepriseService)}
            />
          </CardContent>
        </Card>


        <Card>
          <CardHeader icon={<FaClock />} title="Validation" />
          <CardContent>
            <InfoRow 
              label="Décision" 
              value={conge.statut}
            />
            <InfoRow 
              label="Demandé le" 
              value={formatDate(conge.dateDemande)}
            />
            {conge.dateValidation && (
              <InfoRow 
                label="Traité le" 
                value={formatDate(conge.dateValidation)}
              />
            )}
          </CardContent>
        </Card>


        <div className="md:col-span-2">
          <Card>
            <CardHeader icon={<FaInfoCircle />} title="Observations" />
            <CardContent>
              <p className="text-sm text-gray-600 leading-relaxed">
                {conge.observation || "Aucune observation particulière."}
              </p>
            </CardContent>
          </Card>
        </div>


        <div className="md:col-span-2">
          <Card>
            <CardHeader icon={<FaPaperclip />} title="Pièces jointes" />
            <CardContent>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                <div className="w-8 h-8 rounded bg-red-50 flex items-center justify-center">
                  <FaPaperclip className="text-red-500 text-sm" />
                </div>
                <span className="text-sm font-medium text-gray-700 flex-1">
                  justificatif_conge.pdf
                </span>
                <span className="text-xs text-gray-400">78 Ko</span>
              </div>
            </CardContent>
          </Card>
        </div>


        <div className="md:col-span-2">
          <Card>
            <CardHeader icon={<FaClock />} title="Historique" />
            <CardContent>
              <div className="space-y-4">
                <TimelineItem
                  title="Demande déposée"
                  date={formatDate(conge.dateDemande)}
                  isFirst
                />
                <TimelineItem
                  title={conge.statut}
                  date={formatDate(conge.dateValidation || conge.dateDemande)}
                  isLast
                  status={conge.statut}
                />
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}

function Card({ children }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
      {children}
    </div>
  )
}

function CardHeader({ icon, title }) {
  return (
    <div className="flex items-center gap-2 px-5 py-3 border-b bg-gray-50/50">
      <span className="text-emerald-500 text-sm">{icon}</span>
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
        {title}
      </h3>
    </div>
  )
}

function CardContent({ children }) {
  return <div className="p-5">{children}</div>
}

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
        {label}
      </span>
      <span className="text-sm text-gray-700 font-medium">
        {value}
      </span>
    </div>
  )
}

function TimelineItem({ title, date, isFirst, isLast, status }) {
  const getDotColor = () => {
    if (status === "Validé") return "bg-emerald-500"
    if (status === "Rejeté") return "bg-rose-500"
    if (status === "En attente") return "bg-amber-500"
    return "bg-gray-300"
  }

  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className={`w-3 h-3 rounded-full ${getDotColor()} ring-4 ring-${status === "Validé" ? 'emerald' : status === "Rejeté" ? 'rose' : 'gray'}-50`}></div>
        {!isLast && <div className="flex-1 w-px bg-gray-200 my-1"></div>}
      </div>
      <div className="flex-1 pb-1">
        <p className="text-sm font-medium text-gray-700">{title}</p>
        <p className="text-xs text-gray-400">{date}</p>
      </div>
    </div>
  )
}