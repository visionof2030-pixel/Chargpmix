import json, os, subprocess, sys, urllib.request, re
KEY=os.environ["ELEVEN_API_KEY"]; VOICE=os.environ["ELEVEN_VOICE_ID"]; bid=sys.argv[1]
text=[b["text"] for b in json.load(open("beats.json")) if b["id"]==bid][0]
for attempt,(stab,seed) in enumerate([(0.75,11),(0.85,23),(0.65,5),(0.9,77)]):
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
      data=json.dumps({"text":text,"model_id":"eleven_multilingual_v2","seed":seed,"voice_settings":{"stability":stab,"similarity_boost":0.8,"style":0.0,"use_speaker_boost":True}}).encode(),
      headers={"xi-api-key":KEY,"Content-Type":"application/json"})
    open(f"audio/{bid}.mp3","wb").write(urllib.request.urlopen(req,timeout=120).read())
    r=json.loads(subprocess.check_output(["curl","-s","-m","90","-X","POST","https://api.elevenlabs.io/v1/speech-to-text","-H","xi-api-key: "+KEY,"-F","model_id=scribe_v1","-F","language_code=ara","-F",f"file=@audio/{bid}.mp3"]))
    first=r["text"].split()[0]
    print(attempt,stab,seed,"->",r["text"])
    if re.sub(r'[^ء-ي]','',first)==re.sub(r'[^ء-ي]','',text.split()[0]) : break
