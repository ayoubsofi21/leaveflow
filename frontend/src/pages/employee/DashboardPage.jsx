import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FilePlus2,
  FileText,
  Plane,
  XCircle,
} from 'lucide-react'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
} from 'recharts'

import { useAuth } from '../../hooks/useAuth'
import { leaveService } from '../../services/leaveService'
import { formatDate } from '../../utils/dateUtils'
import { LEAVE_STATUS } from '../../utils/constants'

function DashboardPage() {
  const { user } = useAuth()

  const [dashboard, setDashboard] = useState(null)
  const [balances, setBalances] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    try {
      setLoading(true)
      setError('')

      const [dashboardResponse, balanceResponse] =
        await Promise.all([
          leaveService.getEmployeeDashboard(),
          leaveService.getBalances(),
        ])

      setDashboard(
        dashboardResponse.data?.data ||
          dashboardResponse.data
      )

      const balanceData =
        balanceResponse.data?.data ||
        balanceResponse.data ||
        []

      setBalances(Array.isArray(balanceData) ? balanceData : [])
    } catch (err) {
      console.error(err)
      setError(
        'Impossible de charger les données du dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }

  const statistics = useMemo(() => {
    const values = dashboard?.statistics || dashboard || {}

    return {
      total: values.total_requests || 0,
      pending: values.pending_requests || 0,
      approved: values.approved_requests || 0,
      rejected: values.rejected_requests || 0,
    }
  }, [dashboard])

  const recentRequests =
    dashboard?.recent_requests ||
    dashboard?.recentRequests ||
    []

  const upcomingRequests = recentRequests
    .filter(
      (request) =>
        request.status === LEAVE_STATUS.APPROVED &&
        new Date(request.start_date) >= new Date()
    )
    .sort(
      (a, b) =>
        new Date(a.start_date) -
        new Date(b.start_date)
    )

  if (loading) {
    return <DashboardSkeleton />
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Espace personnel
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Bonjour, {user?.first_name} 👋
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Voici un aperçu de vos congés et demandes.
          </p>
        </div>

        <Link
          to="/requests/new"
          className="
            inline-flex items-center justify-center gap-2
            rounded-xl bg-indigo-600 px-5 py-3
            text-sm font-semibold text-white
            shadow-lg shadow-indigo-200
            transition hover:-translate-y-0.5
            hover:bg-indigo-700
          "
        >
          <FilePlus2 size={18} />
          Nouvelle demande
        </Link>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total demandes"
          value={statistics.total}
          icon={FileText}
          description="Toutes vos demandes"
        />

        <StatCard
          title="En attente"
          value={statistics.pending}
          icon={Clock3}
          description="Demandes en cours"
        />

        <StatCard
          title="Approuvées"
          value={statistics.approved}
          icon={CheckCircle2}
          description="Demandes acceptées"
        />

        <StatCard
          title="Refusées"
          value={statistics.rejected}
          icon={XCircle}
          description="Demandes refusées"
        />
      </section>

      {/* Main content */}
      <section className="grid gap-6 xl:grid-cols-3">
        {/* Balances */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Mes soldes
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Votre situation de congés pour l'année en cours.
              </p>
            </div>

            <CalendarDays
              size={22}
              className="text-indigo-500"
            />
          </div>

          {balances.length === 0 ? (
            <EmptyState text="Aucun solde disponible." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {balances.map((balance) => (
                <BalanceCard
                  key={balance.id}
                  balance={balance}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-lg">
          <div className="flex h-full flex-col">
            <div>
              <p className="text-sm font-medium text-indigo-100">
                Actions rapides
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Gérez vos congés
              </h2>

              <p className="mt-3 text-sm leading-6 text-indigo-100">
                Créez une nouvelle demande ou consultez
                l'historique de vos absences.
              </p>
            </div>

            <div className="mt-auto space-y-3 pt-8">
              <Link
                to="/requests/new"
                className="
                  flex items-center justify-between
                  rounded-xl bg-white px-4 py-3
                  text-sm font-semibold text-indigo-700
                  transition hover:bg-indigo-50
                "
              >
                Nouvelle demande
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/requests"
                className="
                  flex items-center justify-between
                  rounded-xl bg-white/10 px-4 py-3
                  text-sm font-semibold text-white
                  ring-1 ring-white/20
                  transition hover:bg-white/20
                "
              >
                Voir mes demandes
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recent requests */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="font-bold text-slate-900">
              Demandes récentes
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Les dernières demandes de congé.
            </p>
          </div>

          <Link
            to="/requests"
            className="
              hidden items-center gap-1 text-sm
              font-semibold text-indigo-600
              hover:text-indigo-700 sm:flex
            "
          >
            Tout voir
            <ArrowRight size={16} />
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <EmptyState text="Vous n'avez aucune demande pour le moment." />
        ) : (
          <div className="divide-y divide-slate-100">
            {recentRequests.slice(0, 5).map((request) => (
              <RequestRow
                key={request.id}
                request={request}
              />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming */}
      {upcomingRequests.length > 0 && (
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Prochaines absences
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Vos prochains congés approuvés.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcomingRequests.slice(0, 3).map((request) => (
              <div
                key={request.id}
                className="
                  rounded-2xl border border-slate-200
                  bg-white p-5 shadow-sm
                  transition hover:-translate-y-0.5
                  hover:shadow-md
                "
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <Plane size={20} />
                  </div>

                  <StatusBadge status={request.status} />
                </div>

                <h3 className="mt-5 font-semibold text-slate-900">
                  {request.leave_type?.name ||
                    request.leaveType?.name ||
                    'Congé'}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {formatDate(request.start_date)}
                  {' → '}
                  {formatDate(request.end_date)}
                </p>

                <p className="mt-3 text-sm font-medium text-slate-700">
                  {request.duration} jour
                  {Number(request.duration) > 1 ? 's' : ''}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

/* ---------------- Components ---------------- */

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}) {
  return (
    <div
      className="
        rounded-2xl border border-slate-200
        bg-white p-5 shadow-sm
        transition hover:-translate-y-0.5 hover:shadow-md
      "
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

function BalanceCard({ balance }) {
  const total = Number(balance.total_days || 0)
  const remaining = Number(balance.remaining_days || 0)
  const used = Number(balance.used_days || 0)

  const percentage =
    total > 0
      ? Math.min(Math.round((remaining / total) * 100), 100)
      : 0

  const chartData = [
    { name: 'Restant', value: remaining },
    {
      name: 'Utilisé',
      value: Math.max(total - remaining, 0),
    },
  ]

  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
      <div className="flex items-center gap-5">
        <div className="relative h-24 w-24 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                innerRadius={31}
                outerRadius={40}
                startAngle={90}
                endAngle={-270}
                paddingAngle={2}
                strokeWidth={0}
              >
                <Cell />
                <Cell />
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-slate-900">
              {percentage}%
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-900">
            {balance.leave_type?.name ||
              balance.leaveType?.name ||
              'Congé'}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {remaining} jour{remaining > 1 ? 's' : ''} restant
            {remaining > 1 ? 's' : ''}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            {used} utilisé{used > 1 ? 's' : ''} / {total} total
          </p>
        </div>
      </div>
    </div>
  )
}

function RequestRow({ request }) {
  return (
    <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
          <FileText size={18} />
        </div>

        <div>
          <p className="font-semibold text-slate-800">
            {request.leave_type?.name ||
              request.leaveType?.name ||
              'Demande de congé'}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {formatDate(request.start_date)}
            {' → '}
            {formatDate(request.end_date)}
            {' • '}
            {request.duration} jour
            {Number(request.duration) > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <StatusBadge status={request.status} />
    </div>
  )
}

function StatusBadge({ status }) {
  const statuses = {
    pending_manager: {
      label: 'En attente manager',
      className: 'bg-amber-50 text-amber-700',
    },
    pending_hr: {
      label: 'En attente RH',
      className: 'bg-blue-50 text-blue-700',
    },
    approved: {
      label: 'Approuvée',
      className: 'bg-emerald-50 text-emerald-700',
    },
    rejected_manager: {
      label: 'Refusée manager',
      className: 'bg-red-50 text-red-700',
    },
    rejected_hr: {
      label: 'Refusée RH',
      className: 'bg-red-50 text-red-700',
    },
    cancelled: {
      label: 'Annulée',
      className: 'bg-slate-100 text-slate-600',
    },
  }

  const current = statuses[status] || {
    label: status || 'Inconnu',
    className: 'bg-slate-100 text-slate-600',
  }

  return (
    <span
      className={`
        inline-flex rounded-full px-3 py-1
        text-xs font-semibold
        ${current.className}
      `}
    >
      {current.label}
    </span>
  )
}

function EmptyState({ text }) {
  return (
    <div className="px-6 py-10 text-center">
      <FileText
        size={28}
        className="mx-auto mb-3 text-slate-300"
      />

      <p className="text-sm text-slate-500">{text}</p>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div>
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="mt-3 h-8 w-64 rounded bg-slate-200" />
        <div className="mt-2 h-4 w-80 rounded bg-slate-200" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-32 rounded-2xl bg-white"
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-80 rounded-2xl bg-white xl:col-span-2" />
        <div className="h-80 rounded-2xl bg-white" />
      </div>
    </div>
  )
}

export default DashboardPage