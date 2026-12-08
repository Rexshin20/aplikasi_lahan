import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import { hitungRingkasan } from '../lib/laporan.js'
import { rupiah, tanggalPendek } from '../lib/format.js'
import Icon from '../components/Icon.jsx'
import Sidebar from '../components/Sidebar.jsx'
import Topbar from '../components/Topbar.jsx'

function SummaryCard({ icon, label, value, detail, tone }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-body">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">{value}</p>
          <p className="mt-2 text-xs text-muted">{detail}</p>
        </div>
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
          <Icon name={icon} size={20} />
        </span>
      </div>
    </article>
  )
}

function QuickLink({ to, icon, title, description }) {
  return (
    <Link to={to} className="group flex items-center gap-4 rounded-xl border border-line bg-white p-4 transition hover:border-brand/40 hover:shadow-sm">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e9f5ed] text-brand">
        <Icon name={icon} size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-ink">{title}</span>
        <span className="mt-1 block text-xs text-body">{description}</span>
      </span>
      <Icon name="arrow-up-right" size={17} className="text-muted transition group-hover:text-brand" />
    </Link>
  )
}

export default function Dashboard() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [data, setData] = useState({ lahan: null, musim: null, obat: null })
  const user = JSON.parse(localStorage.getItem('lahan_user') || '{}')
  const nama = user.nama || user.name || user.username || 'Pengguna'
  const jam = new Date().getHours()
  const sapaan = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam'

  useEffect(() => {
    Promise.allSettled([api.lahan(), api.musimTanam(), api.obat()]).then(([lahan, musim, obat]) => {
      setData({
        lahan: lahan.status === 'fulfilled' ? lahan.value : [],
        musim: musim.status === 'fulfilled' ? musim.value : [],
        obat: obat.status === 'fulfilled' ? obat.value : [],
      })
    })
  }, [])

  const counts = {
    lahan: data.lahan === null ? null : data.lahan.length,
    musim: data.musim === null ? null : data.musim.length,
    obat: data.obat === null ? null : data.obat.length,
  }
  const angka = (value) => value === null ? '—' : value.toLocaleString('id-ID')
  const catatanTerbaru = [...(data.musim || [])].sort((a, b) => b.id - a.id).slice(0, 4)
  const labelMusim = (periode) => {
    const [musim, tahun] = String(periode || '').split('/')
    return musim ? `Musim ${musim} · ${tahun || '-'}` : '-'
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Topbar onMenuToggle={() => setMobileOpen((open) => !open)} />
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="pt-20 lg:pl-[260px]">
        <main className="mx-auto max-w-[1440px] px-5 pb-10 pt-8 sm:px-8 lg:px-10">
          <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-medium text-success">RINGKASAN PENGELOLAAN</p>
              <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{sapaan}, {nama}</h1>
              <p className="mt-2 text-sm text-body">Pantau data lahan dan kegiatan musim tanam Anda.</p>
            </div>
            <Link to="/aplikasi/musim-tanam" className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-medium text-white shadow-sm transition hover:bg-brand/90">
              <Icon name="plus" size={17} /> Catat Musim Tanam
            </Link>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Ringkasan data">
            <SummaryCard icon="map" label="Total Lahan" value={angka(counts.lahan)} detail="Lahan terdaftar" tone="bg-[#e9f8f0] text-success" />
            <SummaryCard icon="calendar" label="Catatan Musim Tanam" value={angka(counts.musim)} detail="Seluruh periode tercatat" tone="bg-[#e9f5ed] text-brand" />
            <SummaryCard icon="package" label="Obat & Saprotan" value={angka(counts.obat)} detail="Jenis persediaan terdata" tone="bg-[#fff4e5] text-warning" />
          </section>

          <section className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-ink">Akses cepat</h2>
                <p className="mt-1 text-sm text-body">Pilih data yang ingin Anda kelola.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <QuickLink to="/lahan/view" icon="map-pin" title="Data Lahan" description="Lihat dan kelola lahan" />
                <QuickLink to="/lahan/komoditas" icon="feather" title="Jenis Tanaman" description="Atur daftar tanaman" />
                <QuickLink to="/aplikasi/musim-tanam" icon="calendar" title="Musim Tanam" description="Catat proses budidaya" />
                <QuickLink to="/obat/view" icon="package" title="Obat & Saprotan" description="Kelola kebutuhan tanam" />
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-[#174c37] p-6 text-white shadow-sm sm:p-7">
              <div className="relative z-10 max-w-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-[#d7f3df]"><Icon name="sun" size={14} /> Mulai dari data yang rapi</span>
                <h2 className="mt-5 text-2xl font-semibold leading-snug">Catat setiap musim, tumbuhkan hasil terbaik.</h2>
                <p className="mt-3 text-sm leading-6 text-white/75">Simpan informasi lahan, jenis tanaman, dan kebutuhan tanam dalam satu tempat.</p>
                <Link to="/lahan/input" className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-[#174c37] transition hover:bg-[#eaf5ed]">
                  Tambah data lahan <Icon name="arrow-right" size={16} />
                </Link>
              </div>
              <div className="pointer-events-none absolute -bottom-20 -right-12 h-64 w-64 rounded-full border-[32px] border-white/5" />
              <div className="pointer-events-none absolute -bottom-14 -right-5 h-44 w-44 rounded-full border border-white/10" />
            </div>
          </section>
          <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6" aria-label="Catatan musim tanam terbaru">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-ink">Catatan Terbaru</h2>
                <p className="mt-1 text-sm text-body">Catatan musim tanam terakhir yang masuk.</p>
              </div>
              <Link to="/aplikasi/musim-tanam" className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">
                Lihat semua <Icon name="arrow-right" size={15} />
              </Link>
            </div>
            {data.musim === null ? (
              <p className="py-6 text-center text-sm text-muted">Memuat catatan…</p>
            ) : catatanTerbaru.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">Belum ada catatan musim tanam.</p>
            ) : (
              <ul className="divide-y divide-line">
                {catatanTerbaru.map((item) => {
                  const r = hitungRingkasan(item)
                  return (
                    <li key={item.id}>
                      <Link to={`/aplikasi/musim-tanam/${item.id}/laporan`} className="group flex flex-wrap items-center gap-3 py-3 transition-colors hover:bg-[#f9fbfd]">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-ink">{item.namaLahan}</span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {item.komoditas ? `${item.komoditas} · ` : ''}{labelMusim(item.periode)} · {tanggalPendek(item.tanggalMulai)} – {tanggalPendek(item.tanggalPanen)}
                          </span>
                        </span>
                        <span className={`text-sm font-semibold ${r.modalAkhir < 0 ? 'text-danger' : 'text-success'}`}>
                          {rupiah(r.modalAkhir)}
                        </span>
                        <Icon name="arrow-up-right" size={16} className="text-muted transition group-hover:text-brand" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
          <footer className="mt-10 border-t border-line pt-5 text-center text-xs text-muted">Aplikasi Lahan · Pengelolaan budidaya dalam satu tempat</footer>
        </main>
      </div>
    </div>
  )
}
