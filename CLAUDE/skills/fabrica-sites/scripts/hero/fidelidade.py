"""Loop de fidelidade: captura o site e compara com o board aprovado, região por região.
Faz sozinho a análise que o usuário fazia à mão (prints lado a lado, "o dentinho não está do mesmo tamanho").

Uso:
  python3 fidelidade.py BOARD.png URL SAIDA_DIR [--largura 1440] [--regioes regioes.json] [--espera 3500]
         [--seletor '#s1'] [--coluna-texto 0.55,0.95]   (seção: o elemento deve ter a proporção do board)

- Captura a URL na MESMA proporção do board (largura x largura*H/W), deviceScaleFactor 1,
  com prefers-reduced-motion: reduce (estado final, sem paralaxe nem entrada), e uma segunda
  captura com movimento (para ver a pose de repouso real).
- Compara com o board redimensionado ao mesmo tamanho:
  * global: % de pixels com diferença > 24/255 e similaridade média;
  * grade 6x4: % diferente por célula (acha "peça no lugar errado");
  * texto: linhas de tinta (navy/escuro e acento vermelho) na coluna de texto, caixa a caixa
    (topo, altura, largura) com o desvio em px e em %;
  * regiões nomeadas (opcional, regioes.json: {"dente":[x0,y0,x1,y1], ...} em % do quadro): % diferente
    e deslocamento estimado (correlação de fase) de cada peça.
- Gera em SAIDA_DIR: captura.png, board.png, mistura-50.png, diff.png (claro = diferente),
  piores.png (as 4 piores células da grade lado a lado: board | site) e relatorio.json/relatorio.md.
- Imprime o veredito: OK (meta batida) ou AJUSTAR com a lista do que mexer, em ordem de impacto.

Metas (referencias/hero-identico.md › Loop de fidelidade), medidas com desfoque 1.5 px e limiar 32/255:
texto com caixas a menos de 1% na largura e <=2 px no topo/esquerda, peças com deslocamento <=3 px e
região <=8% diferente, nenhuma célula da grade acima de 10%. Texto em HTML nunca dá 0% (serrilhado de fonte).
Só precisa de numpy, Pillow e o playwright do Node (npm root -g).
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageChops, ImageDraw

def captura(url, w, h, saida, espera, reduz, seletor=None):
    js = f"""
