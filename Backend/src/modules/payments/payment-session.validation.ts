import { Types } from "mongoose";
import { ValidationError } from "../../shared/errors";

export function normalizePaymentObjectId(value: string, field: string): string {
  if (!Types.ObjectId.isValid(value)) {
    throw new ValidationError(`${field} khong hop le`, { field });
  }

  return value;
}
