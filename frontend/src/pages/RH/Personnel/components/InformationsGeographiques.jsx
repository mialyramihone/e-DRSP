import { useState, useRef, useEffect } from "react";


const DISTRICTS_COMMUNES = {
  "AMBALAVAO": ["AMBALAVAO", "AMBINANINDOVOKA", "AMBINANIROA", "AMBOHIMAHAMASINA", "AMBOHIMANDROSO", "ANDRAINJATO", "ANJOMA", "ANKARAMENA", "BESOA", "FENOARIVO", "IARINTSENA", "KIRANO", "MAHAZONY", "MANAMISOA", "MIARINARIVO", "NAMOLY", "SENDRISOA", "VOHITSAOKA", "VOLAMENA"],
  "AMBOHIMAHASOA": ["AMBALAKINDRESY", "AMBATOSOA", "AMBOHIMAHASOA", "AMBOHINAMBOARINA", "AMPITANA", "ANKAFINA", "ANKERANA", "BEFETA", "CAMP ROBIN", "FIADANANA", "IKALALAO", "ISAKA", "MANANDROY", "MORAFENO", "SAHATONA", "SAHAVE", "VOHIPOSA", "VOHITRARIVO"],
  "FIANARANTSOA I": ["FIANARANTSOA"],
  "IKALAMAVONY": ["IKALAMAVONY"],
  "ISANDRA": ["AMBALAMIDERA II", "AMBOHIMANANA", "AMBONDRONA", "ANDOHARANOMAITSO", "ANDREAMALAMA", "ANJOMA ITSARA", "ANKARINARIVO", "FANJAKANA", "IAVINOMBY VOHIBOLA", "ISORANA", "MAHAZOARIVO", "NASANDRATRONY", "SOATANANA"],
  "LALANGINA": ["ALAKAMISY AMBOHIMAHA", "AMBALAKELY", "AMBALAMAHASOA", "AMBATOVAKY", "AMPATSY AMPANGABE", "ANDRAINJATO CENTRE", "ANDRAINJATO EST", "ANDRANOLAVA II", "ANDROY", "FANDRANDAVA", "IALAMARINA", "IALANANINDRO", "IVOAMBA", "LALANGINA", "MAHATSINJONY", "SAHAMBAVY", "SAHAMBAVYH", "TAINDAMBO", "VINANINORO ANDREFANA"],
  "VOHIBATO": ["ALAKAMISY ITENINA", "ANDRANOMIDITRA", "ANDRANOVORIVATO", "ANJANOMANANA", "ANKAROMALAZA", "CHRD ALAKAMISY ITENINA", "IHAZOARA", "LAMOSINA", "MAHADITRA", "MAHASOABE", "MANEVA", "SOAINDRANA", "TALATA AMPANO", "VINANITELO", "VOHIBATO OUEST", "VOHIMARINA", "VOHITRAFENO"],
};

const TYPES_FS = [
  "BSD",
  "CHRD",
  "CHU",
  "CSB1",
  "CSB2",
  "CSB3",
  "CSB4",
  "CSB5",
  "CSB6",
  "DRSP",
  "INSTITUT",
  "SDSP",
];

