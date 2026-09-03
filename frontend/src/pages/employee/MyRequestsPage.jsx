import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  FileText,
  Filter,
  Search,
  X,
} from 'lucide-react'

import { leaveService } from '../../services/leaveService'
import { formatDate, formatDateLong } from '../../utils/dateUtils'
import { LEAVE_STATUS } from '../../utils/constants'
import BadgeStatus from '../../components/common/BadgeStatus'

function MyRequestsPage() {
  const [requests, setRequests] = useState([])
  const [selectedRequest, setSelectedRequest] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await leaveService.getRequests()

      const data =
        response.data?.data ||
        response.data ||
        []

      setRequests(data)
    } catch (err) {
      console.error(err)

      setError(
        'Impossible de charger vos demandes.'
      )
    } finally {
      setLoading(false)
    }
  }

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const leaveType =
        request.leave_type?.name ||
        request.leaveType?.name ||
        ''

      const reason =
        request.reason || ''

      const matchesSearch =
        leaveType
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        reason
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'all' ||
        request.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [requests, search, statusFilter])

  const getLeaveTypeName = (request) => {
    return (
      request.leave_type?.name ||
      request.leaveType?.name ||
      'Congé'
    )
  }

  const getDuration = (request) => {
    const duration = Number(request.duration || 0)

    return `${duration} ${duration > 1 ? 'jours' : 'jour'}`
  }

  const getPeriodLabel = (period) => {
    switch (period) {
      case 'morning':
        return 'Matin'

      case 'afternoon':
        return 'Après-midi'

      default:
        return 'Journée complète'
    }
  }

  const getStatusLabel = (status) => {
    const labels = {
      pending_manager: 'En attente manager',
      rejected_manager: 'Refusée manager',
      pending_hr: 'En attente RH',
      rejected_hr: 'Refusée RH',
      approved: 'Approuvée',
      cancelled: 'Annulée',
    }

    return labels[status] || status
  }

  const getStatusClass = (status) => {
    const classes = {
      pending_manager:
        'bg-amber-50 text-amber-700 border-amber-200',

      pending_hr:
        'bg-blue-50 text-blue-700 border-blue-200',

      approved:
        'bg-emerald-50 text-emerald-700 border-emerald-200',

      rejected_manager:
        'bg-red-50 text-red-700 border-red-200',

      rejected_hr:
        'bg-red-50 text-red-700 border-red-200',

      cancelled:
        'bg-slate-100 text-slate-600 border-slate-200',
    }

    return (
      classes[status] ||
      'bg-slate-100 text-slate-600 border-slate-200'
    )
  }

  const stats = {
    total: requests.length,

    pending: requests.filter((request) =>
      [
        LEAVE_STATUS.PENDING_MANAGER,
        LEAVE_STATUS.PENDING_HR,
      ].includes(request.status)
    ).length,

    approved: requests.filter(
      (request) =>
        request.status === LEAVE_STATUS.APPROVED
    ).length,

    rejected: requests.filter((request) =>
      [
        LEAVE_STATUS.REJECTED_MANAGER,
        LEAVE_STATUS.REJECTED_HR,
      ].includes(request.status)
    ).length,
  }

  return (
    <div className="space-y-6">

      {/* Header */}

      <div>
        <p className="text-sm font-medium text-indigo-600">
          Gestion des congés
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Mes demandes
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Consultez et suivez toutes vos demandes de congé.
        </p>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        <StatCard
          label="Total"
          value={stats.total}
          icon={FileText}
        />

        <StatCard
          label="En attente"
          value={stats.pending}
          icon={Clock3}
        />

        <StatCard
          label="Approuvées"
          value={stats.approved}
          icon={CalendarDays}
        />

        <StatCard
          label="Refusées"
          value={stats.rejected}
          icon={X}
        />

      </div>

      {/* Filters */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-3 lg:flex-row">

          {/* Search */}

          <div className="relative flex-1">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Rechercher une demande..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />

          </div>

          {/* Status */}

          <div className="relative lg:w-64">

            <Filter
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">
                Tous les statuts
              </option>

              <option value="pending_manager">
                En attente manager
              </option>

              <option value="pending_hr">
                En attente RH
              </option>

              <option value="approved">
                Approuvées
              </option>

              <option value="rejected_manager">
                Refusées manager
              </option>

              <option value="rejected_hr">
                Refusées RH
              </option>

              <option value="cancelled">
                Annulées
              </option>
            </select>

          </div>

        </div>

      </div>

      {/* Error */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Requests */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-5 py-4">

          <h2 className="font-semibold text-slate-900">
            Historique des demandes
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {filteredRequests.length} demande
            {filteredRequests.length > 1 ? 's' : ''} affichée
            {filteredRequests.length > 1 ? 's' : ''}
          </p>

        </div>

        {loading ? (
          <LoadingTable />
        ) : filteredRequests.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[800px]">

              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Type
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Période
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Durée
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Statut
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Action
                  </th>

                </tr>
              </thead>

              <tbody>

                {filteredRequests.map((request) => (

                  <tr
                    key={request.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50/70"
                  >

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <FileText size={18} />
                        </div>

                        <div>
                          <p className="font-medium text-slate-900">
                            {getLeaveTypeName(request)}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-400">
                            #{request.id}
                          </p>
                        </div>

                      </div>

                    </td>

                    <td className="px-5 py-4">

                      <p className="text-sm font-medium text-slate-700">
                        {formatDate(request.start_date)}
                      </p>

                      <p className="text-xs text-slate-400">
                        au {formatDate(request.end_date)}
                      </p>

                    </td>

                    <td className="px-5 py-4">

                      <p className="text-sm font-medium text-slate-700">
                        {getDuration(request)}
                      </p>

                      <p className="text-xs text-slate-400">
                        {getPeriodLabel(request.period_type)}
                      </p>

                    </td>

                    <td className="px-5 py-4">

                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getStatusClass(request.status)}`}
                      >
                        {getStatusLabel(request.status)}
                      </span>

                    </td>

                    <td className="px-5 py-4 text-right">

                      <button
                        onClick={() =>
                          setSelectedRequest(request)
                        }
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
                      >
                        <Eye size={16} />
                        <span className="hidden sm:inline">
                          Détails
                        </span>

                        <ChevronRight size={15} />

                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* Details Modal */}

      {selectedRequest && (
        <RequestDetailsModal
          request={selectedRequest}
          onClose={() =>
            setSelectedRequest(null)
          }
          getLeaveTypeName={getLeaveTypeName}
          getDuration={getDuration}
          getPeriodLabel={getPeriodLabel}
          getStatusLabel={getStatusLabel}
          getStatusClass={getStatusClass}
        />
      )}

    </div>
  )
}

function StatCard({
  label,
  value,
  icon: Icon,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-xs font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon size={19} />
        </div>

      </div>

    </div>
  )
}

function LoadingTable() {
  return (
    <div className="divide-y divide-slate-100">

      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="flex animate-pulse items-center gap-5 p-5"
        >
          <div className="h-10 w-10 rounded-xl bg-slate-200" />

          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-3 w-20 rounded bg-slate-100" />
          </div>

          <div className="h-4 w-24 rounded bg-slate-200" />

          <div className="h-7 w-28 rounded-full bg-slate-200" />
        </div>
      ))}

    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">

      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <FileText size={28} />
      </div>

      <h3 className="mt-4 font-semibold text-slate-900">
        Aucune demande trouvée
      </h3>

      <p className="mt-1 max-w-sm text-sm text-slate-500">
        Aucune demande ne correspond à vos critères de recherche.
      </p>

    </div>
  )
}

function RequestDetailsModal({
  request,
  onClose,
  getLeaveTypeName,
  getDuration,
  getPeriodLabel,
  getStatusLabel,
  getStatusClass,
}) {
  const replacementPlan =
    request.replacement_plan ||
    request.replacementPlan

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

        {/* Modal header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">

          <div>
            <p className="text-xs font-medium text-indigo-600">
              Demande #{request.id}
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {getLeaveTypeName(request)}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={19} />
          </button>

        </div>

        <div className="space-y-6 p-5">

          {/* Status */}

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">

            <div>
              <p className="text-xs text-slate-500">
                Statut actuel
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {getStatusLabel(request.status)}
              </p>
            </div>

            <span
              className={`rounded-full border px-3 py-1.5 text-xs font-medium ${getStatusClass(request.status)}`}
            >
              {getStatusLabel(request.status)}
            </span>

          </div>

          {/* Dates */}

          <div>

            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Période du congé
            </h3>

            <div className="grid gap-3 sm:grid-cols-3">

              <InfoBox
                label="Début"
                value={formatDateLong(request.start_date)}
              />

              <InfoBox
                label="Fin"
                value={formatDateLong(request.end_date)}
              />

              <InfoBox
                label="Durée"
                value={getDuration(request)}
              />

            </div>

          </div>

          {/* Period */}

          <div>

            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Période de la journée
            </h3>

            <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
              {getPeriodLabel(request.period_type)}
            </div>

          </div>

          {/* Reason */}

          <div>

            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Motif
            </h3>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              {request.reason || 'Aucun motif renseigné.'}
            </div>

          </div>

          {/* Attachment */}

          {request.attachment && (
            <div>

              <h3 className="mb-3 text-sm font-semibold text-slate-900">
                Justificatif
              </h3>

              <a
                href={request.attachment}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/50"
              >

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
                    <FileText size={18} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Justificatif
                    </p>

                    <p className="text-xs text-slate-400">
                      Ouvrir le document
                    </p>
                  </div>

                </div>

                <Download size={17} className="text-slate-400" />

              </a>

            </div>
          )}

          {/* Replacement */}

          {replacementPlan && (
            <div>

              <h3 className="mb-3 text-sm font-semibold text-slate-900">
                Continuité pédagogique
              </h3>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">

                <p className="text-sm font-medium text-indigo-900">
                  {replacementPlan.plan_type === 'replacement'
                    ? 'Remplacement'
                    : 'Rattrapage'}
                </p>

                {replacementPlan.description && (
                  <p className="mt-2 text-sm text-slate-600">
                    {replacementPlan.description}
                  </p>
                )}

                {replacementPlan.makeup_date && (
                  <p className="mt-2 text-xs text-slate-500">
                    Date de rattrapage :{' '}
                    {formatDate(
                      replacementPlan.makeup_date
                    )}
                  </p>
                )}

              </div>

            </div>
          )}

          {/* Workflow */}

          <div>

            <h3 className="mb-4 text-sm font-semibold text-slate-900">
              Suivi de la demande
            </h3>

            <WorkflowTimeline
              request={request}
            />

          </div>

        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 text-right">

          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Fermer
          </button>

        </div>

      </div>

    </div>
  )
}

function InfoBox({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">

      <p className="text-xs text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-700">
        {value}
      </p>

    </div>
  )
}

function WorkflowTimeline({ request }) {
  const status = request.status

  const managerDone = [
    'pending_hr',
    'approved',
    'rejected_hr',
  ].includes(status)

  const hrDone = status === 'approved'

  const managerRejected =
    status === 'rejected_manager'

  const hrRejected =
    status === 'rejected_hr'

  return (
    <div className="relative ml-2">

      <TimelineItem
        title="Demande envoyée"
        description="Votre demande a été créée."
        done={true}
        active={status === 'pending_manager'}
      />

      <TimelineItem
        title="Validation manager"
        description={
          managerRejected
            ? request.manager_comment ||
              'Demande refusée par le manager.'
            : managerDone
              ? 'Demande validée par le manager.'
              : 'En attente de validation.'
        }
        done={managerDone}
        active={status === 'pending_manager'}
        rejected={managerRejected}
      />

      <TimelineItem
        title="Validation RH"
        description={
          hrRejected
            ? request.hr_comment ||
              'Demande refusée par les RH.'
            : hrDone
              ? 'Demande validée par les RH.'
              : 'En attente de validation RH.'
        }
        done={hrDone}
        active={status === 'pending_hr'}
        rejected={hrRejected}
      />

      <TimelineItem
        title="Demande approuvée"
        description={
          hrDone
            ? 'Votre congé est officiellement approuvé.'
            : 'Étape finale.'
        }
        done={hrDone}
        active={hrDone}
        last
      />

    </div>
  )
}

function TimelineItem({
  title,
  description,
  done,
  active,
  rejected,
  last,
}) {
  return (
    <div className="relative flex gap-4 pb-6">

      {!last && (
        <div
          className={`absolute left-[7px] top-5 h-full w-px ${
            done
              ? 'bg-indigo-300'
              : 'bg-slate-200'
          }`}
        />
      )}

      <div
        className={`relative z-10 mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${
          rejected
            ? 'border-red-500 bg-red-500'
            : done
              ? 'border-indigo-600 bg-indigo-600'
              : active
                ? 'border-indigo-500 bg-white'
                : 'border-slate-300 bg-white'
        }`}
      />

      <div>

        <p
          className={`text-sm font-semibold ${
            rejected
              ? 'text-red-700'
              : active
                ? 'text-indigo-700'
                : 'text-slate-700'
          }`}
        >
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>

      </div>

    </div>
  )
}

export default MyRequestsPage