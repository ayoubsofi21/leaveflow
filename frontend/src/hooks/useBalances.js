import { useEffect, useState } from 'react'
import { leaveService } from '../services/leaveService'

export default function useBalances() {
  const [balances, setBalances] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function fetchBalances() {
    try {
      setLoading(true)

      const response = await leaveService.getBalances()

      setBalances(response.data.data || [])
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBalances()
  }, [])

  return {
    balances,
    loading,
    error,
    refetch: fetchBalances,
  }
}