const SERVICES = [
  "BLOC OPERATOIRE",
  "BUANDERIE",
  "CARDIOLOGIE",
  "CESSION",
  "CHEFFERIE",
  "CHIRURGIE VISCERALE",
  "CHRD",
  "CONTENTIEUX",
  "CRTS",
  "CSB",
  "CSB2",
  "CSB3",
  "CSEPA",
  "DENTISTERIE",
  "DIRECTION",
  "DIRECTION SECRETARIAT",
  "DIVISION ADMINISTRATIF",
  "DIVISION ADMINISTRATIVE",
  "DIVISION CESSION",
  "DIVISION COMPTABILITE",
  "DIVISION COURRIER",
  "DIVISION LOGISTIQUE",
  "DIVISION PERSONNELLE",
  "DIVISION TECHINIQUE",
  "DIVISION TECHNIQUE",
  "DIVISON TECHINEQUE",
  "DOCUMENTATION, STATISTIQUE ET ARCHIVE",
  "FANOME",
  "FONDS D'EQUITE",
  "GYNECO-OBSTETRIQUE",
  "IFIRP",
  "IMAGERIE",
  "LABORATOIRE",
  "LOGISTIQUE",
  "MALADIES INFECTIEUSES",
  "MATERIEL",
  "MATERNITE",
  "MEDECINE",
  "MEDECINE INTERNE",
  "MEDECINE PREVENTIVE",
  "NEONATALOGIE",
  "NEUROCHIRURGIE",
  "ONCOLOGIE",
  "OPHTALMOLOGIE",
  "ORTHOPEDIE-TRAUMATOLOGIE",
  "PEDIATRIE",
  "PERSONNEL",
  "PHARMACIE",
  "PNEUMOLOGIE",
  "PRMP",
  "PSYCHIATRIE",
  "QUALITE",
  "RADIOLOGIE",
  "REANIMATION",
  "SAF",
  "SAR",
  "SCP",
  "SEMOI",
  "SERIVCE ATU",
  "SERVICE ACCUEIL",
  "SERVICE ANAPATH",
  "SERVICE ANESTHESIE-REANIMATION",
  "SERVICE ATU",
  "SERVICE BLOC",
  "SERVICE BUANDERIE",
  "SERVICE CESSION",
  "SERVICE CRECHE",
  "SERVICE DYALISE",
  "SERVICE DYALISE ET ANAPATH",
  "SERVICE ENDOSCOPIE",
  "SERVICE FINANCIER",
  "SERVICE GASTRO-ENTEROLOGIE DE LA MEDECINE INTERNE",
  "SERVICE GASTRO-ENTEROLOGIE DE LA MEDECINE INTERNE/ENDOSCOPIE",
  "SERVICE GASTRO-ENTEROLOGIE DE LAMEDECINE INTERNE",
  "SERVICE GENERAL",
  "SERVICE IMAGBERIE-MEDICALE/ENDO",
  "SERVICE IMAGERIE-MEDICALE",
  "SERVICE IMAGERIE-MEDICALE/ENDO",
  "SERVICE LABORATOIRE",
  "SERVICE NEUROLOGIE",
  "SERVICE ORL",
  "SERVICE PEDIATRIE",
  "SERVICE PHARMACIE",
  "SERVICE PRMP",
  "SERVICE REEDUCATION FONCTIONNELLE",
  "SERVICE SECURITE",
  "SERVICE STOMATOLOGIE",
  "SERVICE SUIVI ET EVALUATION, AUDIT",
  "SERVICE UNITE CHIRURGICAL",
  "SERVICE URGENCE",
  "SMGSSE",
  "SMSAN",
  "SOINS",
  "SURVEILLANT",
  "SURVEILLANT/JARDINIER",
  "TIC",
  "UMSR",
];

