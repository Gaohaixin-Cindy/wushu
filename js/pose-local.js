// Browser file mode isolates videos from the canvas. Decode same-site stills only on demand.
(()=>{
 if(window.PoseLocal)return
 const scripts=new Map()
 function script(path){
  if(!scripts.has(path))scripts.set(path,new Promise((ok,no)=>{
   const s=document.createElement('script');s.src=path;s.onload=ok;s.onerror=()=>{scripts.delete(path);no(Error(path))};document.head.append(s)
  }))
  return scripts.get(path)
 }
 async function image(path){
  await script('js/pose-stills.js')
  const i=new Image();i.src=window.poseStills.art[path];await i.decode();return i
 }
 async function nearest(video,time){
  await script('js/pose-stills.js')
  const choices=window.poseStills.map[video.split('/').pop().split('?')[0]]
  const frame=choices.reduce((a,b)=>Math.abs(b.t-time)<Math.abs(a.t-time)?b:a)
  return {time:frame.t,image:await image(frame.src)}
 }
 let preparing
 async function prepare(){
  await script('ink/offline.js')
  const archive=window.inkLocal
  async function read(name){
   const data=atob(archive[name]),bytes=new Uint8Array(data.length)
   for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
   const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
   return new Uint8Array(await new Response(stream).arrayBuffer())
  }
  const url=(data,type)=>URL.createObjectURL(new Blob([data],{type}))
  const {FilesetResolver,PoseLandmarker}=await import(url(await read('vision_bundle.mjs'),'text/javascript'))
  const files=await FilesetResolver.forVisionTasks('vision')
  files.wasmLoaderPath=url(await read(files.wasmLoaderPath.split('/').pop()),'text/javascript')
  files.wasmBinaryPath=url(await read(files.wasmBinaryPath.split('/').pop()),'application/wasm')
  const weights=await read('pose.task')
  delete window.inkLocal
  // The two detector instances may be requested separately; retain URLs for this document.
  return opt=>PoseLandmarker.createFromOptions(files,{...opt,baseOptions:{modelAssetBuffer:weights.slice(),delegate:'CPU'}})
 }
 async function model(options){
  preparing=preparing||prepare().catch(e=>{preparing=null;throw e})
  return (await preparing)(options)
 }
 window.PoseLocal={image,nearest,model}
})()
