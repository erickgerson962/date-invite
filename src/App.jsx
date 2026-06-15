import React, {useState, useEffect, useRef} from 'react'

function rand(arr){ return arr[Math.floor(Math.random()*arr.length)] }

export default function App(){
  const [stage,setStage] = useState('ask')
  const [selectedDate,setSelectedDate] = useState(null)
  const [selectedTheme,setSelectedTheme] = useState(null)
  const [musicOn,setMusicOn] = useState(true)
  useEffect(()=>{
    const container = document.querySelector('.hearts')
    if(!container) return
    const created = []
    const total = 14
    for(let i=0;i<total;i++){
      const span = document.createElement('span')
      span.className = 'heart'
      span.innerText = '❤'
      const size = Math.floor(Math.random()*18)+18
      span.style.left = Math.random()*100 + '%'
      span.style.fontSize = size + 'px'
      span.style.animationDuration = (6 + Math.random()*6) + 's'
      span.style.opacity = (0.6 + Math.random()*0.4).toString()
      container.appendChild(span)
      created.push(span)
    }
    return ()=> created.forEach(h=>h.remove())
  },[])

  // Manage YouTube background music via iframe
  useEffect(()=>{
    const VIDEO_ID = 'FkXWfreN2QA'
    const id = 'yt-bg-player'
    const existing = document.getElementById(id)
    if(!musicOn){
      if(existing) existing.remove()
      return
    }
    if(existing) return // already playing
    const ifr = document.createElement('iframe')
    ifr.id = id
    ifr.width = '0'
    ifr.height = '0'
    ifr.style.border = '0'
    ifr.style.position = 'absolute'
    ifr.style.left = '-9999px'
    // autoplay=1 tries to start; allow autoplay
    ifr.src = `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&controls=0&rel=0&loop=1&playlist=${VIDEO_ID}`
    ifr.allow = 'autoplay; encrypted-media'
    document.body.appendChild(ifr)
    return ()=>{ try{ ifr.remove() }catch(e){} }
  },[musicOn])

  return (
    <div className="app-root">
      <div className="card">
        <button className={'music-toggle'+(musicOn? ' active':'')} onClick={()=>{
          setMusicOn(v=>!v)
        }} title="Música" aria-label="Música">♪</button>
        <div className="hearts" />
        {stage === 'ask' && <Ask onYes={()=>setStage('date')} />}
        {stage === 'date' && <DatePicker onPick={(d)=>{setSelectedDate(d);setStage('theme')}} onBack={()=>setStage('ask')} />}
        {stage === 'theme' && <ThemePicker date={selectedDate} onConfirm={(theme)=>{setSelectedTheme(theme);setStage('done')}} onBack={()=>setStage('date')} />}
        {stage === 'done' && <Done date={selectedDate} theme={selectedTheme} />}
      </div>
    </div>
  )
}

function Ask({onYes}){
  const [lead] = useState(()=> rand([
    'Prometo boas risadas, papo verdadeiro e, se topar, sorvete no final.',
    'Se topar, eu trago histórias ruins e boas — prometo equilibrar.',
    'Topa? Eu levo minha melhor playlist e a vontade de conversar.',
    'Se disser sim, eu pago a primeira rodada de bom humor.'
  ]))
  const [msg] = useState(()=> rand([
    'Se você disser sim, a gente escolhe um dia juntos — sem pressa.',
    'Diz sim que eu prometo caprichar no roteiro (ou improvisar com charme).',
    'Escolhe sim e eu tento não me perder no caminho (mas acho que vou achar uma história).'
  ]))

  return (
    <div>
      <div className="big-emoji" aria-hidden="true">🥺</div>
      <header>
        <h1>Quer sair comigo?</h1>
      </header>
      <p className="lead">{lead}</p>
      <div className="choices">
        <button className="yes pulse" onClick={onYes}>sim|</button>
        <DodgingNoButton />
      </div>
      <div className="message">{msg}</div>
    </div>
  )
}

