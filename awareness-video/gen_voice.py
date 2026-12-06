import json, os, re, subprocess, difflib, urllib.request
KEY=os.environ["ELEVEN_API_KEY"]; VOICE=os.environ["ELEVEN_VOICE_ID"]
strip=lambda s: re.sub(r'[ً-ٰٟ]','',s)
def norm(s): return re.sub(r'[^ء-ي ]','',strip(s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ة','ه').replace('ﷺ','')).split()
def tts(text, seed):
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
      data=json.dumps({"text":text,"model_id":"eleven_multilingual_v2","seed":seed,
        "voice_settings":{"stability":0.28,"similarity_boost":0.78,"style":0.72,"use_speaker_boost":True,"speed":1.07}}).encode(),
      headers={"xi-api-key":KEY,"Content-Type":"application/json"})
    return urllib.request.urlopen(req,timeout=120).read()
def stt(path):
    return json.loads(subprocess.check_output(["curl","-s","-m","90","-X","POST","https://api.elevenlabs.io/v1/speech-to-text","-H","xi-api-key: "+KEY,"-F","model_id=scribe_v1","-F","language_code=ara","-F",f"file=@{path}"]))["text"]
for b in json.load(open("beats.json")):
    out=f"audio/{b['id']}.mp3"
    if os.path.exists(out): continue
    want=norm(b["text"].replace("صلى الله عليه وسلم","صلى الله عليه وسلم"))
    best=None
    for seed in (101,202,303,404,505):
        open(out,"wb").write(tts(b["text"],seed)); got=norm(stt(out))
        r=difflib.SequenceMatcher(None,got,want).ratio(); first_ok = got[:1]==want[:1]
        print(b["id"],seed,round(r,2),"first_ok" if first_ok else "BAD-START")
        if r>=0.93 and first_ok: break
