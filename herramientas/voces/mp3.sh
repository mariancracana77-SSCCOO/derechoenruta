cd /tmp/idi/voces; o=/tmp/idi/w515/voces
while read l d; do mkdir -p $o/$l; for i in $(seq 0 34); do echo "wav/$d/$i.wav $o/$l/$i.mp3"; done; done <<X | xargs -P 4 -L1 sh -c 'ffmpeg -v error -y -i "$0" -af "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.15,areverse,loudnorm=I=-16:TP=-1.5:LRA=11,adelay=60" -ar 24000 -ac 1 -c:a libmp3lame -b:a 48k -map_metadata -1 "$1"'
es es-ef_dora
fr fr-ff_siwis
en en-bf_emma
de de-thorsten-high
it it-if_sara
pt pt-tugão-medium
ro ro-mihai-medium
pl pl-gosia-medium
hu hu-anna-medium
sl sl-artur-medium
cs cs-jirka-rapido
ca ca-upc_ona-medium
X
