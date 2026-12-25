// The camera frame stays in memory. Only the explicit download creates a file.
window.PoseCard=(()=>{
 'use strict'
 const {t,phrase}=InkWords
 const green='#123f34',red='#a83d24',gold='#ae8146',paper='#fcf8ed'
 const song='"Source Han Serif SC","Noto Serif SC",STSong,SimSun,serif'
 const kai='"STXingkai",STKaiti,KaiTi,'+song
 const sans='"Microsoft YaHei","Yu Gothic",system-ui,sans-serif'
 async function image(url){
   const a=new Image()
   a.src=url
   await a.decode()
   return a
 }
 function size(source){
   // Read the native pixels, even when the preview is hidden or scaled by CSS.
   return [source?.naturalWidth??source?.width,source?.naturalHeight??source?.height]
 }
 async function save(s){
   if(!size(s?.reference).every(Boolean)||!size(s?.photo).every(Boolean))throw Error('Missing pose comparison')
   const [bg,qr,guest]=await Promise.all([
     image(InkPaper.paper),image(InkPaper.qr),PoseHonors.picture(s.tier).catch(()=>null)
   ])
   if(!s.photo.width)return // Dismissed while the artwork was loading.
   const canvas=document.createElement('canvas')
   const fw=464,fh=Math.round(Math.min(424,Math.max(261,fw*s.photo.height/s.photo.width)))
   const y=284+fh,height=y+620
   canvas.width=2160;canvas.height=2*height
   const c=canvas.getContext('2d')
   c.scale(2,2)
   c.imageSmoothingQuality='high'
   const label=(x,y,px,str,color=green,max=920,align='center',font=song,weight='bold')=>{
     c.fillStyle=color;c.textAlign=align
     c.font=weight+' '+px+'px '+font
     const length=c.measureText(str).width
     if(length>max)c.font=weight+' '+Math.floor(px*max/length)+'px '+font
     c.fillText(str,x,y,max)
   }
   const line=(x,y,w,h=1,color=gold)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const border=(x,y,w,h,color=gold,lw=1)=>{c.lineWidth=lw;c.strokeStyle=color;c.strokeRect(x,y,w,h)}
   line(0,0,1080,height,paper)
   c.drawImage(bg,0,0,1080,1080*bg.height/bg.width)
   const mist=c.createLinearGradient(0,0,0,680)
   mist.addColorStop(0,'#fff8e944');mist.addColorStop(.55,'#fff8e91a');mist.addColorStop(1,paper)
   line(0,0,1080,681,mist)
   border(22,22,1036,height-44,gold,2);border(28,28,1024,height-56,'#c1a476')
   line(280,81,85);line(715,81,85)
   label(540,91,28,t('卷间武韵　·　一招入卷|WUSHU   /   POSE CHALLENGE|卷間武韻　·　一手入巻'),red,322)
   label(540,184,72,s.label.title+' · '+s.label.name,green,914,'center',kai,'normal')

   // A shared pair of frames, independently fitted: never crop hands or stretch a portrait camera.
   function frame(x,source,title,ink){
     const [sw,sh]=size(source),scale=Math.min(fw/sw,fh/sh),w=sw*scale,h=sh*scale
     line(x-6,274,fw+12,fh+12,'#fffcf4')
     border(x-6,274,fw+12,fh+12,gold,1.5)
     line(x,280,fw,fh,'#eae4d5')
     c.drawImage(source,x+(fw-w)/2,280+(fh-h)/2,w,h)
     line(x+fw/2-96,217,192,52,ink)
     label(x+fw/2,253,28,title,'#fff9e9',176)
   }
   frame(64,s.reference,t('示范动作|Reference|お手本'),green)
   frame(552,s.photo,t('我的动作|My pose|私の動き'),red)

   const left=guest?241:74
   if(guest)c.drawImage(guest,64,y+27,156,156)
   const name=t(s.tier.name)
   label(left,y+80,25,t(name+' 授予|Awarded by '+name+'|'+name+' からの称号'),red,430,'left',sans,'normal')
   label(left,y+152,61,s.rank,green,697-left,'left',kai,'normal')
   label(907,y+142,86,String(s.score),red,177,'right','Georgia,serif')
   label(921,y+137,27,'/ 100',red,92,'left','Georgia,serif')
   line(64,y+198,952,1,'#bfa882')
   const column=952/s.parts.length
   s.parts.forEach((part,i)=>{
     const x=64+column*(i+.5),bar=column-64
     if(i)line(x-column/2,y+225,1,98,'#d8ccb1')
     label(x,y+253,24,phrase(part.label),green,column-18,'center',sans,'normal')
     label(x,y+302,32,part.score+' / '+part.max,green,column-12,'center','Georgia,serif')
     line(x-bar/2,y+325,bar,6,'#e1d9c6')
     line(x-bar/2,y+325,bar*part.score/part.max,6,'#327564')
   })
   line(64,y+368,952,1,'#bfa882')
   label(74,y+440,32,phrase(s.hint),green,725,'left',song)
   label(74,y+504,25,t('扫码挑战下一招|Scan to try another pose|QRで次の技に挑戦'),red,710,'left')
   const date=new Date().toLocaleDateString(t('zh-CN|en-US|ja-JP'))
   label(74,y+549,21,t('仅为示范姿态相似度|Pose similarity only|姿勢の類似度')+'   ·   '+date,'#655948',716,'left',sans,'normal')
   c.imageSmoothingEnabled=false;c.drawImage(qr,839,y+393,164,164)

   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
   canvas.width=0
   if(!s.photo.width)return
   if(!blob)throw Error('Unable to export PNG')
   const link=document.createElement('a')
   link.download='卷间武韵-'+s.pose.title+'-'+s.pose.name+'-'+s.rank+'-'+s.score+'.png'
   const url=URL.createObjectURL(blob)
   link.href=url;link.click()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 return {save}
})()
