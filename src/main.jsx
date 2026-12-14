import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import {
  Baby, Bell, CalendarDays, ChevronDown, ClipboardCheck, Download,
  FileText, HeartPulse, LayoutDashboard, Menu, Plus, Search,
  Settings, Stethoscope, UserRound, UsersRound, X, CheckCircle2,
  Activity, Clock3, Printer, Smartphone
} from 'lucide-react';
import './styles.css';

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('bidancare_token');
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'Permintaan gagal');
  return payload.data;
}

function mapMother(row) {
  return {
    id: row.id,
    noRm: row.medical_record_number,
    nik: row.nik || '-',
    name: row.full_name,
    age: row.birth_date ? Math.max(0, new Date().getUTCFullYear() - new Date(row.birth_date).getUTCFullYear()) : 0,
    obstetri: `G${row.gravida || 0} P${row.para || 0} A${row.abortion_count || 0}`,
    address: row.address || '-',
    status: 'Terdaftar',
    gestational: '-',
    baby: null
  };
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'patients', label: 'Data Ibu & Bayi', icon: UsersRound },
  { id: 'soap', label: 'Pemeriksaan SOAP', icon: ClipboardCheck },
  { id: 'delivery', label: 'Persalinan & Bayi', icon: Baby },
  { id: 'reports', label: 'Laporan COC/SOAP', icon: FileText },
  { id: 'settings', label: 'Pengaturan', icon: Settings }
];

