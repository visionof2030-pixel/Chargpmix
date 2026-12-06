import json, os, re, subprocess, difflib
KEY=os.environ["ELEVEN_API_KEY"]
strip=lambda s: re.sub(r'[ً-ٰٟۖ-ۭـ]','',s)
norm=lambda s: re.sub(r'[^ء-ي ]','',strip(s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ة','ه').replace('ﷺ','')).split()
bad=0
for b in json.load(open("beats.json")):
    out=subprocess.check_output(["curl","-s","-m","90","-X","POST","https://api.elevenlabs.io/v1/speech-to-text","-H","xi-api-key: "+KEY,"-F","model_id=scribe_v1","-F","language_code=ara","-F",f"file=@audio/{b['id']}.mp3"])
    r=json.loads(out); got=norm(r["text"]); want=norm(b["text"].replace("صلّى اللهُ عليهِ وسلَّم","صلى الله عليه وسلم"))
    ratio=difflib.SequenceMatcher(None,got,want).ratio()
    low=[w["text"] for w in r["words"] if w["type"]=="word" and w["logprob"]<-0.5]
    print(f"{b['id']:8} match={ratio:.2f} low={low}\n   heard: {r['text']}")
    if ratio<0.9 or low: bad+=1
print("needs-attention:",bad)
