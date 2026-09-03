import { useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Loader2,
  RefreshCw,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react'

import { leaveService } from '../../services/leaveService'
import { formatDate } from '../../utils/dateUtils'

function getItems(response) {
  const data = response?.data

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  if (Array.isArray(data?.requests)) return data.requests
  if (Array.isArray(data?.leave_requests)) return data.leave_requests

  return []
}

function getUserName(request) {
  const user = request?.user

  if (!user) return 'Employé'

  return (
    `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
    user.name ||
    user.email ||
    'Employé'
  )
}

function getDepartment(request) {
  return (
    request?.user?.department?.name ||
    request?.department?.name ||
    request?.user?.department_name ||
    'Non affecté'
  )
}

function getLeaveType(request) {
  return (
    request?.leave_type?.name ||
    request?.leaveType?.name ||
    request?.leave_type_name ||
    'Congé'
  )
}

function getDuration(request) {
  const duration = Number(
    request?.duration ??
      request?.duration_days ??
      request?.days ??
      0
  )

  return Number.isFinite(duration) ? duration : 0
}

function getStatus(request) {
  return request?.status || 'unknown'
}

function getStartDate(request) {
  return request?.start_date || request?.start || null
}

function getEndDate(request) {
  return request?.end_date || request?.end || null
}

function isApproved(request) {
  return getStatus(request) === 'approved'
}

function isRejected(request) {
  return ['rejected_manager', 'rejected_hr'].includes(getStatus(request))
}

function isPending(request) {
  return ['pending_manager', 'pending_hr'].includes(getStatus(request))
}

function formatNumber(value) {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 2,
  }).format(value)
}

function escapeCsv(value) {
  const stringValue = String(value ?? '')
  return `"${stringValue.replace(/"/g, '""')}"`
}

