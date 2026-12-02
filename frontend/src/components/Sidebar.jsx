import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'

const menu = [
  { label: 'Dasbor', icon: 'home', to: '/dashboard' },
  { divider: true },
  {
    section: 'Aplikasi',
    items: [
      { label: 'Catat Musim Tanam', icon: 'calendar', to: '/aplikasi/musim-tanam' },
      { label: 'Daftar Tiket', icon: 'tag' },
      { label: 'Chat', icon: 'message-square' },
      { label: 'Kalender', icon: 'calendar' },
    ],
  },
  { divider: true },
  {
    section: 'Komponen',
    items: [
      {
        label: 'Lahan',
        icon: 'map-pin',
        children: [
          { label: 'View Lahan', to: '/lahan/view' },
          { label: 'Input Lahan', to: '/lahan/input' },
          { label: 'Master Komoditas', to: '/lahan/komoditas' },
        ],
      },
      {
        label: 'Obat/Saprotan',
        icon: 'package',
        children: [
          { label: 'View Obat/Saprotan', to: '/obat/view' },
          { label: 'Input Obat/Saprotan', to: '/obat/input' },
        ],
      },
      {
        label: 'Formulir',
        icon: 'file-text',
        children: ['Input Formulir', 'Grid Formulir', 'Kotak Centang & Radio'],
      },
      {
        label: 'Tabel',
        icon: 'grid',
        children: ['Tabel Dasar', 'Tabel Gelap', 'Ukuran Tabel', 'Tabel Berwarna', 'Datatable Dasar'],
      },
      {
        label: 'Grafik',
        icon: 'bar-chart',
        children: ['Grafik Morris', 'ChartJs', 'Grafik Knob'],
      },
      {
        label: 'Elemen UI',
        icon: 'box',
        children: [
          'Tombol', 'Modal', 'Tab', 'Tooltip & Popover', 'Notifikasi', 'Bilah Progres',
          'Tipografi', 'Bootstrap UI', 'Rute Navigasi', 'Daftar Media', 'Grid',
          'Karusel', 'Scrollspy', 'Toast', 'Spinner',
        ],
      },
      { label: 'Kartu', icon: 'sidebar' },
    ],
  },
  { divider: true },
  {
    section: 'Autentikasi',
    items: [
      { label: 'Masuk', icon: 'lock', to: '/login' },
      { label: 'Daftar', icon: 'lock' },
      {
        label: 'Ikon',
        icon: 'feather',
        children: ['Ikon Fontawesome', 'Ikon Simple Line'],
      },
    ],
  },
  { divider: true },
  {
    section: 'Lainnya',
    items: [
      { label: 'Keluar', icon: 'log-out', to: '/login' },
      { label: 'Dropdown multi-level', icon: 'crosshair', children: ['Butir 1.1', 'Butir 1.2', 'Butir 1.3'] },
    ],
  },
]

function LinkItem({ item, active }) {
  const content = (
    <>
      {item.icon && <Icon name={item.icon} size={19} className="text-[#2a3547]" />}
      <span className="hide-menu">{item.label}</span>
    </>
  )

  return item.to ? (
    <Link
      to={item.to}
      className={`flex min-h-11 items-center gap-3 px-[30px] py-2 text-[14px] transition-colors hover:text-brand ${
        active ? 'bg-gradient-to-r from-[#6a55c4] to-[#4a5fcc] text-white hover:text-white [&_svg]:!text-white' : 'text-[#2a3547]'
      }`}
    >
      {content}
    </Link>
  ) : (
    <span className="flex min-h-11 items-center gap-3 px-[30px] py-2 text-[14px] text-[#667085]">
      {content}
      <span className="ml-auto text-[11px] text-[#667085]">Segera hadir</span>
    </span>
  )
}

export default function Sidebar({ mobileOpen, onClose }) {
  const [open, setOpen] = useState({})
  const location = useLocation()

  useEffect(() => {
    setOpen((state) => {
      const next = { ...state }
      for (const entry of menu) {
        for (const item of entry.items || []) {
          const hasActiveChild = (item.children || []).some(
            (child) => typeof child !== 'string' && child.to === location.pathname,
          )
          if (hasActiveChild) next[item.label] = true
        }
      }
      return next
    })
  }, [location.pathname])

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Tutup menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed bottom-0 left-0 top-20 z-50 w-[260px] overflow-y-auto border-r border-line bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav className="py-4">
          {menu.map((entry, index) => {
            if (entry.divider) {
              return <li key={`divider-${index}`} className="mx-[30px] my-4 list-none border-t border-line" />
            }
            if (entry.section) {
              return (
                <div key={entry.section}>
                  <p className="px-[30px] pb-2 pt-1 text-[12px] font-medium uppercase tracking-wide text-[#667085]">
                    {entry.section}
                  </p>
                  {entry.items.map((item) => {
                    const isOpen = Boolean(open[item.label])
                    const hasActiveChild = (item.children || []).some(
                      (child) => typeof child !== 'string' && child.to === location.pathname,
                    )
                    const active = item.to === location.pathname || hasActiveChild
                    const itemClass = `flex min-h-11 w-full items-center gap-3 py-2 pl-[30px] pr-5 text-left text-[14px] transition-colors hover:text-brand ${
                      active ? 'text-brand' : 'text-[#2a3547]'
                    }`
                    const itemContent = (
                      <>
                        {item.icon && <Icon name={item.icon} size={19} className="text-[#2a3547]" />}
                        <span className="flex-1">{item.label}</span>
                      </>
                    )
                    return (
                      <div key={item.label}>
                        {item.to ? (
                          <Link to={item.to} className={itemClass}>
                            {itemContent}
                          </Link>
                        ) : item.children ? (
                          <button
                            type="button"
                            onClick={() =>
                              setOpen((state) => ({ ...state, [item.label]: !state[item.label] }))
                            }
                            className={itemClass}
                          >
                            {itemContent}
                            <Icon
                              name={isOpen ? 'chevron-down' : 'chevron-right'}
                              size={14}
                              className="text-[#667085]"
                            />
                          </button>
                        ) : (
                          <span className={`${itemClass} text-[#667085]`}>
                            {itemContent}
                            <span className="text-[11px] text-[#667085]">Segera hadir</span>
                          </span>
                        )}
                        {item.children && (
                          <div className={`${isOpen ? 'block' : 'hidden'} border-l border-line py-1`}>
                            {item.children.map((child) => {
                              const sub = typeof child === 'string' ? { label: child } : child
                              const active = sub.to === location.pathname
                              const className = `flex min-h-11 items-center py-2 pl-[62px] pr-5 text-[13px] transition-colors hover:text-brand ${
                                active ? 'font-medium text-brand' : 'text-[#2a3547]'
                              }`
                              return sub.to ? (
                                <Link key={sub.label} to={sub.to} className={className}>
                                  {sub.label}
                                </Link>
                              ) : (
                                <span key={sub.label} className={className}>
                                  <span>{sub.label}</span>
                                  <span className="ml-auto text-[11px] text-[#667085]">Segera hadir</span>
                                </span>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            }
            return (
              <LinkItem
                key={entry.label}
                item={entry}
                active={entry.to === location.pathname}
              />
            )
          })}
        </nav>
      </aside>
    </>
  )
}
