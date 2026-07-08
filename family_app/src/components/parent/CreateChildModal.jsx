import { useState } from 'react'
import { X } from 'lucide-react'
import useAuthStore, { AVATAR_COLORS } from '../../stores/authStore'
import Button from '../ui/Button'
import Input from '../ui/Input'

// Auto-suggest a login code from the child's name (uppercase, letters only, max 6)
const suggestCode = (name) =>
  name.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6) || ''

export default function CreateChildModal({ onClose }) {
  const { createChildAccount } = useAuthStore()

  const [form, setForm] = useState({
    name:        '',
    loginCode:   '',
    avatarColor: AVATAR_COLORS[2], // green default for kids
    pin:         '',
    confirmPin:  '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const update = (key, value) => {
    setForm(prev => {
      const next = { ...prev, [key]: value }
      // Auto-update code when name changes (only if code hasn't been manually edited)
      if (key === 'name' && prev.loginCode === suggestCode(prev.name)) {
        next.loginCode = suggestCode(value)
      }
      return next
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim())                { setError('Enter the child\'s name');         return }
    if (!form.loginCode.trim())           { setError('Enter a login code');               return }
    if (!/^[A-Z0-9]{1,8}$/i.test(form.loginCode)) {
      setError('Code must be letters/numbers only, max 8 characters')
      return
    }
    if (form.pin.length !== 4 || !/^\d{4}$/.test(form.pin)) {
      setError('PIN must be exactly 4 digits')
      return
    }
    if (form.pin !== form.confirmPin)     { setError('PINs do not match');                return }

    setLoading(true)
    const { success, error: err } = await createChildAccount({
      name:        form.name.trim(),
      loginCode:   form.loginCode.trim(),
      avatarColor: form.avatarColor,
      pin:         form.pin,
    })
    setLoading(false)

    if (!success) {
      setError(err ?? 'Could not create account. The code may already be taken.')
      return
    }

    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-5 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Add a Child</h2>
            <p className="text-xs text-gray-400 mt-0.5">They'll use a code + PIN to sign in</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>

          <Input
            label="Child's name"
            placeholder="e.g. Ali"
            value={form.name}
            onChange={e => update('name', e.target.value)}
            autoFocus
          />

          {/* Login code */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              Login code <span className="text-gray-400 font-normal">(they'll type this to sign in)</span>
            </label>
            <input
              className="w-full h-12 px-4 rounded-2xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none text-xl font-bold text-gray-900 uppercase tracking-widest text-center transition-colors"
              placeholder="e.g. ALI"
              value={form.loginCode}
              onChange={e => update('loginCode', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              maxLength={8}
              autoComplete="off"
            />
          </div>

          {/* Avatar colour */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Avatar colour</p>
            <div className="flex gap-2.5 flex-wrap">
              {AVATAR_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => update('avatarColor', color)}
                  style={{ backgroundColor: color }}
                  className={[
                    'w-10 h-10 rounded-full transition-all duration-150',
                    form.avatarColor === color
                      ? 'scale-110 ring-4 ring-offset-2 ring-indigo-400'
                      : 'opacity-60 hover:opacity-100 hover:scale-105',
                  ].join(' ')}
                />
              ))}
            </div>
          </div>

          {/* PIN */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">PIN (4 digits)</label>
              <input
                className="w-full h-12 px-3 rounded-2xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none text-2xl font-bold text-gray-900 tracking-[0.4em] text-center transition-colors"
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={form.pin}
                onChange={e => update('pin', e.target.value.replace(/\D/g, '').slice(0, 4))}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">Confirm PIN</label>
              <input
                className="w-full h-12 px-3 rounded-2xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none text-2xl font-bold text-gray-900 tracking-[0.4em] text-center transition-colors"
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={form.confirmPin}
                onChange={e => update('confirmPin', e.target.value.replace(/\D/g, '').slice(0, 4))}
                autoComplete="new-password"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
          )}

          <Button type="submit" fullWidth size="lg" loading={loading}>
            Create Child Account
          </Button>
        </form>
      </div>
    </div>
  )
}
