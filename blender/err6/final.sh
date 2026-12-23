#!/bin/bash
# Fotogramas finales del Errores #6: los 5 planos por la cadena completa (beauty + bruma con mapa de sol + etalonaje), 1242 px de ancho.
cd "$(dirname "$0")"; export NOMB=1; W=${1:-1242}; SPP=${2:-32}
for f in 1 2 3 4 5; do t=$(date +%s); ./look_test.sh fin$f $W $SPP $f 2>&1 | tail -1; echo "plano $f: $(( $(date +%s)-t )) s"; done
