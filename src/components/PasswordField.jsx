import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import './PasswordField.css'

function PasswordField({
  label,
  name,
  value,
  onChange,
  autoComplete,
  required = false,
  minLength,
  placeholder,
  className = '',
  inputClassName = '',
}) {
  const [visible, setVisible] = useState(false)

  return (
    <label className={`password-field ${className}`.trim()}>
      <span>{label}</span>
      <span className="password-input-wrap">
        <input
          className={inputClassName}
          type={visible ? 'text' : 'password'}
          name={name}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
        <button
          className="password-visibility-toggle"
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  )
}

export default PasswordField
