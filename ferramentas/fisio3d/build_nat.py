# monta nat.html = núcleo de scene.html (util, renderer, makeChar, piscina) + nat_tail.js
s = open('scene.html').read()
css = s[s.index('<style>') + 7:s.index('</style>')]
extra = """
.hook{position:absolute;top:255px;left:50%;transform:translateX(-50%);text-align:center;font:700 92px/1.02 Fred;color:#fff;-webkit-text-stroke:16px #14213d;paint-order:stroke fill;white-space:nowrap;letter-spacing:-1px}
.hook .hl{color:#ffd23f}
.info{position:absolute;top:1130px;left:50%;transform:translateX(-50%);background:#fff;border:7px solid #14213d;border-radius:24px;padding:10px 34px;font:700 76px Fred;color:#14213d;white-space:nowrap;box-shadow:0 12px 0 rgba(0,0,0,.15)}
.info b{color:#2a7fd8}
.lock{position:absolute;left:800px;top:520px;width:170px;height:170px;border-radius:50%;background:#fff;border:7px solid #14213d;display:flex;align-items:center;justify-content:center;opacity:0;box-shadow:0 12px 0 rgba(0,0,0,.15)}
.namecard{top:1560px}
.endc{position:absolute;top:1090px;left:50%;transform:translateX(-50%);text-align:center;opacity:0}
.endc .l1{font:700 80px Fred;color:#fff;-webkit-text-stroke:14px #14213d;paint-order:stroke fill}
.endc .l2{display:inline-block;margin-top:6px;background:#ffd23f;border:8px solid #14213d;border-radius:22px;padding:4px 40px;font:700 124px Fred;color:#14213d;transform:rotate(-2deg);box-shadow:0 12px 0 rgba(0,0,0,.18)}
.endc .endsub{white-space:nowrap}
.endc img{display:block;margin:26px auto 0;height:130px;background:rgba(255,255,255,.9);border-radius:28px;padding:12px 22px}
.list{position:absolute;top:330px;left:110px;right:110px;display:flex;flex-direction:column;gap:22px;opacity:0}.list div{background:#fff;border:7px solid #14213d;border-radius:24px;padding:12px 30px;font:700 74px Fred;color:#14213d;box-shadow:0 10px 0 rgba(0,0,0,.15)}.list b{display:inline-block;width:80px;color:#2a7fd8}
.cap{top:1500px !important}
#covc{display:none;position:absolute;top:1120px;left:0;right:0;text-align:center}
#covc .s{display:inline-block;background:#ffd23f;border:7px solid #14213d;border-radius:22px;padding:8px 30px;font:700 72px Fred;color:#14213d}
#covc .c{margin-top:26px;font:700 70px Fred;color:#fff;-webkit-text-stroke:13px #14213d;paint-order:stroke fill}
#covc .c b{color:#ffd23f}
#covc img{display:block;margin:24px auto 0;height:120px;background:rgba(255,255,255,.9);border-radius:26px;padding:10px 20px}
"""
head = s[:s.index('<style>')].replace('Ondas de choque', 'Natação bebês')
body = """<body>
<div id="stage"></div>
<canvas id="fx" width="1080" height="1920"></canvas>
<div id="ui"><div class="cap" id="cap"></div>
<div id="covc"><div class="s">A PARTIR DE 6 MESES</div><div class="c">Comenta <b>BEBÊ</b></div><img src="assets/logo.png"></div></div>
<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script>
"""
a = s.index('<script type="module">'); b = s.index('const luiz = makeChar')
core = s[a:b]
core = core.replace("TOTAL = 45.0", "TOTAL = 35.5").replace("'words.json'", "'nat_words.json'").replace("'mouth.json'", "'nat_mouth.json'")
p0 = s.index('// ---------- SET: piscina'); p1 = s.index('// ---------- SET: sala de ondas')
pool = s[p0:p1] + "\nconst SETS = { POOL };\nfunction show(name) { for (const k in SETS) SETS[k].visible = k === name; }\n"
tail = open('nat_tail.js').read()
open('nat.html', 'w').write(head + '<style>' + css + extra + '</style></head>\n' + body + core + pool + tail + '\n</script></body></html>\n')
print('ok')
