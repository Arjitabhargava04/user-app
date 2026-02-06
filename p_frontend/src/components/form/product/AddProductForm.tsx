// "use client";

// import { cn } from "../../../lib/utils";
// import { useForm } from "react-hook-form";
// import { format } from "date-fns";
// import { CalendarIcon, X } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useEffect, useState, useMemo } from "react";

// import { Button } from "../../ui/button";
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from "../../ui/form";

// import { Textarea } from "../../ui/textarea";

// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "../../ui/select";
// import { Calendar } from "../../ui/calendar";
// import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";

// import { createOrder, updateOrder } from "../../../api/orders.api";
// import TeethSelector from "./TeethSelector";
// import { type Order } from "../../../api/orders.api";
// import { SelectableToothGrid } from "./SelectableToothShade";
// import { restorationShade } from "./ShadeDetails";

// /* ---------- TYPES ---------- */
// type Props = {
//   patientId: string;
//   onSuccess: () => void;
//   order?: Order | null;
//   isEdit?: boolean;
// };

// type FormValues = {
//   product_list: string;
//   product_type: string;
//   shade: string;
//   tooth_numbers: string[][];
//   priority: string;
//   order_date: Date;
//   expected_delivery: Date;
//   design_notes?: string;
//   image?: FileList;
// };

// type TeethColors = {
//   defaultFill: string;
//   selectedFill: string;
//   hoverFill: string;
//   textDefault: string;
//   textSelected: string;
//   textSelectionbg: string;
// };

// export default function AddProductForm({
//   patientId,
//   onSuccess,
//   order,
//   isEdit = false,
// }: Props) {
//   const navigate = useNavigate();

//   /* ---------- STATE ---------- */

//   const [productLists, setProductLists] = useState<
//     { list_id: number; list_name: string }[]
//   >([]);

//   const [productTypes, setProductTypes] = useState<
//     { product_id: number; product_name: string }[]
//   >([]);

//   /* ---------- PREVIEW IMAGE ---------- */
//   const [previewImage, setPreviewImage] = useState<string | null>(null);

//   function lightenColor(hex: string, amount = 0.6) {
//     const num = parseInt(hex.replace("#", ""), 16);
//     const r = (num >> 16) + Math.round((255 - (num >> 16)) * amount);
//     const g =
//       ((num >> 8) & 0x00ff) +
//       Math.round((255 - ((num >> 8) & 0x00ff)) * amount);
//     const b = (num & 0x0000ff) + Math.round((255 - (num & 0x0000ff)) * amount);

//     return `rgb(${r}, ${g}, ${b})`;
//   }

//   /* ---------- FORM ---------- */
//   const form = useForm<FormValues>({
//     defaultValues: {
//       product_list: "",
//       product_type: "",
//       shade: "",
//       tooth_numbers: [],
//       priority: "MEDIUM",
//       order_date: new Date(),
//       expected_delivery: undefined,
//       design_notes: "",
//       image: undefined,
//     },
//   });

//   // Pre-fill form if editing
//   useEffect(() => {
//     if (isEdit && order) {
//       // Parse tooth numbers string back to array if needed
//       // based on Order type: tooth_numbers is string in Order, but number[] in CreateOrderPayload
//       // looking at AddProductForm, tooth_numbers is string[][]
//       let teeth: string[][] = [];
//       try {
//         if (order.tooth_numbers) {
//           // Assuming it's a string like "1,2,3" or similar from backend
//           // but the backend entity says number[]
//           // and frontend API says string
//           // Let's assume we need to convert it to string[][] for TeethSelector
//           const flatTeeth = String(order.tooth_numbers)
//             .split(",")
//             .map((s) => s.trim())
//             .filter(Boolean);
//           // If TeethSelector expects groups, we can put them in one group or separate
//           // Based on AddProductForm usage: tooth_numbers: string[][]
//           teeth = [flatTeeth];
//         }
//       } catch (e) {
//         console.error("Error parsing tooth numbers", e);
//       }

