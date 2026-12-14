import type { AgentReply } from './agents'

const formatTime = (date: Date) => new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short', year: 'numeric',
}).format(date)

const normalize = (text: string) => text
  .toLocaleLowerCase('id-ID')
  .replace(/[’']/g, '')
  .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim()

const wrap = (text: string, date: Date, source = 'Percakapan lokal KALA NUSA') : AgentReply => ({
  agen: 'orchestrator',
  agenNama: 'Pendamping Kala',
  jenis: 'Percakapan Umum',
  kepercayaan: 'Respons percakapan lokal',
  teks: text,
  sumber: source,
  waktu: formatTime(date),
})

const affirmations: Record<string, string> = {
  ujian: 'Aku sudah sampai sejauh ini; aku bisa menghadapi satu soal pada satu waktu.',
  presentasi: 'Aku boleh berbicara dengan tenang dan menyampaikan satu gagasan dengan jelas.',
  wawancara: 'Pengalamanku berharga; aku akan menjawab dengan jujur dan memberi diriku waktu.',
  kerja: 'Aku bisa memilih satu prioritas dan mengerjakannya selangkah demi selangkah.',
  lelah: 'Beristirahat juga bagian dari merawat diri; aku tidak harus menyelesaikan semuanya sekarang.',
  umum: 'Aku boleh memulai perlahan; satu langkah kecil tetap sebuah kemajuan.',
}

function greetingContext(text: string, previousUserText: string) {
  const context = `${text} ${previousUserText}`
  if (/ujian|tes|kuis|sidang/.test(context)) return affirmations.ujian
  if (/presentasi|pidato|bicara di depan/.test(context)) return affirmations.presentasi
  if (/wawancara|interview|lamaran kerja/.test(context)) return affirmations.wawancara
  if (/kerja|pekerjaan|tugas|deadline|rapat/.test(context)) return affirmations.kerja
  if (/capek|lelah|kurang tidur|kecapaian/.test(context)) return affirmations.lelah
  return affirmations.umum
}

interface KnowledgeCard { terms: string[]; answer: string; followUp: string }
const KNOWLEDGE: KnowledgeCard[] = [
  {
    terms: ['fotosintesis', 'tumbuhan membuat makanan'],
    answer: 'Fotosintesis adalah proses ketika tumbuhan menggunakan energi cahaya untuk mengubah air dan karbon dioksida menjadi gula, sambil melepaskan oksigen. Klorofil membantu menangkap cahaya.',
    followUp: 'Kalau mau, aku bisa jelaskan prosesnya dengan analogi sederhana.',
  },
  {
    terms: ['langit biru', 'kenapa langit berwarna biru', 'mengapa langit biru'],
    answer: 'Cahaya Matahari terdiri dari banyak warna. Molekul udara menghamburkan cahaya berpanjang gelombang pendek—terutama biru—ke banyak arah, sehingga langit tampak biru dari permukaan Bumi.',
    followUp: 'Saat Matahari rendah, jalur cahaya di atmosfer lebih panjang sehingga warna merah dan jingga lebih menonjol.',
  },
  {
    terms: ['siklus air', 'daur air', 'siklus hidrologi'],
    answer: 'Siklus air adalah pergerakan air yang berulang: air menguap, uap mengembun menjadi awan, lalu turun sebagai hujan atau salju dan kembali ke tanah, sungai, serta laut. Matahari dan gravitasi membantu menggerakkan siklus ini.',
    followUp: 'Ini gambaran dasar; kondisi setempat seperti tutupan lahan memengaruhi aliran air.',
  },
  {
    terms: ['gravitasi', 'gaya gravitasi'],
    answer: 'Gravitasi adalah interaksi yang membuat benda bermassa saling tarik-menarik. Gravitasi Bumi membuat kita dan benda-benda tetap dekat dengan permukaannya serta membantu menjaga Bulan tetap mengorbit Bumi.',
    followUp: 'Untuk perhitungan orbit atau fisika yang lebih rinci, aku perlu menjelaskan asumsi dan modelnya.',
  },
  {
    terms: ['rotasi bumi', 'bumi berputar', 'berapa lama bumi berputar'],
    answer: 'Bumi berotasi pada porosnya. Satu hari Matahari rata-rata berlangsung sekitar 24 jam; relatif terhadap bintang jauh, satu putaran memerlukan kira-kira 23 jam 56 menit.',
    followUp: 'Perbedaan itu muncul karena Bumi juga bergerak mengelilingi Matahari.',
  },
  {
    terms: ['air mendidih', 'titik didih air', 'berapa derajat air mendidih'],
    answer: 'Air murni mendidih sekitar 100°C pada tekanan udara 1 atmosfer (kurang lebih permukaan laut). Titik didih berubah jika tekanan berubah, misalnya di tempat yang lebih tinggi.',
    followUp: 'Angka ini adalah nilai acuan, bukan suhu yang selalu berlaku di semua lokasi.',
  },
  {
    terms: ['satu jam berapa menit', '1 jam berapa menit', 'jam ke menit'],
    answer: 'Satu jam sama dengan 60 menit.',
    followUp: 'Kalau ada konversi satuan lain, tanyakan saja.',
  },
  {
    terms: ['satu kilometer berapa meter', '1 kilometer berapa meter', 'km ke meter'],
    answer: 'Satu kilometer sama dengan 1.000 meter.',
    followUp: 'Satuan kilometer dan meter termasuk sistem metrik.',
  },
  {
    terms: ['apa itu ai', 'apa itu kecerdasan buatan', 'kecerdasan buatan'],
    answer: 'Kecerdasan buatan (AI) adalah istilah untuk sistem komputer yang melakukan tugas seperti mengenali pola, memahami atau menghasilkan bahasa, dan membuat prediksi. Hasilnya bergantung pada data dan rancangan sistem, jadi AI dapat keliru.',
    followUp: 'AI tidak otomatis memahami dunia seperti manusia dan perlu digunakan dengan penilaian kritis.',
  },
]

function findKnowledgeCard(text: string) {
  return KNOWLEDGE.find(card => card.terms.some(term => text.includes(term)))
}

/** Small offline conversation layer; unknown factual questions stay with the existing router/model. */
export function respondToEverydayConversation(
  question: string,
  previousUserText = '',
  at = new Date(),
): AgentReply | null {
  const text = normalize(question)
  const previous = normalize(previousUserText)
  if (!text) return null

  const card = findKnowledgeCard(text)
  if (card) return wrap(`${card.answer}\n\n${card.followUp}`, at, 'Kartu pengetahuan dasar lokal · tanpa koneksi web')

  if (/^(selamat pagi|pagi)(\s|$)/.test(text)) {
    const context = `${text} ${previous}`
    let support = 'Semoga pagi ini terasa cukup ringan untuk memulai. Kamu tidak perlu menuntaskan semuanya sekaligus.'
    if (/ujian|tes|kuis|sidang/.test(context)) support = 'Semoga persiapan ujianmu membantu. Hadapi satu soal pada satu waktu dan beri dirimu jeda untuk bernapas.'
    else if (/presentasi|pidato|bicara di depan/.test(context)) support = 'Semoga persiapanmu berjalan baik. Tarik napas pelan dan sampaikan satu gagasan pada satu waktu.'
    else if (/wawancara|interview/.test(context)) support = 'Semoga harimu dimulai dengan percaya diri. Kamu boleh menjawab dengan jujur dan mengambil jeda sebelum menjawab.'
    else if (/kerja|tugas|deadline|rapat/.test(context)) support = 'Pilih satu prioritas yang paling penting; kamu boleh mengerjakannya selangkah demi selangkah.'
    else if (/capek|lelah|kurang tidur/.test(context)) support = 'Kalau tubuh terasa lelah, mulai perlahan dan sisihkan waktu untuk beristirahat.'
    const affirmation = greetingContext(text, previous)
    return wrap(`Selamat pagi! ${support}\n\nAfirmasi: “${affirmation}”\n\nApa satu hal yang ingin kamu prioritaskan pagi ini?`, at)
  }

  if (/^(selamat siang|siang)(\s|$)/.test(text)) {
    return wrap(`Selamat siang! Semoga harimu tetap berjalan dengan ritme yang nyaman. Ambil jeda sejenak bila perlu, lalu pilih satu langkah berikutnya.\n\nAfirmasi: “Aku boleh menjaga tenaga sambil terus bergerak.” Ada hal tertentu yang ingin kamu bereskan siang ini?`, at)
  }
  if (/^(selamat sore|sore)(\s|$)/.test(text)) {
    return wrap(`Selamat sore! Kamu sudah melewati bagian hari ini—beri dirimu apresiasi untuk usaha yang telah dilakukan.\n\nAfirmasi: “Usahaku hari ini tetap berarti, meski belum semuanya selesai.” Apa hal kecil yang ingin kamu tutup sebelum beristirahat?`, at)
  }
  if (/^(selamat malam|malam)(\s|$)/.test(text)) {
    return wrap(`Selamat malam. Semoga kamu bisa menutup hari dengan lebih tenang. Yang belum selesai boleh dicatat untuk dilanjutkan esok; kamu tidak harus memikirkan semuanya sekaligus.\n\nAfirmasi: “Aku layak beristirahat dan memulai lagi saat siap.” Bagaimana harimu tadi?`, at)
  }
  if (/^(halo|hai|hey|hi)(\s|$)/.test(text)) {
    return wrap(`Halo! Aku siap menemani ngobrol atau membantu mencari jawaban dari pengetahuan umum dasar yang tersedia.\n\nAfirmasi: “Aku boleh bertanya, belajar, dan berkembang sedikit demi sedikit.” Ada yang ingin kamu ceritakan atau tanyakan?`, at)
  }
  if (/^(apa kabar|kamu apa kabar|bagaimana kabarmu)(\s|$)/.test(text)) {
    return wrap('Aku siap menemani percakapanmu—aku tidak punya perasaan seperti manusia, tetapi aku bisa mendengarkan dan membantu. Kamu sendiri bagaimana hari ini?', at)
  }
  if (/^(terima kasih|makasih|thanks|thank you)(\s|$)/.test(text)) {
    const context = previous ? 'Semoga obrolan tadi bermanfaat.' : 'Senang bisa membantu.'
    return wrap(`Sama-sama! ${context} Kalau ada yang ingin dilanjutkan atau diperjelas, bilang saja.`, at)
  }
  if (/^(aku capek|saya capek|aku lelah|saya lelah|aku sedih|saya sedih|aku cemas|saya cemas|aku gugup|saya gugup)(\s|$)/.test(text)) {
    const tired = /capek|lelah/.test(text)
    const feeling = tired ? 'Kedengarannya tenaga kamu sedang terkuras.' : /sedih/.test(text) ? 'Kedengarannya kamu sedang melalui perasaan yang berat.' : 'Wajar kalau situasi yang menegangkan membuatmu merasa cemas atau gugup.'
    const affirmation = tired ? affirmations.lelah : 'Aku boleh meminta dukungan dan menghadapi ini satu langkah pada satu waktu.'
    return wrap(`${feeling} Kalau memungkinkan, berhenti sebentar, tarik napas nyaman, dan pilih satu hal kecil yang bisa membantu saat ini. Aku bukan tenaga profesional, tetapi aku bisa menemani percakapan.\n\nAfirmasi: “${affirmation}”`, at)
  }
  if (/^(beri|kasih|minta|aku butuh|saya butuh).*(motivasi|semangat)|^(motivasi|semangat)(\s|$)/.test(text)) {
    const affirmation = greetingContext(text, previous)
    return wrap(`Kamu tidak harus merasa siap sepenuhnya untuk mengambil langkah pertama. Pilih satu tindakan kecil yang realistis, lalu evaluasi setelahnya.\n\nAfirmasi: “${affirmation}” Hal apa yang sedang ingin kamu hadapi?`, at)
  }
  if (/^(siapa kamu|kamu siapa|apa yang bisa kamu lakukan|bisa apa)(\s|$)/.test(text)) {
    return wrap('Aku Kala, pendamping KALA NUSA. Aku bisa menemani percakapan sehari-hari, menjawab beberapa pertanyaan pengetahuan dasar offline, serta membantu menjelajahi kalender dan katalog lokal. Jika model bahasa opsional dimuat, aku juga dapat menyusun jawaban umum yang lebih luas; jawabannya tetap perlu diperiksa.', at)
  }

  return null
}
