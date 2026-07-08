const SIZES = {
  sm: 'w-8  h-8  text-sm',
  md: 'w-11 h-11 text-base',
  lg: 'w-16 h-16 text-2xl',
  xl: 'w-20 h-20 text-3xl',
}

export default function AvatarBubble({ profile, size = 'md', className = '', onClick }) {
  const name  = profile?.name  ?? '?'
  const color = profile?.avatar_color ?? '#6366f1'
  const initial = name[0]?.toUpperCase() ?? '?'

  const Tag = onClick ? 'button' : 'div'

  return (
    <Tag
      onClick={onClick}
      className={[
        'rounded-full flex items-center justify-center font-bold text-white shrink-0',
        'transition-transform duration-150',
        onClick ? 'active:scale-90 cursor-pointer' : 'cursor-default',
        SIZES[size],
        className,
      ].join(' ')}
      style={{ backgroundColor: color }}
      aria-label={name}
    >
      {initial}
    </Tag>
  )
}
