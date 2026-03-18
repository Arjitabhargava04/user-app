import { format } from "date-fns";
import type { Patient } from "../../../types/patientType";
import { User, Mail, Phone, Calendar, MapPin, Home } from "lucide-react";
import { maskEmail } from "../masked/Maskedemail";
import { maskPhone } from "../masked/Maskedphone";
import { useLanguage } from "../../../language/LanguageContext";

type Props = {
  patient: Patient;
};

export function PatientDetails({ patient }: Props) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      {/* Personal Information Section */}
      <div className="bg-gradient-to-br from-brand-50 to-white rounded-xl p-6 border border-brand-100 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-brand-500" />
          {t("patients.details.personalInfo")}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailCard
            icon={<User className="w-4 h-4 text-brand-400" />}
            label={t("patients.details.fullName")}
            value={`${patient.firstName} ${patient.lastName}`}
          />
          <DetailCard
            icon={<Mail className="w-4 h-4 text-brand-400" />}
            label={t("patients.table.email")}
            value={maskEmail(patient.email)}
          />
          <DetailCard
            icon={<Phone className="w-4 h-4 text-brand-400" />}
            label={t("patients.table.contact")}
            value={maskPhone(patient.contact)}
          />
          <DetailCard
            icon={<User className="w-4 h-4 text-brand-400" />}
            label={t("patients.details.gender")}
            value={patient.gender}
          />
          <DetailCard
            icon={<Calendar className="w-4 h-4 text-brand-400" />}
            label={t("patients.details.dob")}
            value={patient.dob ? format(patient.dob, "MM-dd-yyyy") : "-"}
          />
        </div>
      </div>

      {/* Address Section */}
      {(patient.address || (patient.addresses && patient.addresses.length > 0)) && (
        <div className="bg-gradient-to-br from-brand-50 to-white rounded-xl p-6 border border-brand-100 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-500" />
            {t("patients.details.addressDetails")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(() => {
              const address = patient.address || (patient.addresses && patient.addresses[0]);
              if (!address) return null;
              return (
                <>
                  {address.street && (
                    <DetailCard
                      icon={<Home className="w-4 h-4 text-brand-400" />}
                      label={t("patients.details.street")}
                      value={address.street}
                    />
                  )}
                  <DetailCard
                    icon={<MapPin className="w-4 h-4 text-brand-400" />}
                    label={t("patients.details.city")}
                    value={address.city}
                  />
                  <DetailCard
                    icon={<MapPin className="w-4 h-4 text-brand-400" />}
                    label={t("patients.details.state")}
                    value={address.state}
                  />
                  <DetailCard
                    icon={<MapPin className="w-4 h-4 text-brand-400" />}
                    label={t("patients.details.country")}
                    value={address.country}
                  />
                  <DetailCard
                    icon={<MapPin className="w-4 h-4 text-brand-400" />}
                    label={t("patients.details.zipCode")}
                    value={address.zipCode}
                  />
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white rounded-lg p-4 border border-gray-100 hover:border-brand-200 hover:shadow-md transition-all duration-200">
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{icon}</div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
            {label}
          </p>
          <p className="text-sm font-semibold text-gray-900 break-words">
            {value || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}