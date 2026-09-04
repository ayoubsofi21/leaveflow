import { useEffect, useState } from 'react'
import { Loader2, Save, SlidersHorizontal } from 'lucide-react'

import { leaveService } from '../../services/leaveService'

function QuotasPage() {
  const [balances, setBalances] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function loadBalances() {
    try {
      setLoading(true)
      const response = await leaveService.getHrBalances()
      setBalances(response.data?.data || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Impossible de charger les quotas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBalances()
  }, [])

  function updateTotal(id, value) {
    setBalances((current) => current.map((balance) => (
      balance.id === id ? { ...balance, total_days: value } : balance
    )))
  }

  async function saveBalance(balance) {
    try {
      setSavingId(balance.id)
      setError('')
      setMessage('')
      await leaveService.updateHrBalance(balance.id, {
        total_days: Number(balance.total_days),
      })
      setMessage('Quota mis à jour avec succès.')
      await loadBalances()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Impossible de mettre à jour ce quota.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-sm font-medium text-indigo-600">Ressources humaines</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Gestion des quotas</h1>
        <p className="mt-2 text-sm text-slate-500">Ajustez les droits annuels de congés pour chaque collaborateur.</p>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <SlidersHorizontal className="text-indigo-600" size={21} />
          <div>
            <h2 className="font-bold text-slate-900">Quotas {new Date().getFullYear()}</h2>
            <p className="text-sm text-slate-500">Les soldes sont déduits automatiquement après validation RH.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-10"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Collaborateur</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Quota total</th>
                  <th className="px-6 py-3">Utilisés</th>
                  <th className="px-6 py-3">Restants</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {balances.map((balance) => (
                  <tr key={balance.id}>
                    <td className="px-6 py-4 font-semibold text-slate-800">{balance.user?.first_name} {balance.user?.last_name}</td>
                    <td className="px-6 py-4 text-slate-600">{balance.leave_type?.name || balance.leaveType?.name}</td>
                    <td className="px-6 py-4">
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={balance.total_days}
                        onChange={(event) => updateTotal(balance.id, event.target.value)}
                        className="w-28 rounded-lg border border-slate-200 px-3 py-2"
                      />
                    </td>
                    <td className="px-6 py-4 text-slate-600">{balance.used_days}</td>
                    <td className="px-6 py-4 font-semibold text-emerald-700">{balance.remaining_days}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => saveBalance(balance)}
                        disabled={savingId === balance.id}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                      >
                        {savingId === balance.id ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        Enregistrer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default QuotasPage
