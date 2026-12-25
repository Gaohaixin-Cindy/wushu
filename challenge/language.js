(()=>{
 const t=s=>s.split('|')[{en:1,ja:2}[document.documentElement.lang]||0]??s.split('|')[0]
 const lang=p=>({title:t(p.title+'|'+p.tr[0]),name:t(p.name+'|'+p.tr[1]),cue:t(p.cue+'|'+p.tr[2])})
 const phrases=[
 '双手向两边打开，尽量与肩同高|Open both arms at shoulder height.|両腕を肩の高さで広げます。',
 '一手抬到脸旁，另一手放低|Raise one hand beside the face and lower the other.|片手は顔の横、反対の手は下へ。',
 '一手侧推，另一手往肋旁收|Push to one side, bring the other hand to your ribs.|片手で横に押し、反対の手は脇へ。',
 '把两只手都举到头顶上方|Raise both hands over your head.|両手を頭上に上げてください。',
 '一手收回胸前，两肘抬到肩高|Bring one hand to your chest with both elbows raised.|片手を胸に引き、両肘を肩の高さへ。',
 '双手靠拢，停在胸口前方|Bring your hands together in front of your chest.|胸の前で両手を合わせます。',
 '两手稍微分开一点，露出手腕就好|Separate the hands slightly so both wrists show.|手首が見えるように両手を少し離してください。',
 '双手稍微分开，手肘可以弯一点|Move your hands slightly apart. Bend your elbows a little.|両手を少し離し、肘を軽く曲げてみてください。',
 '手臂方向|Direction|腕の向き','双腕位置|Wrists|手首','手肘屈伸|Elbow bend|肘の曲げ伸ばし','动作稳定|Steadiness|安定性',
 '请正对镜头，让两侧肩膀都入镜|Face the camera with both shoulders visible.|正面を向き、両肩を映してください。',
 '手举出画面了，请把镜头稍微抬高|Tilt the camera up to show your hands.|カメラを少し上向きに。',
 '手在画面下方，请把镜头稍微压低|Tilt the camera down to show your hands.|カメラを少し下向きに。',
 '请离镜头远一点，让双手都入镜|Move back to show both hands.|少し離れて両手を映してください。',
 '请照图抬手，摆好后停一下|Lift your arms like the drawing and hold.|図に合わせて腕を上げてください。',
 '请露出两侧手肘和手腕，避免手臂相互遮挡|Keep both elbows and wrists visible.|肘と手首が隠れないようにしてください。',
 '定势很稳，肩臂和示范很接近|Well held. Your shoulders and arms closely match.|肩と腕の形がよく似ています。',
 '试着把手腕再抬高一些|Raise your wrists a little.|手首を少し上げてください。',
 '试着把手腕放低一些|Lower your wrists slightly.|手首を少し下げてください。',
 '双手可以再分开一些|Move your hands further apart.|両手をもう少し開いてください。',
 '双手可以再靠近一些|Bring your hands closer.|両手を近づけてください。',
 '对照示范，调整手臂伸展的方向|Check the direction of your arms.|腕を伸ばす方向を見直しましょう。',
 '试着放松手肘，略微屈臂|Relax and bend your elbows a little.|肘を軽く曲げてください。',
 '试着将手臂再舒展一些|Extend your arms a little more.|腕を少し伸ばしましょう。',
 '请靠近镜头一点，并保持上身清晰|Step slightly closer.|少し近づいてください。',
 '请稍微转向镜头，露出手肘和手腕|Turn slightly to show elbows and wrists.|肘と手首をカメラへ向けてください。',
 '动作就位后，请稍作停留|Hold the pose when ready.|構えたら静止してください。',
 '请保持定势|Hold still|そのまま','定住动作，保持一秒|Hold for one second|そのまま1秒',
 '很好，再保持一下|Almost there|あと少し','保持动作，左右均可|Hold, either side works|左右どちらでもOK'
 ]
 window.InkWords={t,lang,phrase:s=>t(phrases.find(a=>a.split('|')[0]===s)||s)}
})()
