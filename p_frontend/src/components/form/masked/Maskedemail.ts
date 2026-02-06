import { ENABLE_DATA_MASKING } from "../../../config/env";

export function maskEmail(email?: string): string {
  if (!email) return "-";

  
  if (!ENABLE_DATA_MASKING) return email;

  const [local, domain] = email.split("@");
  if (!domain || local.length <= 3) return email;

  const firstTwo = local.slice(0, 2);
  const lastOne = local.slice(-1);
  const maskedMiddle = "*".repeat(local.length - 3);

  return `${firstTwo}${maskedMiddle}${lastOne}@${domain}`;
}