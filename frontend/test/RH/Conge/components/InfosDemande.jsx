export default function InfosDemande() {
  return (
    <div className="mb-6">

      <h2 className="font-bold text-green-900 mb-3">
        Informations de la demande
      </h2>

      <input
        className="border p-2 w-full mb-3"
        placeholder="Personnel"
      />

      <select className="border p-2 w-full">
        <option>Congé annuel</option>
        <option>Congé maladie</option>
        <option>Congé maternité</option>
      </select>

    </div>
  )
}