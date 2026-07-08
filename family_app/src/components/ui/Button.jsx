import { Loader2 } from 'lucide-react'

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center font-semibold rounded-2xl transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 select-none'

  const variants = {
    primary:   'bg-indigo-500 hover:bg-indigo-600 text-white focus-visible:ring-indigo-300',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-800 focus-visible:ring-gray-300',
    danger:    'bg-red-500 hover:bg-red-600 text-white focus-visible:ring-red-300',
    ghost:     'bg-transparent hover:bg-gray-100 text-gray-600 focus-visible:ring-gray-300',
  }

  const sizes = {
    sm: 'h-10 px-4 text-sm  gap-1.5',
    md: 'h-12 px-6 text-base gap-2',
    lg: 'h-14 px-8 text-lg  gap-2',
  }

  return (
    <button
      disabled={disabled || loading}
      className={[
        base,
        variants[variant],
        sizes[size],
        fullWidth ? 'w-full' : '',
        disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        className,
      ].join(' ')}
      {...props}
    >
      {loading && (
        <Loader2 className="animate-spin shrink-0" size={size === 'sm' ? 14 : 18} />
      )}
      {children}
    </button>
  )
}
