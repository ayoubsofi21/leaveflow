import { useState } from 'react'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

function AppLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <Navbar
        onMobileMenu={() =>
          setMobileMenuOpen(!mobileMenuOpen)
        }
      />

      {/* Mobile sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative h-full w-[270px]">
            <Sidebar />
          </div>
        </div>
      )}

      <main className="w-full px-6 py-6">
        <div className="min-h-[calc(100vh-80px)] p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

export default AppLayout