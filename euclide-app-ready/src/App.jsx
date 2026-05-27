import React, { useMemo, useState } from 'react'
import { BadgeCheck, CalendarDays, ChevronDown, Home, Info, LayoutGrid, Lock, LogOut, MapPin, Menu, UserCircle2 } from 'lucide-react'

const INITIAL_PASSWORD = 'EUCLIDE2025!'
const EMAIL_DOMAIN = 'euclidesrl.com'

const floors = [
  {
    name: 'SECONDO PIANO',
    rooms: [
      { name: 'Stanza 1', total: 2, fixedSeats: [{ seat: 1, name: 'TARANTINI' }, { seat: 2, name: 'PRAMPOLINI' }], members: ['TARANTINI', 'PRAMPOLINI'] },
      { name: 'Stanza 2', total: 10, fixedSeats: [{ seat: 1, name: 'PITTARI' }, { seat: 10, name: 'ARNAUDO' }], members: ['PITTARI', 'SOMALE', 'CARBONE', 'QUARANTA', 'PICCIRILLO', 'PEPE', 'MAROTTA', 'MAZZONE', 'MESSINA', 'ARNAUDO'] },
      { name: 'Stanza 3', total: 10, fixedSeats: [{ seat: 1, name: 'CAPUZZO' }, { seat: 3, name: 'ZANON' }, { seat: 4, name: 'ALBONICO' }], members: ['CAPUZZO', 'PEROSINO', 'ZANON', 'ALBONICO', 'MUNARI', 'CERRUTI', 'BERRUTO', 'GRAJALES', 'BIANCO', 'DE SANTIS'] },
      { name: 'Stanza 4', total: 4, fixedSeats: [], members: [] },
      { name: 'Stanza 5', total: 6, fixedSeats: [{ seat: 4, name: 'VALLONE' }, { seat: 5, name: 'ANZOISE' }, { seat: 6, name: 'TOSSUTI' }], members: ['SCIVOLI', 'CARBONERO', 'BALBO', 'VALLONE', 'ANZOISE', 'TOSSUTI'] },
      { name: 'Stanza 6', total: 4, fixedSeats: [{ seat: 3, name: 'PELLERITO' }, { seat: 4, name: 'NADAL' }], members: ['ROTUNDO', 'BENVENUTI', 'PELLERITO', 'NADAL'] },
      { name: 'Stanza 7', total: 2, fixedSeats: [{ seat: 1, name: 'BIGANDO' }, { seat: 2, name: 'MARITANO' }], members: ['BIGANDO', 'MARITANO'] },
    ],
  },
  {
    name: 'PRIMO PIANO',
    rooms: [
      { name: 'Stanza 1', total: 10, fixedSeats: [{ seat: 4, name: 'DE LENTINIS' }, { seat: 9, name: 'FANTOZZI' }, { seat: 10, name: 'TERLIZZI' }], members: ['SCARAFIA', 'LONGHITANO', 'MOLINO', 'DE LENTINIS', 'ROMANO', 'LATINA', 'ABRATE', 'RUSSO', 'FANTOZZI', 'TERLIZZI'] },
      { name: 'Stanza 2', total: 10, fixedSeats: [{ seat: 9, name: 'RECCHIA' }, { seat: 10, name: 'BERNARDI' }], members: ['SERGI', 'ABOUALY', 'MIRZAEITALABARI', 'BIONDO', 'GIOMPAPA', 'CUCCAROLLO', 'MOLON', 'SILVESTRI', 'RECCHIA', 'BERNARDI'] },
      { name: 'Stanza 3', total: 10, fixedSeats: [{ seat: 1, name: 'IENNARELLA' }, { seat: 9, name: 'RAMELLA' }], members: ['IENNARELLA', 'LOMELLO', 'BONTEMPO', 'COLELLA', 'ZOCCALI', 'LONARDO', 'SCAIOLA', 'SIBONI', 'RAMELLA', 'CATALANO'] },
    ],
  },
]

const extraUsers = [
  { name: 'ANDREA SBARDOLINI', floor: 'PRIMO PIANO', room: 'Stanza 1' },
  { name: 'STEFANIA PRANDI', floor: 'PRIMO PIANO', room: 'Stanza 1' },
  { name: 'ALESSIA CERVELLI', floor: 'PRIMO PIANO', room: 'Stanza 2' },
  { name: 'RUFFINO', floor: 'PRIMO PIANO', room: 'Stanza 3' },
]

