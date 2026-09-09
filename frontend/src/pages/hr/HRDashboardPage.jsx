import { useEffect, useMemo, useState } from 'react'
import {
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Filter,
  Search,
  Users,
  X,
  XCircle,
} from 'lucide-react'

import { leaveService } from '../../services/leaveService'
import {
  formatDate,
  formatDateLong,
} from '../../utils/dateUtils'

function HRDashboardPage() {
  const [requests, setRequests] = useState([])
  const [selectedRequest, setSelectedRequest] = useState(null)

  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] =
    useState('all')

  const [rejectModalOpen, setRejectModalOpen] =
    useState(false)

  const [rejectComment, setRejectComment] =
    useState('')

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      setLoading(true)
      setError('')

      const response =
        await leaveService.getHrRequests()

      const data =
        response.data?.data ||
        response.data ||
        []

      setRequests(data)
    } catch (err) {
      console.error(err)

      setError(
        'Impossible de charger les demandes RH.'
      )
    } finally {
      setLoading(false)
    }
  }

  const departments = useMemo(() => {
    const values = requests
      .map((request) => {
        const department =
          request.user?.department

        return (
          department?.name ||
          department?.label ||
          null
        )
      })
      .filter(Boolean)

    return [...new Set(values)]
  }, [requests])

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const user =
        request.user || {}

      const department =
        user.department?.name ||
        user.department?.label ||
        ''

      const leaveType =
        request.leave_type?.name ||
        request.leaveType?.name ||
        ''

      const fullName =
        `${user.first_name || ''} ${user.last_name || ''}`

      const matchesSearch =
        fullName
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        department
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        leaveType
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        String(request.id).includes(search)

      const matchesDepartment =
        departmentFilter === 'all' ||
        department === departmentFilter

      return (
        matchesSearch &&
        matchesDepartment
      )
    })
  }, [
    requests,
    search,
    departmentFilter,
  ])

  const handleApprove = async (request) => {
    try {
      setActionLoading(true)
      setError('')
      setSuccess('')

      await leaveService.approveByHr(
        request.id
      )

      setSuccess(
        `La demande #${request.id} a été approuvée avec succès.`
      )

      setSelectedRequest(null)

      await loadRequests()
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
          "Impossible d'approuver cette demande."
      )
    } finally {
      setActionLoading(false)
    }
  }

  const openRejectModal = (request) => {
    setSelectedRequest(request)
    setRejectComment('')
    setRejectModalOpen(true)
  }

  const handleReject = async () => {
    if (!selectedRequest) {
      return
    }

    if (!rejectComment.trim()) {
      setError(
        'Veuillez saisir un motif de refus.'
      )

      return
    }

    try {
      setActionLoading(true)
      setError('')
      setSuccess('')

      await leaveService.rejectByHr(
        selectedRequest.id,
        rejectComment.trim()
      )

      setSuccess(
        `La demande #${selectedRequest.id} a été refusée.`
      )

      setRejectModalOpen(false)
      setSelectedRequest(null)
      setRejectComment('')

      await loadRequests()
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
          'Impossible de refuser cette demande.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  const totalDays = requests.reduce(
    (total, request) =>
      total + Number(request.duration || 0),
    0
  )

  const uniqueEmployees =
    new Set(
      requests
        .map((request) => request.user_id)
        .filter(Boolean)
    ).size

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

        <div>

          <p className="text-sm font-medium text-indigo-600">
            Ressources humaines
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard RH
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Gérez les demandes de congé après validation du manager.
          </p>

        </div>

        <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2.5">

          <Building2
            size={17}
            className="text-indigo-600"
          />

          <span className="text-sm font-medium text-indigo-700">
            Validation RH
          </span>

        </div>

      </div>

      {/* Alerts */}

      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError('')}
        />
      )}

      {success && (
        <Alert
          type="success"
          message={success}
          onClose={() => setSuccess('')}
        />
      )}

      {/* KPI */}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        <StatCard
          label="À traiter"
          value={requests.length}
          description="Demandes en attente"
          icon={Clock3}
        />

        <StatCard
          label="Employés"
          value={uniqueEmployees}
          description="Employés concernés"
          icon={Users}
        />

        <StatCard
          label="Jours demandés"
          value={totalDays}
          description="Total des jours"
          icon={CalendarDays}
        />

        <StatCard
          label="Départements"
          value={departments.length}
          description="Départements concernés"
          icon={Building2}
        />

      </div>

      {/* Main panel */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}

        <div className="border-b border-slate-200 p-4">

          <div className="flex flex-col gap-3 lg:flex-row">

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
                placeholder="Rechercher un employé, département ou type..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />

            </div>

            <div className="relative lg:w-64">

              <Filter
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={departmentFilter}
                onChange={(event) =>
                  setDepartmentFilter(
                    event.target.value
                  )
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              >

                <option value="all">
                  Tous les départements
                </option>

                {departments.map(
                  (department) => (
                    <option
                      key={department}
                      value={department}
                    >
                      {department}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>

        </div>

        {/* Table header */}

        <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="font-semibold text-slate-900">
                Validations RH
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Demandes validées par les managers et en attente de décision RH.
              </p>

            </div>

            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
              {filteredRequests.length}
            </span>

          </div>

        </div>

        {/* Content */}

        {loading ? (
          <LoadingList />
        ) : filteredRequests.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="divide-y divide-slate-100">

            {filteredRequests.map(
              (request) => (
                <HRRequestRow
                  key={request.id}
                  request={request}
                  onView={() =>
                    setSelectedRequest(
                      request
                    )
                  }
                  onApprove={() =>
                    handleApprove(
                      request
                    )
                  }
                  onReject={() =>
                    openRejectModal(
                      request
                    )
                  }
                  loading={
                    actionLoading
                  }
                />
              )
            )}

          </div>
        )}

      </div>

      {/* Details */}

      {selectedRequest &&
        !rejectModalOpen && (
          <HRDetailsModal
            request={selectedRequest}
            onClose={() =>
              setSelectedRequest(null)
            }
            onApprove={() =>
              handleApprove(
                selectedRequest
              )
            }
            onReject={() =>
              openRejectModal(
                selectedRequest
              )
            }
            loading={actionLoading}
          />
        )}

      {/* Reject */}

      {rejectModalOpen &&
        selectedRequest && (
          <RejectModal
            request={selectedRequest}
            comment={rejectComment}
            setComment={setRejectComment}
            onClose={() => {
              setRejectModalOpen(false)
              setRejectComment('')
            }}
            onConfirm={handleReject}
            loading={actionLoading}
          />
        )}

    </div>
  )
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-xs font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>

        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon size={20} />
        </div>

      </div>

    </div>
  )
}

