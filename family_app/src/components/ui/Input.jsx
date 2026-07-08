export default function Input({
  label,
  error,
  className = '',
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-gray-700">{label}</label>
      )}
      <input
        className={[
          'h-12 px-4 rounded-2xl border-2 text-base text-gray-900 bg-white',
          'placeholder:text-gray-400 transition-colors duration-150 focus:outline-none',
          error
            ? 'border-red-400 focus:border-red-500'
            : 'border-gray-200 focus:border-indigo-500',
          className,
        ].join(' ')}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500 pl-1">{error}</p>
      )}
    </div>
  )
}