//       form.reset({
//         product_list: order.product_list,
//         product_type: order.product_type,
//         shade: order.shade
//           ? order.shade.split(":")[0] //used to show only shade not color..
//           : "",
//         tooth_numbers: teeth,
//         priority: order.priority,
//         order_date: new Date(order.order_date),
//         // expected_delivery is missing from Order type in orders.api.ts but present in backend
//         // I might need to update Order type too if I want it.
//         // For now let's just set it to today or whatever if missing.
//         expected_delivery: order.expected_delivery
//           ? new Date(order.expected_delivery)
//           : new Date(),
//         design_notes: order.design_notes || "",
//         image: undefined,
//       });
//     }
//   }, [isEdit, order, form]);

//   const selectedProductList = form.watch("product_list");
//   const selectedProductType = form.watch("product_type");
//   const selectedShade = form.watch("shade");

//   useEffect(() => {
//     if (!selectedProductList || !selectedProductType) {
//       setPreviewImage(null);
//       return;
//     }

//     fetch(
//       `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/orders/product-image?listName=${encodeURIComponent(
//         selectedProductList,
//       )}&typeName=${encodeURIComponent(selectedProductType)}`,
//     )
//       .then((res) => res.json())
//       .then((res) => {
//         if (res.success && res.data) {
//           setPreviewImage(res.data);
//         } else {
//           setPreviewImage(null);
//         }
//       })
//       .catch((err) => {
//         console.error("Failed to fetch product image", err);
//         setPreviewImage(null);
//       });
//   }, [selectedProductList, selectedProductType]);

//   /* ---------- FETCH PRODUCT LIST ---------- */
//   useEffect(() => {
//     fetch(
//       `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/orders/product-list`,
//     )
//       .then((res) => res.json())
//       .then((res) => {
//         if (Array.isArray(res?.data)) setProductLists(res.data);
//         else setProductLists([]);
//       })
//       .catch(() => setProductLists([]));
//   }, []);

//   /* ---------- FETCH PRODUCT TYPE (DEPENDENT) ---------- */
//   useEffect(() => {
//     if (!selectedProductList) {
//       setProductTypes([]);
//       form.setValue("product_type", "");
//       return;
//     }

//     fetch(
//       `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/orders/product-type?listName=${encodeURIComponent(
//         selectedProductList,
//       )}`,
//     )
//       .then((res) => res.json())
//       .then((res) => {
//         if (Array.isArray(res?.data)) {
//           setProductTypes(res.data);
//         } else {
//           setProductTypes([]);
//         }
//       })
//       .catch(() => setProductTypes([]));
//   }, [selectedProductList]);

//   /* ---------- HANDLE TOOTH SELECTION ---------- */
//   // const handleToothSelectionChange = (selected: string[][]) => {
//   //   // Always clear errors first
//   //   form.clearErrors("tooth_numbers");

//   //   // Update the form value
//   //   form.setValue("tooth_numbers", selected);
//   // };

//   /* ---------- SUBMIT ---------- */
//   async function onSubmit(values: FormValues) {
//     const formData = new FormData();

//     formData.append("patient_id", patientId);
//     formData.append("product_list", values.product_list);
//     formData.append("product_type", values.product_type);

//     // Flatten the tooth_numbers array
//     const flattenedTeeth = values.tooth_numbers.flat();
//     flattenedTeeth.forEach((tooth) => {
//       formData.append("tooth_numbers", String(Number(tooth)));
//     });
//     // formData.append("tooth_numbers", flattenedTeeth.join(","));
//     formData.append("shade", values.shade);
//     formData.append("priority", values.priority);
//     formData.append("order_date", values.order_date.toISOString());
//     formData.append(
//       "expected_delivery",
//       values.expected_delivery.toISOString(),
//     );

//     if (values.design_notes) {
//       formData.append("design_notes", values.design_notes);
//     }

//     if (values.image?.[0]) {
//       formData.append("image", values.image[0]);
//     }

//     // 🔹 Include clinic_id (practice user ID from admin/tenantId)
//     const clinicId = localStorage.getItem("tenantId");
//     if (clinicId) {
//       formData.append("clinic_id", clinicId);
//     }

