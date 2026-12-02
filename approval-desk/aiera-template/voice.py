"""Portuguese voice-over for every video that has no sound of its own.
Brand and product names in {braces} are spoken in English (same multilingual voice, separate segment),
following the AI Era rule: English brand names inside the Portuguese narration.
Writes out/vo/<post>_<slide>.m4a. Slide "cover" is the cover video."""
import asyncio, json, os, re, subprocess, sys
import soundfile as sf
from kokoro_onnx import Kokoro

B = os.path.dirname(os.path.abspath(__file__))
VO_DIR = os.path.join(B, "out", "vo")
KDIR = os.path.join(B, "..", "kokoro")
VOICE = "pf_dora"
SPEED = 1.08
_K = None

SCRIPTS = {
    ("2026-11-29_w01", "cover"): "Sete notícias de IA que você perdeu essa semana. Arrasta pro lado!",
    ("2026-11-29_w01", "03"): "A {OpenAI} mostrou que o {GPT-6} consegue desenhar proteínas só com raciocínio e código. Em testes de laboratório, os desenhos se ligaram a cinco alvos.",
    ("2026-11-29_w01", "04"): "O {ChatGPT} vai juntar {Chat} e {Work} num limite de uso só. O modelo {Instant} continua ilimitado.",
    ("2026-11-29_w01", "05"): "No {AI Mode}, a busca do {Google} agora pode usar seu {Wallet} e seu {Drive}. Se você deixar.",
    ("2026-11-30_w04", "cover"): "O {GPT-6} aprendeu a desenhar proteínas. E passou em testes de laboratório.",
    ("2026-11-30_w04", "02"): "Os modelos {GPT-6} criam o formato e a sequência de novas proteínas usando só raciocínio e código, sem modelos especializados de biologia.",
    ("2026-11-30_w04", "03"): "Em testes com a {Onava}, proteínas desenhadas pelo {GPT-6.2} se ligaram a cinco alvos. E anticorpos redesenhados continuaram funcionando.",
    ("2026-11-30_w04", "04"): "Proteínas fazem o trabalho das células. Desenhar proteínas novas pode ajudar em remédios, e até a capturar gás carbônico do ar.",
    ("2026-11-30_w05", "cover"): "Você: só mais uma perguntinha pro {ChatGPT}. O novo limite de uso:",
    ("2026-11-30_w05", "02"): "A piada é nossa, mas o fato é real: a {OpenAI} vai juntar {Chat} e {Work} no mesmo limite. Quem usa muito pode bater o limite antes.",
    ("2026-11-30_w05", "03"): "O lado bom: o modelo {Instant} continua ilimitado. E a mudança chega a mais assinantes em dezembro.",
    ("2026-12-01_w07", "cover"): "A busca do {Google} agora pode ler seus gastos e documentos. Se você deixar.",
    ("2026-12-01_w07", "02"): "No {AI Mode}, você conecta {Google Wallet}, {Drive} e o app {Gemini}. E a busca responde com base nos seus gastos e documentos.",
    ("2026-12-01_w07", "03"): "Por exemplo: pergunte como aproveitar melhor seus cartões, e ela monta um guia de qual cartão usar em cada compra.",
    ("2026-12-01_w07", "04"): "É opcional. Você ativa nas configurações de personalização da busca, e pode desligar quando quiser.",
    ("2026-12-01_w08", "03"): "Quando um planeta passa na frente da estrela, o brilho dela cai um pouquinho. A IA ajudou a procurar essas quedas em dados públicos dos telescópios.",
    ("2026-11-30_w09", "cover"): "Esse vídeo, com som, foi feito por IA. Conheça o {MAGI-2}.",
    ("2026-11-30_w09", "05"): "Numa avaliação divulgada pelo {Higgsfield}, o {MAGI-2} ficou em segundo lugar entre seis modelos. Só o {Seedance 2.5} ficou na frente.",
}


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-800:]); sys.exit(1)
    return r.stdout


async def synth(text, path, english=False):
    # Same Brazilian voice for everything; brand names are phonemized as English so they sound English.
    global _K
    if _K is None:
        _K = Kokoro(os.path.join(KDIR, "model.onnx"), os.path.join(KDIR, "voices.bin"))
    samples, sr = _K.create(text, voice=VOICE, speed=SPEED, lang="en-us" if english else "pt-br")
    sf.write(path, samples, sr)


def trim(src, dst):
    # cut the small silences edge-tts leaves at both ends so segments join naturally
    f = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100,aformat=channel_layouts=stereo"
    run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", f, dst])


async def build(key, script):
    tmp = os.path.join(VO_DIR, "tmp"); os.makedirs(tmp, exist_ok=True)
    parts = [p for p in re.split(r"(\{[^}]+\})", script) if p.strip()]
    wavs = []
    for i, part in enumerate(parts):
        english = part.startswith("{")
        text = part.strip("{}").strip()
        raw, wav = os.path.join(tmp, f"{key}_{i}_raw.wav"), os.path.join(tmp, f"{key}_{i}.wav")
        await synth(text, raw, english)
        trim(raw, wav)
        wavs.append(wav)
    gap = os.path.join(tmp, "gap.wav")
    if not os.path.exists(gap):
        run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", "0.07", "-i", "anullsrc=r=44100:cl=stereo", gap])
    seq = []
    for i, w in enumerate(wavs):
        seq.append(w)
        if i < len(wavs) - 1:
            seq.append(gap)
    lst = os.path.join(tmp, f"{key}.txt")
    open(lst, "w").write("".join(f"file '{w}'\n" for w in seq))
    out = os.path.join(VO_DIR, f"{key}.m4a")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-af", "apad=pad_dur=0.25,loudnorm=I=-16:TP=-1.5",
         "-c:a", "aac", "-b:a", "160k", out])
    d = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).strip())
    return out, d


async def main():
    os.makedirs(VO_DIR, exist_ok=True)
    durations = {}
    for (pid, slide), script in SCRIPTS.items():
        key = f"{pid}_{slide}"
        path, d = await build(key, script)
        durations[key] = round(d, 2)
        print(key, round(d, 2), "s")
    json.dump(durations, open(os.path.join(VO_DIR, "durations.json"), "w"), indent=1)

asyncio.run(main())
