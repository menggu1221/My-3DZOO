import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownRight, ArrowRight, Heart, PawPrint, Sparkles, Utensils, X } from 'lucide-react'

type PetId = 'puppy' | 'kitten'
type Toy = 'treat' | 'drink' | 'ball'
type Mood = 'joy' | 'curious' | 'sleepy' | 'excited'
type Accessory = 'none' | 'hat' | 'glasses' | 'bow'

type Pet = {
  id: PetId
  name: string
  nickname: string
  kind: string
  personality: string
  image: string
  color: string
  emoji: string
}

const pets: Pet[] = [
  { id: 'puppy', name: '아리', nickname: 'Ari', kind: '강아지', personality: '활발한 공놀이 대장', image: `${import.meta.env.BASE_URL}images/ari.png`, color: 'peach', emoji: '🐶' },
  { id: 'kitten', name: '대건', nickname: 'Daegun', kind: '친구', personality: '맹한 표정의 느긋한 장난꾸러기', image: `${import.meta.env.BASE_URL}images/daegun.png`, color: 'sky', emoji: '😶' },
]

const moodText: Record<Mood, string> = { joy: '기분 최고', curious: '궁금해요', sleepy: '살짝 졸려요', excited: '신났어요!' }
const accessoryItems: { id: Accessory; icon: string; label: string }[] = [
  { id: 'hat', icon: '🎩', label: '모자' },
  { id: 'glasses', icon: '🕶️', label: '선글라스' },
  { id: 'bow', icon: '🎀', label: '리본' },
]

