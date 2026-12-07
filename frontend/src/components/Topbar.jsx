import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

export default function Topbar({ onMenuToggle }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-20 bg-white">
      <div className="flex h-full">
        <div className="flex items-center justify-between bg-white px-5 shadow-[0_-7px_9px_0_rgba(169,184,200,0.15)] lg:w-[260px] lg:shrink-0">
          <button
            type="button"
            onClick={onMenuToggle}
            aria-label="Buka menu"
            className="flex h-11 w-11 items-center justify-center text-xl text-[#2a3547] lg:hidden"
          >
            <Icon name="menu" size={22} />
          </button>
          <Link to="/dashboard" className="flex min-w-0 items-center gap-2" aria-label="Koperasi Konsumen Cinde Barokah Sejahtera">
            <img src="/images/logo-cinde.jpeg" alt="" className="h-[52px] w-[52px] shrink-0 object-contain" />
            <span className="min-w-0 leading-tight">
              <span className="block text-[8px] font-semibold uppercase tracking-wide text-[#079bd2] sm:text-[9px]">Koperasi Konsumen</span>
              <span className="mt-0.5 block text-[10px] font-bold text-[#202b75] sm:text-[11px]">Cinde Barokah <span className="text-[#079bd2]">Sejahtera</span></span>
            </span>
          </Link>
          <button type="button" aria-label="Menu tambahan" className="flex h-11 w-11 items-center justify-center lg:hidden">
            <Icon name="more-horizontal" size={22} />
          </button>
        </div>

        <nav className="flex flex-1 items-center justify-between border-b border-line px-3 sm:px-5">
          <ul className="flex items-center gap-1 sm:gap-2">
            <li className="hidden items-center gap-2 pl-2 text-xs text-body sm:flex">
              <Icon name="feather" size={16} className="text-success" /> Panel Pengelolaan Lahan
            </li>
          </ul>

          <ul className="flex items-center">
            <li>
              <div className="relative">
                <input
                  type="search"
                  placeholder="Cari"
                  aria-label="Cari"
                  className="h-11 w-40 rounded-[60px] border-0 bg-white py-3 pl-7 pr-10 text-[13px] text-[#667085] shadow-[0_2px_9px_0_rgba(169,184,200,0.2)] outline-none placeholder:text-[#667085] focus:ring-2 focus:ring-brand/25 sm:w-44 lg:w-56"
                />
                <Icon name="search" size={16} className="absolute right-3 top-3 text-[#667085]" />
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
