import json, os, subprocess
KEY=os.environ["ELEVEN_API_KEY"]; W={}
for b in json.load(open("beats.json")):
    r=json.loads(subprocess.check_output(["curl","-s","-m","90","-X","POST","https://api.elevenlabs.io/v1/speech-to-text","-H","xi-api-key: "+KEY,"-F","model_id=scribe_v1","-F","language_code=ara","-F",f"file=@audio/{b['id']}.mp3"]))
    W[b["id"]]={"heard":r["text"],"words":[[w["text"],w["start"],w["end"]] for w in r["words"] if w["type"]=="word"]}
json.dump(W,open("words.json","w"),ensure_ascii=False,indent=1)
