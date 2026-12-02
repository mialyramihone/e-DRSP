import { useState } from "react";

export function useChecklistState() {
  const [checked, setChecked] = useState({});

  function toggle(type, agentId, docIndex) {
    const key = `${type}-${agentId}`;
    setChecked((prev) => {
      const current = new Set(prev[key] ?? []);
      current.has(docIndex) ? current.delete(docIndex) : current.add(docIndex);
      return { ...prev, [key]: current };
    });
  }

  function isChecked(type, agentId, docIndex) {
    return checked[`${type}-${agentId}`]?.has(docIndex) ?? false;
  }

  function progres(type, agentId, total) {
    const n = checked[`${type}-${agentId}`]?.size ?? 0;
    return { fait: n, total, complet: n === total && total > 0 };
  }

  return { toggle, isChecked, progres };
}