function HRRequestRow({
  request,
  onView,
  onApprove,
  onReject,
  loading,
}) {
  const user =
    request.user || {}

  const leaveType =
    request.leave_type?.name ||
    request.leaveType?.name ||
    'Congé'

  const department =
    user.department?.name ||
    user.department?.label ||
    'Département non renseigné'

  const fullName =
    `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
    'Employé'

  const initials =
    `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`
      .toUpperCase() || 'E'

  return (
    <div className="p-5 transition hover:bg-slate-50/70">

      <div className="flex flex-col gap-5 xl:flex-row xl:items-center">

        {/* Employee */}

        <div className="flex min-w-[240px] items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
            {initials}
          </div>

          <div className="min-w-0">

            <p className="truncate font-semibold text-slate-900">
              {fullName}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-400">
              {department}
            </p>

          </div>

        </div>

        {/* Request */}

        <div className="flex-1">

          <div className="flex flex-wrap items-center gap-2">

            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {leaveType}
            </span>

            <span className="text-xs text-slate-400">
              #{request.id}
            </span>

          </div>

          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">

            <span className="flex items-center gap-1.5">
              <CalendarDays size={14} />
              {formatDate(
                request.start_date
              )}
              {' → '}
              {formatDate(
                request.end_date
              )}
            </span>

            <span className="flex items-center gap-1.5">
              <Clock3 size={14} />
              {request.duration} jour
              {Number(request.duration) >
              1
                ? 's'
                : ''}
            </span>

          </div>

        </div>

        {/* Status */}

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
          <Clock3 size={13} />
          Validation RH
        </span>

        {/* Actions */}

        <div className="flex items-center gap-2">

          <button
            onClick={onView}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <Eye size={16} />
            Détails
          </button>

          <button
            onClick={onApprove}
            disabled={loading}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check size={16} />
            <span className="hidden sm:inline">
              Approuver
            </span>
          </button>

          <button
            onClick={onReject}
            disabled={loading}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
          >
            <X size={16} />
            <span className="hidden sm:inline">
              Refuser
            </span>
          </button>

        </div>

      </div>

    </div>
  )
}

function HRDetailsModal({
  request,
  onClose,
  onApprove,
  onReject,
  loading,
}) {
  const user =
    request.user || {}

  const leaveType =
    request.leave_type?.name ||
    request.leaveType?.name ||
    'Congé'

  const department =
    user.department?.name ||
    user.department?.label ||
    'Non renseigné'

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

        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">

          <div>

            <p className="text-xs font-medium text-indigo-600">
              Validation RH · #{request.id}
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {leaveType}
            </h2>

          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
          >
            <X size={19} />
          </button>

        </div>

        <div className="space-y-6 p-5">

          {/* Employee */}

          <section>

            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Informations employé
            </h3>

            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
                {`${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`
                  .toUpperCase()}
              </div>

              <div>

                <p className="font-semibold text-slate-900">
                  {user.first_name}{' '}
                  {user.last_name}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {user.email}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {department}
                  {user.position
                    ? ` • ${user.position}`
                    : ''}
                </p>

              </div>

            </div>

          </section>

          {/* Leave */}

          <section>

            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Informations du congé
            </h3>

            <div className="grid gap-3 sm:grid-cols-3">

              <InfoBox
                label="Début"
                value={formatDateLong(
                  request.start_date
                )}
              />

              <InfoBox
                label="Fin"
                value={formatDateLong(
                  request.end_date
                )}
              />

              <InfoBox
                label="Durée"
                value={`${request.duration} jour${
                  Number(request.duration) >
                  1
                    ? 's'
                    : ''
                }`}
              />

            </div>

          </section>

          {/* Reason */}

          <section>

            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Motif
            </h3>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              {request.reason ||
                'Aucun motif renseigné.'}
            </div>

          </section>

          {/* Manager comment */}

          {request.manager_comment && (
            <section>

              <h3 className="mb-3 text-sm font-semibold text-slate-900">
                Commentaire du manager
              </h3>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
                {request.manager_comment}
              </div>

            </section>
          )}

          {/* Attachment */}

          {request.attachment && (
            <section>

              <h3 className="mb-3 text-sm font-semibold text-slate-900">
                Justificatif
              </h3>

              <a
                href={request.attachment}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:bg-indigo-50"
              >

                <FileText
                  size={19}
                  className="text-indigo-600"
                />

                <span className="text-sm font-medium text-slate-700">
                  Voir le justificatif
                </span>

              </a>

            </section>
          )}

          {/* Replacement */}

          {replacementPlan && (
            <section>

              <h3 className="mb-3 text-sm font-semibold text-slate-900">
                Continuité pédagogique
              </h3>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">

                <p className="text-sm font-semibold text-indigo-900">
                  {replacementPlan.plan_type ===
                  'replacement'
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

            </section>
          )}

          {/* Workflow */}

          <section>

            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Workflow
            </h3>

            <div className="rounded-xl border border-slate-200 p-4">

              <WorkflowStep
                label="Demande créée"
                done
              />

              <WorkflowStep
                label="Validation manager"
                done
              />

              <WorkflowStep
                label="Validation RH"
                active
                last
              />

            </div>

          </section>

        </div>

        {/* Footer */}

        <div className="sticky bottom-0 flex flex-col gap-2 border-t border-slate-200 bg-slate-50 p-4 sm:flex-row sm:justify-end">

          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Fermer
          </button>

          <button
            onClick={onReject}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
          >
            <XCircle size={17} />
            Refuser
          </button>

          <button
            onClick={onApprove}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <CheckCircle2 size={17} />

            {loading
              ? 'Traitement...'
              : 'Approuver définitivement'}
          </button>

        </div>

      </div>

    </div>
  )
}

function RejectModal({
  request,
  comment,
  setComment,
  onClose,
  onConfirm,
  loading,
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">

      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-200 p-5">

          <div>

            <p className="text-xs font-medium text-red-600">
              Refus RH
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Demande #{request.id}
            </h2>

          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>

        </div>

        <div className="space-y-4 p-5">

          <div className="rounded-xl border border-red-100 bg-red-50 p-4">

            <p className="text-sm font-semibold text-red-800">
              Motif du refus
            </p>

            <p className="mt-1 text-xs leading-5 text-red-600">
              Le commentaire sera transmis à l'employé.
            </p>

          </div>

          <textarea
            value={comment}
            onChange={(event) =>
              setComment(
                event.target.value
              )
            }
            rows={5}
            placeholder="Expliquez la raison du refus..."
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none transition focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
          />

        </div>

        <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 p-4 sm:flex-row sm:justify-end">

          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Annuler
          </button>

          <button
            onClick={onConfirm}
            disabled={
              loading ||
              !comment.trim()
            }
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <XCircle size={17} />

            {loading
              ? 'Traitement...'
              : 'Confirmer le refus'}
          </button>

        </div>

      </div>

    </div>
  )
}

function InfoBox({
  label,
  value,
}) {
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

function WorkflowStep({
  label,
  done,
  active,
  last,
}) {
  return (
    <div className="relative flex items-center gap-3 pb-5 last:pb-0">

      {!last && (
        <div className="absolute left-[7px] top-4 h-full w-px bg-indigo-200" />
      )}

      <div
        className={`relative z-10 h-4 w-4 rounded-full border-2 ${
          done
            ? 'border-indigo-600 bg-indigo-600'
            : active
              ? 'border-indigo-500 bg-white'
              : 'border-slate-300 bg-white'
        }`}
      />

      <span
        className={`text-sm font-medium ${
          active
            ? 'text-indigo-700'
            : 'text-slate-700'
        }`}
      >
        {label}
      </span>

    </div>
  )
}

function Alert({
  type,
  message,
  onClose,
}) {
  const success =
    type === 'success'

  return (
    <div
      className={`flex items-center justify-between rounded-xl border p-4 ${
        success
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-red-200 bg-red-50 text-red-700'
      }`}
    >

      <div className="flex items-center gap-2">

        {success ? (
          <CheckCircle2 size={18} />
        ) : (
          <XCircle size={18} />
        )}

        <p className="text-sm font-medium">
          {message}
        </p>

      </div>

      <button onClick={onClose}>
        <X size={17} />
      </button>

    </div>
  )
}

function LoadingList() {
  return (
    <div className="divide-y divide-slate-100">

      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex animate-pulse items-center gap-4 p-5"
        >

          <div className="h-11 w-11 rounded-xl bg-slate-200" />

          <div className="flex-1 space-y-2">

            <div className="h-4 w-40 rounded bg-slate-200" />

            <div className="h-3 w-64 rounded bg-slate-100" />

          </div>

          <div className="h-9 w-24 rounded-lg bg-slate-200" />

        </div>
      ))}

    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">

      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
        <CheckCircle2 size={30} />
      </div>

      <h3 className="mt-4 font-semibold text-slate-900">
        Aucune demande à traiter
      </h3>

      <p className="mt-1 max-w-md text-sm text-slate-500">
        Toutes les demandes transmises aux RH ont été traitées.
      </p>

    </div>
  )
}

export default HRDashboardPage

import React from "react";

