"use client";

import { useMemo, useState, type FormEvent } from "react";
import { cn } from "@/src/lib/utils";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import type { Expense, Group, Trip } from "@/src/shared/types";
import { Btn } from "../Kit/Button";
import { FormDock } from "../Kit/Field";
import { tripMemberEmails } from "../tripPeople";
import { sortActivities } from "./activityOptions";
import { DetailsStep } from "./components/DetailsStep";
import { PaymentStep } from "./components/PaymentStep";
import { SplitStep } from "./components/SplitStep";
import { EXPENSE_STEPS, useExpenseForm } from "./useExpenseForm";

interface ExpenseFormProps {
  trip: Trip;
  group: Group;
  onSuccess: () => void;
  /** The expense being edited; leave out to add one. */
  expense?: Expense;
}

/** Add or edit an expense in three steps: details, split, payment. */
const ExpenseForm = ({ trip, group, onSuccess, expense }: ExpenseFormProps) => {
  const { user } = useCurrentUser();
  const userEmail = user?.email ?? "";
  const members = useMemo(() => group.memberEmails ?? [], [group.memberEmails]);
  const [paidByGuest, setPaidByGuest] = useState(!!expense && !members.includes(expense.paidBy));
  const sortedActivities = useMemo(() => sortActivities(trip.activities ?? []), [trip.activities]);
  // Read once: someone answering while the form is open shouldn't change who was picked.
  const [tripMembers] = useState(() => tripMemberEmails(trip, group));
  const { form, currentStep, direction, isSaving, handleNext, handleBack, onSubmit, toggleMember, toggleSelectAll } =
    useExpenseForm({
      tripId: trip.id,
      groupId: group.id,
      members,
      tripMembers,
      userEmail,
      initialData: expense,
      onSuccess,
    });

  const getDisplayName = (person: string) =>
    person === userEmail ? "You" : group.memberNames?.[person] || person.split("@")[0];
  const payer = form.watch("paidBy");
  const isLast = currentStep === EXPENSE_STEPS.length;

  const changePaidByGuest = (guest: boolean) => {
    setPaidByGuest(guest);
    form.setValue("paidBy", guest ? "" : members.includes(userEmail) ? userEmail : members[0] || "");
  };

  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (isLast) {
      await form.handleSubmit(onSubmit)();
    } else {
      await handleNext();
      toTop();
    }
  };

  return (
    <>
      <ol className='steps'>
        {EXPENSE_STEPS.map((label, index) => (
          <li
            key={label}
            className={cn(index + 1 < currentStep && "was", index + 1 === currentStep && "is")}
            aria-current={index + 1 === currentStep ? "step" : undefined}
          >
            <i />
            {label}
          </li>
        ))}
      </ol>
      <form key={currentStep} onSubmit={submit} noValidate className={cn(direction > 0 && "goR", direction < 0 && "goL")}>
        {currentStep === 1 ? (
          <DetailsStep
            form={form}
            members={members}
            getDisplayName={getDisplayName}
            activities={sortedActivities}
            paidByGuest={paidByGuest}
            onPaidByGuestChange={changePaidByGuest}
          />
        ) : null}
        {currentStep === 2 ? (
          <SplitStep
            form={form}
            members={members}
            getDisplayName={getDisplayName}
            getImageUrl={(person) => group.memberMetadata?.[person]?.imageUrl}
            toggleMember={toggleMember}
            toggleSelectAll={toggleSelectAll}
          />
        ) : null}
        {currentStep === 3 ? (
          <PaymentStep form={form} payer={payer === userEmail ? "you" : getDisplayName(payer).split(" ")[0]} />
        ) : null}
        <FormDock>
          {currentStep > 1 ? (
            <Btn
              tone='line'
              onClick={() => {
                handleBack();
                toTop();
              }}
            >
              Back
            </Btn>
          ) : null}
          <Btn type='submit' disabled={isSaving}>
            {isSaving ? "Saving…" : !isLast ? "Continue" : expense ? "Save changes" : "Save expense"}
          </Btn>
        </FormDock>
      </form>
    </>
  );
};

export default ExpenseForm;
