import { isPickupSlotAvailable } from "@/lib/pickup";
import {
  checkEmployeeId,
  checkFullName,
  checkPhone,
} from "@/lib/validations/auth";

export const NOTES_MAX_LENGTH = 200;

export interface CheckoutValues {
  fullName: string;
  phone: string;
  employeeId: string;
  pickupDate: string;
  pickupTime: string;
  notes: string;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>;

// Browser-side check for quick feedback. In Phase 7 the server repeats it.
export function validateCheckout(
  values: CheckoutValues,
  now: Date,
): CheckoutErrors {
  const errors: CheckoutErrors = {};

  const fullNameError = checkFullName(values.fullName);
  if (fullNameError) errors.fullName = fullNameError;

  const phoneError = checkPhone(values.phone);
  if (phoneError) errors.phone = phoneError;

  const employeeIdError = checkEmployeeId(values.employeeId);
  if (employeeIdError) errors.employeeId = employeeIdError;

  if (values.pickupDate === "") {
    errors.pickupDate = "Choose a pickup day";
  }

  if (values.pickupTime === "") {
    errors.pickupTime = "Choose a pickup time";
  } else if (
    values.pickupDate !== "" &&
    !isPickupSlotAvailable(values.pickupDate, values.pickupTime, now)
  ) {
    errors.pickupTime = "That time is no longer available. Please choose another.";
  }

  if (values.notes.trim().length > NOTES_MAX_LENGTH) {
    errors.notes = `Notes must be ${NOTES_MAX_LENGTH} characters or fewer`;
  }

  return errors;
}