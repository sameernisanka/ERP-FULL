import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  company: z.string().optional().or(z.literal("")),
  position: z.string().optional().or(z.literal("")),
  tags: z.array(z.string()).default([]),
  source: z.string().optional().or(z.literal("")),
});

export const leadSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  company: z.string().optional().or(z.literal("")),
  position: z.string().optional().or(z.literal("")),
  source: z.string().optional().or(z.literal("")),
  status: z.string().default("NEW"),
  score: z.number().int().min(0).max(100).default(0),
  budget: z.number().positive().optional(),
});

export const pipelineSchema = z.object({
  name: z.string().min(1, "Pipeline name is required"),
  isDefault: z.boolean().default(false),
  stages: z.array(z.object({
    name: z.string().min(1, "Stage name is required"),
    order: z.number().int().min(0),
    color: z.string().default("#6366f1"),
    probability: z.number().int().min(0).max(100).default(0),
  })).min(1, "At least one stage is required"),
});

export const dealSchema = z.object({
  title: z.string().min(1, "Deal title is required"),
  contactId: z.string().optional(),
  pipelineId: z.string().min(1, "Pipeline is required"),
  stageId: z.string().min(1, "Stage is required"),
  value: z.number().nonnegative().default(0),
  currency: z.string().default("USD"),
  probability: z.number().int().min(0).max(100).default(0),
  status: z.string().default("OPEN"),
  expectedClose: z.string().optional(),
});

export const activitySchema = z.object({
  type: z.string().min(1, "Activity type is required"),
  subject: z.string().min(1, "Subject is required"),
  notes: z.string().optional().or(z.literal("")),
  dueDate: z.string().optional(),
  contactId: z.string().optional(),
  leadId: z.string().optional(),
  dealId: z.string().optional(),
});

export const noteSchema = z.object({
  content: z.string().min(1, "Content is required"),
  contactId: z.string().optional(),
  leadId: z.string().optional(),
  dealId: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  description: z.string().optional().or(z.literal("")),
  color: z.string().default("#6366f1"),
  parentId: z.string().optional().or(z.literal("")),
});

export const supplierSchema = z.object({
  name: z.string().min(1, "Supplier name is required"),
  contactName: z.string().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  country: z.string().optional().or(z.literal("")),
  taxId: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  sku: z.string().min(1, "SKU is required"),
  description: z.string().optional().or(z.literal("")),
  barcode: z.string().optional().or(z.literal("")),
  price: z.number().nonnegative().default(0),
  costPrice: z.number().nonnegative().default(0),
  unit: z.string().default("pcs"),
  minStock: z.number().int().nonnegative().default(0),
  maxStock: z.number().int().nonnegative().default(0),
  imageUrl: z.string().optional().or(z.literal("")),
  categoryId: z.string().optional().or(z.literal("")),
  supplierId: z.string().optional().or(z.literal("")),
});

export const stockMovementSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  type: z.string().min(1, "Movement type is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
  reference: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export const departmentSchema = z.object({
  name: z.string().min(1, "Department name is required"),
  description: z.string().optional().or(z.literal("")),
  color: z.string().default("#6366f1"),
});

export const employeeSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  position: z.string().optional().or(z.literal("")),
  departmentId: z.string().optional().or(z.literal("")),
  salary: z.number().nonnegative().default(0),
  hireDate: z.string().optional().or(z.literal("")),
  employeeId: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  country: z.string().optional().or(z.literal("")),
  emergencyContact: z.string().optional().or(z.literal("")),
  emergencyPhone: z.string().optional().or(z.literal("")),
});

export const attendanceSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  date: z.string().min(1, "Date is required"),
  checkIn: z.string().optional().or(z.literal("")),
  checkOut: z.string().optional().or(z.literal("")),
  status: z.string().default("PRESENT"),
  notes: z.string().optional().or(z.literal("")),
});

export const leaveTypeSchema = z.object({
  name: z.string().min(1, "Leave type name is required"),
  daysAllowed: z.number().int().nonnegative().default(0),
  color: z.string().default("#6366f1"),
  isPaid: z.boolean().default(true),
});

