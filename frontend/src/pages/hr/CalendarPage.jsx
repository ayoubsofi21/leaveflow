import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Filter,
  Users,
  X,
} from 'lucide-react'

import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'

import { leaveService } from '../../services/leaveService'
import { formatDateLong } from '../../utils/dateUtils'

function CalendarPage() {
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadCalendar()
  }, [])

  const loadCalendar = async () => {
    try {
      setLoading(true)
      setError('')

      const response =
        await leaveService.getGlobalCalendar()

      const data =
        response.data?.data ||
        response.data ||
        []

      setEvents(normalizeEvents(data))
    } catch (err) {
      console.error(err)

      setError(
        'Impossible de charger le calendrier.'
      )
    } finally {
      setLoading(false)
    }
  }

  const departments = useMemo(() => {
    const values = events
      .map((event) => event.extendedProps?.department)
      .filter(Boolean)

    return [...new Set(values)]
  }, [events])

  const filteredEvents = useMemo(() => {
    if (filter === 'all') {
      return events
    }

    return events.filter(
      (event) =>
        event.extendedProps?.department === filter
    )
  }, [events, filter])

  const handleEventClick = (info) => {
    setSelectedEvent(info.event)
  }

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

        <div>
          <p className="text-sm font-medium text-indigo-600">
            Ressources humaines
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Calendrier des congés
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Visualisez les congés approuvés de l'ensemble des employés.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2.5">

          <CalendarDays
            size={18}
            className="text-indigo-600"
          />

          <span className="text-sm font-medium text-indigo-700">
            {events.length} congé
            {events.length > 1 ? 's' : ''}
          </span>

        </div>

      </div>

      {/* Error */}

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          <span>{error}</span>

          <button
            onClick={() => setError('')}
            className="ml-4"
          >
            <X size={17} />
          </button>

        </div>
      )}

      {/* Filters */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-2">

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <Filter size={17} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Filtrer le calendrier
              </p>

              <p className="text-xs text-slate-400">
                Par département
              </p>
            </div>

          </div>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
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

      {/* Calendar */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {loading ? (
          <CalendarSkeleton />
        ) : (
          <div className="p-3 sm:p-5">

            <FullCalendar
              plugins={[
                dayGridPlugin,
                interactionPlugin,
              ]}
              initialView="dayGridMonth"
              locale="fr"
              firstDay={1}
              height="auto"
              events={filteredEvents}
              eventClick={handleEventClick}
              displayEventTime={false}
              dayMaxEvents={3}
              moreLinkClick="popover"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: '',
              }}
              buttonText={{
                today: "Aujourd'hui",
              }}
              eventClassNames={() => [
                '!border-0',
                '!rounded-lg',
                '!px-2',
                '!py-1',
                '!text-xs',
                '!font-medium',
                '!cursor-pointer',
              ]}
              eventContent={(eventInfo) => (
                <CalendarEvent
                  eventInfo={eventInfo}
                />
              )}
            />

          </div>
        )}

      </div>

      {/* Legend */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <h3 className="text-sm font-semibold text-slate-900">
          Légende
        </h3>

        <div className="mt-4 flex flex-wrap gap-5">

          <LegendItem
            label="Congé approuvé"
            className="bg-emerald-500"
          />

          <LegendItem
            label="Absence"
            className="bg-blue-500"
          />

          <LegendItem
            label="Maladie"
            className="bg-red-500"
          />

        </div>

      </div>

      {/* Details */}

      {selectedEvent && (
        <EventDetailsModal
          event={selectedEvent}
          onClose={() =>
            setSelectedEvent(null)
          }
        />
      )}

    </div>
  )
}

