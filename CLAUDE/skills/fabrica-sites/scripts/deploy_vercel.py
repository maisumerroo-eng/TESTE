"""Publica uma pasta estática na Vercel pela API (sem CLI). Uso:
  python3 deploy_vercel.py <pasta> <nome-do-projeto> [--preview]
Sobe cada arquivo em /v2/files (sha1) e cria o deploy em /v13/deployments (produção por padrão).
Token: header Authorization. Na sessão do Claude o proxy injeta; fora dela, exporte VERCEL_TOKEN.
Ignora: docs/, .vercel/, node_modules/, arquivos ocultos.
"""
import hashlib, json, os, sys, time, urllib.request

API = "https://api.vercel.com"
TOKEN = os.environ.get("VERCEL_TOKEN", "injetado-pelo-proxy")
H = {"Authorization": f"Bearer {TOKEN}"}


def req(metodo, caminho, corpo=None, extra=None, bruto=False):
    dados = corpo if bruto else (json.dumps(corpo).encode() if corpo is not None else None)
    h = dict(H, **(extra or {}))
    if not bruto and corpo is not None:
        h["Content-Type"] = "application/json"
    r = urllib.request.Request(API + caminho, data=dados, method=metodo, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=120) as resp:
            t = resp.read()
            return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{metodo} {caminho}: {e.code} {e.read().decode()[:400]}")


pasta, nome = sys.argv[1], sys.argv[2]
alvo = None if "--preview" in sys.argv else "production"
equipe = req("GET", "/v2/user")["user"].get("defaultTeamId")
q = f"?teamId={equipe}" if equipe else ""
arquivos = []
for raiz, dirs, nomes in os.walk(pasta):
    dirs[:] = [d for d in dirs if not d.startswith(".") and d not in ("docs", "node_modules")]
    for n in nomes:
        if n.startswith("."):
            continue
        cam = os.path.join(raiz, n)
        b = open(cam, "rb").read()
        sha = hashlib.sha1(b).hexdigest()
        req("POST", "/v2/files" + q, b, {"x-vercel-digest": sha, "Content-Type": "application/octet-stream", "Content-Length": str(len(b))}, bruto=True)
        arquivos.append({"file": os.path.relpath(cam, pasta).replace(os.sep, "/"), "sha": sha, "size": len(b)})
print(len(arquivos), "arquivos enviados")
corpo = {"name": nome, "files": arquivos, "projectSettings": {"framework": None, "buildCommand": None, "installCommand": None, "outputDirectory": None}}
if alvo:
    corpo["target"] = alvo
d = req("POST", "/v13/deployments" + q + ("&" if q else "?") + "skipAutoDetectionConfirmation=1", corpo)
print("deploy", d.get("id"), d.get("url"))
for _ in range(60):
    s = req("GET", f"/v13/deployments/{d['id']}{q}")
    if s.get("readyState") in ("READY", "ERROR", "CANCELED"):
        break
    time.sleep(5)
print("estado", s.get("readyState"), "| url do deploy: https://" + s.get("url", ""))
print("domínios:", ", ".join("https://" + a for a in s.get("alias", [])) or "(veja no painel)")