export const leaveSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  leaveTypeId: z.string().min(1, "Leave type is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  reason: z.string().optional().or(z.literal("")),
  status: z.string().default("PENDING"),
});

export const chartAccountSchema = z.object({
  code: z.string().min(1, "Account code is required"),
  name: z.string().min(1, "Account name is required"),
  type: z.string().min(1, "Account type is required"),
  description: z.string().optional().or(z.literal("")),
  parentId: z.string().optional().or(z.literal("")),
});

export const journalEntrySchema = z.object({
  date: z.string().min(1, "Date is required"),
  description: z.string().min(1, "Description is required"),
  reference: z.string().optional().or(z.literal("")),
  lines: z.array(z.object({
    accountId: z.string().min(1, "Account is required"),
    debit: z.number().nonnegative().default(0),
    credit: z.number().nonnegative().default(0),
    description: z.string().optional().or(z.literal("")),
  })).min(2, "At least 2 lines required").refine((lines) => {
    const totalDebit = lines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = lines.reduce((s, l) => s + l.credit, 0);
    return Math.abs(totalDebit - totalCredit) < 0.001;
  }, "Debit and credit must balance"),
});

export const invoiceSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  customerEmail: z.string().email().optional().or(z.literal("")),
  customerAddress: z.string().optional().or(z.literal("")),
  date: z.string().min(1, "Date is required"),
  dueDate: z.string().optional().or(z.literal("")),
  status: z.string().default("DRAFT"),
  taxRate: z.number().nonnegative().default(0),
  notes: z.string().optional().or(z.literal("")),
  lines: z.array(z.object({
    description: z.string().min(1, "Description is required"),
    quantity: z.number().positive().default(1),
    unitPrice: z.number().nonnegative().default(0),
  })).min(1, "At least one line item required"),
});

export const paymentSchema = z.object({
  invoiceId: z.string().optional().or(z.literal("")),
  amount: z.number().positive("Amount must be positive"),
  method: z.string().default("BANK_TRANSFER"),
  reference: z.string().optional().or(z.literal("")),
  date: z.string().min(1, "Date is required"),
  notes: z.string().optional().or(z.literal("")),
});

export const posOrderSchema = z.object({
  sessionId: z.string().min(1, "Session is required"),
  customerName: z.string().optional().or(z.literal("")),
  customerEmail: z.string().email().optional().or(z.literal("")),
  taxRate: z.number().nonnegative().default(0),
  discount: z.number().nonnegative().default(0),
  method: z.string().default("CASH"),
  items: z.array(z.object({
    name: z.string().min(1, "Item name is required"),
    quantity: z.number().positive().default(1),
    unitPrice: z.number().nonnegative().default(0),
    productId: z.string().optional().or(z.literal("")),
  })).min(1, "At least one item required"),
});

export const aiTaskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  prompt: z.string().min(1, "Prompt is required"),
  model: z.string().min(1, "Model is required"),
  schedule: z.string().optional(),
  isRecurring: z.boolean().default(false),
  module: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type LeadInput = z.infer<typeof leadSchema>;
export type PipelineInput = z.infer<typeof pipelineSchema>;
export type DealInput = z.infer<typeof dealSchema>;
export type ActivityInput = z.infer<typeof activitySchema>;
export type NoteInput = z.infer<typeof noteSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type SupplierInput = z.infer<typeof supplierSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type StockMovementInput = z.infer<typeof stockMovementSchema>;
export type DepartmentInput = z.infer<typeof departmentSchema>;
export type EmployeeInput = z.infer<typeof employeeSchema>;
export type AttendanceInput = z.infer<typeof attendanceSchema>;
export type LeaveTypeInput = z.infer<typeof leaveTypeSchema>;
export type LeaveInput = z.infer<typeof leaveSchema>;
export type ChartAccountInput = z.infer<typeof chartAccountSchema>;
export type JournalEntryInput = z.infer<typeof journalEntrySchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type PosOrderInput = z.infer<typeof posOrderSchema>;
export type AiTaskInput = z.infer<typeof aiTaskSchema>;
