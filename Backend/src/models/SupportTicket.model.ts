import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

export const TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;
export const TICKET_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export const TICKET_CATEGORIES = ["technical", "billing", "content", "account", "other"] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

const supportTicketSchema = new Schema(
  {
    created_by: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 200
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20
    },
    category: {
      type: String,
      required: true,
      enum: TICKET_CATEGORIES
    },
    status: {
      type: String,
      required: true,
      enum: TICKET_STATUSES,
      default: "open"
    },
    priority: {
      type: String,
      required: true,
      enum: TICKET_PRIORITIES,
      default: "medium"
    },
    assigned_to: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    resolved_at: {
      type: Date,
      default: null
    }
  },
  {
    collection: "support_tickets",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

supportTicketSchema.index({ created_by: 1, created_at: -1 });
supportTicketSchema.index({ status: 1, priority: 1, created_at: -1 });
supportTicketSchema.index({ assigned_to: 1, status: 1, updated_at: -1 });

export type SupportTicketModelFields = InferSchemaType<typeof supportTicketSchema>;
export type SupportTicketDocument = HydratedDocument<SupportTicketModelFields>;

export const SupportTicketModel: Model<SupportTicketModelFields> =
  (models.SupportTicket as Model<SupportTicketModelFields> | undefined) ??
  model<SupportTicketModelFields>("SupportTicket", supportTicketSchema);