function normalizeEvents(data) {
  return data.map((item) => {
    const user =
      item.user || {}

    const leaveType =
      item.leave_type ||
      item.leaveType ||
      {}

    const department =
      user.department?.name ||
      user.department?.label ||
      'Non renseigné'

    const employee =
      `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
      'Employé'

    return {
      id: String(item.id),

      title:
        item.title ||
        `${employee} — ${leaveType.name || 'Congé'}`,

      start: item.start || item.start_date,

      end: calculateCalendarEnd(
        item.end || item.end_date
      ),

      allDay: true,

      extendedProps: {
        employee,
        email: user.email || '',
        department,
        position: user.position || '',
        leaveType:
          leaveType.name || 'Congé',
        startDate:
          item.start ||
          item.start_date,
        endDate:
          item.end ||
          item.end_date,
        duration:
          item.duration || 0,
        reason:
          item.reason || '',
        status:
          item.status || 'approved',
        periodType:
          item.period_type || 'full_day',
      },
    }
  })
}

/*
 * FullCalendar considère la date "end" comme exclusive.
 * On ajoute donc un jour pour afficher correctement
 * le dernier jour du congé.
 */
function calculateCalendarEnd(date) {
  if (!date) {
    return undefined
  }

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) {
    return date
  }

  parsed.setDate(parsed.getDate() + 1)

  return parsed.toISOString().split('T')[0]
}

function CalendarEvent({ eventInfo }) {
  const {
    employee,
    leaveType,
  } = eventInfo.event.extendedProps

  return (
    <div className="min-w-0 overflow-hidden">

      <p className="truncate font-semibold">
        {employee}
      </p>

      <p className="truncate opacity-80">
        {leaveType}
      </p>

    </div>
  )
}

function LegendItem({
  label,
  className,
}) {
  return (
    <div className="flex items-center gap-2">

      <span
        className={`h-3 w-3 rounded-full ${className}`}
      />

      <span className="text-sm text-slate-600">
        {label}
      </span>

    </div>
  )
}

function EventDetailsModal({
  event,
  onClose,
}) {
  const props =
    event.extendedProps || {}

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">

        {/* Header */}

        <div className="flex items-center justify-between border-b border-slate-200 p-5">

          <div>

            <p className="text-xs font-medium text-indigo-600">
              Congé approuvé
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {props.employee}
            </h2>

          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
          >
            <X size={19} />
          </button>

        </div>

        <div className="space-y-5 p-5">

          {/* Employee */}

          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              {getInitials(
                props.employee
              )}
            </div>

            <div>

              <p className="font-semibold text-slate-900">
                {props.employee}
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                {props.email}
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                {props.department}
                {props.position
                  ? ` • ${props.position}`
                  : ''}
              </p>

            </div>

          </div>

          {/* Information */}

          <div className="grid gap-3 sm:grid-cols-2">

            <InfoBox
              label="Type de congé"
              value={props.leaveType}
            />

            <InfoBox
              label="Durée"
              value={`${props.duration} jour${
                Number(props.duration) > 1
                  ? 's'
                  : ''
              }`}
            />

            <InfoBox
              label="Début"
              value={formatDateLong(
                props.startDate
              )}
            />

            <InfoBox
              label="Fin"
              value={formatDateLong(
                props.endDate
              )}
            />

          </div>

          {/* Period */}

          <div>

            <div className="mb-2 flex items-center gap-2">

              <Clock3
                size={16}
                className="text-indigo-600"
              />

              <p className="text-sm font-semibold text-slate-900">
                Période
              </p>

            </div>

            <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
              {getPeriodLabel(
                props.periodType
              )}
            </p>

          </div>

          {/* Reason */}

          {props.reason && (
            <div>

              <p className="mb-2 text-sm font-semibold text-slate-900">
                Motif
              </p>

              <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                {props.reason}
              </p>

            </div>
          )}

          {/* Status */}

          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4">

            <div className="flex items-center gap-2">

              <CheckCircleIcon />

              <span className="text-sm font-medium text-emerald-800">
                Congé approuvé
              </span>

            </div>

            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              Approuvé
            </span>

          </div>

        </div>

        <div className="border-t border-slate-200 bg-slate-50 p-4 text-right">

          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            Fermer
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

function CheckCircleIcon() {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
      ✓
    </div>
  )
}

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function getPeriodLabel(period) {
  switch (period) {
    case 'morning':
      return 'Matin'

    case 'afternoon':
      return 'Après-midi'

    default:
      return 'Journée complète'
  }
}

function CalendarSkeleton() {
  return (
    <div className="animate-pulse p-5">

      <div className="mb-6 flex items-center justify-between">

        <div className="h-8 w-32 rounded bg-slate-200" />

        <div className="flex gap-2">

          <div className="h-9 w-20 rounded bg-slate-200" />

          <div className="h-9 w-20 rounded bg-slate-200" />

        </div>

      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl bg-slate-200">

        {Array.from({ length: 35 }).map(
          (_, index) => (
            <div
              key={index}
              className="min-h-24 bg-white p-2"
            >
              <div className="h-3 w-5 rounded bg-slate-100" />
            </div>
          )
        )}

      </div>

    </div>
  )
}

export default CalendarPage