const specialUsers = [
  { name: 'MORANDO', email: `morando@${EMAIL_DOMAIN}`, floor: null, room: null, role: 'admin', title: 'CEO test' },
  { name: 'SIVIERI', email: `sivieri@${EMAIL_DOMAIN}`, floor: null, room: null, role: 'admin', title: 'CFO test' },
  { name: 'PRAMPOLINI', email: `prampolini@${EMAIL_DOMAIN}`, floor: 'SECONDO PIANO', room: 'Stanza 1', role: 'admin', title: 'Admin' },
  { name: 'BIGANDO', email: `bigando@${EMAIL_DOMAIN}`, floor: 'SECONDO PIANO', room: 'Stanza 7', role: 'admin', title: 'Admin' },
]

function normalizeEmailPart(name) {
  return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
}
function makeEmail(name) { return `${normalizeEmailPart(name)}@${EMAIL_DOMAIN}` }

const roomUsers = floors.flatMap((floor) =>
  floor.rooms.flatMap((room) =>
    room.members
      .filter((name) => !room.fixedSeats.some((s) => s.name === name))
      .map((name) => ({ name, email: makeEmail(name), floor: floor.name, room: room.name, role: 'user' }))
  )
)

const allUsers = [...roomUsers, ...extraUsers.map((u) => ({ ...u, email: makeEmail(u.name), role: 'user', title: '' })), ...specialUsers].filter(
  (u, index, arr) => arr.findIndex((x) => x.email === u.email) === index,
)

function getRoom(floorName, roomName) {
  return floors.find((f) => f.name === floorName)?.rooms.find((r) => r.name === roomName) ?? floors[0].rooms[0]
}
function buildSeats(room) {
  return Array.from({ length: room.total }, (_, index) => {
    const seatNumber = index + 1
    const fixedSeat = room.fixedSeats.find((s) => s.seat === seatNumber)
    return { id: String(seatNumber), fixedName: fixedSeat?.name ?? null }
  })
}
function findUserByEmail(emailInput) {
  const trimmed = emailInput.trim().toLowerCase()
  const normalized = trimmed.includes('@') ? trimmed : `${trimmed}@${EMAIL_DOMAIN}`
  return allUsers.find((u) => u.email.toLowerCase() === normalized)
}
function parseISODate(iso) { return new Date(`${iso}T00:00:00Z`) }
function formatISODate(date) { return date.toISOString().slice(0, 10) }
function addDaysISO(iso, days) { const d = parseISODate(iso); d.setUTCDate(d.getUTCDate() + days); return formatISODate(d) }
function dateRange(start, end) { const out = []; let cur = start; while (cur <= end) { out.push(cur); cur = addDaysISO(cur, 1) } return out }
function bookingDates(booking) { if (booking.periodType === 'single') return [booking.periodStart]; if (booking.periodType === 'week') return dateRange(booking.periodStart, addDaysISO(booking.periodStart, 6)); if (booking.periodType === 'range') return dateRange(booking.periodStart, booking.periodEnd); return [] }
function overlapsDay(booking, day) { return bookingDates(booking).includes(day) }
function formatDayLabel(day) { return parseISODate(day).toLocaleDateString('it-IT', { weekday: 'short', day: '2-digit', month: 'short' }) }
function roomOccupancy(room, floorName, day, bookings) {
  const occupiedSeats = new Set()
  bookings.forEach((b) => { if (b.floor === floorName && b.room === room.name && overlapsDay(b, day)) occupiedSeats.add(b.seatId) })
  const occupied = room.fixedSeats.length + occupiedSeats.size
  const free = Math.max(room.total - occupied, 0)
  const percent = room.total ? Math.round((occupied / room.total) * 100) : 0
  return { occupied, free, percent }
}
function officeOccupancy(day, bookings) {
  let occupied = 0
  let total = 0
  floors.forEach((floor) => {
    floor.rooms.forEach((room) => {
      total += room.total
      occupied += roomOccupancy(room, floor.name, day, bookings).occupied
    })
  })
  return { occupied, free: Math.max(total - occupied, 0), percent: total ? Math.round((occupied / total) * 100) : 0, total }
}
function BookingRow({ booking }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
      <div className="font-medium text-slate-900">{booking.periodLabel}</div>
      <div className="text-slate-600">{booking.floor} / {booking.room} - Posto {booking.seatId}</div>
    </div>
  )
}

