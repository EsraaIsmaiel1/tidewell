'use client';

import { Loader2 } from 'lucide-react';
import { useActionState } from 'react';

import FormAlert from './FormAlert';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { changePassword, updateAddress, type ProfileFormState } from '@/lib/actions/user.actions';

type FieldProps = {
  name: string;
  label: string;
  state: ProfileFormState;
} & React.ComponentProps<'input'>;

// Label, input and its error, wired so screen readers read the error with the field.
const Field = ({ name, label, state, ...inputProps }: FieldProps) => {
  const invalid = state.field === name;
  return (
    <div className="form-item w-full">
      <Label htmlFor={name} className="form-label">
        {label}
      </Label>
      <Input
        id={name}
        name={name}
        className="input-class"
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${name}-error` : undefined}
        {...inputProps}
      />
      {invalid && (
        <p id={`${name}-error`} className="form-message">
          {state.error}
        </p>
      )}
    </div>
  );
};

const SubmitButton = ({ pending, label, busy }: { pending: boolean; label: string; busy: string }) => (
  <Button type="submit" disabled={pending} className="form-btn w-fit px-6">
    {pending ? (
      <>
        <Loader2 size={20} className="animate-spin motion-reduce:[animation-duration:6s]" aria-hidden="true" />
        &nbsp; {busy}
      </>
    ) : (
      label
    )}
  </Button>
);

export const AddressForm = ({ user }: { user: User }) => {
  const [state, action, pending] = useActionState(updateAddress, {});
  const values = state.values ?? user;

  return (
    <form action={action} className="flex max-w-[560px] flex-col gap-5" aria-labelledby="address-heading">
      <Field name="address1" label="Street address" state={state} defaultValue={values.address1} autoComplete="address-line1" required />
      <Field name="city" label="City" state={state} defaultValue={values.city} autoComplete="address-level2" required />
      <div className="flex gap-4">
        <Field name="state" label="State" state={state} defaultValue={values.state} autoComplete="address-level1" autoCapitalize="characters" maxLength={2} required />
        <Field name="postalCode" label="ZIP code" state={state} defaultValue={values.postalCode} autoComplete="postal-code" inputMode="numeric" required />
      </div>
      <SubmitButton pending={pending} label="Save address" busy="Saving…" />
      {state.error && !state.field && <FormAlert message={state.error} />}
      {state.notice && <FormAlert message={state.notice} tone="notice" />}
    </form>
  );
};

export const PasswordForm = () => {
  const [state, action, pending] = useActionState(changePassword, {});

  return (
    <form action={action} className="flex max-w-[560px] flex-col gap-5" aria-labelledby="password-heading">
      <Field name="currentPassword" label="Current password" state={state} type="password" autoComplete="current-password" required />
      <Field name="newPassword" label="New password" state={state} type="password" autoComplete="new-password" minLength={8} required />
      <SubmitButton pending={pending} label="Change password" busy="Changing…" />
      {state.error && !state.field && <FormAlert message={state.error} />}
      {state.notice && <FormAlert message={state.notice} tone="notice" />}
    </form>
  );
};
