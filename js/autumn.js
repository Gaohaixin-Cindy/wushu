// 秋水双侠。背景构图固定，雾、水纹和枫叶沿画中的位置独立运动。
(() => {
  'use strict'
  const scene = document.querySelector('.duet')
  const canvas = scene?.querySelector('canvas')
  const ctx = canvas?.getContext('2d')
  if (!ctx) return
  const button = document.querySelector('.cover .motion')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let running = !reduced.matches, inView = false, frame = 0, previous = 0, time = 3
  const {sin, cos, PI} = Math
  const tau = 2 * PI

  // The transparent layer spans only the illustrated 70% of the scroll.
  const width = 2172, height = 724, left = width * .30
  function fit() {
    const scale = Math.min(devicePixelRatio || 1, 2, 1.25 * height / canvas.clientHeight)
    canvas.width = Math.round(canvas.clientWidth * scale)
    canvas.height = Math.round(canvas.clientHeight * scale)
    const sx = canvas.width / (width - left)
    ctx.setTransform(sx, 0, 0, canvas.height / height, -left * sx, 0)
    paint()
  }

  // A trail of overlapping washes gives mist soft irregular edges.
  const haze = document.createElement('canvas')
  haze.width = 490
  haze.height = 92
  const brush = haze.getContext('2d')
  for (let i = 0; i < 21; i++) {
    brush.save()
    brush.translate(76 + i * 16, 48 + sin(i * .71) * 8 + cos(i * 1.7) * 5)
    brush.scale(65 + 10 * sin(i * 2), 19 + 8 * cos(i * .83))
    const ink = brush.createRadialGradient(0, 0, 0, 0, 0, 1)
    ink.addColorStop(0, '#fff9ea90')
    ink.addColorStop(1, '#fff9ea00')
    brush.fillStyle = ink
    brush.fillRect(-1, -1, 2, 2)
    brush.restore()
  }
  const veils = [
    [916, 203, 386, 96, 96, .56], [825, 307, 280, 50, 120, .32],
    [1420, 225, 290, 69, 60, .46], [1415, 298, 197, 36, 47, .34],
    [2028, 195, 235, 60, 50, .38], [1430, 432, 337, 33, 54, .34]
  ]
  function mountains(t) {
    for (let i = 0; i < veils.length; i++) {
      const [x,y,w,h,travel,opacity] = veils[i]
      const phase = i * 3.75 + t * (.23 + .017 * i)
      ctx.globalAlpha = opacity * (.83 + .17 * sin(phase * 1.8))
      ctx.drawImage(haze, x - w/2 + travel * cos(phase), y - h/2 + 6 * sin(phase), w, h)
    }
  }

  const sun = ctx.createRadialGradient(1454, 89, 24, 1454, 89, 156)
  sun.addColorStop(0, '#ffcb64aa')
  sun.addColorStop(1, '#ffd88a00')
  const glints = Array.from({length:100}, (_, i) => {
    const y = 465 + ((i * 79) % 251)
    const x = 1460 + sin(i * 12.137) * (32 + .33 * (y - 465))
    return {x,y,phase:i * 2.7,span:4 + (i * 19) % 26}
  })
  const rings = [[1022, 591, 87], [1470, 567, 103], [1930, 632, 79], [1376, 675, 125]]
  function water(t) {
    ctx.globalAlpha = .3 + .21 * sin(t * .83)
    ctx.fillStyle = sun
    ctx.fillRect(1290, 0, 330, 250)
    ctx.lineCap = 'round'
    for (const {x,y,phase,span} of glints) {
      const shimmer = Math.max(0, sin(phase + t * (1.65 + .6 * sin(phase)))) ** 3
      if (shimmer < .02) continue
      const center = x + sin(phase + t * .9) * 14
      const size = span * shimmer
      const v = y + 2.4 * sin(phase + 1.2 * t)
      ctx.globalAlpha = .94 * shimmer
      ctx.strokeStyle = '#fff8cb'
      ctx.lineWidth = 1.25 + shimmer * 1.4
      ctx.beginPath()
      ctx.moveTo(center - size, v)
      ctx.quadraticCurveTo(center, v + 1.8, center + size, v)
      ctx.stroke()
    }
    for (const [x,y,r] of rings) {
      const a = (t / 5 + x * .011) % 1
      ctx.globalAlpha = .72 * sin(PI * a)
      ctx.strokeStyle = '#ffefc4'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.ellipse(x, y, (a + .12) * r, (a + .12) * r * .115, -.025, .14, 3.8)
      ctx.stroke()
    }
  }

  const maple = new Path2D('M0 6L-6 8 -5 5 -12 2 -8 0 -10 -5 -4 -3 -4 -9 -2 -8 0 -14 3 -7 5 -9 4 -3 11 -6 8 0 12 2 5 5 6 8Z')
  const veins = new Path2D('M1 11L0 5 0 -10M0 4L-7 -2M0 4L7 -2')
  const colours = ['#b93316','#e07d14','#933320','#d14c17','#e4a03d']
  // Each leaf follows a gust, rolls on its own axis and disappears into the lake.
  function autumn(t) {
    for (let n = 0; n < 21; n++) {
      const rng = n * 13.713
      const near = n % 3 === 0
      const life = (t / (7.5 + (n % 6) * 1.36) + n * .618) % 1
      const flight = t * (1.04 + .33 * sin(rng)) + rng
      const x = 940 + (n * 431 % 1380) - 302 * life + 38 * sin(flight) + 20 * cos(flight * 1.7)
      const y = 4 + life * (near ? 680 : 567) + 18 * cos(flight * 1.5)
      const size = (near ? .95 : .55) * (1 + .23 * sin(rng))
      const gap = Math.min(Math.hypot(x-1133, y-235), Math.hypot(x-1742, y-197))
      const fade = Math.min(1, Math.max(0,(gap-63)/46), life*9, (1-life)*7, Math.max(0,(x-820)/190))
      if (fade <= 0) continue
      ctx.save()
      ctx.globalAlpha = (near ? .92 : .7) * fade
      ctx.translate(x,y)
      ctx.rotate(.5 * flight + sin(flight * 1.45))
      ctx.scale(size, size * (.23 + .77 * cos(flight * 1.21)))
      ctx.fillStyle = colours[n % colours.length]
      ctx.fill(maple)
      ctx.lineWidth = .95
      ctx.strokeStyle = '#ffcd719c'
      ctx.stroke(veins)
      ctx.restore()
    }
  }

  function paint() {
    ctx.clearRect(left, 0, width - left, height)
    mountains(time)
    water(time)
    autumn(time)
    ctx.globalAlpha = 1
  }
  function tick(now) {
    if (!previous || now - previous >= 1000 / 30 - 1) {
      if (previous) time += Math.min(.09, (now - previous) / 1000)
      previous = now
      paint()
    }
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    previous = 0
    if (running && inView && !document.hidden) frame = requestAnimationFrame(tick)
  }
  function label() {
    const text = running ? '暂停背景动画|Pause background motion|背景の動きを止める' : '播放背景动画|Play background motion|背景を動かす'
    button.title = window.wuGuide?.tr(text) || text.split('|')[0]
    button.setAttribute('aria-label', button.title)
    button.classList.toggle('still', !running)
  }
  function change(value) {
    running = value
    label()
    sync()
  }
  button.hidden = false
  button.addEventListener('click', () => change(!running))
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', () => change(!reduced.matches))
  new MutationObserver(label).observe(document.documentElement, {attributes:true,attributeFilter:['lang']})
  new ResizeObserver(fit).observe(scene)
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    sync()
  }).observe(scene)
  label()
})()

