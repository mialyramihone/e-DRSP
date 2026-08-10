import React from "react";
import IntegrationListe from "./IntegrationListe";
import IntegrationAjout from "../Ajouter";
import IntegrationDetail from "./components/Detail";

export default function IntegrationContenu({
  view,
  records,
  selectedRecord,
  formMode,
  onAdd,
  onView,
  onEdit,
  onBack,
  onSubmit,
  onChangeStatut,
}) {
  if (view === "form") {
    return (
      <IntegrationAjout
        mode={formMode}
        initialData={formMode === "edit" ? selectedRecord : undefined}
        onSubmit={onSubmit}
        onCancel={onBack}
      />
    );
  }

  if (view === "detail") {
    return (
      <IntegrationDetail
        record={selectedRecord}
        onBack={onBack}
        onEdit={onEdit}
        onChangeStatut={onChangeStatut}
      />
    );
  }

  return (
    <IntegrationListe records={records} onView={onView} onAdd={onAdd} />
  );
}