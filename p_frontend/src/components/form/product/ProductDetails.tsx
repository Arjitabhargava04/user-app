import type { Order } from "../../../api/orders.api";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../ui/sheet";
import {
  FileText,
  Hash,
  Palette,
  Layers,
  AlertCircle,
  CheckCircle,
  Calendar,
  Image as ImageIcon,
} from "lucide-react";
import {format} from "date-fns"
import { restorationShade } from "../../form/product/ShadeDetails";

function ShadeDisplay({ shade }: { shade: string }) {
  const shadeMeta = restorationShade.find((s) => s.value === shade);

  return (
    <div className="flex items-center gap-2">
      <span>{shade || "-"}</span>
      {shadeMeta && (
        <span
          className="inline-block w-4 h-4 rounded-full border border-gray-300"
          style={{ backgroundColor: shadeMeta.color }}
        />
      )}
    </div>
  );
}

/* ---------- Types ---------- */

type Props = {
  order: Order | null;
  onClose: () => void;
};

/* ---------- Component ---------- */
export default function OrderDetailsDialog({ order, onClose }: Props) {
  return (
    <Sheet open={!!order} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full sm:w-[700px] lg:w-[900px] sm:max-w-[700px] lg:max-w-[750px] h-full p-0 flex flex-col"
      >
        <SheetHeader
          className="border-b px-6 py-4 bg-brand-header "
          // style={{ backgroundColor: "#d2e9f2bd" }}
        >
          <SheetTitle className="text-black-500 font-bold">
            Order Details
          </SheetTitle>
        </SheetHeader>
        {order && (
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* Order Information */}
            <div className="bg-gradient-to-br from-brand-50 to-white rounded-xl p-6 border border-brand-100 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-500" />
                Order Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailCard
                  icon={<Hash className="w-4 h-4 text-brand-400" />}
                  label="Order ID"
                  value={order.order_id}
                />
                <DetailCard
                  icon={<Layers className="w-4 h-4 text-brand-400" />}
                  label="Product"
                  value={order.product_list}
                />
                <DetailCard
                  icon={<Layers className="w-4 h-4 text-brand-400" />}
                  label="Type"
                  value={order.product_type}
                />
                <DetailCard
                  icon={<Palette className="w-4 h-4 text-brand-400" />}
                  label="Shade"
                  value={<ShadeDisplay shade={order.shade} />}
                />

                <DetailCard
                  icon={<Layers className="w-4 h-4 text-brand-400" />}
                  label="Tooth Numbers"
                  value={
                    Array.isArray(order.tooth_numbers)
                      ? order.tooth_numbers.join(", ")
                      : order.tooth_numbers
                  }
                />
                <DetailCard
                  icon={<AlertCircle className="w-4 h-4 text-brand-400" />}
                  label="Priority"
                  value={order.priority}
                />
                <DetailCard
                  icon={<CheckCircle className="w-4 h-4 text-brand-400" />}
                  label="Status"
                  value={order.status}
                />
                <DetailCard
                  icon={<Calendar className="w-4 h-4 text-brand-400" />}
                  label="Order Date"
                  value={format(new Date(order.order_date), "MM-dd-yyyy")}
                />
              </div>
            </div>

            {/* {order.image && ( */}
            <div className="bg-gradient-to-br from-brand-50 to-white rounded-xl p-6 border border-brand-100 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-brand-500" />
                Reference Image
              </h3>

              <img
                src={`data:image/;base64,${order.image}`}
                alt="Order reference"
                className="w-50 h-40  rounded border cursor-pointer"
              />
            </div>
            {/* )} */}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

/*  Shabrand Detail Card (same as PatientDetails)  */
function DetailCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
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
