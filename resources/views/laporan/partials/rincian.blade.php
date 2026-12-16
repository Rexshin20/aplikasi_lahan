<table class="laporan-table">
  <thead>
    <tr>
      <th style="width:6%;text-align:center">No.</th>
      <th style="width:16%">Tanggal</th>
      <th style="width:52%">{{ $label }}</th>
      <th style="width:26%;text-align:right">Nominal</th>
    </tr>
  </thead>
  <tbody>
    @forelse ($rows as $i => $row)
      <tr>
        <td style="text-align:center">{{ $i + 1 }}</td>
        <td>{{ tanggal_pendek($row->tanggal) }}</td>
        <td>{{ $row->rincian }}</td>
        <td style="text-align:right">{{ rupiah_laporan($row->nominal) }}</td>
      </tr>
    @empty
      <tr><td class="laporan-empty" colspan="4">Tidak ada data.</td></tr>
    @endforelse
  </tbody>
  <tfoot>
    <tr>
      <td colspan="3" style="text-align:right">Jumlah</td>
      <td style="text-align:right">{{ rupiah_laporan($rows->sum('nominal')) }}</td>
    </tr>
  </tfoot>
</table>
