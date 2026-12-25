// No frames leave the browser. HTTPS uses the existing MediaPipe installation.
// For a double-clicked HTML file, package the same local binaries as blob URLs.
window.InkCamera=(()=>{
 let hand,handLoading,handStamp=-1,handTick=0,taskSource
 let model,loading,urls=[],stream,serial=0,prev,stamp=-1,readAt=0
 const video=document.querySelector('#video')
 function url(bytes,type){
  const path=URL.createObjectURL(new Blob([bytes],{type}));urls.push(path);return path
 }
 async function fileModel(hands=false){
  if(!window.inkLocal)await new Promise((ok,fail)=>{
   const tag=document.createElement('script');tag.src='ink/offline.js'
   tag.onload=ok;tag.onerror=fail;document.head.append(tag)
  })
  async function unpack(key){
   const bin=atob(key==="hands"?taskSource:window.inkLocal[key]),a=new Uint8Array(bin.length)
   for(let i=0;i<a.length;i++)a[i]=bin.charCodeAt(i)
   const data=new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))
   return new Uint8Array(await new Response(data).arrayBuffer())
  }
  const js='text/javascript'
  const v=await import(url(await unpack('vision_bundle.mjs'),js))
  const fs=await v.FilesetResolver.forVisionTasks('vision')
  fs.wasmLoaderPath=url(await unpack(fs.wasmLoaderPath.split('/').pop()),js)
  fs.wasmBinaryPath=url(await unpack(fs.wasmBinaryPath.split('/').pop()),'application/wasm')
  const options={modelAssetBuffer:await unpack(hands?'hands':'pose.task')}
  delete window.inkLocal
  return [v,fs,options]
 }
 async function create(hands=false){
  if(hands&&!taskSource)await new Promise((ok,fail)=>{
   const tag=document.createElement("script");tag.src="ink/visit/hand.js";
   tag.onload=()=>{tag.remove();taskSource=window.inkHandTask;delete window.inkHandTask;taskSource?ok():fail(Error("hand model"))};
   tag.onerror=()=>{tag.remove();fail(Error("hand download"))};document.head.append(tag)
  })
  let v,fs,options
  if(location.protocol==='file:'){[v,fs,options]=await fileModel(hands)}
  else{
   v=await import('../vision/vision_bundle.mjs')
   fs=await v.FilesetResolver.forVisionTasks('vision')
   if(hands){
    const bytes=Uint8Array.from(atob(taskSource),s=>s.charCodeAt(0))
    options={modelAssetBuffer:new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
   }else options={modelAssetPath:'vision/pose.task'}
  }
  if(hands){
   const task=await v.GestureRecognizer.createFromOptions(fs,{baseOptions:{...options,delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.55,minHandPresenceConfidence:.5,minTrackingConfidence:.5})
   taskSource=null
   return task
  }
  return v.PoseLandmarker.createFromOptions(fs,{baseOptions:options,runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.50,minPosePresenceConfidence:.50,minTrackingConfidence:.52})
 }
 function stop(){
  serial++;prev=null;stamp=-1;readAt=0
  if(stream){for(const t of stream.getTracks())t.stop();stream=null}
  video.pause();video.srcObject=null
 }
 async function open(onlost,hands=false){
  stop()
  if(!navigator.mediaDevices?.getUserMedia)throw Error('unsupported')
  const id=serial
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:600}},audio:false})
  if(id!==serial){s.getTracks().forEach(t=>t.stop());return false}
  stream=s;video.srcObject=s
  s.getVideoTracks()[0].onended=()=>{if(id===serial)onlost()}
  await video.play()
  if(id!==serial)return false
  if(hands){await prepareHands();return id===serial}
  if(!model){
   loading=loading||create().finally(()=>{loading=null;urls.forEach(u=>URL.revokeObjectURL(u));urls=[]})
   model=await loading
  }
  return id===serial
 }
 // The projected landmarks and the visible video use the same mirror and contain transform.
 function rect(){
  let w=video.videoWidth,h=video.videoHeight,r=Math.min(1280/w,800/h)
  return [(1280-w*r)/2,(800-h*r)/2,w*r,h*r]
 }
 function paint(g){
  if(video.readyState<2)return
  g.save();g.fillStyle='#172e28';g.fillRect(0,0,1280,800);g.translate(1280,0);g.scale(-1,1);g.drawImage(video,...rect());g.restore()
 }
 function readRaw(now){
  if(!stream||!model||video.readyState<2||video.currentTime===stamp||now-readAt<32)return undefined
  stamp=video.currentTime;readAt=now
  return model.detectForVideo(video,performance.now()).landmarks[0]||null
 }
 function read(now){
  const raw=readRaw(now)
  if(raw===undefined)return
  if(!raw){prev=null;return null}
  const [x,y,w,h]=rect()
  const p=raw.map((a,i)=>{
   if(a.visibility<.52||a.presence<.50||a.x<0||a.x>1||a.y<0||a.y>1)return null
   let u=x+(1-a.x)*w,v=y+a.y*h,o=prev?.[i]
   if(!o)return {x:u,y:v}
   const k=Math.min(.92,.36+Math.hypot(u-o.x,v-o.y)/85)
   return {x:o.x+k*(u-o.x),y:o.y+k*(v-o.y)}
  })
  if(![11,12,15,16].every(i=>p[i])||Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y)<54){prev=null;return null}
  prev=p;return p
 }
 async function prepareHands(){
  handStamp=-1;handTick=0
  if(!hand){
   handLoading=handLoading||create(true).finally(()=>{handLoading=null;urls.forEach(u=>URL.revokeObjectURL(u));urls=[]})
   hand=await handLoading
  }
 }
 function readHand(now){
  if(!stream||!hand||video.readyState<2||handStamp===video.currentTime||now-handTick<47)return
  handStamp=video.currentTime;handTick=now
  const result=hand.recognizeForVideo(video,performance.now()),top=result.gestures[0]?.[0]
  return {detected:!!result.landmarks[0],pose:top?.categoryName==='Closed_Fist'&&top.score>=.60?'fist':top?.categoryName==='Open_Palm'&&top.score>=.54?'palm':null}
 }
 return {open,stop,paint,read,readRaw,prepareHands,readHand}
})()
