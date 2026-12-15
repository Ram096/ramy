// Full-Length Music Player Engine for Ramy's Cockpit Website
// Plays full songs from public/dumbai.m4a and public/bienvenidos.m4a

export const PLAYLIST_TRACKS = [
  {
    id: 'dumbai',
    title: 'DUMBAI',
    artist: 'CA7RIEL & Paco Amoroso',
    display: 'DUMBAI — CA7RIEL & Paco Amoroso',
    src: 'dumbai.m4a',
  },
  {
    id: 'bienvenidos',
    title: 'Bienvenidos a la Tierra',
    artist: 'Rawayana',
    display: 'Bienvenidos a la Tierra — Rawayana',
    src: 'bienvenidos.m4a',
  },
  {
    id: 'raravez',
    title: 'Rara Vez',
    artist: 'Milo J',
    display: 'Rara Vez — Milo J',
    src: 'raravez.m4a',
  },
  {
    id: 'buriedalive',
    title: 'Buried Alive',
    artist: 'Avenged Sevenfold',
    display: 'Buried Alive — Avenged Sevenfold',
    src: 'buriedalive.m4a',
  },
  {
    id: 'aerials',
    title: 'Aerials',
    artist: 'System Of A Down',
    display: 'Aerials — System Of A Down',
    src: 'aerials.m4a',
  },
  {
    id: 'ifollowrivers',
    title: 'I Follow Rivers (The Magician Remix)',
    artist: 'Lykke Li, The Magician',
    display: 'I Follow Rivers (The Magician Remix) — Lykke Li, The Magician',
    src: 'ifollowrivers.m4a',
  },
  {
    id: 'goodriddance',
    title: 'Good Riddance (Time of Your Life)',
    artist: 'Green Day',
    display: 'Good Riddance (Time of Your Life) — Green Day',
    src: 'goodriddance.m4a',
  },
  {
    id: 'waitaminute',
    title: 'Wait a Minute!',
    artist: 'WILLOW',
    display: 'Wait a Minute! — WILLOW',
    src: 'waitaminute.m4a',
  },
  {
    id: 'worshipyou',
    title: 'Worship You',
    artist: 'Vampire Weekend',
    display: 'Worship You — Vampire Weekend',
    src: 'worshipyou.m4a',
  },
  {
    id: 'pedirsumano',
    title: 'A Pedir Su Mano',
    artist: 'Juan Luis Guerra 4.40',
    display: 'A Pedir Su Mano — Juan Luis Guerra',
    src: 'pedirsumano.m4a',
  },
  {
    id: 'welcometoelsur',
    title: 'Welcome to El Sur',
    artist: 'Rawayana',
    display: 'Welcome to El Sur — Rawayana',
    src: 'welcometoelsur.m4a',
  },
]

class MusicPlayerEngine {
  constructor() {
    this.isPlaying = false
    this.currentIndex = 0
    this.audio = null
    this.listeners = new Set()
  }

  subscribe(fn) {
    this.listeners.add(fn)
    // Immediately emit current state to the new subscriber
    try {
      fn({
        isPlaying: this.isPlaying,
        currentIndex: this.currentIndex,
        currentTrack: PLAYLIST_TRACKS[this.currentIndex],
      })
    } catch (_) {}
    return () => this.listeners.delete(fn)
  }

  notify() {
    const state = {
      isPlaying: this.isPlaying,
      currentIndex: this.currentIndex,
      currentTrack: PLAYLIST_TRACKS[this.currentIndex],
    }
    this.listeners.forEach((fn) => {
      try {
        fn(state)
      } catch (_) {}
    })
  }

  getCurrentTrack() {
    return PLAYLIST_TRACKS[this.currentIndex]
  }

  resolveStreams() {
    // Local full-length audio files are bundled directly in public/
  }

  ensureAudio() {
    if (!this.audio && typeof window !== 'undefined') {
      this.audio = new Audio()
      this.audio.preload = 'auto'
      this.audio.volume = 0.8
      this.audio.addEventListener('play', () => {
        this.isPlaying = true
        this.notify()
      })
      this.audio.addEventListener('playing', () => {
        this.isPlaying = true
        this.notify()
      })
      this.audio.addEventListener('pause', () => {
        // Only mark paused if it wasn't just ended/advancing tracks
        if (!this.audio.ended) {
          this.isPlaying = false
          this.notify()
        }
      })
      this.audio.addEventListener('ended', () => {
        this.nextTrack(true)
      })
    }
    return this.audio
  }

  async playCurrent() {
    const audio = this.ensureAudio()
    if (!audio) return

    this.isPlaying = true
    this.notify()

    const track = PLAYLIST_TRACKS[this.currentIndex]
    if (!audio.src || !audio.src.endsWith(track.src)) {
      audio.src = track.src
    }

    try {
      await audio.play()
      this.isPlaying = !audio.paused
      this.notify()
    } catch (err) {
      // Ignore AbortError when interrupted by rapid toggle/remount; check actual audio.paused state
      if (err && err.name === 'AbortError') return
      this.isPlaying = !audio.paused
      this.notify()
    }
  }

  start() {
    const audio = this.ensureAudio()
    if (this.isPlaying && audio && !audio.paused) {
      this.notify()
      return
    }
    this.playCurrent()
  }

  stop() {
    this.isPlaying = false
    if (this.audio) {
      try {
        this.audio.pause()
      } catch (_) {}
    }
    this.notify()
  }

  toggle() {
    const audio = this.ensureAudio()
    const actuallyPlaying = this.isPlaying && audio && !audio.paused
    if (actuallyPlaying) {
      this.stop()
      return false
    } else {
      this.start()
      return true
    }
  }

  nextTrack(autoKeepPlaying = false) {
    const shouldPlay = this.isPlaying || autoKeepPlaying
    this.currentIndex = (this.currentIndex + 1) % PLAYLIST_TRACKS.length
    if (this.audio) {
      const track = PLAYLIST_TRACKS[this.currentIndex]
      this.audio.src = track.src
      this.audio.currentTime = 0
    }
    if (shouldPlay) {
      this.playCurrent()
    } else {
      this.notify()
    }
  }

  prevTrack() {
    const shouldPlay = this.isPlaying
    this.currentIndex =
      (this.currentIndex - 1 + PLAYLIST_TRACKS.length) % PLAYLIST_TRACKS.length
    if (this.audio) {
      const track = PLAYLIST_TRACKS[this.currentIndex]
      this.audio.src = track.src
      this.audio.currentTime = 0
    }
    if (shouldPlay) {
      this.playCurrent()
    } else {
      this.notify()
    }
  }
}

export const zenAudio = new MusicPlayerEngine()
