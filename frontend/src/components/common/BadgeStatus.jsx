const statusConfig = {
  pending_manager: {
    label: 'En attente manager',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },

  pending_hr: {
    label: 'En attente RH',
    className: 'bg-blue-50 text-blue-700 border border-blue-200',
  },

  approved: {
    label: 'Approuvée',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },

  rejected_manager: {
    label: 'Refusée manager',
    className: 'bg-red-50 text-red-700 border border-red-200',
  },

  rejected_hr: {
    label: 'Refusée RH',
    className: 'bg-red-50 text-red-700 border border-red-200',
  },

  cancelled: {
    label: 'Annulée',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
  },
}

function BadgeStatus({ status }) {
  const config = statusConfig[status] || {
    label: status || 'Inconnu',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  )
}

export default BadgeStatus