function SvgLogo({ compact = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: compact ? 10 : 12 }}>
      <svg width={compact ? '44' : '56'} height={compact ? '44' : '56'} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="EUCLIDE logo">
        <defs>
          <linearGradient id="g1" x1="14" y1="12" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffb347" />
            <stop offset="0.45" stopColor="#e53935" />
            <stop offset="1" stopColor="#7c1cff" />
          </linearGradient>
          <linearGradient id="g2" x1="16" y1="16" x2="60" y2="56" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffd36e" />
            <stop offset="1" stopColor="#ff6b6b" />
          </linearGradient>
        </defs>
        <circle cx="36" cy="36" r="32" fill="url(#g1)" opacity="0.12" />
        <path d="M20 42c6 10 17 18 28 18 9 0 15-4 15-11 0-8-6-12-15-14-8-2-17-1-24-6-4-3-5-7-2-12 3-5 8-7 14-7 7 0 14 3 20 8" stroke="url(#g2)" strokeWidth="6" strokeLinecap="round" />
        <path d="M16 30c2-8 11-14 20-14 8 0 15 3 20 8" stroke="url(#g1)" strokeWidth="6" strokeLinecap="round" opacity="0.95" />
        <path d="M24 48c6 4 13 6 20 6 8 0 15-3 20-8" stroke="url(#g1)" strokeWidth="6" strokeLinecap="round" opacity="0.95" />
      </svg>
      {!compact ? (
        <div>
          <div className="brand-title">EUCLIDE</div>
          <div className="brand-sub">Heartbeat of Engineering</div>
        </div>
      ) : null}
    </div>
  )
}

