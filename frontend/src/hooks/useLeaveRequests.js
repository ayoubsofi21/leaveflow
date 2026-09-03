import { useEffect, useState } from 'react'
import { leaveService } from '../services/leaveService'

export default function useLeaveRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function fetchRequests() {
    try {
      setLoading(true)

      const response = await leaveService.getRequests()

      setRequests(response.data.data || [])
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  return {
    requests,
    loading,
    error,
    refetch: fetchRequests,
  }
}
