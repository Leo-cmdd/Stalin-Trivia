#!/bin/bash
# gen.sh OUT "prompt" ref1 ref2 ...
out=$1; prompt=$2; shift 2; F=()
for r in "$@"; do F+=(-F "image[]=@$r"); done
curl -s https://api.openai.com/v1/images/edits -H 'Authorization: Bearer sk-dummy' -F model=gpt-image-2 "${F[@]}" --form-string "prompt=$prompt" -F size=1024x1536 -F quality=medium > $out.json
python3 -c "import json,base64,sys; d=json.load(open('$out.json')); open('$out','wb').write(base64.b64decode(d['data'][0]['b64_json'])); print('ok $out')" || head -c 400 $out.json