//     // 🔹 Include address_id (from admin/addressId)
//     const addressId = localStorage.getItem("addressId");
//     if (addressId) {
//       formData.append("address_id", addressId);
//     }

//     if (isEdit && order) {
//       await updateOrder(order.order_id, formData);
//     } else {
//       const createdOrder = await createOrder(formData);
//       navigate(`/patients/${patientId}/products/${createdOrder.order_id}`);
//     }

//     onSuccess();
//   }

//   /* ---------- TEETH SELECTOR LABELS ---------- */
//   const teethLabels = [
//     { text: "Upper", x: 20, y: 10, fontSize: 14, color: "#666" },
//     { text: "Lower", x: 20, y: 370, fontSize: 14, color: "#666" },
//   ];

//   // const selectedShadeColor = useMemo(() => {
//   //   return (
//   //     restorationShade.find((s) => s.value === selectedShade)?.color ??
//   //     "#EF4444"
//   //   );
//   // }, [selectedShade]);

//   const FIXED_TEETH_COLORS: TeethColors = {
//   defaultFill: "#FFFFFF",
//   selectedFill: "#b51818",          // always red
//   hoverFill: "#e06666",
//   textDefault: "#000000",
//   textSelected: "#FFFFFF",
//   textSelectionbg: "#b51818",       // always red bg for number
// };

//   /* ---------- TEETH SELECTOR COLORS ---------- */
//   // const teethColors: TeethColors = {
//   //   defaultFill: "#FFFFFF",
//   //   selectedFill: "#b51818",
//   //   hoverFill: lightenColor(selectedShadeColor, 0.8),
//   //   textDefault: "#000000",
//   //   textSelected: "#FFFFFF",
//   //   textSelectionbg: selectedShadeColor,
//   // };

//   // const inputClass =
//   //   "h-9 text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0";

//   const selectTriggerClass =
//     "h-9 shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0";

//   return (
//     <Form {...form}>
//       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
//         {/* PRODUCT LIST + PRODUCT TYPE */}
//         <div className="grid grid-cols-2 gap-4">
//           <FormField
//             control={form.control}
//             name="product_list"
//             rules={{ required: "Required" }}
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel className="text-black dark:text-white">
//                   Product List <span className="text-red-500">*</span>
//                 </FormLabel>
//                 <Select value={field.value} onValueChange={field.onChange}>
//                   <FormControl>
//                     <SelectTrigger className={selectTriggerClass}>
//                       <SelectValue placeholder="Select product list" />
//                     </SelectTrigger>
//                   </FormControl>
//                   <SelectContent>
//                     {productLists.length === 0 ? (
//                       <div className="px-3 py-2 text-sm text-gray-500">
//                         No product lists
//                       </div>
//                     ) : (
//                       productLists.map((p) => (
//                         <SelectItem key={p.list_id} value={p.list_name}>
//                           {p.list_name}
//                         </SelectItem>
//                       ))
//                     )}
//                   </SelectContent>
//                 </Select>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />

//           <FormField
//             control={form.control}
//             name="product_type"
//             rules={{ required: "Required" }}
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel className="text-black dark:text-white">
//                   Product Type <span className="text-red-500">*</span>
//                 </FormLabel>
//                 <Select
//                   value={field.value}
//                   onValueChange={field.onChange}
//                   disabled={!selectedProductList}
//                 >
//                   <FormControl>
//                     <SelectTrigger className={selectTriggerClass}>
//                       <SelectValue
//                         placeholder={
//                           selectedProductList
//                             ? "Select product type"
//                             : "Select product list first"
//                         }
//                       />
//                     </SelectTrigger>
//                   </FormControl>
//                   <SelectContent>
//                     {productTypes.length === 0 ? (
//                       <div className="px-3 py-2 text-sm text-gray-500">
//                         No product types
//                       </div>
//                     ) : (
//                       productTypes.map((t) => (
//                         <SelectItem
//                           key={t.product_id}
//                           value={String(t.product_name)}
//                         >
//                           {t.product_name}
//                         </SelectItem>
//                       ))
//                     )}
//                   </SelectContent>
//                 </Select>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />
//         </div>

