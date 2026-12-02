import { FaEye, FaEyeSlash } from "react-icons/fa";

export function AuthLayout({ title, subtitle, children, footer, reverse = false }) {
  return (
    <div
      className={`min-h-screen flex overflow-hidden ${reverse ? "flex-row-reverse" : ""}`}
      style={{ background: "var(--surface)" }}
    >
      <aside
        className={`hidden lg:flex lg:w-[45%] flex-col justify-between p-12 ${
          reverse ? "animate-slideInRight" : "animate-slideInLeft"
        }`}
        style={{ background: "var(--primary)", color: "var(--on-primary)" }}
      >
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-lg bg-white flex items-center justify-center">
            <img src="/LOGO DRSP 1.svg" alt="Logo DRSP" className="h-8 w-8" />
          </div>
          <span className="text-lg font-semibold" style={{ color: "inherit" }}>e-DRSP</span>
        </div>

        <div className="animate-fadeUp">
          <h2 className="text-4xl font-bold leading-tight" style={{ color: "inherit" }}>
            Gestion des ressources humaines
          </h2>
          <p className="mt-4 text-base max-w-md opacity-90">
            Direction Régionale de la Santé Publique, Haute Matsiatra.
          </p>
        </div>

        <p className="text-sm opacity-80">© {new Date().getFullYear()} e-DRSP</p>
      </aside>

      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-100 animate-fadeUp">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <img src="/LOGO DRSP 1.svg" alt="Logo DRSP" className="h-10 w-10" />
            <span className="text-lg font-semibold" style={{ color: "var(--text-h)" }}>e-DRSP</span>
          </div>

          <h1 className="text-2xl font-bold" style={{ color: "var(--text-h)" }}>{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm">{subtitle}</p>}

          <div className="mt-8">{children}</div>

          {footer && <div className="mt-8 text-sm text-center">{footer}</div>}
        </div>
      </main>
    </div>
  );
}

export function Field({ id, label, right, ...props }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium mb-1.5"
        style={{ color: "var(--text-h)" }}
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          required
          {...props}
          className={`w-full h-11 rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-(--primary) focus:ring-2 focus:ring-(--primary-surface-strong) ${
            right ? "pr-11" : ""
          }`}
          style={{ color: "var(--text-h)" }}
        />
        {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
    </div>
  );
}

export function PasswordToggle({ shown, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      tabIndex={-1}
      className="text-gray-400 hover:text-gray-600"
      aria-label={shown ? "Cacher le mot de passe" : "Afficher le mot de passe"}
    >
      {shown ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
    </button>
  );
}

export function ErrorBox({ children }) {
  return (
    <div
      key={String(children)}
      className="mb-5 p-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-200 animate-shake"
    >
      {children}
    </div>
  );
}