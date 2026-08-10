import { useState, useEffect } from "react";

export function normalizeGenre(genre) {
    if (!genre) return null;
    const g = genre
        .toString()
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
        
    if (["feminin", "femme", "f"].includes(g)) return "feminin";
    if (["masculin", "homme", "m"].includes(g)) return "masculin";
    return null;
}

export default function Avatar({ nom, prenom, genre, size = "md" }) {
    const [imageError, setImageError] = useState(false);
    const genreNorm = normalizeGenre(genre);

   useEffect(() => {
        setImageError(false);
    }, [genreNorm, nom, prenom]);

    const sizes = {
        sm: { wrapper: "w-9 h-9", img: "w-7 h-7", text: "text-sm" },
        md: { wrapper: "w-16 h-16", img: "w-12 h-12", text: "text-lg" },
        lg: { wrapper: "w-24 h-24", img: "w-20 h-20", text: "text-3xl" },
    };
    const s = sizes[size] || sizes.md;

    const colors =
        genreNorm === "feminin"
            ? { bg: "bg-pink-100", text: "text-pink-700", border: "border-pink-300" }
            : genreNorm === "masculin"
            ? { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-300" }
            : { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-300" };

    const initials = `${prenom?.[0] || ""}${nom?.[0] || ""}`.toUpperCase();

    if (imageError || !genreNorm) {
        return (
            <div
                className={`${s.wrapper} rounded-full ${colors.bg} ${colors.text} flex items-center justify-center font-bold ${s.text} border-2 ${colors.border}`}
            >
                {initials}
            </div>
        );
    }

    return (
        <div
            className={`${s.wrapper} rounded-full ${colors.bg} flex items-center justify-center border-2 ${colors.border} overflow-hidden`}
        >
            <img
                src={genreNorm === "feminin" ? "/avatar/woman.svg" : "/avatar/man.svg"}
                alt={genreNorm === "feminin" ? "Femme" : "Homme"}
                className={`${s.img} object-cover`}
                onError={() => setImageError(true)}
            />
        </div>
    );
}