//         {/* PREVIEW IMAGE */}
//         {previewImage && (
//           <div className="flex justify-center py-4 relative">
//             <div className="p-4 border rounded-lg shadow-sm bg-gray-50 text-center relative">
//               <button
//                 type="button"
//                 onClick={() => setPreviewImage(null)}
//                 className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-gray-100 transition-colors"
//                 title="Close preview"
//               >
//                 <X className="w-4 h-4 text-gray-500 hover:text-red-500" />
//               </button>
//               <p className="text-sm font-medium text-gray-500 mb-2">
//                 Product Preview
//               </p>
//               <img
//                 src={`data:image/png;base64,${previewImage}`}
//                 alt="Product Preview"
//                 className="h-40 object-contain mx-auto rounded-md"
//               />
//             </div>
//           </div>
//         )}

//         {/* SHADE */}
//         <div className="grid grid-cols-2 gap-4">
//           {/* <FormField
//             control={form.control}
//             name="shade"
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel>Shade</FormLabel>
//                 <FormControl>
//                   <Input {...field} className={inputClass} />
//                 </FormControl>
//                 <FormMessage />
//               </FormItem>
//             )}
//           /> */}

//           <FormField
//             control={form.control}
//             name="shade"
//             rules={{ required: "Select a shade" }}
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel>Shade</FormLabel>
//                 <SelectableToothGrid
//                   options={restorationShade}
//                   value={field.value}
//                   onChange={(val) =>
//                     form.setValue("shade", val, {
//                       shouldValidate: true,
//                       shouldDirty: true,
//                     })
//                   }
//                 />
//                 {field.value && (
//                   <p className="mt-2 text-sm text-gray-600">
//                     Selected Shade: <strong>{field.value}</strong>
//                   </p>
//                 )}
//                 <FormMessage />
//               </FormItem>
//             )}
//           />

//           <FormField
//             control={form.control}
//             name="priority"
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel>Priority</FormLabel>
//                 <Select value={field.value} onValueChange={field.onChange}>
//                   <FormControl>
//                     <SelectTrigger className={selectTriggerClass}>
//                       <SelectValue placeholder="Select priority" />
//                     </SelectTrigger>
//                   </FormControl>
//                   <SelectContent>
//                     <SelectItem value="LOW">Low</SelectItem>
//                     <SelectItem value="MEDIUM">Medium</SelectItem>
//                     <SelectItem value="HIGH">High</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </FormItem>
//             )}
//           />
//         </div>
//         {/* TOOTH NUMBERS - REPLACED WITH TEETH SELECTOR */}
//         <FormField
//           control={form.control}
//           name="tooth_numbers"
//           rules={{
//             validate: (v) => v.length > 0 || "Select at least one tooth",
//           }}
//           render={({ field }) => (
//             <FormItem>
//               <FormLabel className="text-black dark:text-white">
//                 Tooth Selection <span className="text-red-500">*</span>
//               </FormLabel>
//               <div className="border rounded-md p-4 bg-gray-50 flex items-center justify-center">
//                 <TeethSelector
//                   labels={teethLabels}
//                   colors={FIXED_TEETH_COLORS}
//                   UTNSwitchFDI={false}
//                   toothSelection={field.value}
//                   // disabled = {!selectedShade}
//                   // onSelectionChange={handleToothSelectionChange}
//                   onSelectionChange={(v) =>
//                     form.setValue("tooth_numbers", v, {
//                       shouldValidate: true,
//                       shouldDirty: true,
//                     })
//                   }

//                 />
//               </div>
//               <FormMessage />

//               {/* Display selected teeth */}
//               {field.value.length > 0 && (
//                 <div className="mt-2 p-3 bg-brand-50 rounded-md border border-brand-200">
//                   <p className="text-xs font-medium text-blue-600 mb-1">
//                     Selected Teeth:
//                   </p>
//                   <p className="text-sm text-blue-800 font-mono">
//                     {field.value
//                       ?.flat()
//                       .sort((a, b) => Number(a) - Number(b))
//                       .map((n) => `#${n}`)
//                       .join(", ")}
//                   </p>
//                 </div>
//               )}
//             </FormItem>
//           )}
//         />

