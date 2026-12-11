#!/usr/bin/env python3
"""One gpt-image-2 call through the session proxy (the proxy adds the real key).

  genimg.py OUT.png SIZE QUALITY "prompt"                      -> /v1/images/generations
  genimg.py OUT.png SIZE QUALITY "prompt" --edit IMG [MASK]    -> /v1/images/edits (MASK defaults to IMG)
SIZE: 1024x1024 | 1536x1024 | 1024x1536. QUALITY: low | medium | high.
"""
import base64, json, subprocess, sys

out, size, quality, prompt = sys.argv[1:5]
rest = sys.argv[5:]
H = ['-H', 'Authorization: Bearer sk-dummy']
if rest and rest[0] == '--edit':
    img = rest[1]; mask = rest[2] if len(rest) > 2 else img
    cmd = ['curl', '-s', 'https://api.openai.com/v1/images/edits', *H,
           '-F', 'model=gpt-image-2', '-F', f'image=@{img}', '-F', f'mask=@{mask}',
           '--form-string', f'prompt={prompt}', '-F', f'size={size}', '-F', f'quality={quality}']
else:
    body = json.dumps({'model': 'gpt-image-2', 'prompt': prompt, 'size': size, 'quality': quality, 'n': 1})
    cmd = ['curl', '-s', 'https://api.openai.com/v1/images/generations', *H,
           '-H', 'Content-Type: application/json', '-d', body]
r = subprocess.run(cmd, capture_output=True, text=True)
try:
    d = json.loads(r.stdout)
    open(out, 'wb').write(base64.b64decode(d['data'][0]['b64_json']))
    print('ok', out, d.get('usage', {}).get('total_tokens', ''))
except Exception:
    sys.exit('FAILED ' + out + ': ' + r.stdout[:400] + r.stderr[:200])
