// Both entry points render this same challenge in the current document.
document.getElementById('poseArena').innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-dir" viewBox="0 0 24 24"><path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zm7-2v15m6-12v15"/></symbol>
<symbol id="i-rand" viewBox="0 0 24 24"><path d="M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 5-4m2-4q2-4 5-4h3m-3-3 3 3-3 3"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></symbol>
<symbol id="i-camera" viewBox="0 0 24 24"><rect x="2" y="5" width="14" height="14" rx="2.5"/><path d="m16 10 6-4v12l-6-4z"/></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></symbol>
<symbol id="i-medal" viewBox="0 0 24 24"><path d="m6 3 4 7m8-7-4 7m-8-7h12m-7 0 3 6"/><circle cx="12" cy="15" r="6.5"/><path d="m12 12.2 2.2 2.8-2.2 2.8-2.2-2.8z"/></symbol>
<symbol id="i-spin" viewBox="0 0 24 24"><path d="M9 6c-4.5.6-7 2.6-7 5.1 0 3 4.7 5.6 10 5.6s10-2.6 10-5.6c0-2.5-2.5-4.5-7-5.1M9 13.3l3.3 3.5L9 20"/></symbol>
<symbol id="i-book" viewBox="0 0 24 24"><path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14"/></symbol>
</defs></svg>
<nav id="styles" aria-label="六式上半身挑战"></nav>
<section id="training">
<div class="select-line row"><strong id="selectedPose"></strong><div class="pair row"><button class="row" id="random"><svg><use href="#i-rand"/></svg><span data-w="随机抽一式|Random pose|おまかせ"></span></button><a id="achievements" class="row" href="reflection.html#practice-records"><svg><use href="#i-book"/></svg><span id="record"></span></a></div></div>
<div class="panels">
<article class="demo surface">
<div class="frame">
<video id="demo" playsinline muted preload="metadata" hidden></video><img id="stopFrame" alt="示范定格" hidden>
<canvas id="guidePose" width="864" height="486" role="img" aria-describedby="cue" hidden></canvas>
<button id="viewPose"></button>
<span id="demoTag" class="marker"></span>
<button id="still" data-w="看原片定格|Source frame|原画を見る"></button>
<button id="replay" class="row"><svg><use href="#i-play"/></svg><span data-w="慢放示范|Slow replay|スロー再生"></span></button>
</div>
<div class="under"><span id="actionName"></span><p id="cue"></p></div>
</article>
<article class="camera surface" id="mirror">
<div class="frame">
<video muted playsinline id="video"></video><canvas id="overlay"></canvas>
<div id="welcome">
<h2 id="readyTitle" data-w="这一招，你来试试|Your turn|あなたの番"></h2>
<p id="readyTip"></p>
<button id="start" class="main-btn row"><svg><use href="#i-camera"/></svg><span data-w="开启镜头挑战|Start camera|カメラで挑戦"></span></button>
</div>
<div id="capturing" hidden>
<span class="marker" data-w="我的镜像|My mirror|鏡像"></span><button id="stop" data-w="关闭镜头|Stop camera|終了"></button>
<div id="liveTip" hidden></div><div id="count" hidden></div>
</div>
</div>
<div class="under" id="feedback"><strong id="status" role="status"></strong><p id="detail"></p><div id="meter" hidden><i></i></div></div>
</article>
</div>
</section>
<div class="notes row"><span data-w="只比较肩、肘、腕的位置和动作稳定性。照片仅在本机处理，关闭结果即清除。|Only shoulders, elbows and wrists count. Images stay on this device.|肩、肘、手首だけを比較。手の形や脚は採点せず、映像は端末内で処理します。"></span><div class="row"><button id="titles" class="row" aria-haspopup="dialog"><svg><use href="#i-medal"/></svg><span data-w="封号图鉴|Title gallery|称号図鑑"></span></button><button id="why" data-w="如何评分？|How is this scored?|採点方法"></button></div></div>
<div class="follow row"><h2 data-w="循招寻迹|Explore further|さらに見る"></h2><div class="row" id="links"></div></div>
<dialog id="explain"><form method="dialog"><button class="close" aria-label="关闭"><svg><use href="#i-close"/></svg></button></form><h2 data-w="这一招，怎么看？|How scoring works|採点について"></h2><div id="legend"></div></dialog>
<dialog id="result" aria-labelledby="rank">
<button class="close" id="dismiss" aria-label="关闭"><svg><use href="#i-close"/></svg></button>
<section id="comparison" hidden>
  <div class="kicker" id="resultPose"></div>
  <div class="pose-pair">
    <figure><figcaption data-w="示范动作|Reference pose|お手本"></figcaption><div class="shot"><img id="resultDemo" alt=""></div></figure>
    <figure><figcaption data-w="我的动作|My pose|自分のポーズ"></figcaption><div class="shot"><canvas id="resultPhoto" width="0" height="0" role="img"></canvas></div></figure>
  </div>
</section>
<div id="outcome">
<div id="illustration">
  <div id="guests">
    <img id="fallback" hidden alt="">
    <canvas id="companion" tabindex="0" role="img"></canvas>
    <b id="actorName"></b>
  </div>
  <div id="speech" aria-live="polite"></div>
  <div id="turnBar" class="row"><svg aria-hidden="true"><use href="#i-spin"/></svg><span data-w="左右拖动旋转|Drag to rotate|左右にドラッグ"></span><button id="turnBack" data-w="回正|Reset|正面へ"></button></div>
</div>
<div class="statistics" id="marks">
<div id="awardedBy"></div>
<div class="row rankline"><h2 id="rank"></h2><span id="score"></span></div>
<p id="suggest"></p><p id="best"></p></div>
<div id="breakdown"></div>
<section id="resultActions" hidden>
<div class="decisions row"><button class="main-btn" id="download"></button><button id="retry" data-w="再战一回|Retry|再挑戦"></button><button id="another" data-w="换一招|Next pose|次の技"></button></div>
<p class="privacy" data-w="战帖含示范、本人照片和封号。关闭后照片即清除。|Includes the example, your photo and title. Your photo clears on close.|お手本・自分の写真・称号を保存。閉じると写真は消去されます。"></p>
<div class="row" id="after"></div></section>
<section id="gallery" class="statistics" hidden>
  <div class="kicker" data-w="一招入卷|Strike a pose|一手入巻"></div>
  <h2 id="galleryHeading" data-w="封号图鉴|Title gallery|称号図鑑"></h2>
  <div id="tiers"></div>
  <p data-w="点选封号即可预览，只有完成挑战才会记录成绩。|Preview any title. Only completed challenges count.|称号を選んでプレビュー。挑戦した時だけ得点が記録されます。"></p>
</section>
</div>
</dialog>
`
const videoTour = document.querySelector('.cover .tour-play')
if(videoTour)document.querySelector('#poseArena .pair').prepend(videoTour)