//         {/* DATES */}
//         <div className="grid grid-cols-2 gap-4">
//           <FormField
//             control={form.control}
//             name="order_date"
//             render={({ field }) => (
//               <FormItem className="flex flex-col">
//                 <FormLabel>Order Date</FormLabel>
//                 <Popover>
//                   <PopoverTrigger asChild>
//                     <FormControl>
//                       <Button
//                         variant="outline"
//                         className={cn(
//                           "w-78 justify-start text-left font-normal shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0",
//                           !field.value && "text-muted-foreground",
//                         )}
//                       >
//                         <CalendarIcon className="mr-2 h-4 w-4" />
//                         {format(field.value, "PPP")}
//                       </Button>
//                     </FormControl>
//                   </PopoverTrigger>
//                   <PopoverContent className="p-0">
//                     <Calendar
//                       mode="single"
//                       selected={field.value}
//                       onSelect={field.onChange}
//                     />
//                   </PopoverContent>
//                 </Popover>
//               </FormItem>
//             )}
//           />

//           <FormField
//             control={form.control}
//             name="expected_delivery"
//             rules={{ required: "Required" }}
//             render={({ field }) => (
//               <FormItem className="flex flex-col">
//                 <FormLabel className="text-black dark:text-white">
//                   Expected Delivery <span className="text-red-500">*</span>
//                 </FormLabel>
//                 <Popover>
//                   <PopoverTrigger asChild>
//                     <FormControl>
//                       <Button
//                         variant="outline"
//                         className={cn(
//                           "w-78 justify-start text-left font-normal shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0",
//                           !field.value && "text-muted-foreground",
//                         )}
//                       >
//                         <CalendarIcon className="mr-2 h-4 w-4" />
//                         {field.value ? format(field.value, "PPP") : "Pick date"}
//                       </Button>
//                     </FormControl>
//                   </PopoverTrigger>
//                   <PopoverContent className="p-0">
//                     <Calendar
//                       mode="single"
//                       selected={field.value}
//                       onSelect={field.onChange}
//                     />
//                   </PopoverContent>
//                 </Popover>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />
//         </div>

//         {/* NOTES */}
//         <FormField
//           control={form.control}
//           name="design_notes"
//           render={({ field }) => (
//             <FormItem>
//               <FormLabel>Design Notes</FormLabel>
//               <FormControl>
//                 <Textarea
//                   {...field}
//                   placeholder="Enter design notes"
//                   className="
//             min-h-[120px]
//             resize-none
//             text-sm
//             shadow-none
//             focus-visible:ring-0
//             focus-visible:ring-offset-0
//           "
//                 />
//               </FormControl>
//             </FormItem>
//           )}
//         />

//         <div className="flex justify-end pt-4">
//           <Button
//             type="submit"
//             className="h-9 rounded-md cursor-pointer px-4 text-sm font-medium text-white hover:opacity-70 transition-opacity duration-200"
//             style={{ backgroundColor: "var(--brand-orange)" }}
//           >
//             {isEdit ? "Update Order" : "Create Order"}
//           </Button>
//         </div>
//       </form>
//     </Form>
//   );
// }

"use client";

import { cn } from "../../../lib/utils";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "../../ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../ui/form";
import { Textarea } from "../../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Calendar } from "../../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import { createOrder, updateOrder } from "../../../api/orders.api";
import TeethSelector from "./TeethSelector";
import { type Order } from "../../../api/orders.api";
import { SelectableToothGrid } from "./SelectableToothShade";
import { restorationShade } from "./ShadeDetails";

/* ---------- TYPES ---------- */
type Props = {
  patientId: string;
  onSuccess: () => void;
  order?: Order | null;
  isEdit?: boolean;
};

