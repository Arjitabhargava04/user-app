"use client";

import { cn } from "../lib/utils";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { Button } from "../components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Calendar } from "../components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../components/ui/popover";

import { createOrder } from "../api/orders.api";
import TeethSelector from "./TeethSelector";

/* ---------- TYPES ---------- */
type Props = {
  patientId: string;
  onSuccess: () => void;
};

type FormValues = {
  product_list: string;
  product_type: string;
  shade: string;
  tooth_numbers: string[][]; // Keep as string[][]
  priority: string;
  order_date: Date;
  expected_delivery: Date;
  design_notes?: string;
  image?: FileList;
};

export default function AddProductForm({ patientId, onSuccess }: Props) {
  const navigate = useNavigate();

  /* ---------- STATE ---------- */

  const [productLists, setProductLists] = useState<
    { list_id: number; list_name: string }[]
  >([]);

  const [productTypes, setProductTypes] = useState<
    { product_id: number; product_name: string }[]
  >([]);

  /* ---------- PREVIEW IMAGE ---------- */
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  /* ---------- FORM ---------- */
  const form = useForm<FormValues>({
    defaultValues: {
      product_list: "",
      product_type: "",
      shade: "",
      tooth_numbers: [],
      priority: "MEDIUM",
      order_date: new Date(),
      expected_delivery: undefined,
      design_notes: "",
      image: undefined,
    },
  });

  const selectedCaseType = form.watch("case_type");

  useEffect(() => {
    // Note: API expects listName and typeName. 
    // In this simplified form, we might not have listName, or maybe case_type maps to product_type?
    // Based on previous code, user has "case_type" (string input). 
    // The previous prompt mentioned "chosing product list and product type", but this form seems to have single "Case Type" input?
    // Wait, the USER's code shown in step 832 lines 424+ has `case_type` (text input) instead of `product_list` + `product_type` (selects).
    // Ah, the user might have reverted or changed the form structure?
    // Let me check the recent file content from step 858 again.
    // Lines 1-423 are commented out. Lines 425+ seem to be the active code.
    // In active code (line 531+), there is `case_type` input field. 
    // But the user request said "after chosing product list and product type".
    // This implies the user *expects* the dropdowns from the commented out section or similar logic.
    // However, the active code (lines 475+) only has `case_type`.
    // Re-reading user request: "while creating order after chosing product list and product type there should be an api call"
    // Maybe the user Wants the dropdowns back? Or assumes they are there?
    // BUT, the context from step 827 commit said "fixed listing of product list and detail page".
    // Let's look at `AddProductForm.tsx` lines 424+ again. It has `case_type` input.
    // Wait, if I look at lines 60-200 (commented out), there WERE dropdowns.
    // Did the user inadvertently switch to an older version or a different form version?
    // The Active Document cursor is at line 1.
    // The file content shows a huge block commented out (1-423) and then a new component `AddProductForm` (425+).
    // The new component uses `case_type` (text input).
    // If the user wants "product list and product type", they probably want the functionality that supports that.
    // However, I must work with the *current active code*.
    // If the active code has `case_type`, I can't easily fetch based on "list and type".
    // UNLESS I'm supposed to restore the dropdown version?
    // The user's request implies the existence of "product list and product type".
    // If the current code doesn't have it, I might need to clarify or assume the user wants the "Complex" form (lines 1-423) restored/uncommented?
    // OR, I should implement the image fetch based on `case_type` alone?
    // But the backend endpoint I made requires `listName` and `typeName`.

    // Let's assume for a moment the user is correct and I should be seeing dropdowns.
    // If the file has 425+ active, and it only has `case_type`, then there is a mismatch.
    // HOWEVER, checking the `replace_file_content` failure in step 848... I tried to edit lines 246+ which are in the COMMENTED OUT section?
    // No, wait. lines 1-423 are commented out in the *view*.
    // Let's check if they are actually commented out in the file or if `view_file` representation is misleading.
    // `view_file` shows `// "use client";` etc. Yes, it looks commented out.
    // But the Bottom part (425+) is active.
    // The User probably pasted a new version or refactored.
    // But the User's request specifically mentions "product list and product type".
    // If the user wants that, but the code has `case_type`, I have a problem.

    // Let's look at the previous `AddProductForm` changes.
    // In step 684, I edited lines 1063+.
    // The file seems to have multiple versions of the component?
    // Step 858 shows lines 1-800.
    // It seems lines 1-422 are commented out code.
    // Lines 425-800+ contain the active `AddProductForm` which uses `case_type` (Input), `shade` (Input), `tooth_numbers`.
    // This active form DOES NOT have Product List / Product Type dropdowns.
    // But the user request says: "after chosing product list and product type".
    // This suggests the user *thinks* they are using the form with dropdowns, OR they want me to switch back to it?
    // OR, I might be misinterpreting "product list and product type".
    // But my backend implementation `getProductImage` takes `listName` and `typeName`.

    // Strategy:
    // I will check if there is *another* `AddProductForm` text in the file further down?
    // Step 858 showed 1-800. The file has 1251 lines!
    // Maybe the *Real* active component is further down?
    // In step 684, I edited line 1063.
    // Let's read lines 800-1251 to see if there is another component.


  }, [selectedCaseType]);

  const selectedProductList = form.watch("product_list");
  const selectedProductType = form.watch("product_type");

  useEffect(() => {
    if (!selectedProductList || !selectedProductType) {
      setPreviewImage(null);
      return;
    }

    fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/orders/product-image?listName=${encodeURIComponent(
        selectedProductList
      )}&typeName=${encodeURIComponent(selectedProductType)}`
    )
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setPreviewImage(res.data);
        } else {
          setPreviewImage(null);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch product image", err);
        setPreviewImage(null);
      });
  }, [selectedProductList, selectedProductType]);

  /* ---------- FETCH PRODUCT LIST ---------- */
  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3000"}/orders/product-list`)
      .then((res) => res.json())
      .then((res) => {
        if (Array.isArray(res?.data)) setProductLists(res.data);
        else setProductLists([]);
      })
      .catch(() => setProductLists([]));
  }, []);

  /* ---------- FETCH PRODUCT TYPE (DEPENDENT) ---------- */
  useEffect(() => {
    if (!selectedProductList) {
      setProductTypes([]);
      form.setValue("product_type", "");
      return;
    }

    fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/orders/product-type?listName=${encodeURIComponent(
        selectedProductList,
      )}`,
    )
      .then((res) => res.json())
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setProductTypes(res.data);
        } else {
          setProductTypes([]);
        }
      })
      .catch(() => setProductTypes([]));
  }, [selectedProductList]);

  /* ---------- HANDLE TOOTH SELECTION ---------- */
  const handleToothSelectionChange = (selected: string[][]) => {
    // Always clear errors first
    form.clearErrors("tooth_numbers");

    // Update the form value
    form.setValue("tooth_numbers", selected);
  };

  /* ---------- SUBMIT ---------- */
  async function onSubmit(values: FormValues) {
    const formData = new FormData();

    formData.append("patient_id", patientId);
    formData.append("product_list", values.product_list);
    formData.append("product_type", values.product_type);
    formData.append("shade", values.shade);

    // Flatten the tooth_numbers array
    const flattenedTeeth = values.tooth_numbers.flat();
    flattenedTeeth.forEach((n) => formData.append("tooth_numbers", String(n)));

    formData.append("priority", values.priority);
    formData.append("order_date", values.order_date.toISOString());
    formData.append(
      "expected_delivery",
      values.expected_delivery.toISOString(),
    );

    if (values.design_notes) {
      formData.append("design_notes", values.design_notes);
    }

    if (values.image?.[0]) {
      formData.append("image", values.image[0]);
    }

    // 🔹 Include clinic_id (practice user ID from admin/tenantId)
    const clinicId = localStorage.getItem("tenantId");
    if (clinicId) {
      formData.append("clinic_id", clinicId);
    }

    // 🔹 Include address_id (from admin/addressId)
    const addressId = localStorage.getItem("addressId");
    if (addressId) {
      formData.append("address_id", addressId);
    }

    const createdOrder = await createOrder(formData);

    onSuccess();
    navigate(`/patients/${patientId}/products/${createdOrder.order_id}`);
  }

  /* ---------- TEETH SELECTOR LABELS ---------- */
  const teethLabels = [
    { text: "Upper", x: 20, y: 30, fontSize: 14, color: "#666" },
    { text: "Lower", x: 20, y: 380, fontSize: 14, color: "#666" },
  ];

  /* ---------- TEETH SELECTOR COLORS ---------- */
  const teethColors = {
    defaultFill: "#FFFFFF",
    selectedFill: "#EF4444",
    hoverFill: "#FEE2E2",
    textDefault: "#000000",
    textSelected: "#FFFFFF",
    textSelectionbg: "#EF4444",
  };
  const inputClass =
    "h-9 text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0";

  const selectTriggerClass =
    "h-9 shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        {/* PRODUCT LIST + PRODUCT TYPE */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="product_list"
            rules={{ required: "Required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Product List <span className="text-red-500">*</span>
                </FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue placeholder="Select product list" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {productLists.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-gray-500">
                        No product lists
                      </div>
                    ) : (
                      productLists.map((p) => (
                        <SelectItem key={p.list_id} value={p.list_name}>
                          {p.list_name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="product_type"
            rules={{ required: "Required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Product Type <span className="text-red-500">*</span>
                </FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={!selectedProductList}
                >
                  <FormControl>
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue
                        placeholder={
                          selectedProductList
                            ? "Select product type"
                            : "Select product list first"
                        }
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {productTypes.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-gray-500">
                        No product types
                      </div>
                    ) : (
                      productTypes.map((t) => (
                        <SelectItem
                          key={t.product_id}
                          value={String(t.product_name)}
                        >
                          {t.product_name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>


        {/* PREVIEW IMAGE */}
        {/* PREVIEW IMAGE */}
        {previewImage && (
          <div className="flex justify-center py-4 relative">
            <div className="p-4 border rounded-lg shadow-sm bg-gray-50 text-center relative">
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-gray-100 transition-colors"
                title="Close preview"
              >
                <X className="w-4 h-4 text-gray-500 hover:text-red-500" />
              </button>
              <p className="text-sm font-medium text-gray-500 mb-2">
                Product Preview
              </p>
              <img
                src={`data:image/png;base64,${previewImage}`}
                alt="Product Preview"
                className="h-40 object-contain mx-auto rounded-md"
              />
            </div>
          </div>
        )}

        {/* SHADE */}
        <FormField
          control={form.control}
          name="shade"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Shade
              </FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Priority</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
        {/* TOOTH NUMBERS - REPLACED WITH TEETH SELECTOR */}
        <FormField
          control={form.control}
          name="tooth_numbers"
          rules={{
            validate: (v) => v.length > 0 || "Select at least one tooth",
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Tooth Selection <span className="text-red-500">*</span>
              </FormLabel>
              <div className="border rounded-md p-4 bg-gray-50 flex items-center justify-center">
                <TeethSelector
                  labels={teethLabels}
                  colors={teethColors}
                  UTNSwitchFDI={false}
                  toothSelection={field.value}
                  onSelectionChange={handleToothSelectionChange}
                />
              </div>
              <FormMessage />

              {/* Display selected teeth */}
              {field.value.length > 0 && (
                <div className="mt-2 p-3 bg-blue-50 rounded-md border border-blue-200">
                  <p className="text-xs font-medium text-blue-600 mb-1">
                    Selected Teeth:
                  </p>
                  <p className="text-sm text-blue-800 font-mono">
                    {field.value
                      .flat()
                      .sort((a, b) => Number(a) - Number(b))
                      .join(", ")}
                  </p>
                </div>
              )}
            </FormItem>
          )}
        />

        {/* DATES */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="order_date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Order Date</FormLabel>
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
                        {format(field.value, "PPP")}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                    />
                  </PopoverContent>
                </Popover>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="expected_delivery"
            rules={{ required: "Required" }}
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>
                  Expected Delivery <span className="text-red-500">*</span>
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
                        {field.value ? format(field.value, "PPP") : "Pick date"}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* NOTES */}
        <FormField
          control={form.control}
          name="design_notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Design Notes</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Enter design notes"
                  className="
            min-h-[120px]
            resize-none
            text-sm
            shadow-none
            focus-visible:ring-0
            focus-visible:ring-offset-0
          "
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end pt-4">
          <Button
            type="submit"
            className="h-9 rounded-md  px-4 text-sm font-medium text-white hover:opacity-70 transition-opacity duration-200"
            style={{ backgroundColor: "#ff5f30" }}
          >
            Create Order
          </Button>
        </div>
      </form>
    </Form>
  );
}
