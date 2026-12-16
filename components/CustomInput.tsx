import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';
import { Control, FieldPath } from 'react-hook-form';
import { z } from 'zod';
import { authFormSchema, type AuthFormType } from '@/lib/utils';

const formSchema = authFormSchema('sign-up');
type FieldName = FieldPath<z.infer<typeof formSchema>>;

interface CustomInput {
  control: Control<z.infer<typeof formSchema>>;
  name: FieldName;
  label: string;
  placeholder: string;
  formType: AuthFormType;
}

// Lets browsers and password managers autofill each field (WCAG 1.3.5).
const fieldAttributes: Record<FieldName, React.InputHTMLAttributes<HTMLInputElement>> = {
  firstName: { autoComplete: 'given-name' },
  lastName: { autoComplete: 'family-name' },
  address1: { autoComplete: 'address-line1' },
  city: { autoComplete: 'address-level2' },
  state: { autoComplete: 'address-level1', autoCapitalize: 'characters' },
  postalCode: { autoComplete: 'postal-code', inputMode: 'numeric' },
  dateOfBirth: { autoComplete: 'bday', inputMode: 'numeric' },
  ssn: { autoComplete: 'off', inputMode: 'numeric' },
  email: { type: 'email', autoComplete: 'username', spellCheck: false },
  password: {},
};

const CustomInput = ({ control, name, label, placeholder, formType }: CustomInput) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = name === 'password';

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        // FormItem gives each field its own id; without it every label and input share "undefined-form-item".
        // Its default "grid gap-2" is replaced here so the layout matches .form-item.
        <FormItem className="form-item flex flex-col gap-1.5">
          <FormLabel className="form-label">{label}</FormLabel>
          <div className="flex w-full flex-col">
            <div className="relative">
              <FormControl>
                <Input
                  placeholder={placeholder}
                  className="input-class pr-10"
                  type={isPassword && !showPassword ? 'password' : 'text'}
                  autoComplete={
                    isPassword ? (formType === 'sign-in' ? 'current-password' : 'new-password') : undefined
                  }
                  {...fieldAttributes[name]}
                  {...field}
                />
              </FormControl>
              {isPassword && (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-gray-600 hover:text-gray-900"
                >
                  {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                </button>
              )}
            </div>
            <FormMessage className="form-message mt-2" />
          </div>
        </FormItem>
      )}
    />
  );
};

export default CustomInput;
