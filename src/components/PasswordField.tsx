import { useState } from 'react'

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: 'current-password' | 'new-password'
  minLength?: number
  placeholder?: string
  required?: boolean
}

export default function PasswordField({ id, label, value, onChange, autoComplete, minLength = 8, placeholder = 'Minimal 8 karakter', required = true }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <label htmlFor={id} className="block text-xs text-ivory/75">
      {label}
      <span className="relative mt-1 block">
        <input
          id={id}
          required={required}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={event => onChange(event.target.value)}
          minLength={minLength}
          autoComplete={autoComplete}
          className="block w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 pr-14 text-sm text-ivory outline-none focus:border-emerald-400/60"
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => setVisible(current => !current)}
          aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex items-center gap-1 rounded-r-lg px-3 text-[10px] text-emerald-200 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300"
        >
          {visible ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"/><path d="M9.9 5.2A10.9 10.9 0 0112 5c5.2 0 8.7 4.3 9.8 6.4a1.2 1.2 0 010 1.2 14 14 0 01-3.2 3.8M6.2 6.2a14.8 14.8 0 00-4 5.2 1.2 1.2 0 000 1.2C3.3 14.7 6.8 19 12 19a10 10 0 004.1-.9"/></svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2.2 12s3.5-7 9.8-7 9.8 7 9.8 7-3.5 7-9.8 7-9.8-7-9.8-7z"/><circle cx="12" cy="12" r="3"/></svg>
          )}
          <span>{visible ? 'Sembunyikan' : 'Lihat'}</span>
        </button>
      </span>
    </label>
  )
}