function ReportsPage() {
  const currentDate = new Date()

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(
    `${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, '0')}`
  )
  const [selectedDepartment, setSelectedDepartment] = useState('all')

  const loadReports = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await leaveService.getHrRequests()
      setRequests(getItems(response))
    } catch (err) {
      console.error(err)

      setError(
        err?.response?.data?.message ||
          'Impossible de charger les données du rapport.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  const departments = useMemo(() => {
    const values = requests
      .map((request) => getDepartment(request))
      .filter(Boolean)

    return [...new Set(values)].sort((a, b) => a.localeCompare(b))
  }, [requests])

  const monthlyRequests = useMemo(() => {
    return requests.filter((request) => {
      const startDate = getStartDate(request)

      if (!startDate) return false

      const date = new Date(startDate)

      if (Number.isNaN(date.getTime())) return false

      const requestMonth = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`

      const matchesMonth = requestMonth === selectedMonth

      const matchesDepartment =
        selectedDepartment === 'all' ||
        getDepartment(request) === selectedDepartment

      return matchesMonth && matchesDepartment
    })
  }, [requests, selectedMonth, selectedDepartment])

  const statistics = useMemo(() => {
    const approved = monthlyRequests.filter(isApproved)
    const rejected = monthlyRequests.filter(isRejected)
    const pending = monthlyRequests.filter(isPending)

    const approvedDays = approved.reduce(
      (total, request) => total + getDuration(request),
      0
    )

    const totalDays = monthlyRequests.reduce(
      (total, request) => total + getDuration(request),
      0
    )

    const employees = new Set(
      monthlyRequests.map((request) => getUserName(request))
    )

    return {
      total: monthlyRequests.length,
      approved: approved.length,
      rejected: rejected.length,
      pending: pending.length,
      approvedDays,
      totalDays,
      employees: employees.size,
    }
  }, [monthlyRequests])

  const typeStatistics = useMemo(() => {
    const map = {}

    monthlyRequests.forEach((request) => {
      const type = getLeaveType(request)

      if (!map[type]) {
        map[type] = {
          name: type,
          requests: 0,
          days: 0,
        }
      }

      map[type].requests += 1
      map[type].days += getDuration(request)
    })

    return Object.values(map).sort((a, b) => b.days - a.days)
  }, [monthlyRequests])

  const departmentStatistics = useMemo(() => {
    const map = {}

    monthlyRequests.forEach((request) => {
      const department = getDepartment(request)

      if (!map[department]) {
        map[department] = {
          name: department,
          requests: 0,
          days: 0,
        }
      }

      map[department].requests += 1
      map[department].days += getDuration(request)
    })

    return Object.values(map).sort((a, b) => b.days - a.days)
  }, [monthlyRequests])

  const monthLabel = useMemo(() => {
    const [year, month] = selectedMonth.split('-')

    return new Intl.DateTimeFormat('fr-FR', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(Number(year), Number(month) - 1, 1))
  }, [selectedMonth])

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], {
      type: mimeType,
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  }

  const exportCSV = () => {
    const headers = [
      'Employé',
      'Département',
      'Type de congé',
      'Date début',
      'Date fin',
      'Durée',
      'Statut',
      'Motif',
    ]

    const rows = monthlyRequests.map((request) => [
      getUserName(request),
      getDepartment(request),
      getLeaveType(request),
      getStartDate(request),
      getEndDate(request),
      getDuration(request),
      getStatus(request),
      request?.reason || '',
    ])

    const csv = [
      headers.map(escapeCsv).join(';'),
      ...rows.map((row) => row.map(escapeCsv).join(';')),
    ].join('\n')

    downloadFile(
      `\uFEFF${csv}`,
      `rapport-conges-${selectedMonth}.csv`,
      'text/csv;charset=utf-8;'
    )
  }

  const exportExcel = () => {
    const rows = monthlyRequests
      .map(
        (request) => `
          <tr>
            <td>${getUserName(request)}</td>
            <td>${getDepartment(request)}</td>
            <td>${getLeaveType(request)}</td>
            <td>${formatDate(getStartDate(request))}</td>
            <td>${formatDate(getEndDate(request))}</td>
            <td>${getDuration(request)}</td>
            <td>${getStatus(request)}</td>
            <td>${request?.reason || ''}</td>
          </tr>
        `
      )
      .join('')

    const html = `
      <html>
        <head>
          <meta charset="UTF-8" />
          <style>
            body {
              font-family: Arial, sans-serif;
            }

            h1 {
              font-size: 20px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
            }

            th,
            td {
              border: 1px solid #d1d5db;
              padding: 8px;
              text-align: left;
            }

            th {
              background: #f1f5f9;
            }
          </style>
        </head>

        <body>
          <h1>Rapport des congés - ${monthLabel}</h1>

          <p>
            Total demandes : ${statistics.total}
            | Approuvées : ${statistics.approved}
            | Jours approuvés : ${statistics.approvedDays}
          </p>

          <table>
            <thead>
              <tr>
                <th>Employé</th>
                <th>Département</th>
                <th>Type de congé</th>
                <th>Date début</th>
                <th>Date fin</th>
                <th>Durée</th>
                <th>Statut</th>
                <th>Motif</th>
              </tr>
            </thead>

            <tbody>
              ${rows}
            </tbody>
          </table>
        </body>
      </html>
    `

    downloadFile(
      `\uFEFF${html}`,
      `rapport-conges-${selectedMonth}.xls`,
      'application/vnd.ms-excel;charset=utf-8;'
    )
  }

  const exportPDF = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-72 animate-pulse rounded-xl bg-slate-200" />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>

        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    )
  }

  return (
    <div className="space-y-6 print:bg-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <BarChart3 size={18} />
            Reporting RH
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Rapports des congés
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Analyse mensuelle des demandes de congés et des jours consommés.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            onClick={exportCSV}
            disabled={monthlyRequests.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            CSV
          </button>

          <button
            onClick={exportExcel}
            disabled={monthlyRequests.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileSpreadsheet size={17} />
            Excel
          </button>

          <button
            onClick={exportPDF}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <FileText size={17} />
            PDF
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            onClick={loadReports}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 font-semibold hover:bg-red-50"
          >
            <RefreshCw size={15} />
            Réessayer
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:hidden">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Filter size={17} />
          Filtres du rapport
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Mois
            </label>

            <div className="relative">
              <CalendarDays
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="month"
                value={selectedMonth}
                onChange={(event) =>
                  setSelectedMonth(event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Département
            </label>

            <select
              value={selectedDepartment}
              onChange={(event) =>
                setSelectedDepartment(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">Tous les départements</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Print title */}
      <div className="hidden print:block">
        <h2 className="text-xl font-bold text-slate-900">
          Rapport mensuel des congés
        </h2>

        <p className="text-sm text-slate-500">
          {monthLabel}
          {selectedDepartment !== 'all'
            ? ` — ${selectedDepartment}`
            : ''}
        </p>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Demandes"
          value={statistics.total}
          icon={FileText}
          description="Demandes du mois"
        />

        <StatCard
          title="Approuvées"
          value={statistics.approved}
          icon={CheckCircle2}
          description={`${formatNumber(
            statistics.approvedDays
          )} jours approuvés`}
        />

        <StatCard
          title="En attente"
          value={statistics.pending}
          icon={Clock3}
          description="À traiter"
        />

        <StatCard
          title="Employés"
          value={statistics.employees}
          icon={Users}
          description="Employés concernés"
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-500">
            <TrendingUp size={17} />
            Jours demandés
          </div>

          <p className="text-3xl font-bold text-slate-900">
            {formatNumber(statistics.totalDays)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-500">
            <XCircle size={17} />
            Refusées
          </div>

          <p className="text-3xl font-bold text-slate-900">
            {statistics.rejected}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-500">
            <BarChart3 size={17} />
            Taux d'approbation
          </div>

          <p className="text-3xl font-bold text-slate-900">
            {statistics.total > 0
              ? `${Math.round(
                  (statistics.approved / statistics.total) * 100
                )}%`
              : '0%'}
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* By leave type */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Répartition par type de congé
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Nombre de demandes et jours demandés.
            </p>
          </div>

          <div className="p-5">
            {typeStatistics.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-5">
                {typeStatistics.map((item) => {
                  const percentage =
                    statistics.totalDays > 0
                      ? (item.days / statistics.totalDays) * 100
                      : 0

                  return (
                    <div key={item.name}>
                      <div className="mb-2 flex items-center justify-between gap-4">
                        <span className="text-sm font-semibold text-slate-700">
                          {item.name}
                        </span>

                        <span className="text-sm text-slate-500">
                          {item.requests} demande
                          {item.requests > 1 ? 's' : ''} ·{' '}
                          {formatNumber(item.days)} j
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-500 transition-all"
                          style={{
                            width: `${Math.min(
                              percentage,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* By department */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Répartition par département
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Impact des congés sur les équipes.
            </p>
          </div>

          <div className="overflow-x-auto">
            {departmentStatistics.length === 0 ? (
              <div className="p-5">
                <EmptyState />
              </div>
            ) : (
              <table className="w-full min-w-[500px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="px-5 py-3 font-semibold text-slate-600">
                      Département
                    </th>
                    <th className="px-5 py-3 text-center font-semibold text-slate-600">
                      Demandes
                    </th>
                    <th className="px-5 py-3 text-right font-semibold text-slate-600">
                      Jours
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {departmentStatistics.map((item) => (
                    <tr
                      key={item.name}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {item.name}
                      </td>

                      <td className="px-5 py-4 text-center text-slate-600">
                        {item.requests}
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-slate-800">
                        {formatNumber(item.days)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Detailed report */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Détail des demandes
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {monthlyRequests.length} demande
              {monthlyRequests.length > 1 ? 's' : ''} trouvée
              {monthlyRequests.length > 1 ? 's' : ''}.
            </p>
          </div>

          <button
            onClick={loadReports}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 print:hidden"
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
        </div>

        <div className="overflow-x-auto">
          {monthlyRequests.length === 0 ? (
            <div className="p-10">
              <EmptyState
                title="Aucune demande"
                description="Aucune demande de congé ne correspond aux filtres sélectionnés."
              />
            </div>
          ) : (
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-5 py-3 font-semibold text-slate-600">
                    Employé
                  </th>

                  <th className="px-5 py-3 font-semibold text-slate-600">
                    Département
                  </th>

                  <th className="px-5 py-3 font-semibold text-slate-600">
                    Type
                  </th>

                  <th className="px-5 py-3 font-semibold text-slate-600">
                    Période
                  </th>

                  <th className="px-5 py-3 text-center font-semibold text-slate-600">
                    Jours
                  </th>

                  <th className="px-5 py-3 font-semibold text-slate-600">
                    Statut
                  </th>
                </tr>
              </thead>

              <tbody>
                {monthlyRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {getUserName(request)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {getDepartment(request)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {getLeaveType(request)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(getStartDate(request))}
                      {' → '}
                      {formatDate(getEndDate(request))}
                    </td>

                    <td className="px-5 py-4 text-center font-semibold text-slate-800">
                      {formatNumber(getDuration(request))}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={getStatus(request)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Print footer */}
      <div className="hidden print:block">
        <p className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500">
          Rapport généré par ENAA-Leave — {new Date().toLocaleDateString('fr-FR')}
        </p>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
          <Icon size={20} />
        </div>
      </div>

      <p className="text-sm font-medium text-slate-500">
        {title}
      </p>

      <p className="mt-1 text-3xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  )
}

function StatusBadge({ status }) {
  const config = {
    approved: {
      label: 'Approuvée',
      className: 'bg-emerald-50 text-emerald-700',
    },
    pending_manager: {
      label: 'En attente manager',
      className: 'bg-amber-50 text-amber-700',
    },
    pending_hr: {
      label: 'En attente RH',
      className: 'bg-blue-50 text-blue-700',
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

  const current = config[status] || {
    label: status,
    className: 'bg-slate-100 text-slate-600',
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${current.className}`}
    >
      {current.label}
    </span>
  )
}

function EmptyState({
  title = 'Aucune donnée',
  description = 'Aucune donnée disponible pour cette période.',
}) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-400">
        <BarChart3 size={22} />
      </div>

      <p className="font-semibold text-slate-700">
        {title}
      </p>

      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {description}
      </p>
    </div>
  )
}

export default ReportsPage