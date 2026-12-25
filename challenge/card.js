// The postcard is painted in memory only. Neither a photo nor keypoints go into the journal.
window.PoseCard=(()=>{
 const green='#113d34',red='#a33d22',gold='#ab7f43'
 const {t,phrase}=InkWords

 async function save(s,photo){
  const img=async url=>{const a=new Image();a.src=url;await a.decode();return a}
  const [bg,qr,guest]=await Promise.all([img(InkPaper.paper),img(InkPaper.qr),PoseHonors.picture(s.tier)])
  if(!s.photo.width)return
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1460
  const c=canvas.getContext('2d')
  c.fillStyle='#fcf6e6';c.fillRect(0,0,1080,1460)
  const w=930*bg.width/bg.height
  c.drawImage(bg,(1080-w)/2,0,w,930)
  const g=c.createLinearGradient(0,635,0,930)
  g.addColorStop(0,'#fcf6e600');g.addColorStop(1,'#fcf6e6');c.fillStyle=g;c.fillRect(0,635,1080,296)
  c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(30,30,1020,1400)
  const label=(x,y,size,str,color=green,max=910,align='center',font='SimSun,serif')=>{
    c.fillStyle=color;c.font='bold '+size+'px '+font;c.textAlign=align;c.fillText(str,x,y,max)
  }
  label(540,107,36,'卷 间 武 韵  ·  一 招 入 卷',red)
  label(540,212,80,s.label.title+' · '+s.label.name,green,850,'center','STKaiti,KaiTi,serif')
  if(photo){
   const m=Math.min(565/s.photo.width,445/s.photo.height),w=s.photo.width*m,h=s.photo.height*m
   const x=360-w/2,y=493-h/2
   c.fillStyle='#fffbf1';c.fillRect(x-10,y-10,w+20,h+20)
   c.strokeStyle=gold;c.strokeRect(x-10,y-10,w+20,h+20)
   c.drawImage(s.photo,x,y,w,h)
   c.drawImage(guest,621,290,405,405)
  }else{
   c.drawImage(guest,286,218,508,508)
  }
  label(540,755,36,t(s.tier.name)+'　·　'+t(s.tier.line),green,938,'center','KaiTi,serif')
  label(515,867,67,s.rank,red,434,'right','STXingkai,KaiTi,serif')
  label(559,866,60,s.score+' / 100',green,420,'left','Georgia,serif')
  const col=920/s.parts.length
  s.parts.forEach((p,i)=>{
   const x=80+col*(i+.5)
   label(x,954,29,phrase(p.label),green,col-9)
   label(x,1005,34,p.score+' / '+p.max,green,col-5)
  })
  c.fillStyle=gold;c.fillRect(90,1052,900,2)
  label(540,1126,37,phrase(s.hint))
  label(92,1240,37,t('下一招，轮到你了。|Your turn.|次はあなたの番。'),red,610,'left')
  label(92,1310,28,t('扫码进入《卷间武韵》首页|Scan for the Wushu homepage|QRでホームページへ'),green,640,'left')
  label(92,1365,25,t('仅为示范姿态相似度 · |Pose similarity only · |姿勢の類似度 · ')+new Date().toLocaleDateString(),green,620,'left')
  c.imageSmoothingEnabled=false;c.drawImage(qr,786,1180,196,196)
  const link=document.createElement('a')
  link.download='卷间武韵-'+s.pose.title+'-'+s.pose.name+'-'+s.rank+'-'+s.score+'.png'
  link.href=canvas.toDataURL('image/png');link.click()
 }
 return {save}
})()
