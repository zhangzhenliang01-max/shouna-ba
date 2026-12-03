export const NOTE_MAX = 200

export function NoteField({
  value,
  onChange,
  rows = 4,
  label = '备注（可选）',
  placeholder = '补充说明',
}: {
  value: string
  onChange: (v: string) => void
  rows?: number
  label?: string
  placeholder?: string
}) {
  const over = value.length >= NOTE_MAX
  return (
    <div className="field">
      <label>{label}</label>
      <textarea
        className={over ? 'over' : ''}
        value={value}
        maxLength={NOTE_MAX}
        rows={rows}
        onChange={(e) => onChange(e.target.value.slice(0, NOTE_MAX))}
        placeholder={placeholder}
      />
      <div className={`counter ${over ? 'over' : ''}`}>
        {value.length}/{NOTE_MAX}
      </div>
    </div>
  )
}
