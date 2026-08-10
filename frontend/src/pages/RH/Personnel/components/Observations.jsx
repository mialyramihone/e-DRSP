import { useState } from "react";

export default function Observations({ value, onChange }) {
  return (
    <section className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-bold text-green-900 mb-5">Observations</h2>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="Observations..."
        className="border p-3 rounded-lg w-full"
      />
    </section>
  );
}