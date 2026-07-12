/**
 * InputField — Reusable Input with Validation
 * Replaces the manual DOM validation pattern from the vanilla JS pages
 */
import { useState } from 'react';

export default function InputField({
  id,
  type = 'text',
  placeholder,
  autoComplete,
  icon,
  value,
  onChange,
  validate,
  required = false,
}) {
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  function handleBlur() {
    setTouched(true);
    if (validate) {
      const msg = validate(value);
      setError(msg || '');
    }
  }

  /** Trigger validation externally (e.g., on form submit) */
  InputField._validators = InputField._validators || {};
  InputField._validators[id] = () => {
    if (validate) {
      const msg = validate(value);
      setError(msg || '');
      return !msg;
    }
    return true;
  };

  const hasIcon = !!icon;

  return (
    <div className={`input-group${hasIcon ? ' has-icon' : ''}`}>
      {icon}
      <input
        type={type}
        className={`input-field${error && touched ? ' error' : ''}`}
        id={id}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={handleBlur}
      />
      <div
        className={`input-error-text${error && touched ? ' visible' : ''}`}
        id={`${id}-error`}
      >
        {error}
      </div>
    </div>
  );
}

/**
 * Validate all InputField instances by their IDs.
 * Returns true if all pass, false if any fail.
 */
InputField.validateAll = (ids) => {
  let allValid = true;
  ids.forEach((id) => {
    const validator = InputField._validators?.[id];
    if (validator && !validator()) {
      allValid = false;
    }
  });
  return allValid;
};
