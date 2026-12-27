import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {CassetteTape,Play,Pause,SkipBack,SkipForward,Volume2,VolumeX,Info,X,Headphones,Rewind} from 'lucide-react'
import '@fontsource/shrikhand/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'

const list=import.meta.env.VITE_YOUTUBE_PLAYLIST_ID?.trim()
const tapes=['Baarish Ke Baad','Marine Drive','Shaam Ki Chai']
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function App(){
 const [inside,enter]=useState(false),[playing,play]=useState(false),[title,name]=useState('Loading…')
 const [vol,volume]=useState(75),[time,tick]=useState(0),[duration,length]=useState(0),[error,warn]=useState('')
 const [visitors,setVisitors]=useState(null)
 const audio=useRef(),yt=useRef(),dialog=useRef(),index=useRef(0)
 useEffect(()=>{
  const id=crypto.randomUUID()
  let active=true
  async function heartbeat(){
   if(document.visibilityState!=='visible')return
   try{
    const result=await fetch('/api/presence',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})})
    if(!result.ok)throw new Error('Presence unavailable')
    const data=await result.json()
    if(active)setVisitors(data.count)
   }catch{if(active)setVisitors(null)}
  }
  heartbeat()
  const timer=setInterval(heartbeat,20000)
  document.addEventListener('visibilitychange',heartbeat)
  return()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',heartbeat)}
 },[])
 function demo(step){
  index.current=(index.current+step+3)%3
  const a=audio.current
  a.src='/'+index.current+'.mp3'
  a.volume=vol/100
  name(tapes[index.current])
  resume()
 }
 function resume(){
  warn('')
  if(list) yt.current?.playVideo?.()
  else audio.current.play().catch(e=>{if(e.name!=='AbortError')warn('Press play to retry')})
 }
 function move(step){
  warn('')
  if(!list)return demo(step)
  if(step>0)yt.current?.nextVideo?.()
  else yt.current?.previousVideo?.()
 }
 function adjust(v){
  volume(v)
  if(list)yt.current?.setVolume?.(v)
  else audio.current.volume=v/100
 }
 useEffect(()=>{
  if(!inside||!list)return
  window.onYouTubeIframeAPIReady=()=>{
   yt.current=new window.YT.Player('screen',{width:'100%',height:'100%',playerVars:{listType:'playlist',list,playsinline:1,origin:location.origin},events:{
    onReady:()=>{adjust(vol);resume()},
    onAutoplayBlocked:()=>warn('Press play to start'),
    onError:()=>warn('Track unavailable. Try next.'),
    onStateChange:({data,target})=>{
     play(data===1)
     if(data===1)warn('')
     name(target.getVideoData()?.title||'Rewind Wala')
    }
   }})
  }
  const script=document.createElement('script')
  script.src='https://www.youtube.com/iframe_api'
  script.onerror=()=>warn('YouTube unavailable. Reload to retry.')
  document.head.append(script)
  const id=setInterval(()=>{tick(yt.current?.getCurrentTime?.()||0);length(yt.current?.getDuration?.()||0)},500)
  return ()=>clearInterval(id)
 },[inside])
 return <main className={`${playing?'playing':''} ${inside?'entered':''}`}>
  <div className="scene"/><header><b><CassetteTape size={34}/> Rewind Wala</b><div className="header-actions"><span className="live-count" aria-label={visitors===null?'Live listener count unavailable':`${visitors} people listening now`}><span/> {visitors===null?'—':visitors} listening now</span><button onClick={()=>dialog.current.showModal()}><Info size={17}/> About</button></div></header>
  <section>
  {inside&&list?<div className="tv"><div id="screen"/></div>:!inside&&<>
   <small><i/> BOLLYWOOD • 2000 – 2010</small>
   <h1>Rewind<br/><em>Wala</em></h1>
   <p>Play karo, 2000s mein kho jao.</p>
  </>}
  {!inside?<button className="start" onClick={()=>{enter(true);if(!list)demo(0)}}><Play fill="currentColor" size={19}/> Enter the store</button>:
  <article className="deck" aria-label="Music player">
   <div className="deck-top"><span>REWIND WALA</span><span className="deck-led"/><span>SIDE A · 2005</span></div>
   <div className="cassette-window" aria-hidden="true"><div className={`spool ${playing?'spinning':''}`}><i/><i/><i/></div><div className="cassette-label"><span>{list?'THE MILLENNIUM MIX':'ORIGINAL DEMO TAPE'}</span><strong>GOOD TIMES / VOL. 01</strong></div><div className={`spool ${playing?'spinning':''}`}><i/><i/><i/></div></div>
   <div className="deck-track"><div><small>{list?'NOW PLAYING':'INSTRUMENTAL DEMO'}</small><h2 aria-live="polite">{error||title}</h2></div><span className="track-number">{list?'THE MIXTAPE':`TRACK 0${index.current+1} / 03`}</span></div>
   <div className="deck-progress"><span>{clock(time)}</span><input aria-label="Seek" type="range" value={time} max={duration||1} step=".1" style={{'--progress':`${duration?time/duration*100:0}%`}} onChange={e=>{const t=+e.target.value;tick(t);if(list)yt.current?.seekTo?.(t,true);else audio.current.currentTime=t}}/><span>{clock(duration)}</span></div>
   <div className="deck-controls"><div className="transport"><button aria-label="Previous" onClick={()=>move(-1)}><SkipBack/></button><button className="round" aria-label={playing?'Pause':'Play'} onClick={()=>playing?(list?yt.current.pauseVideo():audio.current.pause()):resume()}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button><button aria-label="Next" onClick={()=>move(1)}><SkipForward/></button></div><div className="deck-volume"><button aria-label={vol?'Mute':'Unmute'} onClick={()=>adjust(vol?0:75)}>{vol?<Volume2/>:<VolumeX/>}</button><input aria-label="Volume" type="range" value={vol} onChange={e=>adjust(+e.target.value)} style={{'--progress':`${vol}%`}}/></div></div>
   <div className="deck-bottom"><span>STEREO · AUTO REVERSE</span><span>✳</span><span>PLAY IT AGAIN</span></div>
  </article>}
  </section>
  <footer><Headphones size={17}/> Best enjoyed with headphones</footer>
  <audio ref={audio} onPlay={()=>play(true)} onPause={()=>play(false)} onTimeUpdate={e=>tick(e.target.currentTime)} onLoadedMetadata={e=>length(e.target.duration)} onEnded={()=>demo(1)}/>
  <dialog ref={dialog}><button aria-label="Close" onClick={()=>dialog.current.close()}><X/></button><Rewind/><h2>Rewind Wala</h2>Step into a Mumbai cassette shop in 2005. The rain is coming down, the chai is hot, and Side A is ready.<p>{list?'Bollywood hits from 2000–2010, played via YouTube.':'Preview three original instrumental loops while the Bollywood mixtape is being curated.'}</p></dialog>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
