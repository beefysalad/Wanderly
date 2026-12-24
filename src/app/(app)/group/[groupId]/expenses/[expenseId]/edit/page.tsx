import { ExpenseFormPage } from "@/src/app/components/shared/ExpenseForm/ExpenseFormPage";

export default async function EditExpensePage({ params }: { params: Promise<{ groupId: string; expenseId: string }> }) {
  const { groupId, expenseId } = await params;
  return <ExpenseFormPage groupId={groupId} expenseId={expenseId} />;
}