export default function App() {
  const [activePetId, setActivePetId] = useState<PetId>('puppy')
  const [moods, setMoods] = useState<Record<PetId, Mood>>({ puppy: 'joy', kitten: 'curious' })
  const [accessories, setAccessories] = useState<Record<PetId, Accessory>>({ puppy: 'none', kitten: 'none' })
  const [reaction, setReaction] = useState('아리를 톡 눌러 쓰다듬어 주세요!')
  const [action, setAction] = useState<'idle' | 'pet' | 'fed' | 'fetch' | 'bonk' | 'tipsy' | 'dance'>('idle')
  const [dragItem, setDragItem] = useState<Toy | null>(null)
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 })
  const [ballInMotion, setBallInMotion] = useState(false)
  const [plays, setPlays] = useState(0)
  const [snacks, setSnacks] = useState(0)
  const [drinks, setDrinks] = useState(0)
  const [soundOn, setSoundOn] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const petRef = useRef<HTMLButtonElement>(null)
  const dragRef = useRef<Toy | null>(null)
  const dragStart = useRef({ x: 0, y: 0 })
  const didDrag = useRef(false)
  const actionTimer = useRef<number | undefined>(undefined)
  const soundContext = useRef<AudioContext | null>(null)
  const soundEnabled = useRef(false)
  soundEnabled.current = soundOn
  const activePet = pets.find((pet) => pet.id === activePetId) ?? pets[0]
  const activeSubject = activePetId === 'kitten' ? '대건이' : activePet.name
  const activeMood = moods[activePetId]
  const activeAccessory = accessories[activePetId]

  function setMood(mood: Mood) {
    setMoods((current) => ({ ...current, [activePetId]: mood }))
  }

  function playChime() {
    if (!soundEnabled.current) return
    const context = soundContext.current ?? new AudioContext()
    soundContext.current = context
    if (context.state === 'suspended') void context.resume()
    const oscillator = context.createOscillator()
    const volume = context.createGain()
    const now = context.currentTime
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(660, now)
    oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.11)
    volume.gain.setValueAtTime(0.0001, now)
    volume.gain.exponentialRampToValueAtTime(0.045, now + 0.025)
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.2)
    oscillator.connect(volume)
    volume.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.21)
  }

  function playAction(kind: 'pet' | 'fed' | 'fetch' | 'bonk' | 'tipsy' | 'dance', line: string, mood: Mood = 'joy', duration = 1300) {
    playChime()
    setAction(kind)
    setMood(mood)
    setReaction(line)
    setPlays((count) => count + 1)
    window.clearTimeout(actionTimer.current)
    actionTimer.current = window.setTimeout(() => setAction('idle'), duration)
  }

  function petAnimal() {
    const lines: Record<PetId, string> = {
      puppy: '꼬리가 프로펠러처럼 돌아가요! 좋아요!',
      kitten: '대건이가 멍하니 바라보다가 살짝 웃어요.',
    }
    playAction('pet', lines[activePetId], 'joy')
  }

  function feedAnimal() {
    setSnacks((count) => count + 1)
    playAction('fed', `${activeSubject} 냠! 간식을 맛있게 먹었어요.`, 'joy')
  }

  function giveDrink() {
    setDrinks((count) => count + 1)
    playAction('tipsy', '대건이가 한 모금 마시고 빙글빙글 헤롱대요!', 'sleepy', 2400)
  }

  function bonkDaegun() {
    playAction('bonk', '뿅! 대건이가 놀라서 눈을 동그랗게 떴어요.', 'curious', 950)
  }

  function doTrick() {
    playAction('dance', '대건의 엉뚱한 재롱 춤! 어깨가 들썩들썩!', 'excited', 2300)
  }

  function throwBall() {
    playChime()
    setDragItem(null)
    dragRef.current = null
    setBallInMotion(true)
    setAction('fetch')
    setMood('excited')
    const lines: Record<PetId, string> = {
      puppy: '공이다! 아리가 쏜살같이 달려가요!',
      kitten: '공이네… 대건이가 느긋하게 따라가요.',
    }
    setReaction(lines[activePetId])
    setPlays((count) => count + 1)
  }

  function beginDrag(toy: Toy, event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    dragRef.current = toy
    dragStart.current = { x: event.clientX, y: event.clientY }
    didDrag.current = false
    setDragItem(toy)
    const bounds = stageRef.current?.getBoundingClientRect()
    if (bounds) setDragPosition({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
  }

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const toy = dragRef.current
      const bounds = stageRef.current?.getBoundingClientRect()
      if (!toy || !bounds) return
      if (Math.hypot(event.clientX - dragStart.current.x, event.clientY - dragStart.current.y) > 10) didDrag.current = true
      setDragPosition({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
    }
    const onUp = (event: PointerEvent) => {
      const toy = dragRef.current
      if (!toy) return
      const target = petRef.current?.getBoundingClientRect()
      const droppedOnPet = !!target && event.clientX >= target.left && event.clientX <= target.right && event.clientY >= target.top && event.clientY <= target.bottom
      dragRef.current = null
      setDragItem(null)
      window.setTimeout(() => { didDrag.current = false }, 0)
      if (!droppedOnPet) return
      if (toy === 'treat') {
        feedAnimal()
      } else if (toy === 'drink') {
        giveDrink()
      } else {
        throwBall()
      }
    }
    const onCancel = () => {
      dragRef.current = null
      didDrag.current = false
      setDragItem(null)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      window.clearTimeout(actionTimer.current)
    }
  }, [activePet.name, activePetId])

  useEffect(() => () => {
    const context = soundContext.current
    soundContext.current = null
    if (context && context.state !== 'closed') void context.close()
  }, [])

  function moveGaze(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !stageRef.current) return
    const bounds = stageRef.current.getBoundingClientRect()
    const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2))
    const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2))
    stageRef.current.style.setProperty('--look-x', `${x}`)
    stageRef.current.style.setProperty('--look-y', `${y}`)
  }

  return (
    <main className="playroom-page">
      <header className="site-header wrap">
        <a href="#playground" className="brand" aria-label="My Little Zoo 플레이룸 홈">
          <span className="brand-mark"><PawPrint size={19} fill="currentColor" /></span>
          <span>my little <b>zoo</b></span>
        </a>
        <nav aria-label="주요 메뉴">
          <a className="nav-active" href="#playground">놀이터</a>
          <a href="#friends">동물 친구</a>
          <a href="#decorate">꾸미기</a>
        </nav>
        <button className={`sound-toggle ${soundOn ? 'sound-on' : ''}`} onClick={() => setSoundOn((on) => !on)} aria-pressed={soundOn}>
          <span>{soundOn ? '♫' : '♪'}</span> 소리 {soundOn ? '켜짐' : '꺼짐'}
        </button>
      </header>

      <section className="play-intro wrap" id="playground">
        <div>
          <span className="intro-kicker"><Sparkles size={14} /> LITTLE ZOO PLAYROOM</span>
          <h1>오늘은 누구랑<br /><em>신나게 놀아볼까요?</em></h1>
          <p>{activePetId === 'kitten' ? '툭 치고, 한 잔 건네고, 신나게 춤춰봐요.' : '쓰다듬고, 간식을 주고, 마음껏 놀아봐요.'}</p>
        </div>
        <div className="play-stats" aria-label="오늘의 놀이 기록">
          <div className="stat-bubble"><span className="stat-icon pink-icon"><Heart size={15} fill="currentColor" /></span><span><b>{plays}</b><small>오늘의 놀이</small></span></div>
          <div className="stat-bubble"><span className="stat-icon cream-icon"><Utensils size={15} /></span><span><b>{activePetId === 'kitten' ? drinks : snacks}</b><small>{activePetId === 'kitten' ? '술 한잔' : '간식 타임'}</small></span></div>
        </div>
      </section>

      <section className="play-layout wrap" aria-label="동물 놀이터">
        <div className="game-column">
          <div className="stage-card">
            <div className="stage-heading">
              <div className="stage-title"><span className="live-dot" /> <span>작은 숲속 놀이터</span><span className="stage-subtitle">Little forest</span></div>
              <div className={`mood-badge mood-${activeMood}`}><span>{activeMood === 'sleepy' ? '☾' : '✦'}</span> {moodText[activeMood]}</div>
            </div>
            <div ref={stageRef} className={`play-stage pet-bg-${activePet.color}`} onPointerMove={moveGaze}>
              <div className="stage-glow" />
              <span className="stage-cloud cloud-one" aria-hidden="true">☁</span>
              <span className="stage-cloud cloud-two" aria-hidden="true">☁</span>
              <span className="stage-flower flower-one" aria-hidden="true">✿</span>
              <span className="stage-flower flower-two" aria-hidden="true">✿</span>
              <span className="floating-paw paw-one" aria-hidden="true"><PawPrint size={18} fill="currentColor" /></span>
              <span className="floating-heart heart-one" aria-hidden="true">♥</span>
              <span className="floating-heart heart-two" aria-hidden="true">♥</span>
              <div className="stage-ground" />
              <div className="reaction-bubble" key={`${activePetId}-${reaction}`}><span>{action === 'tipsy' ? '🍺' : action === 'fed' ? '😋' : action === 'fetch' || action === 'dance' ? '✨' : action === 'bonk' ? '💥' : '♡'}</span>{reaction}</div>
              <AnimatePresence mode="wait">
                <motion.button
                  key={activePetId}
                  ref={petRef}
                  type="button"
                  className={`pet-character pet-${activePetId} action-${action}`}
                  data-pet={activePetId}
                  aria-label={activePetId === 'kitten' ? '대건 툭치기' : `${activePet.name} 쓰다듬기`}
                  onClick={activePetId === 'kitten' ? bonkDaegun : petAnimal}
                  initial={{ opacity: 0, y: 20, scale: 0.86 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.92 }}
                  whileHover={{ scale: 1.045, rotate: activePetId === 'kitten' ? -1 : 1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 19 }}
                >
                  <span className="pet-shadow" />
                  <img className="pet-art" src={activePet.image} alt="" draggable="false" />
                  {action === 'bonk' && <motion.span className="bonk-hammer" aria-hidden="true" initial={{ rotate: 34, x: 30, y: -18, scale: 0.72 }} animate={{ rotate: -48, x: 0, y: 34, scale: 1 }} transition={{ duration: 0.32, ease: 'easeIn' }}><i /><b /></motion.span>}
                  {activeAccessory === 'hat' && <span className="pet-accessory accessory-hat" aria-label="모자 착용"><i className="hat-crown" /><i className="hat-brim" /></span>}
                  {activeAccessory === 'glasses' && <span className="pet-accessory accessory-glasses" aria-label="선글라스 착용"><i /><i /><b /></span>}
                  {activeAccessory === 'bow' && <span className="pet-accessory accessory-bow" aria-label="리본 착용"><i /><i /><b /></span>}
                  <span className="pet-name-tag">{activePet.name}<i>♡</i></span>
                  {action === 'pet' && <span className="pet-blush blush-left" />}
                  {action === 'pet' && <span className="pet-blush blush-right" />}
                  {action === 'tipsy' && <><span className="dizzy-star dizzy-one">✦</span><span className="dizzy-star dizzy-two">✧</span></>}
                  {action === 'bonk' && <span className="bonk-mark">💥</span>}
                  {action === 'dance' && <><span className="dance-note note-one">♫</span><span className="dance-note note-two">♪</span></>}
                </motion.button>
              </AnimatePresence>
              {dragItem && <span className={`drag-preview drag-${dragItem}`} style={{ left: dragPosition.x, top: dragPosition.y }} aria-hidden="true">{dragItem === 'drink' ? '🍺' : dragItem === 'treat' ? '🍪' : '🎾'}</span>}
              {ballInMotion && <motion.span className="fetch-ball" initial={{ x: -120, y: 80, rotate: 0, scale: 0.6 }} animate={{ x: [0, 150, 245, -45], y: [0, -85, -18, 15], rotate: [0, 360, 720, 1080], scale: [0.8, 1, 0.9, 0.65] }} transition={{ duration: 1.5, ease: 'easeInOut' }} onAnimationComplete={() => { setBallInMotion(false); setAction('idle'); setReaction(`${activePet.name} 공놀이 최고! 또 던져 주세요.`) }}>🎾</motion.span>}
              <div className="stage-caption"><span>✦</span> 움직여 보고 톡 눌러 인사해요</div>
            </div>
            <div className="play-tools" aria-label="놀이 도구">
              <button className="tool-button pet-tool" onClick={activePetId === 'kitten' ? bonkDaegun : petAnimal}>
                <span className="tool-emoji">{activePetId === 'kitten' ? '🔨' : '🫳'}</span><span><b>{activePetId === 'kitten' ? '툭치기' : '쓰다듬기'}</b><small>{activePetId === 'kitten' ? '뿅망치로 톡!' : '톡톡 만져 주세요'}</small></span><ArrowDownRight size={16} />
              </button>
              <button className="tool-button treat-tool" onPointerDown={(event) => beginDrag(activePetId === 'kitten' ? 'drink' : 'treat', event)} onClick={() => { if (didDrag.current) { didDrag.current = false; return } activePetId === 'kitten' ? giveDrink() : feedAnimal() }}>
                <span className="tool-emoji">{activePetId === 'kitten' ? '🍺' : '🍪'}</span><span><b>{activePetId === 'kitten' ? '술 주기' : '간식 주기'}</b><small>{activePetId === 'kitten' ? '대건에게 끌어다 놓기' : '동물에게 끌어다 놓기'}</small></span><ArrowDownRight size={16} />
              </button>
              <button className="tool-button ball-tool" onClick={activePetId === 'kitten' ? doTrick : throwBall}>
                <span className="tool-emoji">{activePetId === 'kitten' ? '🕺' : '🎾'}</span><span><b>{activePetId === 'kitten' ? '재롱떨기' : '공 던지기'}</b><small>{activePetId === 'kitten' ? '신나게 춤추기' : '아리와 신나게!'}</small></span><ArrowRight size={16} />
              </button>
            </div>
            <p className="drag-tip"><span>✦</span> {activePetId === 'kitten' ? '술잔을 꾹 눌러 대건에게 가져가 보세요!' : '간식을 꾹 눌러 동물 친구에게 가져가 보세요!'}</p>
          </div>
        </div>

        <aside className="side-column">
          <section className="side-card friends-card" id="friends">
            <div className="side-card-heading"><div><span className="side-kicker">YOUR LITTLE FRIENDS</span><h2>동물 친구</h2></div><span className="friend-count">02</span></div>
            <div className="friend-list">
              {pets.map((pet) => <button key={pet.id} className={`friend-option ${pet.id === activePetId ? 'selected' : ''}`} onClick={() => { setActivePetId(pet.id); setReaction(`${pet.id === 'kitten' ? '대건이랑' : `${pet.name}랑`} 놀아볼까요? 먼저 톡 눌러 인사해요!`); setAction('idle'); setBallInMotion(false) }} aria-pressed={pet.id === activePetId}>
                <span className={`friend-avatar ${pet.color}`}><img src={pet.image} alt="" /></span>
                <span className="friend-copy"><b>{pet.name} <small>{pet.nickname}</small></b><span>{pet.personality}</span></span>
                <span className="friend-mood">{pet.id === activePetId ? '●' : '♡'}</span>
              </button>)}
            </div>
          </section>

          <section className="side-card dress-card" id="decorate">
            <div className="side-card-heading"><div><span className="side-kicker">DRESS-UP TIME</span><h2>오늘의 꾸미기</h2></div><span className="dress-icon">✳</span></div>
            <p className="dress-hint">{activePet.name}에게 잘 어울리는 걸 골라봐요.</p>
            <div className="accessory-list">
              {accessoryItems.map((item) => <button key={item.id} className={`accessory-button ${activeAccessory === item.id ? 'chosen' : ''}`} onClick={() => setAccessories((current) => ({ ...current, [activePetId]: current[activePetId] === item.id ? 'none' : item.id }))} aria-pressed={activeAccessory === item.id}>
                <span>{item.icon}</span><small>{item.label}</small>
              </button>)}
              <button className={`accessory-button remove-button ${activeAccessory === 'none' ? 'chosen' : ''}`} onClick={() => setAccessories((current) => ({ ...current, [activePetId]: 'none' }))} aria-pressed={activeAccessory === 'none'}><span><X size={16} /></span><small>벗기기</small></button>
            </div>
          </section>

          <div className="tiny-note"><span>🌼</span><p>친구마다 좋아하는 놀이가 달라요.<br /><b>하나씩 발견해 보세요!</b></p></div>
        </aside>
      </section>

      <footer className="play-footer wrap"><span className="footer-brand"><PawPrint size={14} fill="currentColor" /> my little zoo</span><span>작은 친구들과 보내는 포근한 시간</span><span>PLAY A LITTLE EVERY DAY <i>♡</i></span></footer>
    </main>
  )
}
