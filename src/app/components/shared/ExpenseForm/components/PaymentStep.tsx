import type { UseFormReturn } from "react-hook-form";
import { PAYMENT_METHODS } from "../../../pages/ExpenseDetail/expenseDetailView";
import { ChipField } from "../../Kit/ChipField";
import { Field } from "../../Kit/Field";
import type { TExpenseSchema } from "../expenseSchema";
import { QrField } from "./QrField";

type Method = Exclude<TExpenseSchema["paymentMethod"], "">;

const METHODS = (Object.keys(PAYMENT_METHODS) as Method[]).map((value) => ({ value, ...PAYMENT_METHODS[value] }));

interface PaymentStepProps {
  form: UseFormReturn<TExpenseSchema>;
  /** "you", or the payer's first name. */
  payer: string;
}

/** Step 3: how people can pay the payer back. All of it is optional. */
export function PaymentStep({ form, payer }: PaymentStepProps) {
  const method = form.watch("paymentMethod");

  return (
    <>
      <ChipField
        label={`How should people pay ${payer}?`}
        options={METHODS}
        value={method || null}
        // Tapping the chosen one again clears it.
        onChange={(chosen) =>
          form.setValue("paymentMethod", chosen === method ? "" : chosen, { shouldValidate: true })
        }
      />
      {method === "" ? <p className='note'>You can skip this and add it later.</p> : null}
      {method === "cash" ? (
        <p className='note'>Cash needs no details. People hand it over and mark it paid.</p>
      ) : null}
      {method && method !== "cash" ? (
        <>
          {method === "bank" ? (
            <Field label='Bank' index={1} placeholder='e.g. BDO, BPI' {...form.register("bankName")} />
          ) : null}
          <Field label='Account name' index={1} placeholder='Name on the account' {...form.register("accountName")} />
          <Field
            label='Account number'
            index={2}
            placeholder='Number to pay to'
            error={form.formState.errors.accountNumber?.message}
            {...form.register("accountNumber")}
          />
          <QrField form={form} />
        </>
      ) : null}
    </>
  );
}