const FORMATIONS_BY_COMMUNE = {
  "AMBALAVAO": {
    "AMBALAVAO": ["BSD AMBALAVAO", "CHRD AMBALAVAO", "CSB2 AMBALAVAO", "CSB2 AMPANAOVANTSAVONY", "CSB2 ANDRAINJATO", "CSB2 FENOARIVO", "CSB2 VOHITSAOKA"],
    "AMBINANINDOVOKA": ["CSB1 MIARINARIVO AMBINANINDOVOKA", "CSB1 MIARINARIVO-AMBINANINDOVOKA", "CSB2 AMBINANINDOVOKA"],
    "AMBINANIROA": ["CSB1 MANDAZAKA", "CSB1 ZOMANDAO", "CSB2 AMBINANIROA"],
    "AMBOHIMAHAMASINA": ["CSB1 ANTANDINDO", "CSB2 AMBOHIMAHAMASINA", "CSB2 MAHAZONY"],
    "AMBOHIMANDROSO": ["BSD AMBALAVAO", "CSB1 ANKARINARIVO", "CSB2 AMBOHIMANDROSO"],
    "ANDRAINJATO": ["CSB2 ANDRAINJATO"],
    "ANJOMA": ["CHRD AMBALAVAO", "CSB1 SAMIMASINA", "CSB2 AMBALAVAO", "CSB2 ANJOMA", "CSB2 ANKARINARIVO"],
    "ANKARAMENA": ["CSB2 IARITSENA"],
    "BESOA": ["CSB2 BESOA", "CSB2 IARITSENA"],
    "FENOARIVO": ["CSB2 FENOARIVO"],
    "IARINTSENA": ["CSB1 LALANGINA", "CSB2 ANDRAINJATO", "CSB2 ANKARAMENA"],
    "KIRANO": ["CSB2 KIRANO"],
    "MAHAZONY": ["CSB1 ANKOLA NORD", "CSB2 MAHAZONY"],
    "MANAMISOA": ["CSB2 MANAMISOA"],
    "MIARINARIVO": ["CSB2 MIARINARIVO MAHAZONY"],
    "NAMOLY": ["CSB1 AMBALAMANANDRAY"],
    "SENDRISOA": ["CSB2 BESOA", "CSB2 SENDRISOA"],
    "VOHITSAOKA": ["CSB ANKOLA"],
    "VOLAMENA": ["CSB1 FIVANONA"],
  },
  "AMBOHIMAHASOA": {
    "AMBALAKINDRESY": ["CSB1 ANKADIBE MIRARY", "CSB2 AMBALAKINDRESY"],
    "AMBATOSOA": ["CSB2 SAHANIMIRA"],
    "AMBOHIMAHASOA": ["BSD AMBOHIMAHASOA", "CHRD AMBOHIMAHASOA", "CSB2 AMBOHIMAHASOA"],
    "AMBOHINAMBOARINA": ["CSB2 AMBOHINAMBOARINA"],
    "AMPITANA": ["CSB2 AMPITANA"],
    "ANKAFINA": ["CSB1 MANDALAHY", "CSB2 ANKAFINA"],
    "ANKERANA": ["CSB2 ANKERANA", "CSB2 MANANDROY"],
    "BEFETA": ["CSB1 ISAHY TANGIMASO", "CSB2 BEFETA"],
    "CAMP ROBIN": ["CSB2 CAMP ROBIN"],
    "FIADANANA": ["CSB2 FIADANANA"],
    "IKALALAO": ["CSB2 IKALALAO"],
    "ISAKA": ["CSB2 ISAKA"],
    "MANANDROY": ["CSB2 MANANDROY"],
    "MORAFENO": ["CHRD AMBOHIMAHASOA", "CSB2 MORAFENO"],
    "SAHATONA": ["CSB2 SAHATONA", "CSB2 VOHIPOSA"],
    "SAHAVE": ["CSB2 SAHAVE"],
    "VOHIPOSA": ["CSB2 ANKERANA", "CSB2 VOHIPOSA"],
    "VOHITRARIVO": ["CSB2 VOHITRARIVO"],
  },
  "FIANARANTSOA I": {
    "FIANARANTSOA": ["BSD FIANARANTSOA", "CHU TAMBOHOBE", "CHUA", "CSB1 DENTISTE SCOLAIRE TSIANOLONDROA", "CSB1 EPP MAHAMANINA", "CSB1 LTP BERAVINA", "CSB1 LYCEE IDANDA", "CSB1 LYCEE R.R.", "CSB2 ANDALATERY", "CSB2 ANDREAMBOASARY", "CSB2 ANJOMA", "CSB2 ANKOFAFA", "CSB2 ANTSAHAROA", "CSB2 ANTSOROROKAVO", "CSB2 BMH", "CSB2 DU ZOMA", "CSB2 MAHAZENGY", "CSB2 MANAOTSARA", "CSB2 MITSIMBINA V", "CSB2 ROVA", "DRSP", "IFIRP", "MEDECINE PREVENTIVE ANDRAINJATO"],
  },
  "IKALAMAVONY": {
    "IKALAMAVONY": ["ANTROVOKA CSB1", "BSD IKALAMAVONY", "CHRD IKALAMAVONY", "CS1 IOVOLA", "CSB1 IHOROMBE", "CSB1 IOVOLA", "CSB2 AMBATOMAINTY", "CSB2 FITAMPITO", "CSB2 IKALAMAVONY", "CSB2 MANGIDY", "CSB2 SAKAY", "CSB2 SOLILA", "CSB2 TANAMARINA BEKOSOPA", "CSB2 TSITONDROINA"],
  },
  "ISANDRA": {
    "AMBALAMIDERA II": ["CSB2 AMBALAMIDERA II"],
    "AMBOHIMANANA": ["AMBALAMIDERAII AMBOHIMANANA", "CSB1 AMBOHIMANANA"],
    "AMBONDRONA": ["CSB2 AMBONDRONA"],
    "ANDOHARANOMAITSO": ["CSB2 ANDOHARANOMAITSO"],
    "ANDREAMALAMA": ["CSB2 ANDREAMALAMA"],
    "ANJOMA ITSARA": ["CSB2 ANJOMA ITSARA"],
    "ANKARINARIVO": ["CSB2 ANKARINARIVO"],
    "FANJAKANA": ["CSB2 ANDREAMALAMA", "CSB2 FANJAKANA"],
    "IAVINOMBY VOHIBOLA": ["CSB2 IAVINOMBY VOHIBOLA"],
    "ISORANA": ["BSD ISANDRA", "CSB2 ISORANA"],
    "MAHAZOARIVO": ["CSB2 MAHAZOARIVO"],
    "NASANDRATRONY": ["CSB2 NASANDRATRONY"],
    "SOATANANA": [ "CSB2 SOATANANA"],
  },
  "LALANGINA": {
    "ALAKAMISY AMBOHIMAHA": ["CSB1 TALATA IBOAKA", "CSB2 ALAKAMISY AMBOHIMAHA"],
    "AMBALAKELY": ["CSB2 AMBALAKELY"],
    "AMBALAMAHASOA": ["CSB2 AMBALAMAHASOA"],
    "AMBATOVAKY": ["CSB1 AMBATOVAKY"],
    "AMPATSY AMPANGABE": ["AMPATSY AMPANGABE"],
    "ANDRAINJATO CENTRE": ["CSB2 SAHAMENA"],
    "ANDRAINJATO EST": ["CSB2 MITONGOA"],
    "ANDRANOLAVA II": ["CSB1 ANDRANOLAVA II"],
    "ANDROY": ["CSB2 ANDROY"],
    "FANDRANDAVA": ["CSB2 TALATA FANDRANDAVA"],
    "IALAMARINA": ["CSB1 AMPITAMBE", "CSB2 IALAMARINA"],
    "IALANANINDRO": ["CSB2 IALANANINDRO", "IALANANINDRO"],
    "IVOAMBA": ["CSB2 IVOAMBA"],
    "LALANGINA": ["BSD AMBALAKELY"],
    "MAHATSINJONY": ["CSB2 RANOROAHINA", "MAHATSINJONY"],
    "SAHAMBAVY": ["CSB2 IALANANINDRO", "CSB2 SAHAMBAVY"],
    "SAHAMBAVYH": ["CSB2 SAHAMBAVY"],
    "TAINDAMBO": ["CSB2 TAINDAMBO"],
    "VINANINORO ANDREFANA": ["CSB2 RANOMENA"],
  },
  "VOHIBATO": {
    "ALAKAMISY ITENINA": ["CHRD", "CSB2 ALAKAMISY ITENINA", "CSB2 ANDRANOMIDITRA", "CSB2 MAHADITRA", "SDSP VOHIBATO"],
    "ANDRANOMIDITRA": ["CSB2 ANDRANOMIDITRA"],
    "ANDRANOVORIVATO": ["CSB1 SAINTSOA", "CSB2 ANDRANOVORIVATO"],
    "ANJANOMANANA": ["CSB2 ANJANOMANANA"],
    "ANKAROMALAZA": ["CSB2 ANKAROMALAZA"],
    "CHRD ALAKAMISY ITENINA": ["CHRD"],
    "IHAZOARA": ["CSB1 ANDRARAMILA", "CSB2 IHAZOARA"],
    "LAMOSINA": ["CSB2 LAMOSINA"],
    "MAHADITRA": ["CSB1 TSIMAITOHASOA", "CSB2 MAHADITRA"],
    "MAHASOABE": ["CSB2 MAHASOABE", "DENTISTERIE MAHASAOBE"],
    "MANEVA": ["CSB2 MANEVA"],
    "SOAINDRANA": ["CSB2 SOAINDRANA"],
    "TALATA AMPANO": ["CSB2 TALATA AMPANO"],
    "VINANITELO": ["CSB2 VINANITELO"],
    "VOHIBATO OUEST": ["CSB2 VOHIBATO OUEST"],
    "VOHIMARINA": ["CSB2 VOHIMARINA"],
    "VOHITRAFENO": ["CSB1 MITOKO EST", "CSB2 VOHITRAFENO"],
  },
};


