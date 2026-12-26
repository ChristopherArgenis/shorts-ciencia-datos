#!/bin/bash
# Fotogramas finales del Errores #10: plano 1 = el Vasa escorado (HEEL=1), plano 2 = amarrado al muelle. 1242 px.
cd "$(dirname "$0")"; export NOMB=1; W=${1:-1242}; SPP=${2:-32}
t=$(date +%s); HEEL=1 ./look_test.sh fin1 $W $SPP 1 2>&1 | tail -1; echo "plano 1: $(( $(date +%s)-t )) s"
t=$(date +%s); ./look_test.sh fin2 $W $SPP 2 2>&1 | tail -1; echo "plano 2: $(( $(date +%s)-t )) s"
