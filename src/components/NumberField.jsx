export default function NumberField({ value, onChange, prefix, suffix, className = '', ...rest }) {
  return (
    <label
      className={`flex items-center gap-1 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent ${className}`}
    >
      {prefix && <span className="text-muted">{prefix}</span>}
      <input
        type="number" inputMode="decimal" min="0" step="0.01"
        value={value === 0 ? '' : value} placeholder="0"
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full min-w-0 focus-visible:ring-0" {...rest}
      />
      {suffix && <span className="text-muted">{suffix}</span>}
    </label>
  )
}