function SearchableInput({ value, onChange, options, placeholder, disabled = false }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

   useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = value
    ? options.filter((o) => o.toLowerCase().includes(value.toLowerCase()))
    : options;

  return (
    <div className="relative" ref={wrapperRef}>
      <input
        value={value}
        disabled={disabled}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder={placeholder}
        className="border p-3 rounded-lg w-full disabled:bg-gray-100"
      />

      {open && !disabled && filtered.length > 0 && (
        <div className="absolute z-20 bg-white border rounded-lg w-full shadow max-h-56 overflow-y-auto">
          {filtered.map((opt) => (
            <div
              key={opt}
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className="p-2 hover:bg-gray-100 cursor-pointer"
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


export default function InformationsGeographiques({ value, onChange }) {
  const { region, district, commune, nomFS, typeFS, service } = value;

  const districtOptions = Object.keys(DISTRICTS_COMMUNES).filter((d) =>
    d.toLowerCase().includes(district.toLowerCase())
  );
  const communeOptions = DISTRICTS_COMMUNES[district] || [];
  const formationOptions =
    (FORMATIONS_BY_COMMUNE[district] && FORMATIONS_BY_COMMUNE[district][commune]) || [];

  return (
    <section className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-bold text-green-900 mb-5">Informations géographiques</h2>
      <div className="grid grid-cols-2 gap-4">

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Région</label>
          <input value={region} readOnly className="border p-3 rounded-lg bg-gray-100 w-full" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">District</label>
          <SearchableInput
            value={district}
            onChange={(val) => {
              onChange("district", val);
              onChange("commune", "");
              onChange("nomFS", "");
            }}
            options={districtOptions}
            placeholder="Rechercher district..."
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Commune</label>
          <SearchableInput
            value={commune}
            onChange={(val) => {
              onChange("commune", val);
              onChange("nomFS", "");
            }}
            options={communeOptions}
            disabled={!district}
            placeholder={district ? "Rechercher ou écrire commune..." : "Choisir un district d'abord"}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Nom de la formation sanitaire</label>
          <SearchableInput
            value={nomFS}
            onChange={(val) => onChange("nomFS", val)}
            options={formationOptions}
            disabled={!commune}
            placeholder={commune ? "Rechercher ou écrire la formation sanitaire..." : "Choisir une commune d'abord"}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Type de formation sanitaire</label>
          <SearchableInput value={typeFS} onChange={(val) => onChange("typeFS", val)} options={TYPES_FS} placeholder="Sélectionner un type..." />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Service</label>
          <SearchableInput value={service} onChange={(val) => onChange("service", val)} options={SERVICES} placeholder="Sélectionner un service..." />
        </div>

      </div>
    </section>
  );
}