type FormValues = {
  product_list: string;
  product_type: string;
  shade: string;
  tooth_numbers: string[][];
  priority: string;
  order_date: Date;
  expected_delivery: Date;
  design_notes?: string;
  image?: FileList;
};

type TeethColors = {
  defaultFill: string;
  selectedFill: string;
  hoverFill: string;
  textDefault: string;
  textSelected: string;
  textSelectionbg: string;
};

export default function AddProductForm({
  patientId,
  onSuccess,
  order,
  isEdit = false,
}: Props) {
  const navigate = useNavigate();

  /* ---------- STATE ---------- */
  const [productLists, setProductLists] = useState<
    { list_id: number; list_name: string }[]
  >([]);
  const [productTypes, setProductTypes] = useState<
    { product_id: number; product_name: string }[]
  >([]);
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

  // Pre-fill form if editing
  useEffect(() => {
    if (isEdit && order) {
      let teeth: string[][] = [];
      try {
        if (order.tooth_numbers) {
          const flatTeeth = String(order.tooth_numbers)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          teeth = [flatTeeth];
        }
      } catch (e) {
        console.error("Error parsing tooth numbers", e);
      }

      form.reset({
        product_list: order.product_list,
        product_type: order.product_type,
        shade: order.shade ? order.shade.split(":")[0] : "",
        tooth_numbers: teeth,
        priority: order.priority,
        order_date: new Date(order.order_date),
        expected_delivery: order.expected_delivery
          ? new Date(order.expected_delivery)
          : new Date(),
        design_notes: order.design_notes || "",
        image: undefined,
      });
    }
  }, [isEdit, order, form]);

  const selectedProductList = form.watch("product_list");
  const selectedProductType = form.watch("product_type");

  /* ---------- FETCH PRODUCT IMAGE ---------- */
  useEffect(() => {
    if (!selectedProductList || !selectedProductType) {
      setPreviewImage(null);
      return;
    }

    fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/orders/product-image?listName=${encodeURIComponent(
        selectedProductList,
      )}&typeName=${encodeURIComponent(selectedProductType)}`,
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
    fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/orders/product-list`,
    )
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
  }, [selectedProductList, form]);

  /* ---------- SUBMIT ---------- */
  async function onSubmit(values: FormValues) {
    const formData = new FormData();
    formData.append("patient_id", patientId);
    formData.append("product_list", values.product_list);
    formData.append("product_type", values.product_type);

    const flattenedTeeth = values.tooth_numbers.flat();
    flattenedTeeth.forEach((tooth) => {
      formData.append("tooth_numbers", String(Number(tooth)));
    });

    formData.append("shade", values.shade);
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

    const clinicId = localStorage.getItem("tenantId");
    if (clinicId) {
      formData.append("clinic_id", clinicId);
    }

    const addressId = localStorage.getItem("addressId");
    if (addressId) {
      formData.append("address_id", addressId);
    }

    if (isEdit && order) {
      await updateOrder(order.order_id, formData);
    } else {
      const createdOrder = await createOrder(formData);
      navigate(`/patients/${patientId}/products/${createdOrder.order_id}`);
    }

    onSuccess();
  }

  /* ---------- TEETH SELECTOR CONFIG ---------- */
  const teethLabels = [
    { text: "Upper", x: 20, y: 10, fontSize: 14, color: "#666" },
    { text: "Lower", x: 20, y: 370, fontSize: 14, color: "#666" },
  ];

  const FIXED_TEETH_COLORS: TeethColors = {
    defaultFill: "#FFFFFF",
    selectedFill: "#b51818",
    hoverFill: "#e06666",
    textDefault: "#000000",
    textSelected: "#FFFFFF",
    textSelectionbg: "#b51818",
  };

  const selectTriggerClass =
    "h-10 shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* ========== PRODUCT SELECTION SECTION ========== */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">
            Product Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* PRODUCT LIST */}
            <FormField
              control={form.control}
              name="product_list"
              rules={{ required: "Product list is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">
                    Product List <span className="text-red-500">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder="Select product list" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {productLists.length === 0 ? (
                        <div className="px-2 py-1.5 text-sm text-gray-500">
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

            {/* PRODUCT TYPE */}
            <FormField
              control={form.control}
              name="product_type"
              rules={{ required: "Product type is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">
                    Product Type <span className="text-red-500">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder="Select product type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {productTypes.length === 0 ? (
                        <div className="px-2 py-1.5 text-sm text-gray-500">
                          No product types
                        </div>
                      ) : (
                        productTypes.map((t) => (
                          <SelectItem key={t.product_id} value={t.product_name}>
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
            <div className="relative rounded-lg border border-gray-200 bg-gray-50 p-4">
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-sm hover:bg-gray-100 transition-colors z-10"
                title="Close preview"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
              <img
                src={`data:image/png;base64,${previewImage}`}
                alt="Product Preview"
                className="w-full max-w-md mx-auto rounded-md"
                onError={(e) => {
                  console.error("Image failed to load:", previewImage);
                  // Optionally set a fallback image
                  e.currentTarget.src = "/placeholder-image.png";
                  // Or hide the preview
                  // setPreviewImage(null);
                }}
              />
              <p className="text-xs text-gray-500 text-center mt-2">
                Product Preview
              </p>
            </div>
          )}
        </div>

        {/* ========== SHADE SELECTION SECTION ========== */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">
            Shade Selection
          </h3>

          <FormField
            control={form.control}
            name="shade"
            rules={{ required: "Shade is required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">
                  Restoration Shade <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <SelectableToothGrid
                    options={restorationShade}
                    value={field.value}
                    onChange={(val) =>
                      form.setValue("shade", val, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                  />
                </FormControl>
                {field.value && (
                  <div className="mt-2 text-sm text-gray-600">
                    Selected Shade:{" "}
                    <span className="font-semibold">{field.value}</span>
                  </div>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* ========== TOOTH SELECTION SECTION ========== */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">
            Tooth Selection
          </h3>

          <FormField
            control={form.control}
            name="tooth_numbers"
            rules={{
              validate: (v) => v.length > 0 || "Select at least one tooth",
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">
                  Select Teeth <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <div className="flex justify-center bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <TeethSelector
                      labels={teethLabels}
                      colors={FIXED_TEETH_COLORS}
                      toothSelection={field.value}
                      onSelectionChange={(v) =>
                        form.setValue("tooth_numbers", v, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                    />
                  </div>
                </FormControl>

                {/* Display selected teeth */}
                {field.value.length > 0 && (
                  <div className="mt-3 p-3 bg-brand-50 border border-brand-200 rounded-md">
                    <p className="text-xs font-medium text-brand-900 mb-1">
                      Selected Teeth:
                    </p>
                    <p className="text-sm text-brand-700">
                      {field.value
                        .flat()
                        .sort((a, b) => Number(a) - Number(b))
                        .map((n) => `#${n}`)
                        .join(", ")}
                    </p>
                  </div>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* ========== ORDER DETAILS SECTION ========== */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">
            Order Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* PRIORITY */}
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">
                    Priority
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ORDER DATE */}
            <FormField
              control={form.control}
              name="order_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">
                    Order Date
                  </FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full h-10 justify-start text-left font-normal text-sm",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick date</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* EXPECTED DELIVERY */}
            <FormField
              control={form.control}
              name="expected_delivery"
              rules={{ required: "Expected delivery date is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">
                    Expected Delivery <span className="text-red-500">*</span>
                  </FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full h-10 justify-start text-left font-normal text-sm",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick date</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* DESIGN NOTES */}
          <FormField
            control={form.control}
            name="design_notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">
                  Design Notes
                </FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Add any special instructions or notes..."
                    className="min-h-[100px] resize-none text-sm"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* ========== SUBMIT BUTTON ========== */}
        <div className="flex justify-end pt-4 border-t">
          <Button
            type="submit"
            className="h-10 px-6 bg-brand-button text-sm font-medium text-white hover:opacity-90 transition-opacity duration-200"
            // style={{ backgroundColor: "var(--brand-orange)" }}
          >
            {isEdit ? "Update Order" : "Create Order"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
