import InfosAgent from "./components/InfosAgent"
import InfosStage from "./components/InfosStage"
import DecisionTitularisation from "./components/DecisionTitularisation"
import DocumentsTitularisation from "./components/DocumentsTitularisation"

export default function AjouterTitularisation() {
  return (
    <div className="space-y-8">

      {/* SECTION 1 : IDENTITÉ DE L'AGENT */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Identité de l'agent
        </h3>
        <InfosAgent />
      </section>

      {/* SECTION 2 : INFORMATIONS SUR LE STAGE */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Informations sur le stage
        </h3>
        <InfosStage />
      </section>

      {/* SECTION 3 : DÉCISION DE TITULARISATION */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Décision de titularisation
        </h3>
        <DecisionTitularisation />
      </section>

      {/* SECTION 4 : DOCUMENTS */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Documents
        </h3>
        <DocumentsTitularisation />
      </section>

      {/* BOUTONS D'ACTION */}
      <div className="bg-white rounded-xl shadow p-5 border-t flex justify-end gap-3">
        <button className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition">
          Annuler
        </button>
        <button className="px-6 py-2 rounded-lg bg-green-900 text-white hover:bg-green-800 transition">
          Enregistrer la décision
        </button>
      </div>

    </div>
  )
}