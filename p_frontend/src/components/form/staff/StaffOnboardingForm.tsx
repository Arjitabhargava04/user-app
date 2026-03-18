import { useForm } from "react-hook-form";
import { Button } from "../../ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../ui/form";
import { Input } from "../../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import type { Staff } from "../../../types/staffType";
import { createStaff, type CreateStaffPayload } from "../../../api/staff.api";
import { useState } from "react";
import { Specialization, PractitionerType } from "../../../types/staffType";

/* ---------- HOOKS ---------- */
import { useCountries } from "../../../hooks/useCountries";
import { useStates } from "../../../hooks/useStates";
import { useCities } from "../../../hooks/useCities";
import { useCountryCodes } from "../../../hooks/useCountryCodes";
import { useLanguage } from "../../../language/LanguageContext";

import axios from "axios";
import type { ApiErrorResponse } from "../../../types/apiError";


type Props = {
  onCreate: (staff: Staff) => void;
};

export default function StaffOnboardingForm({ onCreate }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<Staff>({
    defaultValues: {
      firstName: "",
      middleName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      gender: "",
      specialization: undefined,
      practitionerType: PractitionerType.TEAM_MEMBER,
      address: {
        street: "",
        country: "",
        countryCode: "",
        state: "",
        city: "",
        zipCode: "",
      },
    },
  });

  const { control, handleSubmit, reset } = form;

  /* ---------- WATCH ---------- */
  const country = form.watch("address.country") || "";
  const state = form.watch("address.state") || "";

  /* ---------- DATA ---------- */
  const countries = useCountries();
  const states = useStates(country);
  const cities = useCities(country, state);
  const countryCodes = useCountryCodes();

  const inputClass =
    "h-9 text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0";

  const selectTriggerClass =
    "h-9 shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0";

  async function onSubmit(values: Staff) {
    setIsSubmitting(true);
    setError(null);

    try {
      const { id, addresses, ...staffDataWithoutId } = values;
      const staffData: CreateStaffPayload = {
        ...staffDataWithoutId,
        address: values.address || {
          street: "",
          city: "",
          state: "",
          country: "",
          countryCode: "",
          zipCode: "",
        },
      };

      console.log("Submitting staff data:", staffData);

      const savedStaff = await createStaff(staffData);

      console.log("Staff saved successfully:", savedStaff);

      const staffWithAddress = {
        ...savedStaff,
        address:
          savedStaff.addresses && savedStaff.addresses.length > 0
            ? savedStaff.addresses[0]
            : savedStaff.address,
      };

      onCreate(staffWithAddress);
      reset();
    } catch (err: unknown) {
      console.error("Error creating staff:", err);

      let errorMessage = "Failed to create staff. Please try again.";

      if (axios.isAxiosError<ApiErrorResponse>(err)) {
        const message = err.response?.data?.message;

        if (Array.isArray(message)) {
          errorMessage = message.join(", ");
        } else if (typeof message === "string") {
          errorMessage = message;
        } else if (err.message) {
          errorMessage = err.message;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    }
    finally {
      setIsSubmitting(false);
    }
  }

  const { t } = useLanguage();

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* ---------- NAME ---------- */}
        <h3 className="text-sm font-bold">{t("staff.form.personalInfo")}</h3>

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={control}
            name="firstName"
            rules={{ required: "First name is required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">
                  {t("staff.form.firstName")} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder={t("staff.form.firstName")} {...field} className={inputClass} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="middleName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("staff.form.middleName")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("staff.form.middleName")} {...field} className={inputClass} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="lastName"
            rules={{ required: "Last name is required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">
                  {t("staff.form.lastName")} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder={t("staff.form.lastName")} {...field} className={inputClass} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* ---------- CONTACT ---------- */}

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={control}
            name="email"
            rules={{
              required: "Email is required",
              pattern: {
                value: /^\S+@\S+$/i,
                message: "Invalid email ",
              },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">{t("staff.form.email")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("staff.form.email")} {...field} className={inputClass} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="phoneNumber"
            rules={{
              required: "Phone number is required",
              // Allow only digits (no letters, no symbols)
              pattern: {
                value: /^[0-9]+$/,
                message: "Contact number must contain digits only",
              },

              // Minimum 10 digits (common global minimum)
              minLength: {
                value: 10,
                message: "Contact number must be at least 10 digits",
              },

              // Maximum 15 digits (E.164 international standard max length)
              maxLength: {
                value: 15,
                message: "Contact number cannot exceed 15 digits",
              },// Extra validation (optional but professional)
              validate: (value) => {
                // Reject numbers starting with 0 only repeated (e.g., 0000000000)
                if (/^0+$/.test(value)) {
                  return "Invalid contact number";
                }
                return true;
              },
            }}

            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">
                  {t("staff.form.contactNumber")} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder={t("staff.form.contactNumber")} {...field} className={inputClass} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="gender"
            rules={{ required: "Gender is required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">{t("staff.form.gender")}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue placeholder={t("staff.form.genderPlaceholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent
                    position="popper"
                    className="max-h-60 overflow-y-auto"
                  >
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* ---------- GENDER + SPECIALIZATION + PRACTITIONER TYPE ---------- */}
        <h3 className="text-sm font-bold">{t("staff.form.professionalInfo")}</h3>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={control}
            name="specialization"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("staff.form.specialization")}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue placeholder={t("staff.form.specializationPlaceholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent
                    position="popper"
                    className="max-h-60 overflow-y-auto"
                  >
                    <SelectItem value={Specialization.ORTHODONTICS}>
                      Orthodontics
                    </SelectItem>
                    <SelectItem value={Specialization.ENDODONTICS}>
                      Endodontics
                    </SelectItem>
                    <SelectItem value={Specialization.PERIODONTICS}>
                      Periodontics
                    </SelectItem>
                    <SelectItem value={Specialization.PROSTHODONTICS}>
                      Prosthodontics
                    </SelectItem>
                    <SelectItem value={Specialization.PEDIATRIC_DENTISTRY}>
                      Pediatric Dentistry
                    </SelectItem>
                    <SelectItem
                      value={Specialization.ORAL_MAXILLOFACIAL_SURGERY}
                    >
                      Oral & Maxillofacial Surgery
                    </SelectItem>
                    <SelectItem value={Specialization.RADIOLOGY}>
                      Radiology
                    </SelectItem>
                    <SelectItem value={Specialization.PATHOLOGY}>
                      Pathology
                    </SelectItem>
                    <SelectItem value={Specialization.PUBLIC_HEALTH}>
                      Public Health
                    </SelectItem>
                    <SelectItem value={Specialization.ANESTHESIOLOGY}>
                      Anesthesiology
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="practitionerType"
            rules={{ required: "Practitioner type is required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">{t("staff.form.role")}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue placeholder={t("staff.form.rolePlaceholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent
                    position="popper"
                    className="max-h-60 overflow-y-auto"
                  >
                    <SelectItem value={PractitionerType.ADMIN}>
                      Admin
                    </SelectItem>
                    <SelectItem value={PractitionerType.TEAM_MEMBER}>
                      Team Member
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* ---------- ADDRESS ---------- */}
        <h3 className="text-sm font-bold">{t("staff.form.addressStr")}</h3>

        <div className="space-y-4">
          {/* STREET + COUNTRY */}
          <div className="grid grid-cols-4 gap-4">
            <FormField
              control={control}
              name="address.street"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>{t("staff.form.street")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("staff.form.street")} {...field} className={inputClass} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="address.country"
              rules={{ required: "Country is required" }}
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel className="text-black dark:text-white">{t("staff.form.country")}</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue("address.state", "");
                      form.setValue("address.city", "");
                    }}
                  >
                    <FormControl>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder={t("staff.form.countryPlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent
                      side="bottom"
                      sideOffset={4}
                      avoidCollisions={false}
                      className="max-h-60 overflow-y-auto"
                    >
                      {countries.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* STATE + CITY + ZIP */}
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={control}
              name="address.state"
              rules={{ required: "State is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black dark:text-white">{t("staff.form.state")}</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue("address.city", "");
                    }}
                    disabled={!country}
                  >
                    <FormControl>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder={t("staff.form.statePlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent
                      position="popper"
                      className="max-h-60 overflow-y-auto"
                    >
                      {states.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />



            <FormField
              control={control}
              name="address.city"
              rules={{ required: "City is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black dark:text-white">{t("staff.form.city")}</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={!state}
                  >
                    <FormControl>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder={t("staff.form.cityPlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent
                      position="popper"
                      className="max-h-60 overflow-y-auto"
                    >
                      {cities.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* COUNTRY CODE */}
            <FormField
              control={control}
              name="address.countryCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("staff.form.countryCode")}</FormLabel>

                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder="Select code" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent className="max-h-60 overflow-y-auto">
                      {countryCodes.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="address.zipCode"
              rules={{ required: "Zip code is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black dark:text-white">{t("staff.form.zipCode")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("staff.form.zipCode")} {...field} className={inputClass} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* ---------- ERROR MESSAGE ---------- */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/*  ACTIONS  */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="submit"
            className="h-9 rounded-md bg-brand-button px-4 text-sm font-medium text-white hover:bg-brand-button/80 transition-opacity duration-200 "
            // style={{ backgroundColor: "var(--brand-button)" }}
            disabled={isSubmitting}
          >
            {isSubmitting ? t("staff.form.submitting") : t("staff.form.submitButton")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
