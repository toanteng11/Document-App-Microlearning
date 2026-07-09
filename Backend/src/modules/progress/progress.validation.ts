import { Types } from "mongoose";
import { ValidationError } from "../../shared/errors";

export function normalizeProgressObjectId(value: string, field: string): string {
  if (!Types.ObjectId.isValid(value)) {
    throw new ValidationError(`${field} khong hop le`, { field });
  }

  return value;
}

export function normalizeVideoPosition(value: number): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new ValidationError("Video position phai la so nguyen lon hon hoac bang 0", {
      field: "positionSec"
    });
  }

  return value;
}
