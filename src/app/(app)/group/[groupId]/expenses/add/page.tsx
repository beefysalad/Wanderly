import { ExpenseFormPage } from "@/src/app/components/shared/ExpenseForm/ExpenseFormPage";

export default async function AddExpensePage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  return <ExpenseFormPage groupId={groupId} />;
}
