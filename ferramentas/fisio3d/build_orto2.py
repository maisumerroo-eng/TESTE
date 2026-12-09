# monta orto2.html = núcleo de scene.html (util, renderer, makeChar, quarto, sala) + orto2_tail.js
s = open('scene.html').read()
css = s[s.index('<style>') + 7:s.index('</style>')]
extra = """
.cap{top:1500px !important}
.hook{position:absolute;top:250px;left:50%;transform:translateX(-50%);text-align:center;font:700 104px/1.0 Fred;color:#fff;-webkit-text-stroke:18px #14213d;paint-order:stroke fill;white-space:nowrap;letter-spacing:-1px}
.hook .hl{color:#ff5a4e}
.head{position:absolute;top:250px;left:50%;text-align:center;white-space:nowrap;font:700 78px/1.05 Fred;color:#fff;-webkit-text-stroke:15px #14213d;paint-order:stroke fill;opacity:0}
.head b{color:#ffd23f}
.head .n{display:inline-block;width:96px;height:96px;line-height:92px;border-radius:50%;background:#2a7fd8;border:7px solid #14213d;-webkit-text-stroke:0;color:#fff;margin-right:18px;vertical-align:middle;font-size:62px}
.box{position:absolute;left:50%;top:420px;background:#fff;border:7px solid #14213d;border-radius:30px;padding:22px 34px;box-shadow:0 12px 0 rgba(0,0,0,.15);opacity:0;font:700 50px Fred;color:#14213d;white-space:nowrap}
.box h4{font:700 40px Fred;color:#6b7a93;margin-bottom:10px}
.opt{display:flex;align-items:center;gap:18px;padding:8px 0}
.opt i{font-style:normal;display:inline-block;width:56px;height:56px;border-radius:16px;border:6px solid #14213d;text-align:center;line-height:44px;font-size:40px;color:#fff;background:#fff}
.opt.on i{background:#2fbf4a}
.opt.on{color:#14213d}.opt.off{color:#b8c0cc}
.bar{width:560px;height:48px;border:6px solid #14213d;border-radius:26px;background:#eef2f7;overflow:hidden;margin:6px 0 18px}
.bar div{height:100%;border-radius:20px}
.list3{position:absolute;top:360px;left:120px;right:120px;display:flex;flex-direction:column;gap:22px}
.list3 div{background:#fff;border:7px solid #14213d;border-radius:26px;padding:14px 30px;font:700 66px Fred;color:#14213d;box-shadow:0 10px 0 rgba(0,0,0,.15);opacity:0;white-space:nowrap}
.list3 b{display:inline-block;width:74px;height:74px;line-height:68px;text-align:center;border-radius:50%;background:#2a7fd8;color:#fff;margin-right:20px;font-size:52px}
.pills{position:absolute;top:420px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:18px}
.pills div{background:#fff;border:7px solid #14213d;border-radius:999px;padding:10px 38px;font:700 58px Fred;color:#14213d;box-shadow:0 10px 0 rgba(0,0,0,.15);opacity:0;white-space:nowrap}
.pills div.g{background:#2fbf4a;color:#fff}
.stamp{position:absolute;opacity:0;font:700 200px Fred;color:#ff3b30;-webkit-text-stroke:14px #fff;paint-order:stroke fill;transform:translate(-50%,-50%)}
.clock{position:absolute;left:700px;top:430px;width:230px;height:230px;border-radius:50%;background:#fff;border:8px solid #14213d;opacity:0;box-shadow:0 12px 0 rgba(0,0,0,.15)}
.clock .hd{position:absolute;left:50%;bottom:50%;width:12px;margin-left:-6px;background:#14213d;border-radius:6px;transform-origin:50% 100%}
.clock .lb{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:16px;font:700 44px Fred;color:#fff;-webkit-text-stroke:10px #14213d;paint-order:stroke fill;white-space:nowrap}
.arrow{position:absolute;opacity:0;font:700 120px Fred;color:#ff3b30;-webkit-text-stroke:10px #fff;paint-order:stroke fill;transform:translate(-50%,-50%)}
.tag{position:absolute;opacity:0;transform:translate(-50%,-50%);background:#ff3b30;color:#fff;border:6px solid #14213d;border-radius:18px;padding:6px 20px;font:700 46px Fred;white-space:nowrap}
.tag.g{background:#2fbf4a}
#end{position:absolute;inset:0;opacity:0;background:radial-gradient(120% 70% at 50% 38%,#ffffff 0%,#f2f6fa 55%,#e2eaf2 100%)}
#ph{position:absolute;left:150px;top:250px;width:780px;height:1000px;border-radius:44px;overflow:hidden;box-shadow:0 24px 60px rgba(11,37,64,.28)}
#ph img{position:absolute;width:100%;height:100%;object-fit:cover;object-position:50% 40%;transform-origin:50% 35%}
#ph .g{position:absolute;left:0;right:0;bottom:0;height:330px;background:linear-gradient(transparent,rgba(5,20,38,.86))}
#ph .nm{position:absolute;left:44px;bottom:96px;color:#fff;font:700 58px Fred}
#ph .cr{position:absolute;left:44px;right:30px;bottom:42px;color:#dbe9f6;font:600 29px Fred}
#cta{position:absolute;top:1300px;left:0;right:0;text-align:center}
#cta .p{display:inline-block;background:#ffd23f;border:8px solid #14213d;color:#14213d;font:700 96px Fred;padding:10px 50px;border-radius:26px;transform:rotate(-2deg);box-shadow:0 12px 0 rgba(0,0,0,.18)}
#cta .s{margin-top:26px;font:700 44px Fred;color:#fff;-webkit-text-stroke:10px #14213d;paint-order:stroke fill}
#lg{position:absolute;top:1560px;left:0;right:0;text-align:center}
#lg img{height:118px}
#covc{display:none;position:absolute;top:1130px;left:0;right:0;text-align:center}
#covc .s{display:inline-block;background:#ff3b30;border:7px solid #14213d;border-radius:22px;padding:8px 30px;font:700 70px Fred;color:#fff}
#covc .c{margin-top:26px;font:700 76px Fred;color:#fff;-webkit-text-stroke:14px #14213d;paint-order:stroke fill}
#covc .c b{color:#ffd23f}
#covc img{display:block;margin:24px auto 0;height:120px;background:rgba(255,255,255,.9);border-radius:26px;padding:10px 20px}
"""
head = s[:s.index('<style>')].replace('Ondas de choque', 'Ortopédica tornozelo')
body = """<body>
<div id="stage"></div>
<canvas id="fx" width="1080" height="1920"></canvas>
<div id="ui"><div class="cap" id="cap"></div></div>
<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script>
"""
a = s.index('<script type="module">'); b = s.index('const luiz = makeChar')
core = s[a:b]
core = core.replace("TOTAL = 45.0", "TOTAL = 30.8").replace("'words.json'", "'orto2_words.json'").replace("'mouth.json'", "'orto2_mouth.json'")
p0 = s.index('// ---------- SET: quarto'); p1 = s.index('// ---------- SET: piscina')
p2 = s.index('// ---------- SET: sala de ondas'); p3 = s.index('// ---------- SET: raio-X')
sets = s[p0:p1] + s[p2:p3]
tail = open('orto2_tail.js').read()
open('orto2.html', 'w').write(head + '<style>' + css + extra + '</style></head>\n' + body + core + sets + tail + '\n</script></body></html>\n')
print('ok')
