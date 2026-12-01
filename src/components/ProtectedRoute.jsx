import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const controller = new AbortController()

    const verifySession = async () => {
      const token = sessionStorage.getItem('techboho_admin_token')

      if (!token) {
        setStatus('unauthorized')
        return
      }

      try {
        const response = await fetch(
          'http://localhost:5001/api/admin/me',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        )

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem('techboho_admin_token')
          setStatus('unauthorized')
          return
        }

        if (!response.ok) {
          throw new Error('Session verification failed')
        }

        setStatus('authorized')
      } catch (error) {
        if (error.name !== 'AbortError') {
          setStatus('error')
        }
      }
    }

    verifySession()

    return () => controller.abort()
  }, [])

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-medium text-slate-600">
          Verifying administrator session...
        </p>
      </div>
    )
  }

  if (status === 'unauthorized') {
    return <Navigate to="/admin/login" replace />
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-red-600">
          Unable to verify your session. Please check the backend.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    )
  }

  return children
}

export default ProtectedRoute