const {{chromium}}=require('playwright');
(async()=>{{const b=await chromium.launch();
const p=await b.newPage({{viewport:{{width:{w},height:{h}}},deviceScaleFactor:1,reducedMotion:'{ 'reduce' if reduz else 'no-preference'}'}});
const erros=[];p.on('pageerror',e=>erros.push(e.message));
await p.goto({json.dumps(url)},{{waitUntil:'networkidle'}});await p.waitForTimeout({espera});
await p.mouse.move(-10,-10);await p.waitForTimeout(400);
const sel={json.dumps(seletor)};
if(sel){{const el=p.locator(sel);await el.scrollIntoViewIfNeeded();await p.waitForTimeout(1200);await el.screenshot({{path:{json.dumps(saida)}}});}}
else await p.screenshot({{path:{json.dumps(saida)}}});
console.log(JSON.stringify({{erros}}));await b.close();}})();"""
    f = tempfile.NamedTemporaryFile('w', suffix='.js', delete=False); f.write(js); f.close()
    env = dict(os.environ); env['NODE_PATH'] = subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()
    r = subprocess.run(['node', f.name], capture_output=True, text=True, env=env); os.unlink(f.name)
    if r.returncode: sys.exit('captura falhou: ' + r.stderr[-800:])
    return json.loads(r.stdout.strip().splitlines()[-1])

def fase(a, b):
    """deslocamento (dx,dy) de b em relação a a por correlação de fase (cinza)."""
    A = np.fft.fft2(a - a.mean()); B = np.fft.fft2(b - b.mean())
    R = A * np.conj(B); R /= np.abs(R) + 1e-9; c = np.abs(np.fft.ifft2(R))
    y, x = np.unravel_index(np.argmax(c), c.shape); H, W = a.shape
    if y > H // 2: y -= H
    if x > W // 2: x -= W
    return -int(x), -int(y)

def linhas_texto(arr, x_min, x_max):
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    ink = (arr.mean(2) < 110) | ((r > 200) & (g < 120) & (b < 100))
    ink[:, x_max:] = False; ink[:, :x_min] = False
    rows = np.where(ink.sum(1) > 2)[0]
    if not len(rows): return []
    out = []; s = p = rows[0]
    for y in rows[1:]:
        if y - p > 3: out.append((s, p)); s = y
        p = y
    out.append((s, p)); res = []
    for y0, y1 in out:
        cols = np.where(ink[y0:y1 + 1].any(0))[0]; res.append([int(y0), int(y1), int(cols.min()), int(cols.max())])
    return res

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('board'); ap.add_argument('url'); ap.add_argument('saida')
    ap.add_argument('--largura', type=int, default=1440); ap.add_argument('--regioes')
    ap.add_argument('--desfoque', type=float, default=1.5); ap.add_argument('--limiar', type=int, default=32)
    ap.add_argument('--espera', type=int, default=3500); ap.add_argument('--coluna-texto', default='0,0.39',
                    help='faixa x da coluna de texto em fração da largura, "ini,fim" (padrão 0,0.39)')
    ap.add_argument('--seletor', help='compara só este elemento (seção) em vez do topo da página')
    a = ap.parse_args(); os.makedirs(a.saida, exist_ok=True)
    bd = Image.open(a.board).convert('RGB'); W = a.largura; H = round(W * bd.height / bd.width)
    cap = os.path.join(a.saida, 'captura.png'); cap_mov = os.path.join(a.saida, 'captura-movimento.png')
    info = captura(a.url, W, H, cap, a.espera, True, a.seletor); captura(a.url, W, H, cap_mov, a.espera, False, a.seletor)
    bdr = bd.resize((W, H), Image.LANCZOS); bdr.save(os.path.join(a.saida, 'board.png'))
    st = Image.open(cap).convert('RGB')
    if st.size != (W, H): st = st.resize((W, H), Image.LANCZOS)
    Image.blend(bdr, st, .5).save(os.path.join(a.saida, 'mistura-50.png'))
    from PIL import ImageFilter
    # desfoque leve nos dois: mede forma e posição, não serrilhado de fonte nem ruído JPEG do board
    bb_, ss_ = bdr.filter(ImageFilter.GaussianBlur(a.desfoque)), st.filter(ImageFilter.GaussianBlur(a.desfoque))
    d = np.asarray(ImageChops.difference(bb_, ss_)).max(2).astype(float)
    Image.fromarray(np.clip(d * 3, 0, 255).astype('uint8')).save(os.path.join(a.saida, 'diff.png'))
    dif = d > a.limiar
    rel = {'tamanho': [W, H], 'erros_js': info['erros'], 'global_pct': round(dif.mean() * 100, 2)}
    # grade
    gx, gy = 6, 4; cel = []
    for j in range(gy):
        for i in range(gx):
            x0, x1 = i * W // gx, (i + 1) * W // gx; y0, y1 = j * H // gy, (j + 1) * H // gy
            cel.append({'celula': f'c{i}l{j}', 'caixa': [x0, y0, x1, y1], 'pct': round(dif[y0:y1, x0:x1].mean() * 100, 1)})
    cel.sort(key=lambda c: -c['pct']); rel['grade_piores'] = cel[:6]
    # piores lado a lado
    tiles = []
    for c in cel[:4]:
        x0, y0, x1, y1 = c['caixa']; t = Image.new('RGB', ((x1 - x0) * 2 + 6, y1 - y0 + 22), 'white')
        t.paste(bdr.crop(c['caixa']), (0, 22)); t.paste(st.crop(c['caixa']), (x1 - x0 + 6, 22))
        ImageDraw.Draw(t).text((4, 4), f"{c['celula']} {c['pct']}%  board | site", fill='black'); tiles.append(t)
    pw = max(t.width for t in tiles); ph = sum(t.height for t in tiles) + 8 * len(tiles)
    P = Image.new('RGB', (pw, ph), 'white'); y = 0
    for t in tiles: P.paste(t, (0, y)); y += t.height + 8
    P.save(os.path.join(a.saida, 'piores.png'))
    # texto
    c0, c1 = [float(v) for v in str(a.coluna_texto).split(',')] if ',' in str(a.coluna_texto) else (0.0, float(a.coluna_texto))
    B = linhas_texto(np.asarray(bdr).astype(int), int(W * c0), int(W * c1)); S = linhas_texto(np.asarray(st).astype(int), int(W * c0), int(W * c1))
    tx = []
    for k in range(max(len(B), len(S))):
        b = B[k] if k < len(B) else None; s = S[k] if k < len(S) else None
        item = {'linha': k, 'board': b, 'site': s}
        if b and s:
            hb, hs = b[1] - b[0], s[1] - s[0]; wb, ws = b[3] - b[2], s[3] - s[2]
            item.update({'d_topo_px': s[0] - b[0], 'd_esq_px': s[2] - b[2],
                         'd_altura_pct': round((hs - hb) / max(hb, 1) * 100, 1), 'd_largura_pct': round((ws - wb) / max(wb, 1) * 100, 1)})
            item['ok'] = abs(item['d_topo_px']) <= 2 and abs(item['d_esq_px']) <= 2 and abs(item['d_largura_pct']) <= 1 and abs(item['d_altura_pct']) <= 3
        else: item['ok'] = False
        tx.append(item)
    rel['texto'] = tx
    # regiões nomeadas
    if a.regioes:
        reg = json.load(open(a.regioes)); rr = []
        gb = np.asarray(bdr.convert('L')).astype(float); gs = np.asarray(st.convert('L')).astype(float)
        for nome, (x0, y0, x1, y1) in reg.items():
            X0, Y0, X1, Y1 = int(x0 / 100 * W), int(y0 / 100 * H), int(x1 / 100 * W), int(y1 / 100 * H)
            dx, dy = fase(gb[Y0:Y1, X0:X1], gs[Y0:Y1, X0:X1])
            pct = round(dif[Y0:Y1, X0:X1].mean() * 100, 1)
            rr.append({'regiao': nome, 'pct': pct, 'desloc_px': [dx, dy], 'ok': pct <= 8 and abs(dx) <= 3 and abs(dy) <= 3})
        rel['regioes'] = rr
    # veredito
    ajustar = [f"texto linha {t['linha']}: topo {t.get('d_topo_px')} px, esq {t.get('d_esq_px')} px, largura {t.get('d_largura_pct')}%, altura {t.get('d_altura_pct')}%"
               for t in tx if not t['ok']]
    ajustar += [f"região {r['regiao']}: {r['pct']}% diferente, deslocada {r['desloc_px']} px" for r in rel.get('regioes', []) if not r['ok']]
    ajustar += [f"célula {c['celula']}: {c['pct']}% diferente" for c in cel if c['pct'] > 10]
    rel['veredito'] = 'OK' if not ajustar else 'AJUSTAR'; rel['ajustar'] = ajustar
    json.dump(rel, open(os.path.join(a.saida, 'relatorio.json'), 'w'), indent=1, default=int)
    md = [f"# Fidelidade: {rel['veredito']}", f"Global: {rel['global_pct']}% de pixels diferentes · erros JS: {len(rel['erros_js'])}", '', '## Ajustar (ordem de impacto)']
    md += [f'- {x}' for x in ajustar] or ['- nada']
    md += ['', 'Arquivos: mistura-50.png, diff.png, piores.png (board | site).']
    open(os.path.join(a.saida, 'relatorio.md'), 'w').write('\n'.join(md))
    print('\n'.join(md))

if __name__ == '__main__':
    main()