function DodgingNoButton(){
  const ref = useRef(null)
  const cardRef = useRef(null)
  useEffect(()=>{
    const btn = ref.current
    const card = btn.closest('.card')
    cardRef.current = card
    btn.style.position = 'absolute'
    btn.style.left = '70%'
    btn.style.top = '44%'
    btn.style.transform = 'translate(-50%,-50%)'
  },[])

  function moveAway(){
    const btn = ref.current
    const card = cardRef.current
    if(!btn || !card) return
    const pad = 20
    const r = card.getBoundingClientRect()
    const w = btn.offsetWidth; const h = btn.offsetHeight
    // compute center bounds (px)
    const minCenterX = pad + Math.round(w/2)
    const maxCenterX = Math.max(Math.round(r.width - Math.round(w/2) - pad), minCenterX)
    const minCenterY = pad + Math.round(h/2)
    const maxCenterY = Math.max(Math.round(r.height - Math.round(h/2) - pad), minCenterY)
    const xCenter = Math.floor(Math.random() * (maxCenterX - minCenterX + 1)) + minCenterX
    const yCenter = Math.floor(Math.random() * (maxCenterY - minCenterY + 1)) + minCenterY
    // convert to percentages relative to card to keep positioning stable across layouts/resizes
    const leftPct = (xCenter / r.width) * 100
    const topPct = (yCenter / r.height) * 100
    btn.style.left = leftPct + '%'
    btn.style.top = topPct + '%'
    btn.style.transform = 'translate(-50%,-50%)'
  }

  return (
    <button ref={ref} className="no" onMouseEnter={moveAway} onClick={(e)=>{e.preventDefault(); moveAway();}}>não</button>
  )
}

function DatePicker({onPick, onBack}){
  const [days, setDays] = useState([])
  const [selected, setSelected] = useState(null)
  useEffect(()=>{
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const lastDay = new Date(year, month+1, 0).getDate()
    const arr = []
    for(let d=1; d<=lastDay; d++) arr.push(d)
    setDays(arr)
  },[])

  function pick(d){
    const now = new Date()
    const dateStr = `${d}/${now.getMonth()+1}/${now.getFullYear()}`
    setSelected(dateStr)
  }

  const [lead] = useState(()=> rand([
    'Escolha um dia deste mês — prometo que vou me esforçar para que seja especial.',
    'Qual dia te serve? Posso levar bom humor e, se frio, um casaco extra.',
    'Escolhe o dia e eu já começo a pensar numa playlist.'
  ]))

  return (
    <div>
      <h1 className="choose-title">Escolha a data</h1>
      <p className="lead">{lead}</p>
      <div className="calendar">
        {days.map(d=> (
          <div key={d} className={'day'+(selected && selected.startsWith(d+'/')? ' selected':'')} onClick={()=>pick(d)}>{d}</div>
        ))}
      </div>
      <div className="footer">
        <div style={{display:'flex',gap:10}}>
          <button onClick={onBack} className="back">Voltar</button>
          <button className="yes" onClick={()=>{ if(selected) onPick(selected) }}>Confirmar</button>
        </div>
      </div>
    </div>
  )
}

function ThemePicker({date, onConfirm, onBack}){
  const baseOptions = [
    {id:'pizza', label:'Pizza', emoji:'🍕', variants:[
      'Queijo derretido, conversa solta e dividir fatias.',
      'Dividir uma pizza e contar histórias embaraçosas? Sim.'
    ]},
    {id:'cinema', label:'Cinema', emoji:'🎬', variants:[
      'Pipoca, olhares cúmplices e zero spoilers (talvez).',
      'Filme e pipoca — prometo tentar não comentar demais.'
    ]},
    {id:'jantar', label:'Jantar', emoji:'🍽️', variants:[
      'Jantar à luz de velas, boa comida e conversas longas.',
      'Um jantar gostoso, vinho e aquelas piadas que só a gente entende.'
    ]}
  ]
  const [options] = useState(()=> baseOptions.map(o=> ({...o, text: rand(o.variants)})))
  const [sel, setSel] = useState(options[0].id)

  return (
    <div>
      <h1 className="choose-title">Escolha o tema do encontro</h1>
      <p className="lead">O que combina mais com você para {date}? (podemos adaptar)</p>
      <div className="themes">
        {options.map(o=> (
          <div key={o.id} className={'theme-card'+(sel===o.id? ' theme-selected':'')} onClick={()=>setSel(o.id)}>
            <div className="theme-emoji">{o.emoji}</div>
            <div className="theme-label">{o.label}</div>
            <div className="theme-text">{o.text}</div>
          </div>
        ))}
      </div>
      <div className="footer">
        <div style={{display:'flex',gap:10}}>
          <button onClick={onBack} className="back">Voltar</button>
          <button className="yes" onClick={()=>onConfirm(sel)}>Confirmar tema</button>
        </div>
      </div>
    </div>
  )
}