export default function DeskBookingApp() {
  const defaultUser = allUsers[0] ?? { name: '', email: '', floor: 'SECONDO PIANO', room: 'Stanza 1', role: 'user' }
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPassword2, setNewPassword2] = useState('')
  const [passwords, setPasswords] = useState(() => Object.fromEntries(allUsers.map((u) => [u.email, INITIAL_PASSWORD])))
  const [loggedUser, setLoggedUser] = useState(null)
  const [mustChangePassword, setMustChangePassword] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [bookings, setBookings] = useState([])
  const [activeView, setActiveView] = useState('dashboard')
  const [adminWeekStart, setAdminWeekStart] = useState('2025-05-26')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [selectedFloor, setSelectedFloor] = useState(defaultUser.floor)
  const [selectedRoomName, setSelectedRoomName] = useState(defaultUser.room)
  const [selectedUserName, setSelectedUserName] = useState(defaultUser.name)
  const [bookingType, setBookingType] = useState('single')
  const [singleDate, setSingleDate] = useState('2025-05-28')
  const [rangeStart, setRangeStart] = useState('2025-05-28')
  const [rangeEnd, setRangeEnd] = useState('2025-05-30')
  const [selectedSeat, setSelectedSeat] = useState(null)

  const currentUser = loggedUser ?? defaultUser
  const currentFloor = floors.find((f) => f.name === selectedFloor) ?? floors[0]
  const currentRoom = getRoom(selectedFloor, selectedRoomName)
  const currentSeats = buildSeats(currentRoom)
  const visibleUsers = allUsers.filter((u) => u.floor === selectedFloor && u.room === selectedRoomName && u.role !== 'admin')
  const isAdmin = currentUser.role === 'admin'

  const periodKey = bookingType === 'single' ? `single:${singleDate}` : bookingType === 'week' ? `week:${singleDate}` : `range:${rangeStart}-${rangeEnd}`
  const periodLabel = bookingType === 'single' ? singleDate : bookingType === 'week' ? `Settimana del ${singleDate}` : `${rangeStart} → ${rangeEnd}`
  const roomBookings = bookings.filter((b) => b.floor === selectedFloor && b.room === selectedRoomName && b.periodKey === periodKey)
  const myBookings = bookings.filter((b) => b.bookedBy === currentUser.name)
  const bookingMap = Object.fromEntries(roomBookings.map((b) => [b.seatId, b]))

  function handleLogin() {
    const user = findUserByEmail(loginEmail)
    if (!user) return setLoginError('Email non riconosciuta')
    const currentStoredPassword = passwords[user.email] ?? INITIAL_PASSWORD
    if (loginPassword.trim() !== currentStoredPassword) return setLoginError('Password non valida')
    setLoginError('')
    setLoggedUser(user)
    setMustChangePassword(currentStoredPassword === INITIAL_PASSWORD)
    setSelectedFloor(user.floor ?? floors[0].name)
    setSelectedRoomName(user.room ?? floors[0].rooms[0].name)
    setSelectedUserName(user.name)
    setActiveView('dashboard')
    setMobileMenuOpen(false)
  }

  function handlePasswordChange() {
    if (!newPassword || newPassword.length < 6) return setLoginError('La nuova password deve avere almeno 6 caratteri')
    if (newPassword !== newPassword2) return setLoginError('Le due password non coincidono')
    setPasswords((prev) => ({ ...prev, [currentUser.email]: newPassword }))
    setMustChangePassword(false)
    setLoginPassword(newPassword)
    setLoginError('')
  }

  function handleBook() {
    if (!selectedSeat) return
    const seat = currentSeats.find((s) => s.id === selectedSeat)
    if (!seat || seat.fixedName || bookingMap[selectedSeat]) return
    setBookings((prev) => [
      ...prev,
      {
        floor: selectedFloor,
        room: selectedRoomName,
        seatId: selectedSeat,
        bookedBy: currentUser.name,
        periodKey,
        periodLabel,
        periodType: bookingType,
        periodStart: bookingType === 'range' ? rangeStart : singleDate,
        periodEnd: bookingType === 'range' ? rangeEnd : bookingType === 'week' ? addDaysISO(singleDate, 6) : singleDate,
        timestamp: new Date().toISOString(),
      },
    ])
    setSelectedSeat(null)
  }

  const totalSeats = floors.reduce((sum, f) => sum + f.rooms.reduce((acc, room) => acc + room.total, 0), 0)
  const totalFixed = floors.reduce((sum, f) => sum + f.rooms.reduce((acc, room) => acc + room.fixedSeats.length, 0), 0)

  function sidebarButton(view, label, Icon) {
    return (
      <button onClick={() => { setActiveView(view); setMobileMenuOpen(false) }} className={`nav-btn ${activeView === view ? 'active' : ''} ${view === 'admin-calendar' ? 'admin' : ''}`}>
        <Icon size={16} />
        {label}
      </button>
    )
  }

  function navItem(view, label, Icon) {
    return (
      <button onClick={() => setActiveView(view)} className={`nav-btn ${activeView === view ? 'active' : ''}`}>
        <Icon size={16} />
        {label}
      </button>
    )
  }

  function renderAdminCalendar() {
    const days = Array.from({ length: 7 }, (_, i) => addDaysISO(adminWeekStart, i))
    return (
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Calendario occupazione admin</h2>
          <div className="muted" style={{ fontSize: 14 }}>Stanza per stanza, giorno per giorno</div>
        </div>
        <div className="card-body" style={{ display: 'grid', gap: 18 }}>
          <div style={{ display: 'grid', gap: 12, alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#334155' }}>Settimana di partenza</div>
              <input className="input" type="date" value={adminWeekStart} onChange={(e) => setAdminWeekStart(e.target.value)} style={{ marginTop: 8, maxWidth: 220 }} />
            </div>
            <div className="hero-card">
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Indice medio ufficio</div>
              <div style={{ marginTop: 12, display: 'grid', gap: 10, gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
                {days.map((day) => {
                  const summary = officeOccupancy(day, bookings)
                  return (
                    <div key={day} style={{ border: '1px solid #e2e8f0', borderRadius: 18, background: '#fff', padding: 12, textAlign: 'center' }}>
                      <div style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: '#64748b' }}>{formatDayLabel(day)}</div>
                      <div style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{summary.occupied}/{summary.total}</div>
                      <div style={{ fontSize: 12, color: '#475569' }}>{summary.free} libere · {summary.percent}%</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {floors.map((floor) => (
            <div key={floor.name} style={{ display: 'grid', gap: 12 }}>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{floor.name}</div>
              <div className="card table-card">
                <table className="table">
                  <thead>
                    <tr>
                      <th className="sticky-col">Stanza</th>
                      {days.map((day) => <th key={day} style={{ textAlign: 'center' }}>{formatDayLabel(day)}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {floor.rooms.map((room) => (
                      <tr key={room.name}>
                        <td className="sticky-col" style={{ fontWeight: 700 }}>{room.name}</td>
                        {days.map((day) => {
                          const s = roomOccupancy(room, floor.name, day, bookings)
                          const tone = s.percent >= 90 ? 'bad' : s.percent >= 70 ? 'mid' : 'good'
                          const barTone = s.percent >= 90 ? 'red' : s.percent >= 70 ? 'amber' : 'green'
                          return (
                            <td key={day}>
                              <div className={`cell-sum ${tone}`}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b' }}><span>Occupazione</span><span>{s.percent}%</span></div>
                                <div style={{ marginTop: 4, fontWeight: 800, color: '#0f172a' }}>{s.occupied} occupate</div>
                                <div style={{ fontSize: 12, color: '#475569' }}>{s.free} libere · {room.total} totali</div>
                                <div className={`progress ${barTone}`}><div style={{ width: `${Math.min(s.percent, 100)}%` }} /></div>
                              </div>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  function renderContent() {
    if (activeView === 'admin-calendar') {
      if (!isAdmin) return <div className="card"><div className="card-body">Questa sezione e disponibile solo per gli amministratori.</div></div>
      return renderAdminCalendar()
    }

    if (activeView === 'my-room') {
      return (
        <div className="card">
          <div className="card-header"><h2 className="card-title">La mia stanza</h2><div className="muted" style={{ fontSize: 14 }}>{selectedFloor} / {selectedRoomName}</div></div>
          <div className="card-body" style={{ display: 'grid', gap: 16 }}>
            <div className="helper">Qui vedi solo la tua stanza di riferimento, i posti fissi e quelli prenotabili.</div>
            <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
              {currentSeats.map((seat) => (
                <div key={seat.id} className={`seat ${seat.fixedName ? 'fixed' : 'free'}`} style={{ minHeight: 92 }}>
                  <div className="num">Posto {seat.id}</div>
                  <div className="status">{seat.fixedName ? 'Fisso' : 'Prenotabile'}</div>
                  {seat.fixedName ? <div className="name">{seat.fixedName}</div> : null}
                </div>
              ))}
            </div>
            <div className="muted" style={{ fontSize: 14 }}>Posti fissi: {currentRoom.fixedSeats.length} · Posti totali: {currentRoom.total}</div>
          </div>
        </div>
      )
    }

    if (activeView === 'my-bookings') {
      return <div className="card"><div className="card-header"><h2 className="card-title">Le mie prenotazioni</h2><div className="muted" style={{ fontSize: 14 }}>Tutte le prenotazioni effettuate dal tuo account</div></div><div className="card-body" style={{ display: 'grid', gap: 10 }}>{myBookings.length === 0 ? <div className="helper">Nessuna prenotazione ancora salvata.</div> : myBookings.map((b, idx) => <BookingRow key={`${b.periodKey}-${b.seatId}-${idx}`} booking={b} />)}</div></div>
    }

    if (activeView === 'history') {
      const visible = isAdmin ? bookings : bookings.filter((b) => b.bookedBy === currentUser.name)
      return <div className="card"><div className="card-header"><h2 className="card-title">Storico prenotazioni</h2><div className="muted" style={{ fontSize: 14 }}>Archivio delle prenotazioni registrate</div></div><div className="card-body" style={{ display: 'grid', gap: 10 }}>{visible.length === 0 ? <div className="helper">Nessuna prenotazione presente nello storico.</div> : [...visible].reverse().map((b, idx) => <BookingRow key={`${b.periodKey}-${b.seatId}-${idx}`} booking={b} />)}</div></div>
    }

    if (activeView === 'rules') {
      return <div className="card"><div className="card-header"><h2 className="card-title">Regolamento</h2></div><div className="card-body" style={{ display: 'grid', gap: 10, color: '#475569', fontSize: 14 }}><p>Le celle verdi sono i posti fissi e non sono prenotabili.</p><p>Le prenotazioni si fanno sul posto libero della propria stanza di riferimento.</p><p>Il primo accesso richiede il cambio password per il solo utente che entra.</p></div></div>
    }

    return (
      <>
        <div className="page-head">
          <div>
            <h1 className="page-title">Prenotazione postazioni</h1>
            <div className="page-subtitle">Scegli il periodo e poi seleziona il posto nella tua stanza.</div>
          </div>
          <div className="hero-card">
            <div style={{ color: '#64748b', fontSize: 14 }}>Oggi e</div>
            <div style={{ marginTop: 4, fontWeight: 800, fontSize: 18 }}>Lunedi 26 Maggio 2025</div>
            <div style={{ color: '#475569', fontSize: 14 }}>Settimana 22 (26 Mag - 1 Giu)</div>
          </div>
        </div>

        <div className="grid-two">
          <div className="left-col">
            <div className="card">
              <div className="card-header"><h2 className="card-title">1. Periodo di prenotazione</h2></div>
              <div className="card-body" style={{ display: 'grid', gap: 14 }}>
                <div className="btn-row">
                  {[[ 'single', 'Singola data' ], [ 'week', 'Intera settimana' ], [ 'range', 'Intervallo' ]].map(([key, label]) => <button key={key} onClick={() => setBookingType(key)} className={`mode-btn ${bookingType === key ? 'active' : ''}`}>{label}</button>)}
                </div>
                {bookingType === 'single' && <input className="input" type="date" value={singleDate} onChange={(e) => setSingleDate(e.target.value)} />}
                {bookingType === 'week' && <input className="input" type="date" value={singleDate} onChange={(e) => setSingleDate(e.target.value)} />}
                {bookingType === 'range' && <div style={{ display: 'grid', gap: 10 }}><input className="input" type="date" value={rangeStart} onChange={(e) => setRangeStart(e.target.value)} /><input className="input" type="date" value={rangeEnd} onChange={(e) => setRangeEnd(e.target.value)} /></div>}
                <button className="primary-btn" onClick={handleBook} disabled={!selectedSeat}>Conferma prenotazione</button>
              </div>
            </div>

            <div className="card">
              <div className="card-header"><h2 className="card-title">Filtro stanza</h2></div>
              <div className="card-body" style={{ display: 'grid', gap: 10 }}>
                <select className="select" value={selectedFloor} onChange={(e) => { const nextFloor = e.target.value; const firstRoom = floors.find((f) => f.name === nextFloor)?.rooms[0] ?? floors[0].rooms[0]; setSelectedFloor(nextFloor); setSelectedRoomName(firstRoom.name); const nextUsers = allUsers.filter((u) => u.floor === nextFloor && u.room === firstRoom.name); setSelectedUserName(nextUsers[0]?.name ?? defaultUser.name); setSelectedSeat(null); }}>{floors.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}</select>
                <select className="select" value={selectedRoomName} onChange={(e) => { const roomName = e.target.value; setSelectedRoomName(roomName); setSelectedSeat(null); const nextUsers = allUsers.filter((u) => u.floor === selectedFloor && u.room === roomName); setSelectedUserName(nextUsers[0]?.name ?? defaultUser.name); }}>{currentFloor.rooms.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}</select>
                <select className="select" value={selectedUserName} onChange={(e) => setSelectedUserName(e.target.value)}>{visibleUsers.map((u) => <option key={u.email} value={u.name}>{u.name}</option>)}</select>
              </div>
            </div>

            <div className="card">
              <div className="card-header"><h2 className="card-title">Riepilogo prenotazione</h2></div>
              <div className="card-body">
                <div className="summary-grid">
                  <div className="summary-item"><div className="summary-label">Utente</div><div className="summary-value">{currentUser.name}</div></div>
                  <div className="summary-item"><div className="summary-label">Stanza</div><div className="summary-value">{selectedRoomName}</div></div>
                  <div className="summary-item"><div className="summary-label">Periodo</div><div className="summary-value">{periodLabel}</div></div>
                  <div className="summary-item"><div className="summary-label">Postazione</div><div className="summary-value" style={{ color: 'var(--red)' }}>{selectedSeat ? `Posto ${selectedSeat}` : 'Da selezionare'}</div></div>
                </div>
              </div>
            </div>
          </div>

          <div className="right-col">
            <div className="card">
              <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <h2 className="card-title">Planimetria del piano</h2>
                  <div className="muted" style={{ fontSize: 14 }}>{selectedFloor}</div>
                </div>
                <span className="badge secondary">{selectedRoomName}</span>
              </div>
              <div className="card-body">
                <div className="plane-wrap">
                  <div className="plane-head">
                    <div>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>Mappa della stanza</div>
                      <div className="muted" style={{ fontSize: 12 }}>Seleziona il posto direttamente dalla griglia</div>
                    </div>
                    <span className="badge outline">{currentRoom.total} posti</span>
                  </div>
                  <div className="room-box">
                    <div className={`seats-grid ${currentRoom.total <= 2 ? 'cols-2' : currentRoom.total <= 4 ? 'cols-2' : currentRoom.total <= 6 ? 'cols-3' : 'cols-5'}`}>
                      {currentSeats.map((seat) => {
                        const booked = bookingMap[seat.id]
                        const selected = selectedSeat === seat.id
                        const blocked = Boolean(seat.fixedName) || Boolean(booked)
                        const cls = `seat ${selected ? 'selected' : blocked ? seat.fixedName ? 'fixed' : 'booked' : 'free'}`
                        return (
                          <button key={seat.id} type="button" onClick={() => !blocked && setSelectedSeat(seat.id)} className={cls}>
                            <div className="num">{seat.id}</div>
                            <div className="status">{seat.fixedName ? 'fisso' : booked ? 'pren.' : 'libero'}</div>
                            {seat.fixedName ? <div className="name">{seat.fixedName}</div> : null}
                          </button>
                        )
                      })}
                    </div>
                    <div style={{ marginTop: 12 }} className="helper">
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>Posti fissi di questa stanza</div>
                      <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {currentRoom.fixedSeats.length ? currentRoom.fixedSeats.map((s) => <span key={`${s.seat}-${s.name}`} className="badge secondary">{s.seat} · {s.name}</span>) : <span>Nessun posto fisso</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div className="card"><div className="card-header"><h2 className="card-title">Le mie prenotazioni</h2></div><div className="card-body" style={{ display: 'grid', gap: 10 }}>{myBookings.length === 0 ? <div className="helper">Nessuna prenotazione ancora salvata.</div> : myBookings.map((b, idx) => <BookingRow key={`${b.periodKey}-${b.seatId}-${idx}`} booking={b} />)}</div></div>
              <div className="card"><div className="card-header"><h2 className="card-title">Riepilogo struttura</h2></div><div className="card-body"><div className="summary-grid"><div className="summary-item"><div className="summary-label">Posti totali</div><div className="summary-value">{totalSeats}</div></div><div className="summary-item"><div className="summary-label">Posti fissi</div><div className="summary-value">{totalFixed}</div></div><div className="summary-item"><div className="summary-label">Posti prenotabili</div><div className="summary-value">{totalSeats - totalFixed}</div></div><div className="summary-item"><div className="summary-label">Piano attivo</div><div className="summary-value">{selectedFloor}</div></div></div></div></div>
            </div>

            <div className="card"><div className="card-header"><h2 className="card-title">Prenotazioni del periodo</h2></div><div className="card-body" style={{ display: 'grid', gap: 10 }}>{roomBookings.length === 0 ? <div className="helper">Nessuna prenotazione per questo periodo.</div> : roomBookings.map((b, idx) => <BookingRow key={`${b.periodKey}-${b.seatId}-${idx}`} booking={b} />)}</div></div>
          </div>
        </div>
      </>
    )
  }

  if (!loggedUser) {
    return (
      <div className="auth-screen">
        <div className="card auth-card">
          <div className="auth-header">
            <SvgLogo />
            <div style={{ marginTop: 8, color: '#64748b', fontSize: 14 }}>Entra con la tua email aziendale</div>
          </div>
          <div className="auth-body" style={{ display: 'grid', gap: 14 }}>
            <div><div style={{ fontSize: 14, fontWeight: 700, color: '#334155' }}>Email</div><input className="input" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="cognome@euclidesrl.com" style={{ marginTop: 8 }} /></div>
            <div><div style={{ fontSize: 14, fontWeight: 700, color: '#334155' }}>Password</div><input className="input" type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Password iniziale" style={{ marginTop: 8 }} /></div>
            {loginError ? <div className="error">{loginError}</div> : null}
            <button className="primary-btn" onClick={handleLogin}>Accedi</button>
            <div style={{ textAlign: 'center', color: '#64748b', fontSize: 12 }}>Password iniziale unica per tutti. Al primo accesso viene richiesto il cambio per il solo utente che entra.</div>
          </div>
        </div>
      </div>
    )
  }

  if (mustChangePassword) {
    return (
      <div className="auth-screen">
        <div className="card auth-card">
          <div className="auth-header">
            <div className="auth-logo" style={{ display: 'grid', placeItems: 'center' }}><Lock size={24} color="#fff" /></div>
            <h1 style={{ margin: 0, fontSize: 26 }}>Cambia password</h1>
            <div style={{ marginTop: 8, color: '#64748b', fontSize: 14 }}>Primo accesso per {currentUser.name}</div>
          </div>
          <div className="auth-body" style={{ display: 'grid', gap: 14 }}>
            <div><div style={{ fontSize: 14, fontWeight: 700, color: '#334155' }}>Nuova password</div><input className="input" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{ marginTop: 8 }} /></div>
            <div><div style={{ fontSize: 14, fontWeight: 700, color: '#334155' }}>Ripeti password</div><input className="input" type="password" value={newPassword2} onChange={(e) => setNewPassword2(e.target.value)} style={{ marginTop: 8 }} /></div>
            {loginError ? <div className="error">{loginError}</div> : null}
            <button className="primary-btn" onClick={handlePasswordChange}>Salva nuova password</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-inner">
          <SvgLogo compact={false} />
        </div>
        <div className="nav-stack">
          {sidebarButton('dashboard', 'Dashboard', Home)}
          {sidebarButton('my-room', 'La mia stanza', UserCircle2)}
          {sidebarButton('my-bookings', 'Le mie prenotazioni', CalendarDays)}
          {sidebarButton('history', 'Storico prenotazioni', MapPin)}
          {sidebarButton('rules', 'Regolamento', Info)}
          {isAdmin ? sidebarButton('admin-calendar', 'Calendario admin', LayoutGrid) : null}
        </div>
        <div className="sidebar-footer">
          <div className="profile-card">
            <div className="profile-row">
              <div className="profile-avatar">{currentUser.name ? currentUser.name.slice(0, 2).toUpperCase() : 'MM'}</div>
              <div style={{ minWidth: 0 }}>
                <div className="profile-name">{currentUser.name || 'Marco Morando'}</div>
                <div className="profile-role">{currentUser.role === 'admin' ? 'Amministratore' : 'Utente'}</div>
              </div>
            </div>
            <button className="logout-btn"><LogOut size={16} /> Logout</button>
          </div>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left lg-mobile-only">
            <button className="menu-btn" onClick={() => setMobileMenuOpen((v) => !v)}><Menu size={18} /></button>
            <div className="logo-inline">
              <SvgLogo compact />
            </div>
          </div>
          <div className="logo-inline desktop-only">
            <SvgLogo compact />
          </div>
          <div className="user-pill">
            <div className="avatar">{currentUser.name ? currentUser.name.slice(0, 2).toUpperCase() : 'MM'}</div>
            <div className="desktop-only" style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{currentUser.name}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{currentUser.role === 'admin' ? 'Admin' : 'Utente'}</div>
            </div>
            <ChevronDown size={16} color="#64748b" />
          </div>
        </header>

        {mobileMenuOpen ? (
          <div className="mobile-menu">
            <nav style={{ display: 'grid', gap: 6 }}>
              {navItem('dashboard', 'Dashboard', Home)}
              {navItem('my-room', 'La mia stanza', UserCircle2)}
              {navItem('my-bookings', 'Le mie prenotazioni', CalendarDays)}
              {navItem('history', 'Storico prenotazioni', MapPin)}
              {navItem('rules', 'Regolamento', Info)}
              {isAdmin ? navItem('admin-calendar', 'Calendario admin', LayoutGrid) : null}
            </nav>
          </div>
        ) : null}

        <main className="content"><div className="content-inner">{renderContent()}</div></main>

        <nav className="mobile-nav">
          {[
            ['dashboard', 'Dashboard', Home],
            ['my-room', 'Stanza', UserCircle2],
            ['my-bookings', 'Prenotaz.', CalendarDays],
            ['history', 'Storico', MapPin],
            ['rules', 'Regolam.', Info],
          ].map(([view, label, Icon]) => (
            <button key={view} onClick={() => setActiveView(view)} className={activeView === view ? 'active' : ''}>
              <Icon size={18} />
              <div style={{ marginTop: 4 }}>{label}</div>
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
