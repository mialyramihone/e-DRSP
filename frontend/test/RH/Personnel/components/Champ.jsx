const inputBase =
  "w-full rounded-lg border border-gray-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-green-800 focus:border-green-800 transition";

export function Champ({ label, children }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

export { inputBase };