function Done({date, theme}){
  const map = {
    pizza: {emoji:'🍕', msg: rand([
      'Anotado: muita pizza, conversa gostosa e risadas fáceis.',
      'Pizza marcada — pronto para dividir fatias e histórias.'
    ])},
    cinema: {emoji:'🎬', msg: rand([
      'Filme e pipoca na conta — prometo tentar não comentar demais.',
      'Cinema confirmado — posso chorar, você segura os lenços?'
    ])},
    jantar: {emoji:'🍽️', msg: rand([
      'Jantar reservado — pratos gostosos e muita conversa boa.',
      'Jantar confirmado — preparo recomendações de sobremesa.'
    ])}
  }
  const info = map[theme] || {emoji:'💖', msg: rand(['Já está confirmado — vai ser ótimo.','Confirmadíssimo — mal posso esperar.'])}
  const [stage, setStage] = useState('intro') // intro -> egg -> crack -> reveal
  const eggRef = useRef(null)
  const msgRef = useRef(null)

  useEffect(()=>{
    // sequence timings
    const t1 = setTimeout(()=> setStage('egg'), 600) // show egg after chicken enters
    const t2 = setTimeout(()=> setStage('crack'), 1600)
    const t3 = setTimeout(()=> setStage('reveal'), 2200)
    // play simple sounds
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    function beep(freq, time){
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq; g.gain.value = 0.06;
      o.connect(g); g.connect(ctx.destination);
      o.start(); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + time);
      setTimeout(()=>{ o.stop(); }, time*1000)
    }
    setTimeout(()=> beep(660, 0.18), 650)
    setTimeout(()=> beep(520, 0.14), 1650)
    setTimeout(()=> beep(760, 0.12), 2220)

    return ()=>{ clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); try{ctx.close()}catch(e){} }
  },[])

  useEffect(()=>{
    if(stage === 'egg' && eggRef.current) eggRef.current.classList.add('show')
    if(stage === 'crack' && eggRef.current) eggRef.current.classList.add('crack')
    if(stage === 'reveal' && msgRef.current) msgRef.current.classList.add('show')
  },[stage])

  return (
    <div className="center">
      <div>
        <div className="chicken-wrap">
            <div className="chicken" aria-hidden="true">
              <svg viewBox="0 0 220 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="galinha fofa">
                <g>
                  <ellipse cx="110" cy="94" rx="64" ry="46" fill="#fff7ee" stroke="#f5dccf" strokeWidth="1" />
                  <path d="M86 82 C100 70,130 74,120 94 C110 114,92 100,86 82" fill="#ffe6f0" stroke="#ffd6e6" />
                  <circle cx="70" cy="62" r="26" fill="#fff7ee" stroke="#f5dccf" />
                  <polygon points="86,62 100,68 86,74" fill="#ffbf47" />
                  <path d="M62 44 C64 34,76 36,74 46 C82 44,86 52,76 54 C70 56,66 50,62 48" fill="#ff6b8a" />
                  <circle cx="64" cy="60" r="4" fill="#2b2b2b" />
                  <circle cx="66" cy="58.5" r="1.2" fill="#fff" />
                  <path d="M98 132 L98 146" stroke="#f09a4a" strokeWidth="4" strokeLinecap="round" />
                  <path d="M122 132 L122 146" stroke="#f09a4a" strokeWidth="4" strokeLinecap="round" />
                  <path d="M92 146 L102 146" stroke="#f09a4a" strokeWidth="4" strokeLinecap="round" />
                  <ellipse cx="110" cy="142" rx="48" ry="8" fill="rgba(0,0,0,0.06)" />
                </g>
              </svg>
            </div>
          <div ref={eggRef} className="egg">🥚</div>
        </div>
        <div style={{height:12}} />
        <div ref={msgRef} className="msg-reveal">
          <h1 className="final">É oficial — está marcado! {info.emoji}</h1>
          <p className="note">{info.msg} — obrigado(a), mal posso esperar para te ver.</p>
          <div style={{marginTop:12,textAlign:'center',fontWeight:700}}>{date}</div>
        </div>
      </div>
    </div>
  )
}


