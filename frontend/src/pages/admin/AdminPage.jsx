import { useEffect, useState } from 'react'
import { Loader2, Save, ShieldCheck, Users } from 'lucide-react'

import { leaveService } from '../../services/leaveService'

const roles = ['employee', 'trainer', 'manager', 'hr', 'admin']

function AdminPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadUsers() {
    try {
      setLoading(true)
      const response = await leaveService.getAdminUsers()
      setUsers(response.data?.data || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Impossible de charger les utilisateurs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  function updateLocalUser(id, field, value) {
    setUsers((current) => current.map((user) => (
      user.id === id ? { ...user, [field]: value } : user
    )))
  }

  async function saveUser(user) {
    try {
      setSavingId(user.id)
      setError('')
      setSuccess('')
      const role = user.roles?.[0]?.name || user.roles?.[0] || 'employee'

      await leaveService.updateAdminUser(user.id, {
        department_id: user.department_id || user.department?.id || null,
        manager_id: user.manager_id || null,
        position: user.position || null,
        role,
      })

      setSuccess(`Utilisateur ${user.email} mis à jour.`)
      await loadUsers()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Impossible de mettre à jour cet utilisateur.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-sm font-medium text-indigo-600">Administration</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Utilisateurs, rôles et permissions</h1>
        <p className="mt-2 text-sm text-slate-500">Gérez les accès et l’organisation des utilisateurs ENAA.</p>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <Users className="text-indigo-600" size={21} />
          <div>
            <h2 className="font-bold text-slate-900">Utilisateurs</h2>
            <p className="text-sm text-slate-500">{users.length} comptes configurés</p>
          </div>
          <ShieldCheck className="ml-auto text-slate-400" size={21} />
        </div>

        {loading ? (
          <div className="flex justify-center p-10"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Utilisateur</th>
                  <th className="px-6 py-3">Rôle</th>
                  <th className="px-6 py-3">Poste</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{user.first_name} {user.last_name}</p>
                      <p className="text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={user.roles?.[0]?.name || user.roles?.[0] || 'employee'}
                        onChange={(event) => updateLocalUser(user.id, 'roles', [{ name: event.target.value }])}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      >
                        {roles.map((role) => <option key={role} value={role}>{role}</option>)}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <input
                        value={user.position || ''}
                        onChange={(event) => updateLocalUser(user.id, 'position', event.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        placeholder="Poste"
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => saveUser(user)}
                        disabled={savingId === user.id}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                      >
                        {savingId === user.id ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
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

export default AdminPage
