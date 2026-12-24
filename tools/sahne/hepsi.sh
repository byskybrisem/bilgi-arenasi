#!/bin/bash
cd "$(dirname "$0")"; for k in ana_top tur_topamber tur_topdogru tur_topyanlis ana tur_los lig sonuc tur_sicak tur_dogru tur_yanlis ben; do [ -f /tmp/sahne/bitti_$k ] || { python3 cekim.py $k .75 40 2>&1 | grep -E "TAMAM|Error" ; touch /tmp/sahne/bitti_$k; }; done
