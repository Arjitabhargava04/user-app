"use client";

import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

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
import { Calendar } from "../../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import { cn } from "../../../lib/utils";

import type { Patient } from "../../../types/patientType";
import {
  createPatient,
  type CreatePatientPayload,
} from "../../../api/patients.api";
import { useState } from "react";

/* ---------- HOOKS ---------- */
import { useCountries } from "../../../hooks/useCountries";
import { useStates } from "../../../hooks/useStates";
import { useCities } from "../../../hooks/useCities";
import { useCountryCodes } from "../../../hooks/useCountryCodes";

import axios from "axios";
import type { ApiErrorResponse } from "../../../types/apiError";
import { useLanguage } from "../../../language/LanguageContext";

type Props = {
  onCreate: (patient: Patient) => void;
};

export default function PatientOnboardingForm({ onCreate }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  const form = useForm<Patient>({
    defaultValues: {
      firstName: "",
      middleName: "",
      lastName: "",
      email: "",
      contact: "",
      dob: null,
      gender: "",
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

  async function onSubmit(values: Patient) {
    setIsSubmitting(true);
    setError(null);

    try {
      // Convert Date to ISO string (YYYY-MM-DD) for API
      // Structure data with nested address
      const { id, dob, addresses, ...patientDataWithoutId } = values;
      const patientData: CreatePatientPayload = {
        ...patientDataWithoutId,
        dob: dob ? dob.toISOString().split("T")[0] : null,
        address: values.address || {
          street: "",
          city: "",
          state: "",
          country: "",
          countryCode: "",
          zipCode: "",
        },
      };

      console.log("Submitting patient data:", patientData);

      // Call the API to save to database
      const savedPatient = await createPatient(patientData);

      console.log("Patient saved successfully:", savedPatient);

      // Convert dob string back to Date and handle addresses array
      const patientWithDate = {
        ...savedPatient,
        dob: savedPatient.dob ? new Date(savedPatient.dob) : null,
        address:
          savedPatient.addresses && savedPatient.addresses.length > 0
            ? savedPatient.addresses[0]
            : savedPatient.address,
      };

      onCreate(patientWithDate);
      reset();
    } catch (err: unknown) {
      console.error("Error creating patient:", err);

      let errorMessage = "Failed to create patient. Please try again.";

      if (axios.isAxiosError<ApiErrorResponse>(err)) {
        const message = err.response?.data?.message;

        if (Array.isArray(message)) {
          errorMessage = message.join(", ");
        } else if (typeof message === "string") {
          errorMessage = message;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* ---------- NAME ---------- */}
        <h3 className="text-sm font-bold">{t("patients.details.personalInfo")}</h3>

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={control}
            name="firstName"
            rules={{ required: "First name is required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">
                  {t("patients.form.firstName")} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("patients.form.firstName")}
                    {...field}
                    className={inputClass}
                  />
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
                <FormLabel>{t("patients.form.middleName")}</FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("patients.form.middleName")}
                    {...field}
                    className={inputClass}
                  />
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
                  {t("patients.form.lastName")} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("patients.form.lastName")}
                    {...field}
                    className={inputClass}
                  />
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
                message: "Invalid email",
              },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">
                  {t("patients.form.email")}
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("patients.form.email")}
                    {...field}
                    className={inputClass}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="contact"
            rules={{
              required: "Contact is required",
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
                  {t("patients.form.contactNumber")} <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("patients.form.contactNumber")}
                    {...field}
                    className={inputClass}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={control}
              name="dob"
              rules={{ required: "Date of birth is required" }}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-black dark:text-white">
                    {t("patients.form.dob")} <span className="text-red-500">*</span>
                  </FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-78 justify-start text-left font-normal shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value
                            ? format(field.value, "PPP")
                            : t("patients.form.pickDate")}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value ?? undefined}
                        onSelect={field.onChange}
                        fromYear={1900}
                        toYear={new Date().getFullYear()}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* ---------- DOB + GENDER ---------- */}

          <FormField
            control={control}
            name="gender"
            rules={{ required: "Gender is required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black dark:text-white">
                  {t("patients.form.gender")}
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue placeholder={t("patients.form.genderPlaceholder")} />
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

        {/* ---------- ADDRESS ---------- */}

        <div className="space-y-4">
          <h3 className="text-sm font-bold">{t("patients.form.addressStr")}</h3>


          {/* STREET + COUNTRY */}
          <div className="grid grid-cols-4 gap-4">
            {/* STREET */}
            <FormField
              control={control}
              name="address.street"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>{t("patients.form.street")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("patients.form.street")}
                      {...field}
                      className={inputClass}
                    />
                  </FormControl>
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
                  <FormLabel>{t("patients.form.countryCode")}</FormLabel>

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


            {/* COUNTRY */}
            <FormField
              control={control}
              name="address.country"
              rules={{ required: "Country is required" }}
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel className="text-black dark:text-white">
                    {t("patients.form.country")}
                  </FormLabel>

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
                        <SelectValue placeholder={t("patients.form.countryPlaceholder")} />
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
            {/* STATE */}
            <FormField
              control={control}
              name="address.state"
              rules={{ required: "State is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black dark:text-white">
                    {t("patients.form.state")}
                  </FormLabel>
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
                        <SelectValue placeholder={t("patients.form.statePlaceholder")} />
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

            {/* CITY */}
            <FormField
              control={control}
              name="address.city"
              rules={{ required: "City is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black dark:text-white">
                    {t("patients.form.city")}
                  </FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={!state}
                  >
                    <FormControl>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder={t("patients.form.cityPlaceholder")} />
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

            {/* ZIP */}
            <FormField
              control={control}
              name="address.zipCode"
              rules={{ required: "Zip code is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black dark:text-white">
                    {t("patients.form.zipCode")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("patients.form.zipCode")}
                      {...field}
                      className={inputClass}
                    />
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

        {/* ---------- ACTIONS ---------- */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="submit"
            className="h-9 rounded-md  px-4 text-sm font-medium text-white hover:bg-brand-button/80 transition-opacity duration-200 bg-brand-button"
            // style={{ backgroundColor: "var(--brand-button)" }}
            disabled={isSubmitting}
          >
            {isSubmitting ? t("patients.form.submitting") : t("patients.form.submitButton")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
