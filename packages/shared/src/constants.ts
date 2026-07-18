export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
] as const;

export const DEAL_STATUSES = [
  "OPEN",
  "WON",
  "LOST",
  "ABANDONED",
] as const;

export const ACTIVITY_TYPES = [
  "CALL",
  "EMAIL",
  "MEETING",
  "TASK",
  "NOTE",
  "DEMO",
  "FOLLOW_UP",
] as const;

export const FREE_AI_MODELS = [
  { id: "gpt-3.5-turbo", name: "GPT-3.5 Turbo", provider: "openai", free: true },
  { id: "claude-3-haiku", name: "Claude 3 Haiku", provider: "anthropic", free: true },
  { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash", provider: "google", free: true },
  { id: "llama-3-8b", name: "Llama 3 8B", provider: "groq", free: true },
  { id: "mistral-7b", name: "Mistral 7B", provider: "mistral", free: true },
  { id: "deepseek-coder", name: "DeepSeek Coder", provider: "deepseek", free: true },
  { id: "cohere-command-light", name: "Cohere Command Light", provider: "cohere", free: true },
] as const;

export const PAID_AI_MODELS = [
  { id: "gpt-4o", name: "GPT-4o", provider: "openai", paid: true },
  { id: "gpt-4-turbo", name: "GPT-4 Turbo", provider: "openai", paid: true },
  { id: "claude-3-opus", name: "Claude 3 Opus", provider: "anthropic", paid: true },
  { id: "claude-3-sonnet", name: "Claude 3.5 Sonnet", provider: "anthropic", paid: true },
  { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro", provider: "google", paid: true },
  { id: "llama-3-70b", name: "Llama 3 70B", provider: "groq", paid: true },
  { id: "mistral-large", name: "Mistral Large", provider: "mistral", paid: true },
  { id: "cohere-command-r-plus", name: "Cohere Command R+", provider: "cohere", paid: true },
] as const;

export const STOCK_MOVEMENT_TYPES = [
  "INBOUND",
  "OUTBOUND",
  "ADJUSTMENT",
  "TRANSFER",
  "RETURN",
] as const;

export const ATTENDANCE_STATUSES = [
  "PRESENT", "ABSENT", "LATE", "HALF_DAY", "WFO", "HOLIDAY",
] as const;

export const LEAVE_STATUSES = [
  "PENDING", "APPROVED", "REJECTED", "CANCELLED",
] as const;

export const ACCOUNT_TYPES = [
  "ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE",
] as const;

export const INVOICE_STATUSES = [
  "DRAFT", "SENT", "PAID", "OVERDUE", "CANCELLED", "REFUNDED",
] as const;

export const POS_SESSION_STATUSES = ["OPEN", "CLOSED"] as const;
export const POS_PAYMENT_METHODS = ["CASH", "CREDIT_CARD", "DEBIT_CARD", "MOBILE_PAYMENT", "OTHER"] as const;

export const PAYMENT_METHODS = [
  "BANK_TRANSFER", "CASH", "CHECK", "CREDIT_CARD", "DEBIT_CARD", "PAYPAL", "STRIPE", "OTHER",
] as const;

export const PRODUCT_UNITS = [
  "pcs", "kg", "g", "lb", "oz", "m", "cm", "L", "ml", "box", "pack", "dozen", "set",
] as const;

export const MODULES = [
  { id: "CRM", name: "CRM", description: "Customer Relationship Management" },
  { id: "HRMS", name: "HRMS", description: "Human Resource Management" },
  { id: "INVENTORY", name: "Inventory", description: "Inventory Management" },
  { id: "ACCOUNTING", name: "Accounting", description: "Financial Accounting" },
  { id: "PAYROLL", name: "Payroll", description: "Payroll Management" },
  { id: "POS", name: "POS", description: "Point of Sale" },
  { id: "PROCUREMENT", name: "Procurement", description: "Procurement Management" },
  { id: "SUPPLY_CHAIN", name: "Supply Chain", description: "Supply Chain Management" },
  { id: "MANUFACTURING", name: "Manufacturing", description: "Manufacturing ERP" },
  { id: "WAREHOUSE", name: "Warehouse", description: "Warehouse Management" },
  { id: "LOGISTICS", name: "Logistics", description: "Logistics Management" },
  { id: "FLEET", name: "Fleet", description: "Fleet Management" },
  { id: "CONSTRUCTION", name: "Construction", description: "Construction ERP" },
  { id: "ASSET", name: "Asset", description: "Asset Management" },
  { id: "FIELD_SERVICE", name: "Field Service", description: "Field Service Management" },
  { id: "HELPDESK", name: "Helpdesk", description: "Help Desk" },
  { id: "ITSM", name: "ITSM", description: "IT Service Management" },
  { id: "PROJECT_MANAGEMENT", name: "Projects", description: "Project Management" },
  { id: "DOCUMENT_MANAGEMENT", name: "Documents", description: "Document Management" },
] as const;
