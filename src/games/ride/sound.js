// Low electric motor, road noise and short dispatch chimes, started on a gesture.
let audio,motor,volume,wind
export function startAudio(){
 if(!window.AudioContext)return
 if(audio){if(audio.state==='suspended')audio.resume().catch(()=>{});return}
 try{
  audio=new AudioContext()
  motor=audio.createOscillator();motor.type='triangle'
  volume=audio.createGain();volume.gain.value=0
  motor.connect(volume).connect(audio.destination);motor.start()
  const data=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
  const channel=data.getChannelData(0)
  for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter()
  filter.frequency.value=1120;wind=audio.createGain();wind.gain.value=0
  src.buffer=data;src.loop=true;src.connect(filter).connect(wind).connect(audio.destination);src.start()
 }catch{audio=null}
}
export function hum(speed,rain){
 if(!audio)return
 const t=audio.currentTime,v=Math.abs(speed)/15
 motor.frequency.setTargetAtTime(64+v*136,t,.07)
 volume.gain.setTargetAtTime(v*.032,t,.09)
 wind.gain.setTargetAtTime(v*v*.09+(rain?.105:0),t,.1)
}
export function ding(stage){
 if(!audio)return
 const notes={call:[690,880,690,880],counter:[440,660],receipt:[440,554,659,880],hall:[740,554],drop:[540,740]}[stage]
 notes?.forEach((n,i)=>{
  const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.13
  tone.frequency.value=n;gain.gain.setValueAtTime(.045,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.28)
  tone.connect(gain).connect(audio.destination);tone.start(t);tone.stop(t+.3)
 })
}
