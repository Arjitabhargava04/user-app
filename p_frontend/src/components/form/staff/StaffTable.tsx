import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import type { Staff } from "../../../types/staffType";
import { MoreVertical } from "lucide-react";
import { Button } from "../../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { maskEmail } from "../masked/Maskedemail";
import { maskPhone } from "../masked/Maskedphone";
import { useLanguage } from "../../../language/LanguageContext";

type Props = {
  staff: Staff[];
  onView: (staff: Staff) => void;
};

export function StaffTable({ staff, onView }: Props) {
  const { t } = useLanguage();

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "12px",
        overflow: "hidden",
        border: "1px solid #b4b4b4",
        minHeight: "800px",
      }}
    >
      <Table
        className="w-full text-sm"
        style={{
          width: "100%",
          fontSize: "14px",
          borderCollapse: "separate",
          borderSpacing: 0,
        }}
      >
        <TableHeader>
          <TableRow
            style={{
              background: "var(--table-header)",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <TableHead
              style={{
                padding: "14px 16px",
                textAlign: "left",
                fontWeight: 700,
                color: "#374151",
                fontSize: "13px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {t("staff.table.name")}
            </TableHead>
            <TableHead
              style={{
                padding: "14px 16px",
                textAlign: "left",
                fontWeight: 700,
                color: "#374151",
                fontSize: "13px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {t("staff.table.email")}
            </TableHead>
            <TableHead
              style={{
                padding: "14px 16px",
                textAlign: "left",
                fontWeight: 700,
                color: "#374151",
                fontSize: "13px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {t("staff.table.contact")}
            </TableHead>
            <TableHead
              style={{
                padding: "14px 16px",
                textAlign: "left",
                fontWeight: 700,
                color: "#374151",
                fontSize: "13px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {t("staff.table.location")}
            </TableHead>
            <TableHead
              style={{
                padding: "14px 16px",
                textAlign: "left",
                fontWeight: 700,
                color: "#374151",
                fontSize: "13px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {t("staff.table.role")}
            </TableHead>
            <TableHead
              style={{
                padding: "14px 16px",
                textAlign: "left",
                fontWeight: 700,
                color: "#374151",
                fontSize: "13px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {t("staff.table.actions")}
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {staff.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={6}
                className="text-center text-muted-foreground"
              >
                {t("staff.table.empty")}
              </TableCell>
            </TableRow>
          )}

          {staff.map((s) => (
            <TableRow key={s.id}>
              <TableCell className="border-b border-gray-200">
                {s.firstName} {s.lastName}
              </TableCell>

              <TableCell className="border-b border-gray-200">
                {maskEmail(s.email)}
              </TableCell>

              <TableCell className="border-b border-gray-200">
                {maskPhone(s.phoneNumber)}
              </TableCell>

              <TableCell className="border-b border-gray-200">
                {s.address?.country ||
                  (s.addresses && s.addresses[0]?.country) ||
                  "-"}
              </TableCell>

              <TableCell className="border-b border-gray-200 capitalize">
                {s.practitionerType === "Admin" ||
                  s.practitionerType === "Practice"
                  ? "Admin"
                  : "Staff Member"}
              </TableCell>

              <TableCell className="border-b border-gray-200">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => onView(s)}
                      className="cursor-pointer"
                    >
                      {t("staff.table.viewDetails")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
