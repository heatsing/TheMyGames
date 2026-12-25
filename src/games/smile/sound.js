// Two short noise bursts for the shutter blades and a softer film advance.
export function shutterSound(){
  let audio
  return {
    click(){
      try{
        audio??=new AudioContext()
        if(audio.state==='suspended')audio.resume().catch(()=>{})
        function clack(delay,duration,hz,volume){
          const count=Math.round(audio.sampleRate*duration)
          const buffer=audio.createBuffer(1,count,audio.sampleRate)
          const samples=buffer.getChannelData(0)
          for(let i=0;i<count;i++)samples[i]=(Math.random()*2-1)*volume*(1-i/count)**3
          const source=audio.createBufferSource(),filter=audio.createBiquadFilter()
          source.buffer=buffer
          filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.5
          source.connect(filter).connect(audio.destination)
          source.start(audio.currentTime+delay)
        }
        clack(0,.064,3200,1);clack(.054,.105,1400,.93);clack(.135,.25,770,.24)
      }catch{} // Photos still work without Web Audio.
    },
    dispose(){audio?.close().catch(()=>{})}
  }
}
