export default function AppLoader() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
    >
      <div style={{ position: "relative", width: 100, height: 100 }}>
        <div className="drsp-loader" />

        <img
          src="/LOGO DRSP 1.svg"
          alt="Logo DRSP"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 74,
            height: 74,
            pointerEvents: "none",
          }}
        />
      </div>

      <style>{`
        .drsp-loader {
          width: 100px;
          height: 100px;
          color: #16a34a;
          position: relative;
          background: radial-gradient(25px, currentColor 94%, transparent);
          animation: spinLoader 2s linear infinite;
        }

        .drsp-loader::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background:
            radial-gradient(22px at bottom right, transparent 94%, currentColor) top left,
            radial-gradient(22px at bottom left,  transparent 94%, currentColor) top right,
            radial-gradient(22px at top right,    transparent 94%, currentColor) bottom left,
            radial-gradient(22px at top left,     transparent 94%, currentColor) bottom right;
          background-size: 50px 50px;
          background-repeat: no-repeat;
          animation: loaderMove 1.5s infinite cubic-bezier(0.3, 1, 0, 1);
        }

        @keyframes spinLoader {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        @keyframes loaderMove {
          33% {
            inset: -25px;
            transform: rotate(0deg);
          }
          66% {
            inset: -25px;
            transform: rotate(90deg);
          }
          100% {
            inset: 0;
            transform: rotate(90deg);
          }
        }

        @keyframes pulseLogo {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50%      { transform: translate(-50%, -50%) scale(1.08); }
        }
      `}</style>
    </div>
  );
}