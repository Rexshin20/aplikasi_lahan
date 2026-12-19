(function () {
  let seq = 1000;

  function angka(value) {
    return Number(String(value || '').replace(/[^\d]/g, '')) || 0;
  }

  function formatRupiah(input) {
    const digits = String(input.value || '').replace(/[^\d]/g, '');
    input.value = digits ? 'Rp ' + Number(digits).toLocaleString('id-ID') : '';
  }

  function isiRupiahSemua(scope) {
    scope.querySelectorAll('[data-rupiah]').forEach((el) => {
      if (el.value && !String(el.value).startsWith('Rp')) formatRupiah(el);
    });
  }

  function hitungBaris(row) {
    const upah = row.querySelector('[data-upah]');
    const jumlahKerja = row.querySelector('[data-jumlah-kerja]');
    if (upah && jumlahKerja) {
      const total = angka(jumlahKerja.value) * angka(upah.value);
      const target = row.querySelector('[data-jumlah-upah]');
      if (target) target.textContent = total ? 'Rp ' + total.toLocaleString('id-ID') : 'Rp 0';
    }

    const harga = row.querySelector('[data-harga]');
    const jumlah = row.querySelector('[data-jumlah]');
    if (harga && jumlah) {
      const total = angka(harga.value) * angka(jumlah.value);
      const target = row.querySelector('[data-total]');
      if (target) target.textContent = total ? 'Rp ' + total.toLocaleString('id-ID') : 'Rp 0';
    }
  }

  function totalGroup(id) {
    const box = document.getElementById(id);
    if (!box) return 0;
    return [...box.querySelectorAll('[data-nominal]')].reduce((t, el) => t + angka(el.value), 0);
  }

  function totalPekerja() {
    const box = document.getElementById('pekerja');
    if (!box) return 0;
    return [...box.querySelectorAll('.rincian-row')].reduce(
      (t, row) => t + angka(row.querySelector('[data-jumlah-kerja]')?.value) * angka(row.querySelector('[data-upah]')?.value),
      0,
    );
  }

  function totalSaprotan() {
    const box = document.getElementById('biayaSaprotan');
    if (!box) return 0;
    return [...box.querySelectorAll('.rincian-row')].reduce(
      (t, row) => t + angka(row.querySelector('[data-jumlah]')?.value) * angka(row.querySelector('[data-harga]')?.value),
      0,
    );
  }

  function nominal(id) {
    const el = document.getElementById(id);
    return el ? angka(el.value) : 0;
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = 'Rp ' + (Math.round(value) || 0).toLocaleString('id-ID');
  }

  function hitungTotal() {
    const totalModal = totalGroup('modals') + nominal('hasilPanen');
    const totalBiaya =
      totalGroup('biayaAdmin') +
      totalGroup('ujrohPelunasan') +
      totalGroup('biayaOperasional') +
      totalGroup('bisarohZakat') +
      nominal('biayaSewaLahan') +
      totalPekerja() +
      totalSaprotan();
    const labaRugi = nominal('hasilPanen') - totalBiaya;

    setText('total-modal', totalModal);
    setText('total-modal-akhir', totalModal);
    setText('total-biaya', totalBiaya);
    setText('laba-rugi', labaRugi);
    setText('modal-akhir', totalModal - totalBiaya);

    ['modals', 'biayaAdmin', 'ujrohPelunasan', 'biayaOperasional', 'bisarohZakat'].forEach((id) => {
      setText('total-' + id, totalGroup(id));
    });
    setText('total-pekerja', totalPekerja());
    setText('total-biayaSaprotan', totalSaprotan());

    const laba = document.getElementById('label-laba');
    if (laba) laba.textContent = labaRugi > 0 ? '(Laba)' : labaRugi < 0 ? '(Rugi)' : '(Impas)';
    const labaEl = document.getElementById('laba-rugi');
    if (labaEl) labaEl.style.color = labaRugi > 0 ? '#187446' : labaRugi < 0 ? '#d81b48' : '';
  }

  document.addEventListener('input', (event) => {
    const target = event.target;
    if (target.matches('[data-filter]')) {
      const table = document.querySelector(target.dataset.filter);
      const q = target.value.trim().toLowerCase();
      if (table?.tBodies[0]) {
        [...table.tBodies[0].rows].forEach((row) => {
          if (row.querySelector('.kosong')) return;
          row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
      }
    }
    if (target.matches('[data-rupiah]')) formatRupiah(target);
    if (target.matches('.rincian-row [data-rupiah], .rincian-row [data-upah], .rincian-row [data-jumlah-kerja], .rincian-row [data-harga], .rincian-row [data-jumlah]')) {
      hitungBaris(target.closest('.rincian-row'));
    }
    if (target.closest('#musimForm')) hitungTotal();
  });

  document.addEventListener('click', (event) => {
    const add = event.target.closest('[data-add]');
    if (add) {
      const target = document.querySelector(add.dataset.add);
      const tpl = document.getElementById(add.dataset.template);
      if (!target || !tpl) return;
      const node = tpl.content.firstElementChild.cloneNode(true);
      const index = seq++;
      node.innerHTML = node.innerHTML
        .replaceAll('__INDEX__', String(index))
        .replaceAll('__GROUP__', add.dataset.group || '');
      target.appendChild(node);
      if (window.feather) window.feather.replace();
      isiRupiahSemua(node);
      hitungTotal();
      return;
    }

    const remove = event.target.closest('[data-remove]');
    if (remove) {
      remove.closest('.rincian-row')?.remove();
      hitungTotal();
    }
  });

  function pasangKonfirmasiHapus() {
    const modal = document.getElementById('modalHapus');
    if (!modal) return;

    const teks = modal.querySelector('[data-confirm-text]');
    const tombolHapus = modal.querySelector('[data-confirm-yes]');
    let formAktif = null;

    document.addEventListener('submit', (event) => {
      const form = event.target;
      if (!form.matches?.('form[data-confirm]') || form.dataset.confirmed === '1') return;
      event.preventDefault();
      formAktif = form;
      teks.textContent = form.dataset.confirm || 'Data yang dihapus tidak bisa dikembalikan.';
      bukaModal('modalHapus');
    });

    tombolHapus?.addEventListener('click', () => {
      if (!formAktif) return;
      formAktif.dataset.confirmed = '1';
      tutupModal('modalHapus');
      if (formAktif.requestSubmit) formAktif.requestSubmit();
      else formAktif.submit();
      formAktif = null;
    });
  }

  function bukaModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    modal.querySelector('input:not([type="hidden"]), select, textarea')?.focus();
  }

  function tutupModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (event) => {
    const open = event.target.closest('[data-modal-open]');
    if (open) {
      bukaModal(open.dataset.modalOpen);
      return;
    }

    const close = event.target.closest('[data-modal-close]');
    if (close) {
      tutupModal(close.dataset.modalClose || close.closest('.modal-backdrop')?.id);
      return;
    }

    if (event.target.classList?.contains('modal-backdrop')) {
      tutupModal(event.target.id);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.modal-backdrop.open').forEach((modal) => tutupModal(modal.id));
  });

  document.addEventListener('click', (event) => {
    const tombol = event.target.closest('[data-toggle-password]');
    if (!tombol) return;
    const input = document.querySelector(tombol.dataset.togglePassword);
    if (!input) return;
    const tampil = input.type === 'password';
    input.type = tampil ? 'text' : 'password';
    tombol.setAttribute('aria-pressed', String(tampil));
    tombol.setAttribute('aria-label', tampil ? 'Sembunyikan password' : 'Tampilkan password');
    const icon = tombol.querySelector('[data-feather], svg.feather');
    if (icon) {
      icon.outerHTML = '<i data-feather="' + (tampil ? 'eye-off' : 'eye') + '"></i>';
      if (window.feather) window.feather.replace();
    }
  });

  function pasangAutosave() {
    const form = document.getElementById('musimForm');
    if (!form) return;

    const status = document.getElementById('autosaveStatus');

    let timer = null;
    let revisi = 0;
    let tersimpan = 0;
    let sedangSimpan = false;

    function tulisStatus(teks, kelas) {
      if (!status) return;
      status.textContent = teks;
      status.className = 'autosave-status' + (kelas ? ' ' + kelas : '');
    }

    function pesanGagal(data) {
      if (data && data.errors) return 'lengkapi data.';
      return data && data.message ? data.message : 'terjadi kesalahan saat menyimpan.';
    }

    function jadwal() {
      revisi++;
      clearTimeout(timer);
      timer = setTimeout(simpan, 900);
    }

    async function simpan() {
      if (sedangSimpan || revisi === tersimpan) return;

      sedangSimpan = true;
      const rev = revisi;
      let berhasil = false;
      tulisStatus('Menyimpan…');

      try {
        const respons = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
          credentials: 'same-origin',
        });

        if (respons.status === 419 || respons.status === 401) {
          tulisStatus('Belum tersimpan: sesi login berakhir. Muat ulang halaman lalu masuk lagi.', 'gagal');
          return;
        }

        const data = await respons.json().catch(() => ({}));

        if (!respons.ok) {
          tulisStatus('Belum tersimpan: ' + pesanGagal(data), 'gagal');
          return;
        }

        berhasil = true;
        tersimpan = rev;

        if (data.id && !form.dataset.id) {
          form.dataset.id = String(data.id);
          form.action = data.updateUrl;
          const metode = document.createElement('input');
          metode.type = 'hidden';
          metode.name = '_method';
          metode.value = 'PUT';
          form.appendChild(metode);
          if (data.editUrl) window.history.replaceState(null, '', data.editUrl);
          document.querySelectorAll('[data-aksi-form]').forEach((el) => {
            el.textContent = 'Ubah';
          });
          document.title = document.title.replace('Tambah', 'Ubah');
        }

        const jam = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        tulisStatus('Tersimpan otomatis pukul ' + jam + '.', 'sukses');
      } catch (error) {
        tulisStatus('Belum tersimpan: koneksi terputus. Coba ubah lagi setelah terhubung.', 'gagal');
      } finally {
        sedangSimpan = false;
        if (revisi > tersimpan && (berhasil || revisi > rev)) {
          clearTimeout(timer);
          timer = setTimeout(simpan, 400);
        }
      }
    }

    document.addEventListener('input', (event) => {
      if (form.contains(event.target)) jadwal();
    });
    document.addEventListener('change', (event) => {
      if (form.contains(event.target)) jadwal();
    });
    document.addEventListener('click', (event) => {
      const aksi = event.target.closest('[data-add], [data-remove]');
      if (aksi && form.contains(aksi)) jadwal();
    });

    form.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && event.target.matches('input')) event.preventDefault();
    });

    window.addEventListener('pagehide', () => {
      if (revisi === tersimpan || sedangSimpan) return;
      clearTimeout(timer);
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'same-origin',
        keepalive: true,
      }).catch(() => {});
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (window.feather) window.feather.replace();
    document.querySelectorAll('[data-auto-open]').forEach((modal) => bukaModal(modal.id));

    const toggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('backdrop');
    const tutup = () => {
      sidebar?.classList.remove('open');
      backdrop?.classList.remove('show');
      toggle?.setAttribute('aria-expanded', 'false');
    };
    toggle?.addEventListener('click', () => {
      const terbuka = sidebar.classList.toggle('open');
      backdrop?.classList.toggle('show', terbuka);
      toggle.setAttribute('aria-expanded', String(terbuka));
    });
    backdrop?.addEventListener('click', tutup);

    isiRupiahSemua(document);
    hitungTotal();
    pasangAutosave();
    pasangKonfirmasiHapus();
  });
})();
