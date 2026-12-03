import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Input field autentikasi yang aksesibel dengan label terhubung,
 * kontras WCAG AA, dukungan aria-invalid, serta toggle visibilitas kata sandi.
 */
function AuthField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  required = true,
  minLength,
  icon: Icon,
  hasError = false,
  rightAction = null,
  helperText = null,
  theme = 'light',
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;
  const hintId = helperText ? `${id}-hint` : undefined;
  const isAutoTheme = theme === 'auto';

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 min-h-[24px]">
        <label
          htmlFor={id}
          className={`text-sm font-semibold text-[#0B1424] ${isAutoTheme ? 'dark:text-neutral-100' : ''}`}
        >
          {label}
        </label>
        {rightAction}
      </div>

      <div
        className={`flex items-center gap-2.5 min-h-[44px] px-3.5 bg-[#F4F7FB] ${
          isAutoTheme ? 'dark:bg-neutral-950' : ''
        } border rounded-xl transition-colors ${
          hasError
            ? `border-red-600 ${isAutoTheme ? 'dark:border-red-400' : ''} focus-within:border-red-600 focus-within:ring-2 focus-within:ring-red-500/20`
            : `border-[#8B9BB4] ${isAutoTheme ? 'dark:border-neutral-600' : ''} focus-within:border-[#2A62F4] focus-within:ring-2 focus-within:ring-[#2A62F4]/25`
        }`}
      >
        {Icon && (
          <Icon
            className={`w-4 h-4 text-slate-600 ${isAutoTheme ? 'dark:text-neutral-400' : ''} shrink-0`}
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          name={name}
          type={inputType}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          aria-invalid={hasError || undefined}
          aria-describedby={hintId}
          className={`w-full min-w-0 bg-transparent border-none outline-none py-2 text-base sm:text-sm text-[#0B1424] placeholder:text-slate-600 ${
            isAutoTheme ? 'dark:text-neutral-100 dark:placeholder:text-neutral-400' : ''
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            aria-pressed={showPassword}
            className={`min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-[#0B1424] ${
              isAutoTheme ? 'dark:text-neutral-300 dark:hover:text-white' : ''
            } transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]`}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {helperText && (
        <p id={hintId} className={`text-xs text-slate-600 ${isAutoTheme ? 'dark:text-neutral-400' : ''} m-0`}>
          {helperText}
        </p>
      )}
    </div>
  );
}

AuthField.propTypes = {
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  type: PropTypes.string,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  autoComplete: PropTypes.string,
  required: PropTypes.bool,
  minLength: PropTypes.number,
  icon: PropTypes.elementType,
  hasError: PropTypes.bool,
  rightAction: PropTypes.node,
  helperText: PropTypes.string,
  theme: PropTypes.oneOf(['light', 'auto']),
};

export default AuthField;
