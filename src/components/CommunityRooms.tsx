import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, supabaseConfigured } from '../lib/supabase'
import PasswordField from './PasswordField'

type RoomType = 'public' | 'direct'
type Room = {
  id: string
  slug: string | null
  name: string
  description: string
  room_type: RoomType
  updated_at: string
  joined: boolean
  participant?: CommunityProfile
}
type CommunityProfile = { user_id: string; username: string; display_name: string }
type CommunityMessage = { id: string; room_id: string; sender_id: string; content: string; created_at: string; edited_at: string | null }
type SearchResult = CommunityProfile

type AuthMode = 'login' | 'signup'

const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/
const MESSAGE_LIMIT = 2000

function errorText(error: unknown) {
  if (error instanceof Error) return error.message
  if (error && typeof error === 'object' && 'message' in error) return String(error.message)
  return 'Terjadi kendala. Coba lagi beberapa saat.'
}

function initials(label: string) {
  return label.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toLocaleUpperCase('id-ID') ?? '').join('') || 'R'
}

function timeLabel(value: string) {
  return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(value))
}

export default function CommunityRooms({ onOpenLibrary }: { onOpenLibrary: () => void }) {
  const [session, setSession] = useState<Session | null>(null)
  const [booting, setBooting] = useState(true)
  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [authBusy, setAuthBusy] = useState(false)
  const [authMessage, setAuthMessage] = useState('')
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [recoveryPassword, setRecoveryPassword] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [rulesAccepted, setRulesAccepted] = useState(false)
  const [profile, setProfile] = useState<CommunityProfile | null>(null)
  const [rooms, setRooms] = useState<Room[]>([])
  const [selectedRoomId, setSelectedRoomId] = useState('')
  const [messages, setMessages] = useState<CommunityMessage[]>([])
  const [profiles, setProfiles] = useState<Record<string, CommunityProfile>>({})
  const [blockedUsers, setBlockedUsers] = useState<CommunityProfile[]>([])
  const [messageDraft, setMessageDraft] = useState('')
  const [loadingRooms, setLoadingRooms] = useState(false)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [realtimeState, setRealtimeState] = useState<'connecting' | 'connected' | 'fallback'>('connecting')
  const [peopleQuery, setPeopleQuery] = useState('')
  const [people, setPeople] = useState<SearchResult[]>([])
  const [searchBusy, setSearchBusy] = useState(false)
  const [sidebarMode, setSidebarMode] = useState<'chats' | 'rooms'>('chats')
  const [newRoomOpen, setNewRoomOpen] = useState(false)
  const [newRoomName, setNewRoomName] = useState('')
  const [newRoomDescription, setNewRoomDescription] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileNameDraft, setProfileNameDraft] = useState('')
  const [profileUsernameDraft, setProfileUsernameDraft] = useState('')
  const [mobileShowChat, setMobileShowChat] = useState(false)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const userId = session?.user.id ?? ''

  const selectedRoom = useMemo(() => rooms.find(room => room.id === selectedRoomId) ?? null, [rooms, selectedRoomId])
  const joinedRooms = useMemo(() => rooms.filter(room => room.joined), [rooms])
  const availableRooms = useMemo(() => rooms.filter(room => room.room_type === 'public' && !room.joined), [rooms])

  useEffect(() => {
    if (!supabase) {
      setBooting(false)
      return
    }
    let alive = true
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!alive) return
      if (sessionError) setError(sessionError.message)
      setSession(data.session)
      setBooting(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true)
      else if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') setRecoveryMode(false)
      setSession(nextSession)
      setError('')
      setNotice('')
      if (!nextSession) {
        setRooms([])
        setMessages([])
        setProfile(null)
        setSelectedRoomId('')
      }
    })
    return () => {
      alive = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const loadRooms = useCallback(async () => {
    if (!supabase || !userId) return
    setLoadingRooms(true)
    try {
      const [membershipResult, publicRoomResult, directRoomResult] = await Promise.all([
        supabase.from('community_room_members').select('room_id,user_id').eq('user_id', userId),
        supabase.from('community_rooms').select('id,slug,name,description,room_type,updated_at').eq('room_type', 'public').order('name'),
        supabase.from('community_rooms').select('id,slug,name,description,room_type,updated_at').eq('room_type', 'direct').order('updated_at', { ascending: false }),
      ])
      if (membershipResult.error) throw membershipResult.error
      if (publicRoomResult.error) throw publicRoomResult.error
      if (directRoomResult.error) throw directRoomResult.error

      const memberships = membershipResult.data ?? []
      const joinedIds = new Set(memberships.map(row => row.room_id as string))
      const directs = (directRoomResult.data ?? []) as Omit<Room, 'joined'>[]
      const directIds = directs.map(room => room.id)
      const directMemberships = directIds.length
        ? await supabase.from('community_room_members').select('room_id,user_id').in('room_id', directIds)
        : { data: [], error: null }
      if (directMemberships.error) throw directMemberships.error
      const otherIds = [...new Set((directMemberships.data ?? []).filter(row => row.user_id !== userId).map(row => row.user_id as string))]
      const directProfiles = otherIds.length
        ? await supabase.from('community_profiles').select('user_id,username,display_name').in('user_id', otherIds)
        : { data: [], error: null }
      if (directProfiles.error) throw directProfiles.error
      const directProfileMap = new Map((directProfiles.data ?? []).map(item => [item.user_id as string, item as CommunityProfile]))
      const roomPeer = new Map((directMemberships.data ?? []).filter(row => row.user_id !== userId).map(row => [row.room_id as string, directProfileMap.get(row.user_id as string)]))
      if (directProfiles.data?.length) {
        setProfiles(current => ({ ...current, ...Object.fromEntries(directProfiles.data!.map(item => [item.user_id, item])) }))
      }

      const publicRooms = ((publicRoomResult.data ?? []) as Omit<Room, 'joined'>[]).map(room => ({ ...room, joined: joinedIds.has(room.id) }))
      const directRooms = directs.map(room => ({ ...room, joined: true, participant: roomPeer.get(room.id) }))
      const combined = [...directRooms, ...publicRooms]
      setRooms(combined)
      setSelectedRoomId(current => current && combined.some(room => room.id === current) ? current : '')
    } catch (cause) {
      setError(`Tidak dapat memuat ruang: ${errorText(cause)}`)
    } finally {
      setLoadingRooms(false)
    }
  }, [userId])

  const loadBlockedUsers = useCallback(async () => {
    if (!supabase || !userId) return
    const { data: rows, error: blockListError } = await supabase.from('community_user_blocks').select('blocked_id').eq('blocker_id', userId)
    if (blockListError) { setError(`Daftar blokir tidak dapat dimuat: ${blockListError.message}`); return }
    const ids = (rows ?? []).map(row => row.blocked_id as string)
    if (!ids.length) { setBlockedUsers([]); return }
    const { data: users, error: usersError } = await supabase.from('community_profiles').select('user_id,username,display_name').in('user_id', ids)
    if (usersError) { setError(`Profil blokir tidak dapat dimuat: ${usersError.message}`); return }
    setBlockedUsers((users ?? []) as CommunityProfile[])
  }, [userId])

  useEffect(() => {
    if (!supabase || !userId) return
    let cancelled = false
    void (async () => {
      const { data, error: profileError } = await supabase.from('community_profiles').select('user_id,username,display_name').eq('user_id', userId).maybeSingle()
      if (cancelled) return
      if (profileError) setError(`Profil belum dapat dimuat: ${profileError.message}`)
      else if (data) {
        setProfile(data as CommunityProfile)
        setProfileNameDraft(data.display_name)
        setProfileUsernameDraft(data.username)
      }
      await Promise.all([loadRooms(), loadBlockedUsers()])
    })()
    return () => { cancelled = true }
  }, [userId, loadRooms, loadBlockedUsers])

  const loadMessages = useCallback(async (showLoader = false) => {
    if (!supabase || !selectedRoomId || !userId) return
    if (showLoader) setLoadingMessages(true)
    const { data, error: messagesError } = await supabase
      .from('community_messages')
      .select('id,room_id,sender_id,content,created_at,edited_at')
      .eq('room_id', selectedRoomId)
      .order('created_at', { ascending: false })
      .limit(100)
    if (messagesError) {
      setError(`Pesan belum dapat dimuat: ${messagesError.message}`)
    } else {
      const nextMessages = ((data ?? []) as CommunityMessage[]).reverse()
      setMessages(nextMessages)
      const senderIds = [...new Set(nextMessages.map(message => message.sender_id).filter(id => id !== userId))]
      if (senderIds.length) {
        const { data: senderProfiles } = await supabase.from('community_profiles').select('user_id,username,display_name').in('user_id', senderIds)
        if (senderProfiles?.length) setProfiles(current => ({ ...current, ...Object.fromEntries(senderProfiles.map(item => [item.user_id, item])) }))
      }
    }
    if (showLoader) setLoadingMessages(false)
  }, [selectedRoomId, userId])

  useEffect(() => {
    const client = supabase
    if (!selectedRoomId || !userId || !client) {
      setMessages([])
      return
    }
    let active = true
    setRealtimeState('connecting')
    void loadMessages(true)
    const fallbackTimer = window.setTimeout(() => { if (active) setRealtimeState('fallback') }, 6000)
    const channel = client.channel(`ruang-rukun-${selectedRoomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_messages', filter: `room_id=eq.${selectedRoomId}` }, () => {
        if (active) void loadMessages()
      })
      .subscribe(status => {
        if (!active) return
        if (status === 'SUBSCRIBED') { window.clearTimeout(fallbackTimer); setRealtimeState('connected') }
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') setRealtimeState('fallback')
      })
    // A short polling fallback keeps rooms usable if Realtime is temporarily unavailable.
    const poll = window.setInterval(() => { if (active) void loadMessages() }, 4000)
    return () => {
      active = false
      window.clearTimeout(fallbackTimer)
      window.clearInterval(poll)
      void client.removeChannel(channel)
    }
  }, [selectedRoomId, userId, loadMessages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, selectedRoomId])

  useEffect(() => {
    const client = supabase
    if (!client || !userId || peopleQuery.trim().length < 2) {
      setPeople([])
      return
    }
    let cancelled = false
    setSearchBusy(true)
    const timer = window.setTimeout(async () => {
      const { data, error: searchError } = await client.rpc('search_community_profiles', { p_query: peopleQuery.trim() })
      if (cancelled) return
      if (searchError) setError(`Pencarian pengguna gagal: ${searchError.message}`)
      else setPeople((data ?? []) as SearchResult[])
      setSearchBusy(false)
    }, 250)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      setSearchBusy(false)
    }
  }, [peopleQuery, userId])

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setAuthBusy(true)
    setAuthMessage('')
    setError('')
    try {
      const cleanEmail = email.trim().toLowerCase()
      if (authMode === 'signup') {
        const cleanUsername = username.trim().toLowerCase()
        if (!USERNAME_PATTERN.test(cleanUsername)) throw new Error('Username harus 3–24 karakter: huruf kecil, angka, atau garis bawah.')
        if (password.length < 8) throw new Error('Kata sandi minimal 8 karakter.')
        if (!rulesAccepted) throw new Error('Setujui aturan dan pemberitahuan privasi sebelum membuat akun.')
        const { data, error: signupError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { username: cleanUsername, display_name: displayName.trim() || cleanUsername },
            emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
          },
        })
        if (signupError) throw signupError
        if (data.session) setAuthMessage('Akun dibuat dan Anda sudah masuk. Selamat datang di Ruang Rukun.')
        else setAuthMessage('Akun dibuat. Periksa email untuk konfirmasi, lalu masuk kembali. Jika email tidak datang, pengelola perlu memeriksa pengaturan email Supabase.')
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
        if (loginError) throw loginError
      }
    } catch (cause) {
      setError(errorText(cause))
    } finally {
      setAuthBusy(false)
    }
  }

  const selectRoom = (roomId: string) => {
    setSelectedRoomId(roomId)
    setMobileShowChat(true)
    setError('')
    setNotice('')
  }

  const joinRoom = async (roomId: string) => {
    if (!supabase || !userId) return
    setWorking(true)
    setError('')
    try {
      const { error: joinError } = await supabase.from('community_room_members').insert({ room_id: roomId, user_id: userId })
      if (joinError && joinError.code !== '23505') throw joinError
      await loadRooms()
      selectRoom(roomId)
    } catch (cause) {
      setError(`Tidak dapat bergabung: ${errorText(cause)}`)
    } finally {
      setWorking(false)
    }
  }

  const startDirectChat = async (person: SearchResult) => {
    if (!supabase) return
    setWorking(true)
    setError('')
    try {
      const { data, error: directError } = await supabase.rpc('get_or_create_direct_room', { p_other_username: person.username })
      if (directError) throw directError
      await loadRooms()
      setPeopleQuery('')
      const roomId = data as string
      setSelectedRoomId(roomId)
      setMobileShowChat(true)
    } catch (cause) {
      setError(`Tidak dapat memulai percakapan: ${errorText(cause)}`)
    } finally {
      setWorking(false)
    }
  }

  const createRoom = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setWorking(true)
    setError('')
    try {
      const { data, error: createError } = await supabase.rpc('create_community_room', {
        p_name: newRoomName.trim(),
        p_description: newRoomDescription.trim(),
      })
      if (createError) throw createError
      await loadRooms()
      setNewRoomOpen(false)
      setNewRoomName('')
      setNewRoomDescription('')
      selectRoom(data as string)
    } catch (cause) {
      setError(`Ruang tidak dapat dibuat: ${errorText(cause)}`)
    } finally {
      setWorking(false)
    }
  }

  const sendMessage = async () => {
    const text = messageDraft.trim()
    if (!supabase || !selectedRoom || !text || sending) return
    if (text.length > MESSAGE_LIMIT) {
      setError(`Pesan maksimal ${MESSAGE_LIMIT.toLocaleString('id-ID')} karakter.`)
      return
    }
    setSending(true)
    setError('')
    const { error: sendError } = await supabase.from('community_messages').insert({ room_id: selectedRoom.id, sender_id: userId, content: text })
    if (sendError) setError(`Pesan tidak terkirim: ${sendError.message}`)
    else {
      setMessageDraft('')
      void loadMessages()
      void loadRooms()
    }
    setSending(false)
  }

  const handleComposerKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void sendMessage()
    }
  }

  const leaveRoom = async () => {
    if (!supabase || !selectedRoom || !window.confirm(selectedRoom.room_type === 'direct' ? `Hapus percakapan dengan ${roomLabel} dari daftar Anda?` : `Keluar dari ${roomLabel}? Anda dapat bergabung kembali nanti.`)) return
    setWorking(true)
    const { error: leaveError } = await supabase.from('community_room_members').delete().eq('room_id', selectedRoom.id).eq('user_id', userId)
    if (leaveError) setError(`Tidak dapat keluar dari ruang: ${leaveError.message}`)
    else {
      setSelectedRoomId('')
      setMobileShowChat(false)
      setNotice(`Anda keluar dari ${roomLabel}.`)
      await loadRooms()
    }
    setWorking(false)
  }

  const reportMessage = async (message: CommunityMessage) => {
    if (!supabase || !window.confirm('Laporkan pesan ini kepada pengelola? Laporan disimpan untuk ditinjau.')) return
    setError('')
    const { error: reportError } = await supabase.rpc('report_community_message', { p_message_id: message.id, p_reason: 'other', p_details: '' })
    if (reportError) setError(`Laporan belum terkirim: ${reportError.message}`)
    else setNotice('Laporan tercatat untuk pengelola. Peninjauan tidak berlangsung real-time; untuk bahaya langsung, hubungi layanan setempat.')
  }

  const blockUser = async (target: CommunityProfile | undefined) => {
    if (!supabase || !target || !window.confirm(`Blokir @${target.username}? Pesan mereka akan disembunyikan dan chat pribadi dinonaktifkan.`)) return
    setWorking(true)
    const { error: blockError } = await supabase.rpc('block_community_user', { p_user_id: target.user_id })
    if (blockError) setError(`Pengguna belum dapat diblokir: ${blockError.message}`)
    else {
      setNotice(`@${target.username} diblokir. Anda dapat membuka blokir dari pengaturan akun.`)
      setSelectedRoomId('')
      await Promise.all([loadRooms(), loadBlockedUsers()])
    }
    setWorking(false)
  }

  const unblockUser = async (target: CommunityProfile) => {
    if (!supabase) return
    setWorking(true)
    const { error: unblockError } = await supabase.rpc('unblock_community_user', { p_user_id: target.user_id })
    if (unblockError) setError(`Blokir belum dapat dibuka: ${unblockError.message}`)
    else {
      setNotice(`@${target.username} tidak lagi diblokir.`)
      await Promise.all([loadBlockedUsers(), loadRooms()])
    }
    setWorking(false)
  }

  const deleteMessage = async (message: CommunityMessage) => {
    if (!supabase || !window.confirm('Hapus pesan ini?')) return
    const { error: deleteError } = await supabase.from('community_messages').delete().eq('id', message.id)
    if (deleteError) setError(`Pesan tidak dapat dihapus: ${deleteError.message}`)
    else void loadMessages()
  }

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase || !profile) return
    const nextUsername = profileUsernameDraft.trim().toLowerCase()
    const nextName = profileNameDraft.trim()
    if (!USERNAME_PATTERN.test(nextUsername)) {
      setError('Username harus 3–24 karakter: huruf kecil, angka, atau garis bawah.')
      return
    }
    if (nextName.length < 1 || nextName.length > 60) {
      setError('Nama tampilan harus 1–60 karakter.')
      return
    }
    setWorking(true)
    const { data, error: updateError } = await supabase.from('community_profiles').update({ username: nextUsername, display_name: nextName, updated_at: new Date().toISOString() }).eq('user_id', userId).select('user_id,username,display_name').single()
    if (updateError) setError(`Profil tidak dapat disimpan: ${updateError.message}`)
    else {
      setProfile(data as CommunityProfile)
      setProfiles(current => ({ ...current, [userId]: data as CommunityProfile }))
      setProfileOpen(false)
      setNotice('Profil Ruang Rukun diperbarui.')
    }
    setWorking(false)
  }

  const sendPasswordReset = async () => {
    const recipient = email.trim().toLowerCase()
    if (!supabase) return
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      setError('Masukkan email akun Anda yang valid terlebih dahulu.')
      setAuthMessage('')
      return
    }
    setAuthBusy(true)
    setError('')
    setAuthMessage('')
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(recipient, {
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
      })
      if (resetError) setError(resetError.message)
      else setAuthMessage('Jika email ini terdaftar, tautan untuk mengatur ulang kata sandi akan dikirim ke email tersebut. Periksa kotak masuk dan folder spam.')
    } catch (cause) {
      setError(errorText(cause))
    } finally {
      setAuthBusy(false)
    }
  }

  const signOut = async () => {
    if (!supabase) return
    const { error: signoutError } = await supabase.auth.signOut()
    if (signoutError) setError(signoutError.message)
  }

  if (!supabaseConfigured || !supabase) {
    return (
      <section className="rounded-2xl border border-amber-300/25 bg-amber-950/25 p-5" aria-labelledby="community-chat-title">
        <h3 id="community-chat-title" className="font-serif text-xl text-goldlight">Ruang Rukun · chat antar pengguna</h3>
        <p className="mt-2 text-sm text-ivory/80">Chat lintas pengguna membutuhkan konfigurasi Supabase publik yang belum tersedia pada build ini. Belum ada percakapan yang disimpan atau dikirim.</p>
        <p className="mt-2 text-xs text-amber-100/70">Pengelola perlu memasang variabel build <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>, lalu menjalankan migrasi skema chat.</p>
      </section>
    )
  }

  if (booting) return <div className="rounded-2xl border border-white/10 bg-black/25 p-6 text-sm text-ivory/70">Memeriksa sesi Ruang Rukun…</div>

  if (recoveryMode && session) return <section className="mx-auto max-w-md rounded-2xl border border-emerald-300/20 bg-[#0c261f] p-5"><h3 className="font-serif text-xl text-goldlight">Atur kata sandi baru</h3><p className="mt-2 text-xs text-ivory/65">Tautan pemulihan berhasil diverifikasi. Pilih kata sandi baru minimal 8 karakter.</p><form onSubmit={async event => { event.preventDefault(); if (!supabase || recoveryPassword.length < 8) { setError('Kata sandi minimal 8 karakter.'); return } setAuthBusy(true); setError(''); const { error: updateError } = await supabase.auth.updateUser({ password: recoveryPassword }); setAuthBusy(false); if (updateError) setError(updateError.message); else { setRecoveryMode(false); setRecoveryPassword(''); setAuthMessage('Kata sandi diperbarui. Anda sekarang dapat menggunakan Ruang Rukun.') } }} className="mt-4 space-y-3"><PasswordField id="recovery-password" label="Kata sandi baru" value={recoveryPassword} onChange={setRecoveryPassword} autoComplete="new-password" placeholder="Minimal 8 karakter" /><button disabled={authBusy} className="w-full rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white">{authBusy ? 'Menyimpan…' : 'Simpan kata sandi'}</button></form>{error && <p role="alert" className="mt-3 text-xs text-rose-200">{error}</p>}{authMessage && <p role="status" className="mt-3 text-xs text-emerald-100">{authMessage}</p>}</section>

  if (!session) {
    return (
      <section className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-emerald-300/20 bg-[#0c261f]" aria-labelledby="community-chat-title">
        <header className="border-b border-white/10 bg-gradient-to-r from-emerald-950 to-slate-950 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">Ruang Rukun · percakapan komunitas</p>
          <h3 id="community-chat-title" className="mt-1 font-serif text-2xl text-goldlight">Temui dan sapa sesama pengguna</h3>
          <p className="mt-2 text-sm text-ivory/75">Buat akun dengan email dan username untuk masuk ke ruang publik atau memulai chat pribadi.</p>
        </header>
        <div className="p-5">
          <div className="mb-4 flex rounded-xl bg-black/25 p-1">
            <button type="button" onClick={() => { setAuthMode('login'); setError(''); setAuthMessage('') }} className={`flex-1 rounded-lg px-3 py-2 text-sm ${authMode === 'login' ? 'bg-emerald-700 text-white' : 'text-ivory/65'}`}>Masuk</button>
            <button type="button" onClick={() => { setAuthMode('signup'); setError(''); setAuthMessage('') }} className={`flex-1 rounded-lg px-3 py-2 text-sm ${authMode === 'signup' ? 'bg-emerald-700 text-white' : 'text-ivory/65'}`}>Buat akun</button>
          </div>
          <form onSubmit={event => void submitAuth(event)} className="space-y-3">
            {authMode === 'signup' && <>
              <label className="block text-xs text-ivory/75">Username publik
                <div className="mt-1 flex items-center rounded-lg border border-white/15 bg-black/30 px-3"><span className="text-emerald-200">@</span><input required value={username} onChange={event => setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24))} minLength={3} maxLength={24} autoComplete="username" className="w-full bg-transparent px-2 py-2.5 text-sm outline-none" placeholder="nama_pengguna" /></div>
              </label>
              <label className="block text-xs text-ivory/75">Nama tampilan
                <input value={displayName} onChange={event => setDisplayName(event.target.value.slice(0, 60))} maxLength={60} autoComplete="nickname" className="mt-1 block w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm" placeholder="Nama yang terlihat di chat" />
              </label>
            </>}
            <label className="block text-xs text-ivory/75">Email
              <input required type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" className="mt-1 block w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm" placeholder="nama@email.com" />
            </label>
            <PasswordField id="community-auth-password" label="Kata sandi" value={password} onChange={setPassword} minLength={8} autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} placeholder="Minimal 8 karakter" />
            {authMode === 'signup' && <label className="flex items-start gap-2 rounded-lg border border-white/10 bg-black/20 p-3 text-[11px] leading-relaxed text-ivory/70"><input type="checkbox" checked={rulesAccepted} onChange={event => setRulesAccepted(event.target.checked)} className="mt-0.5 accent-emerald-400" /><span>Saya setuju menggunakan chat dengan santun. Username dan nama tampilan dapat dilihat pengguna terdaftar; pesan disimpan di server dan bukan pesan terenkripsi end-to-end. Saya tidak akan membagikan data sensitif.</span></label>}
            <button disabled={authBusy} className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50">{authBusy ? 'Memproses…' : authMode === 'signup' ? 'Buat akun dan lanjut' : 'Masuk ke Ruang Rukun'}</button>
          </form>
          {authMode === 'login' && <div className="mt-3 rounded-xl border border-white/10 bg-black/15 p-3">
            <p className="text-[11px] text-ivory/60">Lupa kata sandi? Masukkan email akun Anda di atas, lalu minta tautan reset.</p>
            <button type="button" disabled={authBusy} onClick={() => void sendPasswordReset()} className="mt-2 w-full rounded-lg border border-emerald-300/25 bg-emerald-950/50 px-3 py-2.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-900/50 disabled:opacity-50">{authBusy ? 'Mengirim tautan…' : 'Kirim tautan reset ke email saya'}</button>
          </div>}
          {error && <p role="alert" className="mt-3 rounded-lg border border-rose-300/20 bg-rose-950/40 p-3 text-xs text-rose-100">{error}</p>}
          {authMessage && <p role="status" className="mt-3 rounded-lg border border-sky-300/20 bg-sky-950/30 p-3 text-xs text-sky-100">{authMessage}</p>}
        </div>
        <p className="border-t border-white/10 px-5 py-3 text-[10px] text-ivory/50">Versi awal: pesan teks saja, tanpa lampiran, telepon/video, atau enkripsi end-to-end. Laporkan konten yang melanggar; layanan belum untuk keadaan darurat.</p>
      </section>
    )
  }

  const handleSendForm = (event: FormEvent) => { event.preventDefault(); void sendMessage() }
  const roomLabel = selectedRoom?.room_type === 'direct'
    ? selectedRoom.participant?.display_name ?? `@${selectedRoom.participant?.username ?? 'pengguna'}`
    : selectedRoom?.name ?? ''

  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-300/20 bg-[#0b211c]" aria-labelledby="community-chat-title">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-emerald-950 to-slate-950 p-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">Ruang Rukun · beta komunitas</p>
          <h3 id="community-chat-title" className="font-serif text-xl text-goldlight">Chat antar pengguna</h3>
        </div>
        <div className="flex items-center gap-2">
          {profile && <button type="button" onClick={() => { setProfileOpen(value => !value); setError('') }} className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 py-1 pl-1 pr-3 text-left" aria-label="Pengaturan profil">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-700 text-xs font-bold text-white">{initials(profile.display_name)}</span>
            <span className="max-w-32 truncate text-xs text-ivory">{profile.display_name}<span className="block text-[10px] text-ivory/50">@{profile.username}</span></span>
          </button>}
          <button type="button" onClick={() => void signOut()} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-ivory/75 hover:bg-white/10">Keluar</button>
        </div>
      </header>

      {profileOpen && profile && <form onSubmit={event => void saveProfile(event)} className="grid gap-2 border-b border-white/10 bg-black/25 p-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="text-[10px] text-ivory/60">Nama tampilan<input value={profileNameDraft} onChange={event => setProfileNameDraft(event.target.value.slice(0, 60))} maxLength={60} className="mt-1 block w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-xs text-ivory" /></label>
        <label className="text-[10px] text-ivory/60">Username<input value={profileUsernameDraft} onChange={event => setProfileUsernameDraft(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24))} maxLength={24} className="mt-1 block w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-xs text-ivory" /></label>
        <button disabled={working} className="self-end rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">Simpan profil</button>
      </form>}
      {profileOpen && <div className="border-b border-white/10 bg-black/20 px-3 pb-3"><h4 className="text-[10px] font-semibold text-ivory/65">Pengguna diblokir</h4>{blockedUsers.length ? <div className="mt-2 flex flex-wrap gap-2">{blockedUsers.map(person => <span key={person.user_id} className="flex items-center gap-2 rounded-full border border-white/10 px-2 py-1 text-[10px] text-ivory/70">@{person.username}<button type="button" disabled={working} onClick={() => void unblockUser(person)} className="text-emerald-200 underline">Buka blokir</button></span>)}</div> : <p className="mt-1 text-[10px] text-ivory/40">Belum ada pengguna yang diblokir.</p>}</div>}

      <div className="grid h-[min(76vh,760px)] min-h-[540px] grid-cols-1 md:grid-cols-[310px_minmax(0,1fr)]">
        <aside className={`${mobileShowChat ? 'hidden md:flex' : 'flex'} min-h-0 flex-col border-r border-white/10 bg-[#102a23]`} aria-label="Daftar chat dan ruang">
          <div className="border-b border-white/10 p-3">
            <div className="mb-3 flex rounded-lg bg-black/25 p-1">
              <button type="button" onClick={() => setSidebarMode('chats')} className={`flex-1 rounded-md px-2 py-1.5 text-xs ${sidebarMode === 'chats' ? 'bg-emerald-700 text-white' : 'text-ivory/60'}`}>Chat saya</button>
              <button type="button" onClick={() => setSidebarMode('rooms')} className={`flex-1 rounded-md px-2 py-1.5 text-xs ${sidebarMode === 'rooms' ? 'bg-emerald-700 text-white' : 'text-ivory/60'}`}>Jelajah ruang</button>
            </div>
            <label className="relative block">
              <span className="sr-only">Cari username untuk chat pribadi</span>
              <span className="pointer-events-none absolute left-3 top-2.5 text-ivory/40">⌕</span>
              <input value={peopleQuery} onChange={event => setPeopleQuery(event.target.value)} className="w-full rounded-lg border border-white/10 bg-black/25 py-2 pl-8 pr-3 text-xs outline-none placeholder:text-ivory/35 focus:border-emerald-400/60" placeholder="Cari username untuk chat pribadi" />
            </label>
            {peopleQuery.trim().length > 0 && <div className="mt-2 max-h-40 overflow-auto rounded-lg border border-white/10 bg-[#091b17]">
              {searchBusy ? <p className="p-3 text-xs text-ivory/50">Mencari…</p> : people.length ? people.map(person => <button type="button" key={person.user_id} disabled={working} onClick={() => void startDirectChat(person)} className="flex w-full items-center gap-2 border-b border-white/5 p-2 text-left last:border-0 hover:bg-white/5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-800 text-[10px] font-bold">{initials(person.display_name)}</span><span className="min-w-0"><b className="block truncate text-xs">{person.display_name}</b><small className="text-ivory/50">@{person.username}</small></span><span className="ml-auto text-[10px] text-emerald-200">Chat →</span>
              </button>) : <p className="p-3 text-[11px] text-ivory/50">{peopleQuery.trim().length < 2 ? 'Ketik minimal 2 karakter.' : 'Tidak ada pengguna yang cocok.'}</p>}
            </div>}
          </div>

          {sidebarMode === 'chats' ? <div className="min-h-0 flex-1 overflow-y-auto p-2">
            <div className="mb-2 flex items-center justify-between px-2 pt-1"><h4 className="text-[10px] font-bold uppercase tracking-wide text-emerald-200/75">Percakapan</h4><button type="button" onClick={() => void loadRooms()} className="text-[10px] text-ivory/45 hover:text-ivory">Perbarui</button></div>
            {loadingRooms ? <p className="p-3 text-xs text-ivory/50">Memuat chat…</p> : joinedRooms.length ? joinedRooms.map(room => {
              const title = room.room_type === 'direct' ? room.participant?.display_name ?? `@${room.participant?.username ?? 'pengguna'}` : room.name
              const subtitle = room.room_type === 'direct' ? `@${room.participant?.username ?? ''}` : room.description
              return <button type="button" key={room.id} onClick={() => selectRoom(room.id)} className={`mb-1 flex w-full items-center gap-2 rounded-xl p-2.5 text-left transition ${selectedRoomId === room.id ? 'bg-emerald-800/70' : 'hover:bg-white/5'}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold ${room.room_type === 'direct' ? 'bg-indigo-800' : 'bg-emerald-700'}`}>{initials(title)}</span>
                <span className="min-w-0 flex-1"><b className="block truncate text-xs text-ivory">{title}</b><small className="block truncate text-[10px] text-ivory/45">{subtitle}</small></span><span className="text-[9px] text-emerald-200/70">{room.room_type === 'direct' ? 'Pribadi' : 'Ruang'}</span>
              </button>
            }) : <p className="rounded-lg p-3 text-xs text-ivory/45">Belum ada chat. Pilih ruang di tab Jelajah atau cari username.</p>}
            {joinedRooms.length > 0 && <p className="px-2 py-2 text-[9px] text-ivory/35">{joinedRooms.length} percakapan · pesan terakhir dimuat saat chat dibuka</p>}
          </div> : <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <div className="mb-3 flex items-center justify-between"><div><h4 className="text-xs font-semibold text-ivory">Ruang publik</h4><p className="mt-0.5 text-[10px] text-ivory/45">Bergabung untuk membaca dan mengirim pesan.</p></div><button type="button" onClick={() => setNewRoomOpen(value => !value)} className="rounded-lg bg-emerald-700 px-2.5 py-2 text-[10px] font-semibold text-white">+ Buat</button></div>
            {newRoomOpen && <form onSubmit={event => void createRoom(event)} className="mb-3 space-y-2 rounded-xl border border-white/10 bg-black/20 p-3">
              <input required value={newRoomName} onChange={event => setNewRoomName(event.target.value.slice(0, 80))} maxLength={80} className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs" placeholder="Nama ruang" />
              <textarea value={newRoomDescription} onChange={event => setNewRoomDescription(event.target.value.slice(0, 300))} maxLength={300} rows={2} className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs" placeholder="Deskripsi singkat (opsional)" />
              <div className="flex justify-end gap-2"><button type="button" onClick={() => setNewRoomOpen(false)} className="rounded-lg px-2 py-1.5 text-[10px] text-ivory/60">Batal</button><button disabled={working} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[10px] font-semibold">Buat ruang</button></div>
            </form>}
            {availableRooms.map(room => <article key={room.id} className="mb-2 rounded-xl border border-white/10 bg-black/15 p-3">
              <div className="flex gap-2"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-800 text-sm">#</span><div className="min-w-0"><h5 className="truncate text-xs font-semibold">{room.name}</h5><p className="mt-1 text-[10px] leading-relaxed text-ivory/50">{room.description}</p></div></div>
              <button disabled={working} type="button" onClick={() => void joinRoom(room.id)} className="mt-2 w-full rounded-lg border border-emerald-300/20 bg-emerald-950/40 py-2 text-[10px] font-semibold text-emerald-100 disabled:opacity-50">Gabung ruang</button>
            </article>)}
            {availableRooms.length === 0 && <p className="text-xs text-ivory/45">Semua ruang publik sudah Anda ikuti.</p>}
          </div>}
          <div className="border-t border-white/10 p-3"><button type="button" onClick={onOpenLibrary} className="w-full rounded-lg border border-white/10 px-3 py-2 text-left text-[10px] text-emerald-100/75 hover:bg-white/5">📚 Bahan bahasan & perpustakaan topik →</button></div>
        </aside>

        <main className={`${mobileShowChat ? 'flex' : 'hidden md:flex'} min-h-0 min-w-0 flex-col bg-[#0b211c]`} aria-label="Percakapan terpilih">
          {selectedRoom ? <>
            <header className="flex items-center gap-3 border-b border-white/10 bg-[#102a23] px-3 py-3 sm:px-4">
              <button type="button" onClick={() => setMobileShowChat(false)} className="rounded-lg px-2 py-1 text-ivory/60 md:hidden" aria-label="Kembali ke daftar chat">←</button>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${selectedRoom.room_type === 'direct' ? 'bg-indigo-800' : 'bg-emerald-700'}`}>{initials(roomLabel)}</span>
              <div className="min-w-0 flex-1"><h4 className="truncate text-sm font-semibold text-ivory">{roomLabel}</h4><p className="truncate text-[10px] text-ivory/45">{selectedRoom.room_type === 'direct' ? `@${selectedRoom.participant?.username ?? ''} · chat pribadi` : selectedRoom.description}</p></div>
              <span className={`hidden rounded-full px-2 py-1 text-[9px] sm:block ${realtimeState === 'connected' ? 'bg-emerald-900/70 text-emerald-200' : 'bg-amber-950/60 text-amber-100'}`}>{realtimeState === 'connected' ? 'Realtime + polling' : realtimeState === 'connecting' ? 'Menghubungkan…' : 'Polling 4 dtk'}</span>
              {selectedRoom.participant && <button type="button" onClick={() => void blockUser(selectedRoom.participant)} className="rounded-lg px-2 py-1 text-[10px] text-rose-200/70 hover:bg-rose-950/30">Blokir</button>}
              <button type="button" disabled={working} onClick={() => void leaveRoom()} className="rounded-lg px-2 py-1 text-[10px] text-ivory/55 hover:bg-white/5">Keluar</button>
            </header>
            <div className="flex items-center justify-between border-b border-white/5 bg-amber-950/15 px-4 py-2 text-[9px] leading-relaxed text-amber-100/65"><span>Jangan bagikan kata sandi, alamat rumah, nomor rekening, atau informasi sensitif. Chat bukan E2EE.</span><span className="ml-2 hidden shrink-0 sm:inline">{messages.length}/100 terakhir</span></div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-5" aria-live="polite" aria-label="Pesan chat">
              {loadingMessages ? <p className="text-center text-xs text-ivory/50">Memuat pesan…</p> : messages.length === 0 ? <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-white/10 bg-black/20 p-4 text-center"><p className="text-2xl">👋</p><p className="mt-2 text-sm font-semibold text-ivory">Mulai percakapan</p><p className="mt-1 text-xs text-ivory/55">Sapa pengguna lain dengan ramah. Hindari membagikan data pribadi.</p></div> : messages.map(message => {
                const own = message.sender_id === userId
                const sender = profiles[message.sender_id]
                return <div key={message.id} className={`group flex items-end gap-2 ${own ? 'justify-end' : 'justify-start'}`}>
                  {!own && <span className="mb-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-800 text-[9px] font-bold">{initials(sender?.display_name ?? sender?.username ?? 'R')}</span>}
                  <article className={`max-w-[88%] rounded-2xl px-3 py-2 shadow-sm sm:max-w-[75%] ${own ? 'rounded-br-sm bg-emerald-700 text-white' : 'rounded-bl-sm border border-white/5 bg-[#19362e] text-ivory'}`}>
                    {!own && <p className="mb-1 text-[9px] font-semibold text-emerald-200">{sender?.display_name ?? 'Pengguna'} <span className="font-normal text-ivory/45">@{sender?.username ?? 'akun'}</span></p>}
                    <p className="whitespace-pre-wrap break-words text-xs leading-relaxed">{message.content}</p>
                    <div className={`mt-1 flex items-center justify-end gap-2 text-[9px] ${own ? 'text-emerald-100/65' : 'text-ivory/45'}`}><time dateTime={message.created_at}>{timeLabel(message.created_at)}</time>{own && Date.now() - new Date(message.created_at).getTime() < 15 * 60 * 1000 && <button type="button" onClick={() => void deleteMessage(message)} className="underline-offset-2 hover:underline">Hapus</button>}{!own && <><button type="button" onClick={() => void reportMessage(message)} className="underline-offset-2 hover:underline">Laporkan</button><button type="button" onClick={() => void blockUser(profiles[message.sender_id])} className="underline-offset-2 hover:underline">Blokir</button></>}</div>
                  </article>
                </div>
              })}
              <div ref={bottomRef} />
            </div>
            {realtimeState === 'fallback' && <p className="border-t border-amber-300/10 bg-amber-950/20 px-3 py-1.5 text-[9px] text-amber-100/60">Koneksi realtime belum tersedia; pesan disinkronkan berkala dan bisa sedikit terlambat.</p>}
            <form onSubmit={handleSendForm} className="flex items-end gap-2 border-t border-white/10 bg-[#102a23] p-3 sm:p-4">
              <label className="sr-only" htmlFor="community-message">Tulis pesan</label>
              <textarea id="community-message" value={messageDraft} onChange={event => setMessageDraft(event.target.value.slice(0, MESSAGE_LIMIT))} onKeyDown={handleComposerKey} rows={1} maxLength={MESSAGE_LIMIT} placeholder="Ketik pesan… (Enter untuk kirim)" className="max-h-32 min-h-11 flex-1 resize-y rounded-xl border border-white/10 bg-black/25 px-3 py-3 text-xs text-ivory outline-none placeholder:text-ivory/35 focus:border-emerald-400/50" />
              <span className="hidden pb-3 text-[9px] text-ivory/35 sm:block">{messageDraft.length}/{MESSAGE_LIMIT}</span>
              <button disabled={sending || !messageDraft.trim()} className="h-11 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-40">{sending ? '…' : 'Kirim'}</button>
            </form>
          </> : <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full border border-emerald-200/10 bg-emerald-900/30 text-4xl">💬</span>
            <h4 className="mt-4 font-serif text-xl text-goldlight">Ruang Rukun</h4>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-ivory/55">Pilih percakapan, gabung ruang publik, atau cari username untuk memulai chat pribadi.</p>
            <button type="button" onClick={() => setSidebarMode('rooms')} className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white md:hidden">Jelajah ruang</button>
          </div>}
        </main>
      </div>

      {error && <p role="alert" className="border-t border-rose-300/10 bg-rose-950/25 px-4 py-2 text-xs text-rose-100">{error}</p>}
      {notice && <p role="status" className="border-t border-sky-300/10 bg-sky-950/25 px-4 py-2 text-xs text-sky-100">{notice}</p>}
      <footer className="border-t border-white/10 bg-black/15 px-4 py-2 text-[9px] leading-relaxed text-ivory/40">Versi chat teks: pesan tersimpan di server Supabase, tidak dienkripsi end-to-end; tidak ada lampiran, panggilan, atau jaminan moderasi 24/7. Jangan gunakan untuk keadaan darurat.</footer>
    </section>
  )
}
