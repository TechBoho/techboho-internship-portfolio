import { useNavigate } from 'react-router-dom'
import { ShieldCheck, LogOut } from 'lucide-react'

function AdminDashboard() {
  const navigate = useNavigate()

  const handleLogout = () => {
    sessionStorage.removeItem('techboho_admin_token')
    navigate('/admin/login', { replace: true })
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">

        {/* Administrator header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck
              size={36}
              className="text-blue-600"
            />

            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                TechBoho Admin
              </h1>

              <p className="text-sm text-slate-500">
                Internship Portfolio Management
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* Welcome section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">
            Welcome, TechBoho
          </h2>

          <p className="mt-2 text-slate-600">
            Manage your daily internship activities,
            track your progress and maintain your
            portfolio of evidence.
          </p>

          <div className="mt-6 rounded-lg bg-blue-50 p-4 text-blue-700">
            Administrator session verified successfully.
          </div>
        </section>

      </div>
    </main>
  )
}

export default AdminDashboard