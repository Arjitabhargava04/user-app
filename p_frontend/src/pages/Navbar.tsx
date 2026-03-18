import { useState, useRef, useEffect } from "react";
import { FiUser, FiLogOut, FiGlobe } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../language/LanguageContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { t, setLanguage, language } = useLanguage();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    navigate("/login");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
      if (
        langDropdownRef.current &&
        !langDropdownRef.current.contains(event.target as Node)
      ) {
        setLangOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const languages = [
    { code: "en", label: "E" }, // English
    { code: "ja", label: "J" }, // Japanese
    { code: "es", label: "S" }, // Spanish
  ] as const;

  return (
    <header
      className="h-14 w-full flex items-center justify-between border-b border-border px-10 text-white  shadow-md bg-brand"
    // style={{ backgroundColor: "var(--brand-navbar" }}
    >
      <h1 className="text-2xl font-semibold"> {t("app.title")}</h1>

      <div className="flex items-center gap-4">
        {/* Language Dropdown */}
        <div className="relative" ref={langDropdownRef}>
          <button
            onClick={() => setLangOpen((prev) => !prev)}
            className="flex items-center justify-center w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors font-bold"
          >
            {languages.find((l) => l.code === language)?.label}
          </button>

          {langOpen && (
            <div className="absolute top-full right-0 mt-2 w-16 bg-white text-black rounded-lg shadow-lg z-50 overflow-hidden py-1">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code);
                    setLangOpen(false);
                  }}
                  className={`
                    w-full px-4 py-2 text-center hover:bg-gray-100 transition-colors
                    ${language === lang.code ? "font-bold text-brand-600" : "text-gray-700"}
                  `}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Icon + Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen((prev) => !prev)}
            className="flex items-center justify-center w-10 h-10 bg-white text-brand-600 rounded-full hover:bg-blue-100 transition-colors"
          >
            <FiUser size={20} />
          </button>

          {open && (
            <div className="absolute right-0 mt-3 w-32 bg-white text-black rounded-lg shadow-lg z-50 overflow-hidden">
              <button
                onClick={handleLogout}
                className="
                  flex items-center justify-center gap-2
                   px-3 py-2 w-full
                    text-white
                     hover:bg-brand-button/80
                           transition-opacity
                             font-medium
                             bg-brand-button
                "
              // style={{backgroundColor:" var(--brand-button)"}}
              >
                <FiLogOut size={16} />
                {t("navbar.logout")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