function Sidebar({ active, setActive, open, setOpen, user, onLogout }) {
  const visibleItems = user?.role === 'super_admin'
    ? [...navItems, { id: 'users', label: 'Manajemen Pengguna', icon: UserRound }]
    : navItems;
  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><HeartPulse size={22} /></div>
          <strong>Bidan<span>Care</span></strong>
          <button className="mobile-close" onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        <div className="facility">
          <div className="facility-icon"><Stethoscope size={18} /></div>
          <div><strong>Puskesmas Sukamaju</strong><small>Unit Kebidanan</small></div>
          <ChevronDown size={15} />
        </div>
        <nav>
          <p className="nav-label">MENU UTAMA</p>
          {visibleItems.map(({ id, label, icon: Icon }) =>
            <button key={id} className={`nav-item ${active === id ? 'active' : ''}`}
              onClick={() => { setActive(id); setOpen(false); }}>
              <Icon size={19} /><span>{label}</span>
            </button>
          )}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => setActive('settings')}><Settings size={19} /><span>Pengaturan</span></button>
          <div className="profile">
            <div className="avatar">{String(user?.name || 'RA').split(' ').map(x => x[0]).join('').slice(0, 2)}</div>
            <div><strong>{user?.name}</strong><small>{user?.role}</small></div>
            <button className="logout-button" title="Logout" onClick={onLogout}>Keluar</button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({ setOpen, search, setSearch, openQr, user, setActive, onLogout }) {
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  return (
    <header className="topbar">
      <button className="menu-button" onClick={() => setOpen(true)}><Menu size={22} /></button>
      <div className="search-box"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama atau nomor rekam medis..." /></div>
      <div className="top-actions">
        <button className="icon-button qr-button" title="Buka dari HP" onClick={openQr}><Smartphone size={20} /></button>
        <div className="header-dropdown">
          <button className="icon-button" title="Notifikasi" onClick={() => { setNotificationOpen(v => !v); setProfileOpen(false); }}><Bell size={20} /><i /></button>
          {notificationOpen && (
            <div className="header-menu notification-menu">
              <strong>Notifikasi</strong>
              <button onClick={() => { setNotificationOpen(false); setActive('patients'); }}><span>Data pasien perlu diperbarui</span><small>Buka daftar pasien</small></button>
              <button onClick={() => { setNotificationOpen(false); setActive('reports'); }}><span>Laporan dapat disusun</span><small>Buka laporan COC/SOAP</small></button>
            </div>
          )}
        </div>
        <div className="header-dropdown">
          <button className="top-profile" title="Menu akun" onClick={() => { setProfileOpen(v => !v); setNotificationOpen(false); }}>
            <div className="avatar small">{String(user?.name || 'RA').split(' ').map(x => x[0]).join('').slice(0, 2)}</div><ChevronDown size={15} />
          </button>
          {profileOpen && (
            <div className="header-menu profile-menu">
              <div className="profile-menu-name"><strong>{user?.name}</strong><small>{user?.role}</small></div>
              <button onClick={() => { setProfileOpen(false); setActive('settings'); }}>Pengaturan akun</button>
              <button className="danger" onClick={onLogout}>Keluar</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function Dashboard({ setActive, setSelected, openRegister, patients, dashboard, user }) {
  const completedCount = typeof dashboard.completed === 'object'
    ? Number(dashboard.completed?.count || 0)
    : Number(dashboard.completed || 0);
  const cards = [
    { icon: UsersRound, tone: 'teal', label: 'Pasien Terdaftar', value: String(dashboard.mothers || 0), detail: 'data ibu aktif' },
    { icon: ClipboardCheck, tone: 'pink', label: 'Pemeriksaan Hari Ini', value: String(dashboard.todayVisits?.length || 0), detail: `${completedCount} kunjungan selesai` },
    { icon: Baby, tone: 'purple', label: 'Pasien Bayi', value: String(dashboard.babies || 0), detail: 'bayi terdaftar' },
    { icon: CheckCircle2, tone: 'orange', label: 'Dokumentasi SOAP', value: String(dashboard.soap || 0), detail: 'rekam medis tercatat' }
  ];
  return (
    <main className="content">
      <div className="page-heading">
        <div><p className="date-label">Senin, 12 Desember 2026</p><h1>Selamat pagi, {user?.name?.split(',')[0] || 'Pengguna'}</h1><p className="subtitle">Ringkasan pelayanan hari ini.</p></div>
        <button className="primary-button" onClick={openRegister}><Plus size={18} />Registrasi Pasien</button>
      </div>
      <section className="stats-grid">
        {cards.map(({ icon: Icon, ...card }) => <article className="stat-card" key={card.label}>
          <div className={`stat-icon ${card.tone}`}><Icon size={21} /></div>
          <div className="stat-copy"><p>{card.label}</p><strong>{card.value}</strong><small>{card.detail}</small></div>
        </article>)}
      </section>
      <section className="dashboard-grid">
        <div className="panel patient-panel">
          <div className="panel-header"><div><h2>Pasien Aktif Hari Ini</h2><p>Data terhubung dengan riwayat SOAP</p></div><button className="text-button" onClick={() => setActive('patients')}>Lihat Semua</button></div>
          <div className="patient-list">
            {patients.slice(0, 5).map(p =>
              <button className="patient-row" key={p.id} onClick={() => { setSelected(p); setActive('soap'); }}>
                <div className="patient-avatar">{p.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</div>
                <div className="patient-main"><strong>{p.name}</strong><small>{p.noRm} · {p.obstetri}</small></div>
                <span className="status-tag">{p.status}</span>
                <ChevronDown size={16} />
              </button>
            )}
          </div>
        </div>
        <aside className="panel quick-panel">
          <div className="panel-header compact"><div><h2>Aksi Cepat</h2><p>Use Case MVP</p></div></div>
          <button onClick={() => setActive('soap')}><ClipboardCheck size={18} /><span><strong>Input Pemeriksaan SOAP</strong><small>Lihat riwayat lintas nakes</small></span></button>
          <button onClick={() => setActive('delivery')}><Baby size={18} /><span><strong>Catat Persalinan</strong><small>Checklist & status bayi</small></span></button>
          <button onClick={() => setActive('reports')}><Printer size={18} /><span><strong>Cetak Laporan COC</strong><small>Gabungan riwayat kunjungan</small></span></button>
        </aside>
      </section>
    </main>
  );
}

function RegisterModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name: '', nik: '', address: '', obstetri: '', phone: '' });
  const [error, setError] = useState('');
  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const submit = () => {
    if (!form.name.trim()) return setError('Nama ibu wajib diisi');
    if (form.nik && !/^\d{16}$/.test(form.nik)) return setError('NIK harus terdiri dari 16 digit');
    setError('');
    onSave(form);
  };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header"><div><h2>Registrasi Pasien Ibu</h2><p>UC-01 · Data ibu dan bayi baru lahir</p></div><button onClick={onClose}><X size={20} /></button></div>
        <div className="form-grid">
          <label>Nama Ibu<input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Nama lengkap" /></label>
          <label>NIK<input value={form.nik} onChange={e => set('nik', e.target.value)} placeholder="16 digit" /></label>
          <label className="wide">Alamat<textarea value={form.address} onChange={e => set('address', e.target.value)} placeholder="Alamat lengkap" /></label>
          <label>Riwayat Obstetri / Penyakit<textarea value={form.obstetri} onChange={e => set('obstetri', e.target.value)} placeholder="Contoh: G2 P1 A0 / hipertensi" /></label>
          <label>Nomor Telepon<input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="08xxxxxxxxxx" /></label>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions"><button className="secondary-button" onClick={onClose}>Batal</button><button className="primary-button" onClick={submit}>Simpan Data Ibu</button></div>
      </div>
    </div>
  );
}

function PatientsPage({ setActive, setSelected, openRegister, search, patients }) {
  const filtered = patients.filter(p => `${p.name} ${p.noRm}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <main className="content">
      <div className="page-heading"><div><p className="date-label">UC-01 · Manajemen Data</p><h1>Data Ibu & Bayi</h1><p className="subtitle">Registrasi dan kelola hubungan data bayi dengan ibu.</p></div><button className="primary-button" onClick={openRegister}><Plus size={18} />Tambah Ibu</button></div>
      <div className="panel table-panel">
        <div className="panel-header"><div><h2>Daftar Pasien Ibu</h2><p>{filtered.length} pasien ditampilkan</p></div></div>
        <div className="table-wrap"><table><thead><tr><th>Pasien</th><th>No. RM / NIK</th><th>Riwayat</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>{filtered.map(p => <tr key={p.id}><td><strong>{p.name}</strong><small className="cell-sub">{p.age} tahun</small></td><td>{p.noRm}<small className="cell-sub">{p.nik}</small></td><td>{p.obstetri}<small className="cell-sub">{p.address}</small></td><td><span className="status-tag">{p.status}</span></td><td><button className="secondary-button" onClick={() => { setSelected(p); setActive('soap'); }}>Buka Profil</button></td></tr>)}</tbody>
        </table></div>
      </div>
    </main>
  );
}

function SoapPage({ selected, setSelected, patients }) {
  const [tab, setTab] = useState('soap');
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ type: 'Hamil', s: '', o: '', a: '', p: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const patient = selected || patients[0];
  useEffect(() => {
    if (!patient) return;
    apiRequest(`/mothers/${patient.id}/soap`)
      .then(rows => setRecords(rows.map(r => ({
        id: r.id,
        type: r.visit_type === 'antenatal' ? 'Hamil' : r.visit_type,
        date: r.visit_date,
        staff: r.staff_name,
        s: r.subjective || '',
        o: r.objective || '',
        a: r.assessment || '',
        p: r.planning || ''
      }))))
      .catch(err => setError(err.message));
  }, [patient?.id]);
  const save = async () => {
    if (!form.s && !form.o) return;
    setSaving(true);
    setError('');
    try {
      const visitType = form.type === 'Hamil' ? 'antenatal' : form.type === 'Bersalin' ? 'labor' : 'postpartum';
      const visit = await apiRequest('/visits', {
        method: 'POST',
        body: JSON.stringify({ mother_id: patient.id, visit_type: visitType, complaints: form.s, clinical_notes: form.o })
      });
      await apiRequest('/soap', {
        method: 'POST',
        body: JSON.stringify({ visit_id: visit.id, subjective: form.s, objective: form.o, assessment: form.a, planning: form.p })
      });
      setForm({ type: 'Hamil', s: '', o: '', a: '', p: '' });
      const rows = await apiRequest(`/mothers/${patient.id}/soap`);
      setRecords(rows.map(r => ({
        id: r.id,
        type: r.visit_type === 'antenatal' ? 'Hamil' : r.visit_type,
        date: r.visit_date,
        staff: r.staff_name,
        s: r.subjective || '',
        o: r.objective || '',
        a: r.assessment || '',
        p: r.planning || ''
      })));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <main className="content soap-page">
      <div className="page-heading"><div><p className="date-label">UC-02 · Pemeriksaan Kolaboratif</p><h1>Profil & Riwayat Pemeriksaan</h1></div></div>
      <div className="profile-bar">
        <div className="patient-avatar large">{patient.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</div>
        <div className="profile-name"><strong>{patient.name}</strong><small>{patient.noRm} · {patient.obstetri} · {patient.gestational}</small></div>
        <select value={patient.id} onChange={e => setSelected(patients.find(p => p.id === Number(e.target.value)))}>
          {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <div className="tabs"><button className={tab === 'soap' ? 'active' : ''} onClick={() => setTab('soap')}>Pemeriksaan SOAP</button><button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>Riwayat kunjungan ({records.length})</button></div>
      {tab === 'soap' ? (
        <div className="soap-grid">
          <section className="panel soap-form">
            <div className="panel-header"><div><h2>Input Pemeriksaan Baru</h2><p>Dicatat oleh Rina Amelia, S.Keb.</p></div><select value={form.type} onChange={e => setForm({...form, type: e.target.value})}><option>Hamil</option><option>Bersalin</option><option>Nifas</option></select></div>
            <div className="soap-fields">
              <label><b>S</b><span>Subjective — keluhan pasien</span><textarea value={form.s} onChange={e => setForm({...form, s: e.target.value})} placeholder="Keluhan dan riwayat subjektif..." /></label>
              <label><b>O</b><span>Objective — tekanan darah & hasil pemeriksaan</span><textarea value={form.o} onChange={e => setForm({...form, o: e.target.value})} placeholder="TD, nadi, suhu, TFU, DJJ..." /></label>
              <label><b>A</b><span>Assessment — penilaian</span><textarea value={form.a} onChange={e => setForm({...form, a: e.target.value})} placeholder="Diagnosis dan kondisi pasien..." /></label>
              <label><b>P</b><span>Planning — rencana asuhan</span><textarea value={form.p} onChange={e => setForm({...form, p: e.target.value})} placeholder="Tindakan, edukasi, kontrol..." /></label>
            </div>
            <div className="form-footer"><small><Clock3 size={14} /> {error || 'Akan tersimpan dengan nama petugas dan waktu.'}</small><button className="primary-button" onClick={save} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Pemeriksaan'}</button></div>
          </section>
          <aside className="panel timeline-panel"><div className="panel-header compact"><div><h2>Riwayat Terakhir</h2></div></div>{records.map(r =>
            <div className="record-card" key={r.id}><div className="record-meta"><span>{r.type}</span><small>{r.date}</small></div><strong>{r.staff}</strong><p>{r.a || r.s}</p></div>
          )}</aside>
        </div>
      ) : (
        <div className="history-list">{records.map(r => <article className="panel history-card" key={r.id}><div className="record-meta"><span>{r.type}</span><small>{r.date} · {r.staff}</small></div><div className="soap-summary"><div><b>S</b><p>{r.s}</p></div><div><b>O</b><p>{r.o}</p></div><div><b>A</b><p>{r.a}</p></div><div><b>P</b><p>{r.p}</p></div></div></article>)}</div>
      )}
    </main>
  );
}

function DeliveryPage({ selected, patients }) {
  const patient = selected || patients[0];
  const checklist = ['Persiapan persalinan', 'Pemantauan kala I', 'Pemberian oksitosin', 'Pencatatan waktu lahir', 'Pemeriksaan bayi baru lahir', 'IMD dan Hepatitis B', 'Pemantauan kala IV', 'Kelengkapan berkas kelahiran'];
  const [checked, setChecked] = useState([0, 1, 2, 3, 4, 5]);
  const [savedBaby, setSavedBaby] = useState(false);
  const [babyError, setBabyError] = useState('');
  const [babyForm, setBabyForm] = useState({ birthDate: '2026-12-12T08:30', weight: '3200', length: '49', imd: 'done', hepatitis: 'done' });
  const saveBaby = async () => {
    if (!patient) return;
    setBabyError('');
    try {
      await apiRequest('/babies', {
        method: 'POST',
        body: JSON.stringify({
          mother_id: patient.id,
          temporary_name: `Bayi Ny. ${patient.name}`,
          birth_date: babyForm.birthDate,
          birth_weight: Number(babyForm.weight),
          birth_length: Number(babyForm.length),
          imd_status: babyForm.imd,
          hepatitis_b_status: babyForm.hepatitis
        })
      });
      setSavedBaby(true);
    } catch (err) {
      setBabyError(err.message);
    }
  };
  return (
    <main className="content">
      <div className="page-heading"><div><p className="date-label">UC-03 · Checklist Persalinan</p><h1>Persalinan & Kelahiran</h1><p className="subtitle">Ibu: {patient.name}</p></div></div>
      <div className="delivery-grid">
        <section className="panel">
          <div className="panel-header"><div><h2>Checklist Ringkas Tahapan</h2><p>{checked.length} dari {checklist.length} langkah tercatat</p></div></div>
          <div className="checklist">{checklist.map((item, i) => <label key={item} className={checked.includes(i) ? 'checked' : ''}><input type="checkbox" checked={checked.includes(i)} onChange={() => setChecked(c => c.includes(i) ? c.filter(v => v !== i) : [...c, i])} /><span>{String(i + 1).padStart(2, '0')}</span><strong>{item}</strong></label>)}</div>
        </section>
        <section className="panel baby-form">
          <div className="panel-header"><div><h2>Data Bayi Baru Lahir</h2><p>Terhubung otomatis ke data ibu</p></div></div>
          <div className="baby-fields">
            <label>Nama Sementara<input value={`Bayi Ny. ${patient.name}`} readOnly /></label>
            <label>Waktu Lahir<input type="datetime-local" value={babyForm.birthDate} onChange={e => setBabyForm(v => ({ ...v, birthDate: e.target.value }))} /></label>
            <label>Berat Badan (gram)<input type="number" value={babyForm.weight} onChange={e => setBabyForm(v => ({ ...v, weight: e.target.value }))} /></label>
            <label>Panjang Badan (cm)<input type="number" value={babyForm.length} onChange={e => setBabyForm(v => ({ ...v, length: e.target.value }))} /></label>
            <label>IMD<select value={babyForm.imd} onChange={e => setBabyForm(v => ({ ...v, imd: e.target.value }))}><option value="not_done">Belum Dilakukan</option><option value="done">Dilakukan</option></select></label>
            <label>Hepatitis B0<select value={babyForm.hepatitis} onChange={e => setBabyForm(v => ({ ...v, hepatitis: e.target.value }))}><option value="not_done">Belum</option><option value="done">Sudah</option></select></label>
          </div>
          <div className="document-checks"><strong>Status Berkas</strong><label><input type="checkbox" /> Surat Keterangan Lahiran</label><label><input type="checkbox" /> Kelengkapan Akta Kelahiran</label></div>
          {babyError && <p className="form-error">{babyError}</p>}
          <button className="primary-button full-button" onClick={saveBaby}>{savedBaby ? <><CheckCircle2 size={18} /> Data Bayi Tersimpan</> : 'Simpan Data Kelahiran'}</button>
        </section>
      </div>
    </main>
  );
}

function ReportsPage({ selected, patients }) {
  const patient = selected || patients[0];
  const [format, setFormat] = useState('COC');
  const [downloaded, setDownloaded] = useState(false);
  return (
    <main className="content">
      <div className="page-heading"><div><p className="date-label">UC-04 · Pelaporan Otomatis</p><h1>Laporan SOAP & COC</h1><p className="subtitle">Gabungkan seluruh riwayat kunjungan tanpa mengetik ulang.</p></div></div>
      <div className="report-layout">
        <aside className="panel report-settings">
          <div className="panel-header"><div><h2>Pengaturan Laporan</h2></div></div>
          <label>Pasien<select value={patient.id} onChange={() => {}}><option value={patient.id}>{patient.name} — {patient.noRm}</option></select></label>
          <label>Jenis Laporan<div className="format-switch"><button className={format === 'COC' ? 'active' : ''} onClick={() => setFormat('COC')}>COC</button><button className={format === 'SOAP' ? 'active' : ''} onClick={() => setFormat('SOAP')}>SOAP</button></div></label>
          <button className="primary-button full-button" onClick={() => setDownloaded(true)}><Download size={18} /> Unduh PDF</button>
          {downloaded && <p className="download-success"><CheckCircle2 size={15} /> Laporan {format} siap dicetak</p>}
        </aside>
        <section className="report-paper">
          <div className="report-title"><div className="brand-mark"><HeartPulse size={18} /></div><div><strong>Puskesmas Sukamaju</strong><small>Laporan {format} Asuhan Kebidanan</small></div></div>
          <div className="report-patient"><strong>{patient.name}</strong><span>{patient.noRm} · {patient.obstetri}</span></div>
          <h3>Ringkasan Riwayat Kunjungan</h3>
          <div className="report-entry"><div><strong>12 Desember 2026 · 08:30</strong><small>Bidan Maya · Jenis: Hamil</small></div><p><b>S:</b> Keluhan pusing ringan, gerak janin aktif.</p><p><b>O:</b> TD 118/78 mmHg, TFU 30 cm, DJJ 140x/menit.</p><p><b>A:</b> Kehamilan aterm, tidak ada tanda bahaya.</p><p><b>P:</b> Lanjut ANC 2 minggu, kontrol jika keluhan bertambah.</p></div>
          <div className="report-footer"><span>Dicetak: 12 Desember 2026</span><strong>Rina Amelia, S.Keb.</strong></div>
        </section>
      </div>
    </main>
  );
}

function MobileQrModal({ onClose }) {
  const mobileUrl = 'http://192.168.12.131:5173';
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const canvas = document.getElementById('mobile-app-qr');
    if (canvas) {
      QRCode.toCanvas(canvas, mobileUrl, {
        width: 220,
        margin: 2,
        color: { dark: '#1d2939', light: '#ffffff' }
      });
    }
  }, []);

  const copyUrl = async () => {
    await navigator.clipboard?.writeText(mobileUrl);
    setCopied(true);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="qr-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div><h2>Buka aplikasi dari HP</h2><p>Pindai QR atau gunakan alamat jaringan</p></div>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <div className="qr-content">
          <div className="qr-frame"><canvas id="mobile-app-qr" /></div>
          <div className="qr-instruction">
            <Smartphone size={20} />
            <strong>Pastikan HP terhubung ke Wi-Fi yang sama</strong>
          </div>
          <button className="url-copy" onClick={copyUrl}>
            <span>{mobileUrl}</span><b>{copied ? 'Tersalin' : 'Salin'}</b>
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsPage({ user }) {
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', phone: '', facility_name: user?.facility_name || '' });
  const [password, setPassword] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [message, setMessage] = useState('');
  const [settings, setSettings] = useState({});
  useEffect(() => {
    if (user?.role === 'super_admin') {
      apiRequest('/settings').then(rows => setSettings(Object.fromEntries(rows.map(row => [row.setting_key, row.setting_value])))).catch(() => {});
    }
  }, [user?.role]);
  const changePassword = async () => {
    try {
      await apiRequest('/auth/change-password', { method: 'POST', body: JSON.stringify(password) });
      setMessage('Password berhasil diubah. Silakan login kembali.');
      setPassword({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setMessage(err.message);
    }
  };
  const saveSettings = async () => {
    try {
      await apiRequest('/settings', { method: 'PUT', body: JSON.stringify({ settings }) });
      setMessage('Pengaturan sistem berhasil disimpan.');
    } catch (err) {
      setMessage(err.message);
    }
  };
  return (
    <main className="content">
      <div className="page-heading"><div><p className="date-label">Pengaturan Akun & Sistem</p><h1>Pengaturan</h1></div></div>
      {message && <div className="app-alert">{message}</div>}
      <div className="settings-grid">
        <section className="panel settings-card">
          <div className="panel-header"><div><h2>Profil Pengguna</h2></div></div>
          <div className="settings-fields">
            <label>Nama Lengkap<input value={profile.name} onChange={e => setProfile(v => ({ ...v, name: e.target.value }))} /></label>
            <label>Email<input type="email" value={profile.email} onChange={e => setProfile(v => ({ ...v, email: e.target.value }))} /></label>
            <label>Nomor Telepon<input value={profile.phone} onChange={e => setProfile(v => ({ ...v, phone: e.target.value }))} /></label>
            <label>Fasilitas<input value={profile.facility_name} onChange={e => setProfile(v => ({ ...v, facility_name: e.target.value }))} /></label>
          </div>
        </section>
        <section className="panel settings-card">
          <div className="panel-header"><div><h2>Ubah Password</h2></div></div>
          <div className="settings-fields">
            <label>Password Lama<input type="password" value={password.old_password} onChange={e => setPassword(v => ({ ...v, old_password: e.target.value }))} /></label>
            <label>Password Baru<input type="password" value={password.new_password} onChange={e => setPassword(v => ({ ...v, new_password: e.target.value }))} /></label>
            <label>Konfirmasi Password Baru<input type="password" value={password.confirm_password} onChange={e => setPassword(v => ({ ...v, confirm_password: e.target.value }))} /></label>
          </div>
          <button className="primary-button full-button" onClick={changePassword}>Simpan Password</button>
        </section>
        {user?.role === 'super_admin' && (
          <section className="panel settings-card settings-wide">
            <div className="panel-header"><div><h2>Pengaturan Sistem</h2></div></div>
            <div className="settings-fields">
              <label>Nama Aplikasi<input value={settings.app_name || ''} onChange={e => setSettings(v => ({ ...v, app_name: e.target.value }))} /></label>
              <label>Nama Fasilitas<input value={settings.facility_name || ''} onChange={e => setSettings(v => ({ ...v, facility_name: e.target.value }))} /></label>
              <label>Alamat Fasilitas<textarea value={settings.facility_address || ''} onChange={e => setSettings(v => ({ ...v, facility_address: e.target.value }))} /></label>
              <label>Zona Waktu<input value={settings.timezone || 'Asia/Jakarta'} onChange={e => setSettings(v => ({ ...v, timezone: e.target.value }))} /></label>
            </div>
            <button className="primary-button full-button" onClick={saveSettings}>Simpan Pengaturan Sistem</button>
          </section>
        )}
      </div>
    </main>
  );
}

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('');
  const refresh = () => apiRequest('/users').then(setUsers).catch(err => setMessage(err.message));
  useEffect(() => { refresh(); }, []);
  const changeStatus = async (id, status) => {
    try {
      await apiRequest(`/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ account_status: status }) });
      refresh();
    } catch (err) {
      setMessage(err.message);
    }
  };
  return (
    <main className="content">
      <div className="page-heading"><div><p className="date-label">SUPER ADMIN</p><h1>Manajemen Pengguna</h1></div></div>
      {message && <div className="app-alert">{message}</div>}
      <div className="panel table-panel">
        <div className="table-wrap">
          <table><thead><tr><th>Pengguna</th><th>Role</th><th>Fasilitas</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>{users.map(user => <tr key={user.id}>
              <td><strong>{user.full_name}</strong><small className="cell-sub">{user.username} · {user.email}</small></td>
              <td>{user.role_name}</td><td>{user.facility_name || '-'}</td>
              <td><span className="status-tag">{user.account_status}</span></td>
              <td>
                {user.account_status === 'pending_verification'
                  ? <button className="secondary-button" onClick={() => changeStatus(user.id, 'active')}>Verifikasi</button>
                  : <button className="secondary-button" onClick={() => changeStatus(user.id, user.account_status === 'suspended' ? 'active' : 'suspended')}>{user.account_status === 'suspended' ? 'Aktifkan' : 'Suspend'}</button>}
              </td>
            </tr>)}</tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [mode, setMode] = useState('login');
  const [registerForm, setRegisterForm] = useState({ full_name: '', nik: '', email: '', phone: '', address: '', birth_place: '', birth_date: '', professional_id: '', sip_number: '', facility_name: '', username: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async event => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || 'Login gagal');
      localStorage.setItem('bidancare_token', payload.data.token);
      localStorage.setItem('bidancare_user', JSON.stringify(payload.data.user));
      onLogin(payload.data.user);
    } catch (err) {
      setError(err instanceof TypeError
        ? 'Tidak dapat terhubung ke server API. Pastikan backend berjalan di http://127.0.0.1:3001.'
        : err.message);
    } finally {
      setLoading(false);
    }
  };
  const submitForgot = async event => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ username_or_email: form.username }) });
      setError('Jika akun ditemukan, instruksi reset telah diproses.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const submitRegister = async event => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/register-midwife', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerForm)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || 'Registrasi gagal');
      setError(payload.message);
      setMode('login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="login-page">
      <form className="login-card register-card" onSubmit={mode === 'forgot' ? submitForgot : mode === 'register' ? submitRegister : submit}>
        <div className="brand login-brand"><div className="brand-mark"><HeartPulse size={22} /></div><strong>Bidan<span>Care</span></strong></div>
        <h1>{mode === 'login' ? 'Masuk Sistem' : mode === 'forgot' ? 'Lupa Password' : 'Registrasi Bidan'}</h1>
        <p>Sistem Informasi Dokumentasi & Asuhan Kebidanan</p>
        {mode === 'login' && <>
          <label>Username atau Email<input value={form.username} onChange={e => setForm(v => ({ ...v, username: e.target.value }))} required /></label>
          <label>Password<input type="password" value={form.password} onChange={e => setForm(v => ({ ...v, password: e.target.value }))} required /></label>
        </>}
        {mode === 'forgot' && <label>Username atau Email<input value={form.username} onChange={e => setForm(v => ({ ...v, username: e.target.value }))} required /></label>}
        {mode === 'register' && <div className="register-fields">
          <label>Nama Lengkap<input value={registerForm.full_name} onChange={e => setRegisterForm(v => ({ ...v, full_name: e.target.value }))} required /></label>
          <label>NIK<input value={registerForm.nik} onChange={e => setRegisterForm(v => ({ ...v, nik: e.target.value }))} required /></label>
          <label>Email<input type="email" value={registerForm.email} onChange={e => setRegisterForm(v => ({ ...v, email: e.target.value }))} required /></label>
          <label>Nomor Telepon<input value={registerForm.phone} onChange={e => setRegisterForm(v => ({ ...v, phone: e.target.value }))} required /></label>
          <label>Alamat<input value={registerForm.address} onChange={e => setRegisterForm(v => ({ ...v, address: e.target.value }))} /></label>
          <label>Tempat Lahir<input value={registerForm.birth_place} onChange={e => setRegisterForm(v => ({ ...v, birth_place: e.target.value }))} /></label>
          <label>Tanggal Lahir<input type="date" value={registerForm.birth_date} onChange={e => setRegisterForm(v => ({ ...v, birth_date: e.target.value }))} /></label>
          <label>Nomor STR / Identitas Profesional<input value={registerForm.professional_id} onChange={e => setRegisterForm(v => ({ ...v, professional_id: e.target.value }))} /></label>
          <label>Nomor SIP<input value={registerForm.sip_number} onChange={e => setRegisterForm(v => ({ ...v, sip_number: e.target.value }))} /></label>
          <label>Fasilitas Kesehatan<input value={registerForm.facility_name} onChange={e => setRegisterForm(v => ({ ...v, facility_name: e.target.value }))} /></label>
          <label>Username<input value={registerForm.username} onChange={e => setRegisterForm(v => ({ ...v, username: e.target.value }))} required /></label>
          <label>Password<input type="password" value={registerForm.password} onChange={e => setRegisterForm(v => ({ ...v, password: e.target.value }))} required /></label>
          <label>Konfirmasi Password<input type="password" value={registerForm.confirm_password} onChange={e => setRegisterForm(v => ({ ...v, confirm_password: e.target.value }))} required /></label>
        </div>}
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button full-button" disabled={loading}>{loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : mode === 'forgot' ? 'Kirim Permintaan' : 'Ajukan Registrasi'}</button>
        <div className="login-links">
          {mode !== 'login' && <button type="button" onClick={() => { setMode('login'); setError(''); }}>Masuk</button>}
          {mode === 'login' && <>
            <button type="button" onClick={() => setMode('forgot')}>Lupa password</button>
            <button type="button" onClick={() => setMode('register')}>Daftar sebagai bidan</button>
          </>}
        </div>
      </form>
    </main>
  );
}

