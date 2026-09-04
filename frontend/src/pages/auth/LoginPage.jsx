import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

export default function LoginPage() {
  const { login, user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to={getHomePath(user)} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')

    if (!email || !password) {
      setError('Veuillez remplir tous les champs.')
      return
    }

    try {
      setLoading(true)

      const user = await login(email, password)

      if (user.roles?.includes('admin')) {
        navigate('/admin')
      } else if (user.roles?.includes('hr')) {
        navigate('/hr')
      } else if (user.roles?.includes('manager')) {
        navigate('/manager')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.email?.[0] ||
        'Email ou mot de passe incorrect.'

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT SIDE */}
        <section className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-linear-to-br from-blue-600 via-indigo-700 to-slate-950" />

          <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-blue-400/30 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">

            {/* Logo */}
            <div>
              <div className="flex items-center gap-3 text-white">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md">
                  <CalendarDays size={23} />
                </div>

                <div>
                  <p className="text-lg font-bold tracking-wide">
                    ENAA
                  </p>
                  <p className="text-xs text-blue-100">
                    Leave Management
                  </p>
                </div>
              </div>
            </div>

            {/* Hero */}
            <div className="max-w-xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white backdrop-blur-md">
                <ShieldCheck size={16} />
                Gestion RH digitalisée
              </div>

              <h1 className="text-5xl font-bold leading-tight text-white xl:text-6xl">
                Gérez vos congés.
                <br />
                <span className="text-blue-200">
                  Simplement.
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-lg leading-8 text-blue-100">
                Une plateforme moderne pour demander,
                suivre et valider vos congés tout en
                garantissant la continuité pédagogique.
              </p>

              {/* Floating cards */}
              <div className="relative mt-10 h-44">

                <div className="absolute left-0 top-0 rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl transition duration-300 hover:-translate-y-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white/15 p-3">
                      <CalendarDays size={22} className="text-white" />
                    </div>

                    <div>
                      <p className="text-xs text-blue-100">
                        Congés disponibles
                      </p>
                      <p className="text-2xl font-bold text-white">
                        22 jours
                      </p>
                    </div>
                  </div>
                </div>

                <div className="absolute left-44 top-20 rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl transition duration-300 hover:-translate-y-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white/15 p-3">
                      <CheckCircle2
                        size={22}
                        className="text-white"
                      />
                    </div>

                    <div>
                      <p className="text-xs text-blue-100">
                        Workflow
                      </p>
                      <p className="font-semibold text-white">
                        100% digital
                      </p>
                    </div>
                  </div>
                </div>

                <div className="absolute right-0 top-2 rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl transition duration-300 hover:-translate-y-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white/15 p-3">
                      <Clock3 size={22} className="text-white" />
                    </div>

                    <div>
                      <p className="text-xs text-blue-100">
                        Validation
                      </p>
                      <p className="font-semibold text-white">
                        Rapide & simple
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <p className="text-sm text-blue-200">
              © 2026 ENAA — Leave Management Platform
            </p>
          </div>
        </section>

        {/* RIGHT SIDE */}
        <section className="flex items-center justify-center bg-white px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">

            {/* Mobile logo */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                <CalendarDays size={23} />
              </div>

              <div>
                <p className="font-bold text-slate-900">
                  ENAA
                </p>
                <p className="text-xs text-slate-500">
                  Leave Management
                </p>
              </div>
            </div>

            <div className="mb-10">
              <p className="mb-3 text-sm font-semibold text-blue-600">
                ESPACE PROFESSIONNEL
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Bienvenue 👋
              </h2>

              <p className="mt-2 text-slate-500">
                Connectez-vous à votre espace ENAA.
              </p>
            </div>

            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-6"
            >

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Adresse email
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="exemple@enaa.ma"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Mot de passe
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2
                      size={20}
                      className="animate-spin"
                    />
                    Connexion...
                  </>
                ) : (
                  <>
                    Se connecter

                    <ArrowRight
                      size={19}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

            </form>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Connexion sécurisée
            </div>

          </div>
        </section>

      </div>
    </div>
  )
}

function getHomePath(user) {
  const roles = user?.roles || []
  const names = roles.map((role) =>
    typeof role === 'string' ? role : role.name
  )

  if (names.includes('admin')) return '/admin'
  if (names.includes('hr')) return '/hr'
  if (names.includes('manager')) return '/manager'
  return '/dashboard'
}