import type { TExpenseSchema } from "./expenseSchema";

/** What the form sends when an expense is created or edited. */
export function expensePayload(values: TExpenseSchema) {
  return {
    paidBy: values.paidBy,
    amount: Number(values.amount),
    description: values.description,
    date: new Date(values.date).toISOString(),
    category: values.category || undefined,
    paymentMethod: values.paymentMethod || undefined,
    accountNumber: values.accountNumber || undefined,
    bankName: values.bankName || undefined,
    accountName: values.accountName || undefined,
    // Empty when it was removed. Left out, the API would keep the old one.
    qrImage: values.qrImage,
    splitWith: values.splitWith,
    activityId: values.activityId || undefined,
  };
}