function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bidancare_user') || 'null'); } catch { return null; }
  });
  const [patients, setPatients] = useState([]);
  const [dashboard, setDashboard] = useState({});
  const [loadError, setLoadError] = useState('');
  const [active, setActive] = useState('dashboard');
  const [open, setOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [search, setSearch] = useState('');
  useEffect(() => {
    if (!user) return;
    Promise.all([apiRequest('/mothers'), apiRequest('/dashboard')])
      .then(([motherRows, dashboardData]) => {
        const mapped = motherRows.map(mapMother);
        setPatients(mapped);
        setSelected(current => current || mapped[0] || null);
        setDashboard(dashboardData);
      })
      .catch(err => setLoadError(err.message));
  }, [user]);
  const openRegister = () => setRegisterOpen(true);
  const savePatient = async form => {
    if (!form.name) return;
    try {
      await apiRequest('/mothers', {
        method: 'POST',
        body: JSON.stringify({
          full_name: form.name,
          nik: form.nik,
          address: form.address,
          notes: form.obstetri,
          phone: form.phone
        })
      });
      const rows = await apiRequest('/mothers');
      const mapped = rows.map(mapMother);
      setPatients(mapped);
      setSelected(mapped.find(p => p.name === form.name) || mapped[0] || null);
      setRegisterOpen(false);
    } catch (err) {
      setLoadError(err.message);
    }
  };
  const logout = async () => {
    try { await apiRequest('/auth/logout', { method: 'POST' }); } catch (_) {}
    localStorage.removeItem('bidancare_token');
    localStorage.removeItem('bidancare_user');
    setUser(null);
  };
  if (!user) return <LoginPage onLogin={setUser} />;
  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={setActive} open={open} setOpen={setOpen} user={user} onLogout={logout} />
      <div className="main-shell">
        <Header setOpen={setOpen} search={search} setSearch={setSearch} openQr={() => setQrOpen(true)} user={user} setActive={setActive} onLogout={logout} />
        {loadError && <div className="app-alert">{loadError}</div>}
        {active === 'dashboard' && <Dashboard setActive={setActive} setSelected={setSelected} openRegister={openRegister} patients={patients} dashboard={dashboard} user={user} />}
        {active === 'patients' && <PatientsPage setActive={setActive} setSelected={setSelected} openRegister={openRegister} search={search} patients={patients} />}
        {active === 'soap' && <SoapPage selected={selected} setSelected={setSelected} patients={patients} />}
        {active === 'delivery' && <DeliveryPage selected={selected} patients={patients} />}
        {active === 'reports' && <ReportsPage selected={selected} patients={patients} />}
        {active === 'settings' && <SettingsPage user={user} />}
        {active === 'users' && user?.role === 'super_admin' && <UsersPage />}
      </div>
      {registerOpen && <RegisterModal onClose={() => setRegisterOpen(false)} onSave={savePatient} />}
      {qrOpen && <MobileQrModal onClose={() => setQrOpen(false)} />}
    </div>
  );
}

const rootContainer = document.getElementById('root');
if (!globalThis.__bidancareRoot) globalThis.__bidancareRoot = createRoot(rootContainer);
globalThis.__bidancareRoot.render(<App />);
