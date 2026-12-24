import { Check } from "lucide-react";
import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { formatPesoTidy } from "@/src/lib/utils/money";
import { AnimatedNumber } from "../../Kit/AnimatedNumber";
import { Btn } from "../../Kit/Button";
import { cssVars } from "../../Kit/cssVars";
import { Field, FieldError } from "../../Kit/Field";
import { UserAvatar } from "../../UserAvatar";
import type { TExpenseSchema } from "../expenseSchema";
import { previewShares } from "../splitPreview";

interface SplitStepProps {
  form: UseFormReturn<TExpenseSchema>;
  members: string[];
  getDisplayName: (email: string) => string;
  getImageUrl: (email: string) => string | undefined;
  toggleMember: (member: string) => void;
  toggleSelectAll: () => void;
}

/** Step 2: tap who is in on it; what each person pays follows. Guests can be added by name. */
export function SplitStep({
  form,
  members,
  getDisplayName,
  getImageUrl,
  toggleMember,
  toggleSelectAll,
}: SplitStepProps) {
  const [guestName, setGuestName] = useState("");
  const splitWith = form.watch("splitWith");
  const shares = previewShares(form.watch("amount"), splitWith, form.watch("paidBy"));
  const lowest = shares.length ? Math.min(...shares) : 0;
  const highest = shares.length ? Math.max(...shares) : 0;
  const people = [...members, ...splitWith.filter((member) => !members.includes(member))];

  const addGuest = () => {
    const name = guestName.trim();
    if (!name) return;
    if (!splitWith.includes(name)) toggleMember(name);
    setGuestName("");
  };

  return (
    <>
      <div className='each'>
        <span>Each person pays</span>
        <b>
          <AnimatedNumber id='expense-form:each' value={lowest} format={formatPesoTidy} />
        </b>
        <small>
          {formatPesoTidy(Number(form.watch("amount")) || 0)} split {splitWith.length}{" "}
          {splitWith.length === 1 ? "way" : "ways"}
          {/* An amount that doesn't divide evenly leaves a few people a centavo more. */}
          {highest > lowest ? `, some pay ${formatPesoTidy(highest)}` : ""}
        </small>
      </div>
      <fieldset className='fl'>
        <legend>Who&apos;s in on this?</legend>
        <div className='inon'>
          {people.map((person, index) => (
            <button
              key={person}
              type='button'
              aria-pressed={splitWith.includes(person)}
              style={cssVars({ i: index })}
              onClick={() => toggleMember(person)}
            >
              <UserAvatar name={getDisplayName(person)} colorKey={person} imageUrl={getImageUrl(person)} />
              <span>{getDisplayName(person)}</span>
              <Check className='ic' />
            </button>
          ))}
        </div>
        <button type='button' className='lnk' onClick={toggleSelectAll}>
          {splitWith.length === members.length ? "Deselect everyone" : "Select everyone"}
        </button>
        <FieldError message={form.formState.errors.splitWith?.message} />
      </fieldset>
      <div className='addguest'>
        <Field
          label='Add a guest'
          placeholder='Someone without an account'
          maxLength={30}
          value={guestName}
          onChange={(event) => setGuestName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            addGuest();
          }}
        />
        <Btn tone='line' onClick={addGuest}>
          Add
        </Btn>
      </div>
    </>
  );
}
