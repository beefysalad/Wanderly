import Link from "next/link";
import { BottomSheet } from "../../../shared/Kit/BottomSheet";
import { Btn } from "../../../shared/Kit/Button";
import { AmountField, Field } from "../../../shared/Kit/Field";
import { useQuickExpense } from "./useQuickExpense";

interface QuickExpenseSheetProps {
  open: boolean;
  onClose: () => void;
  tripId: string;
  groupId: string;
  /** Your email. */
  paidBy: string;
  splitWith: string[];
  /** The full form. */
  moreHref: string;
}

/** Adds what you just paid for without going through the whole form. */
export function QuickExpenseSheet({ open, onClose, moreHref, ...expense }: QuickExpenseSheetProps) {
  const { register, save, errors, isSaving } = useQuickExpense({ ...expense, onSaved: onClose });
  const people = expense.splitWith.length;

  return (
    <BottomSheet open={open} onClose={onClose} label='Add an expense' busy={isSaving}>
      <h2>What did you pay for?</h2>
      <p className='lead'>
        {people === 1 ? "For one person, dated today." : `Split evenly between ${people} people, dated today.`}
      </p>
      <form className='quick' onSubmit={save} noValidate>
        <AmountField label='Amount' error={errors.amount?.message} {...register("amount")} />
        <Field label='What for' placeholder='Lunch' error={errors.description?.message} {...register("description")} />
        <Btn type='submit' disabled={isSaving}>
          {isSaving ? "Saving…" : "Add expense"}
        </Btn>
      </form>
      <Link className='lnk' href={moreHref}>
        More options
      </Link>
    </BottomSheet>
  );
}
