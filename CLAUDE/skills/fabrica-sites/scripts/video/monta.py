"""Quadros (tempo real) + narração -> MP4 30fps. Uso: python3 monta.py saida.mp4 [quadros.json] [narra.mp3] (caminhos relativos à pasta atual)"""
import json, subprocess, sys, os
d = os.getcwd()
J = sys.argv[2] if len(sys.argv) > 2 else "quadros.json"; NARRA = sys.argv[3] if len(sys.argv) > 3 else "narra.mp3"
j = json.load(open(f"{d}/{J}"))
ini, q = j["inicio"], sorted(j["quadros"])
fim = j["fim"]
# quadro vigente no instante do início
antes = [x for x in q if x[0] <= ini]
seq = ([[ini, antes[-1][1]]] if antes else []) + [x for x in q if ini < x[0] < fim]
with open(f"{d}/lista-{J}.txt", "w") as f:
    for i, (t, arq) in enumerate(seq):
        prox = seq[i + 1][0] if i + 1 < len(seq) else fim
        f.write(f"file '{arq}'\nduration {max(prox - t, 1) / 1000:.4f}\n")
    f.write(f"file '{seq[-1][1]}'\n")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{d}/lista-{J}.txt", "-i", f"{d}/{NARRA}",
                "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-c:a", "aac", "-b:a", "160k",
                "-shortest", "-movflags", "+faststart", sys.argv[1]], check=True)
print(sys.argv[1], len(seq), "quadros", os.path.getsize(sys.argv[1]) // 1024, "KB")
