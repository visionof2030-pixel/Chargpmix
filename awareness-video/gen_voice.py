import json, os, sys, urllib.request
KEY = os.environ["ELEVEN_API_KEY"]; VOICE = os.environ["ELEVEN_VOICE_ID"]
for b in json.load(open("beats.json")):
    out = f"audio/{b['id']}.mp3"
    if os.path.exists(out): continue
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        data=json.dumps({"text": b["text"], "model_id": "eleven_multilingual_v2",
                         "voice_settings": {"stability": 0.55, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True}}).encode(),
        headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req, timeout=120).read()); print("ok", out)
