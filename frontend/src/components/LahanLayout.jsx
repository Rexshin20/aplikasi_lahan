import { useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

export default function LahanLayout({
  title,
  subtitle,
  actions,
  children,
  parentLabel = 'Lahan',
  parentTo = '/lahan/view',
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-canvas">
      <Topbar onMenuToggle={() => setMobileOpen((open) => !open)} />
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="pt-20 lg:pl-[260px]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-[30px] pb-4 pt-7">
          <div>
            <h3 className="mb-1 text-[21px] font-medium text-ink">{title}</h3>
            <nav aria-label="breadcrumb">
              <ol className="flex items-center gap-2 text-[13px]">
                <li><Link to="/dashboard" className="text-brand hover:underline">Dasbor</Link></li>
                <li className="text-body">/</li>
                <li><Link to={parentTo} className="text-brand hover:underline">{parentLabel}</Link></li>
                <li className="text-body">/</li>
                <li className="text-body">{subtitle}</li>
              </ol>
            </nav>
          </div>
          {actions}
        </div>
        <div className="px-[30px] pb-[30px]">{children}</div>
      </div>
    </div>
  )
}
