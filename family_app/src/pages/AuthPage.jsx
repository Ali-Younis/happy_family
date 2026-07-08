import { useState } from 'react'
import { Users, User, MailCheck, Hash, Lock } from 'lucide-react'
import useAuthStore, { AVATAR_COLORS } from '../stores/authStore'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

// ── Who-are-you picker ───────────────────────────────────────────────────────
function WhoSelector({ onSelect }) {
  return (
    <div className="w-full max-w-sm space-y-4">
      <p className="text-center text-sm font-semibold text-gray-500 uppercase tracking-wider">
        Who's signing in?
      </p>
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => onSelect('parent')}
          className="flex flex-col items-center gap-3 p-6 bg-white rounded-3xl shadow-xl shadow-gray-100/80 border-2 border-transparent hover:border-indigo-300 active:scale-95 transition-all duration-150"
        >
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Users size={32} className="text-indigo-600" />
          </div>
          <div className="text-center">
            <p className="font-bold text-gray-800">Parent</p>
            <p className="text-xs text-gray-400 mt-0.5">Email + password</p>
          </div>
        </button>

        <button
          onClick={() => onSelect('child')}
          className="flex flex-col items-center gap-3 p-6 bg-white rounded-3xl shadow-xl shadow-gray-100/80 border-2 border-transparent hover:border-purple-300 active:scale-95 transition-all duration-150"
        >
          <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center">
            <User size={32} className="text-purple-600" />
          </div>
          <div className="text-center">
            <p className="font-bold text-gray-800">I'm a Kid</p>
            <p className="text-xs text-gray-400 mt-0.5">Code + PIN</p>
          </div>
        </button>
      </div>
    </div>
  )
}

// ── Kid login form ───────────────────────────────────────────────────────────
function KidLogin({ onBack }) {
  const { signInWithCode, loading, error, clearError } = useAuthStore()
  const [code, setCode] = useState('')
  const [pin,  setPin]  = useState('')
  const [err,  setErr]  = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    setErr('')
    if (!code.trim()) { setErr('Enter your code');    return }
    if (pin.length < 4) { setErr('PIN must be 4 digits'); return }
    await signInWithCode({ loginCode: code, pin })
  }

  return (
    <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl shadow-gray-100/80 p-6 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-purple-100 rounded-2xl flex items-center justify-center">
          <User size={22} className="text-purple-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Kid Sign-In</h2>
          <p className="text-xs text-gray-400">Ask a parent for your code & PIN</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Code input */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Hash size={14} className="text-gray-400" />
            Your code
          </label>
          <input
            className="w-full h-14 px-4 rounded-2xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none text-2xl font-bold text-gray-900 uppercase tracking-widest text-center transition-colors"
            placeholder="e.g. ALI"
            value={code}
            onChange={e => { setCode(e.target.value.toUpperCase()); setErr(''); clearError() }}
            autoCapitalize="characters"
            autoComplete="off"
            autoFocus
          />
        </div>

        {/* PIN input */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Lock size={14} className="text-gray-400" />
            Your PIN
          </label>
          <input
            className="w-full h-14 px-4 rounded-2xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none text-2xl font-bold text-gray-900 tracking-[0.5em] text-center transition-colors"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            value={pin}
            onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setErr(''); clearError() }}
            autoComplete="current-password"
          />
        </div>

        {(err || error) && (
          <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-sm text-red-600">
            {err || error}
          </div>
        )}

        <Button type="submit" fullWidth size="lg" loading={loading}
          className="bg-purple-500 hover:bg-purple-600 focus-visible:ring-purple-300">
          Sign In
        </Button>
      </form>

      <button onClick={onBack} className="w-full text-sm text-gray-400 hover:text-gray-600 text-center">
        ← Not a kid? Go back
      </button>
    </div>
  )
}

