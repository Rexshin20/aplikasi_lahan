import {
  demoKomoditas,
  demoLahan,
  demoMusimTanam,
  demoObat,
} from './demo-data.js'

const state = globalThis.__lahanDemo || {
  lahan: demoLahan.map((row) => ({ ...row })),
  komoditas: demoKomoditas.map((row) => ({ ...row })),
  musimTanam: demoMusimTanam.map((row) => ({ ...row })),
  obat: demoObat.map((row) => ({ ...row })),
  nextRincianId: 11,
  nextPekerjaId: 10,
  nextSaprotanId: 2,
}

globalThis.__lahanDemo = state

export default state
