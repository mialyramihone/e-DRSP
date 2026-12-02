
export default function AgentCell({ agent }) {
  const nomComplet = `${agent?.nom ?? ""} ${agent?.prenom ?? ""}`.trim() || "—";
  const im = agent?.matricule ?? agent?.im;
  const cin = agent?.cin;
  const identifiant = im ? `IM : ${im}` : cin ? `CIN : ${cin}` : "IM / CIN : —";
  const poste = agent?.poste ?? agent?.fonction ?? "—";

  return (
    <div className="min-w-45">
      <div className="font-medium text-gray-900 dark:text-gray-100">{nomComplet}</div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{identifiant}</div>
      <div className="text-xs text-gray-400 dark:text-gray-500">{poste}</div>
    </div>
  );
}