// ── Parent login / signup form ───────────────────────────────────────────────
function ParentAuth({ onBack }) {
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({
    email: '', password: '', name: '',
    avatarColor: AVATAR_COLORS[0],
  })
  const [fieldErrors, setFieldErrors] = useState({})

  const {
    signIn, signUp, loading, error, clearError,
    needsEmailConfirmation, clearEmailConfirmation,
  } = useAuthStore()

  const update = (key, value) => {
    setForm(p => ({ ...p, [key]: value }))
    setFieldErrors(p => ({ ...p, [key]: '' }))
    clearError()
  }

  const switchMode = (m) => { setMode(m); setFieldErrors({}); clearError(); clearEmailConfirmation() }

  if (needsEmailConfirmation) {
    return (
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8 flex flex-col items-center gap-5 text-center">
        <div className="w-20 h-20 bg-green-50 rounded-3xl flex items-center justify-center">
          <MailCheck size={40} className="text-green-500" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Check your inbox!</h2>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            Confirmation sent to <strong className="text-gray-700">{form.email}</strong>.
            <br />Click the link, then come back to sign in.
          </p>
        </div>
        <Button variant="secondary" fullWidth
          onClick={() => { clearEmailConfirmation(); switchMode('signin') }}>
          Back to Sign In
        </Button>
      </div>
    )
  }

  const validate = () => {
    const errs = {}
    if (!form.email.trim())       errs.email    = 'Email is required'
    if (form.password.length < 6) errs.password = 'At least 6 characters'
    if (mode === 'signup' && !form.name.trim()) errs.name = 'Name is required'
    setFieldErrors(errs)
    return !Object.keys(errs).length
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    if (mode === 'signin') {
      await signIn({ email: form.email, password: form.password })
    } else {
      await signUp({
        email: form.email, password: form.password,
        name: form.name.trim(), role: 'parent',
        avatarColor: form.avatarColor,
      })
    }
  }

  return (
    <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl shadow-gray-100/80 p-6 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-indigo-100 rounded-2xl flex items-center justify-center">
          <Users size={22} className="text-indigo-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Parent Sign-In</h2>
        </div>
      </div>

      {/* Mode toggle */}
      <div className="flex bg-gray-100 rounded-2xl p-1 gap-1">
        {[['signin', 'Sign In'], ['signup', 'Create Account']].map(([m, label]) => (
          <button key={m} type="button" onClick={() => switchMode(m)}
            className={['flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200',
              mode === m ? 'bg-white text-indigo-600 shadow' : 'text-gray-400 hover:text-gray-600',
            ].join(' ')}>
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {mode === 'signup' && (
          <>
            <Input label="Your name" placeholder="e.g. Mama or Baba"
              value={form.name} onChange={e => update('name', e.target.value)}
              error={fieldErrors.name} autoComplete="name" autoFocus />
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Pick your colour</p>
              <div className="flex gap-2.5 flex-wrap">
                {AVATAR_COLORS.map(color => (
                  <button key={color} type="button" onClick={() => update('avatarColor', color)}
                    style={{ backgroundColor: color }}
                    className={['w-9 h-9 rounded-full transition-all duration-150',
                      form.avatarColor === color ? 'scale-110 ring-4 ring-offset-2 ring-indigo-400' : 'opacity-70 hover:opacity-100 hover:scale-105',
                    ].join(' ')} />
                ))}
              </div>
            </div>
          </>
        )}

        <Input label="Email" type="email" placeholder="you@example.com"
          value={form.email} onChange={e => update('email', e.target.value)}
          error={fieldErrors.email} autoComplete="email" autoFocus={mode === 'signin'} />

        <Input label="Password" type="password" placeholder="••••••••"
          value={form.password} onChange={e => update('password', e.target.value)}
          error={fieldErrors.password}
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} />

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <Button type="submit" fullWidth size="lg" loading={loading}>
          {mode === 'signin' ? 'Sign In' : 'Create Account'}
        </Button>
      </form>

      <button onClick={onBack} className="w-full text-sm text-gray-400 hover:text-gray-600 text-center">
        ← Not a parent? Go back
      </button>
    </div>
  )
}

// ── Root auth page ───────────────────────────────────────────────────────────
export default function AuthPage() {
  const [who, setWho] = useState(null) // null | 'parent' | 'child'

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <div className="mb-8 text-center">
        <div className="w-16 h-16 bg-indigo-500 rounded-3xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-200">
          <Users className="text-white" size={32} />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Family Hub</h1>
        <p className="text-gray-400 mt-1 text-sm">Stay together, stay on track</p>
      </div>

      {!who && <WhoSelector onSelect={setWho} />}
      {who === 'parent' && <ParentAuth onBack={() => setWho(null)} />}
      {who === 'child'  && <KidLogin   onBack={() => setWho(null)} />}

      <p className="mt-6 text-xs text-gray-400 text-center max-w-xs">
        Private family use only.
      </p>
    </div>
  )
}

