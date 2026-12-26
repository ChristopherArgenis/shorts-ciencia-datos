#!/bin/bash
# Fotogramas finales del Errores #9: plano 1 = tapitas con el 349 en el mostrador, plano 2 = la tienda sari-sari. 1242 px.
cd "$(dirname "$0")"; export NOMB=1; W=${1:-1242}; SPP=${2:-32}
for f in 1 2; do t=$(date +%s); ./look_test.sh fin$f $W $SPP $f 2>&1 | tail -1; echo "plano $f: $(( $(date +%s)-t )) s"; done
