# Serie 3D "Tu intuición pierde" · #7 (plantilla oficial de 5 bloques)

## Rechaza al primer 37 % de tus citas

**Datos**
- **Regla del 37 % (parada óptima, "problema de la secretaria"):** se ven los primeros ≈ 37 % (1/e) de los candidatos sin elegir a nadie. Después se elige al primero que supere a todos los anteriores. Así se maximiza la probabilidad de quedarse con el mejor.
- **Simulación aquí ✔** (Python, 10,000 búsquedas de 100 candidatos en orden aleatorio). Probabilidad de quedarse con el mejor según cuántos se descartan al inicio:

  | Descartar | 10 % | 20 % | 30 % | **37 %** | 45 % | 60 % | Al azar |
  |---|---|---|---|---|---|---|---|
  | Encuentra al mejor | 23 % | 32 % | 36 % | **37.1 %** | 36 % | 31 % | **1 %** |

- **Aviso honesto en pantalla:** "modelo matemático: solo cuenta acertar con el mejor".

**Bucle:** el video termina con "…Así que, si buscas pareja:" y arranca con "Rechaza al primer treinta y siete por ciento de tus citas…".

| Tiempo | Bloque | Voz (Alex) | En pantalla (3D salvo donde se indica) |
|---|---|---|---|
| 0:00–0:04 | **1 · Gancho** (dato que sorprende) | "Rechaza al primer treinta y siete por ciento de tus citas… aunque te encanten." | **Cuadro 0:** una persona en una banca. Frente a ella, una fila de 10 citas, cada una con su "corazón" (puntaje). Las primeras 4 ya tienen una ❌ gris. En 2D: "37 %" |
| 0:04–0:08 | **2 · Analogía** (1/2) | "Es como probar helados: las primeras cucharitas solo te enseñan qué es bueno." | Corte a una heladería 3D: cucharitas de colores que se prueban una tras otra. Un medidor 2D de "qué tan bueno puede ser" sube |
| 0:08–0:12 | **2 · Analogía** (2/2) | "Después, eliges el primero que supere a todos." | Aparece un helado con un ⭐ más alto que todos los anteriores y la persona lo elige (pose de celebrar) |
| 0:12–0:18 | **3 · Concepto** | "En ciencia de datos se llama parada óptima: explorar el treinta y siete por ciento, y luego decidir." | De vuelta a la fila de citas: una barra 2D dividida en "EXPLORAR 37 %" (gris) y "DECIDIR" (verde). La cámara avanza por la fila y una línea marca el corte |
| 0:18–0:23 | **4 · Ejemplo real** (1/2, negocio) | "Se le conoce como el problema de la secretaria: a quién contratar." | La fila se vuelve de candidatos de oficina con currículum. Etiqueta 2D: "Problema de la secretaria" |
| 0:23–0:30 | **4 · Ejemplo real** (2/2, Python) | "En Python simulé diez mil búsquedas: así encuentras al mejor treinta y siete de cada cien veces. Al azar, solo una." | Gráfica 2D de la simulación: curva de éxito según el % descartado, con el pico en 37 %. Dos barras: **37 %** contra **1 %** (al azar). Nota "simulación propia · 100 candidatos" |
| 0:30–0:33 | **5 · Cierre en bucle** | "Así que, si buscas pareja…" | Vuelve la toma del gancho: la banca y la fila con las primeras ❌ |

**≈ 86 palabras · 31 a 33 s**

**Cómo cumple cada bloque:**
1. **Gancho:** es un dato que sorprende y una instrucción contraintuitiva ("rechaza aunque te encanten"). Termina sin cerrar la idea, para que el cierre la complete.
2. **Analogía:** probar helados, algo cotidiano. Son dos frases: explorar y luego elegir.
3. **Concepto:** nombre en ciencia de datos ("parada óptima") y cómo funciona (explorar 37 % y luego decidir), en una frase.
4. **Ejemplo real:** el negocio (contratar, "problema de la secretaria") y Python (la simulación propia con su número: 37 % contra 1 %), en dos frases.
5. **Cierre en bucle:** "Así que, si buscas pareja…" se completa con la primera palabra del gancho: "…rechaza al primer 37 % de tus citas".

- **Título:** `Rechaza al primer 37 % de tus citas` (35 caracteres, linter 100/100).
- **Miniatura:** "¿LA CUARTA?" sobre la fila de citas con las 3 primeras tachadas. Revisada con el linter: no repite palabras del título.
- **#:** `#probabilidad #matematicas #cienciadedatos #citas #shorts`
- **Descripción:**
  > ¿Cuándo dejar de buscar y elegir? Las matemáticas dicen: explora el primer 37 % de las opciones sin elegir y luego quédate con la primera que supere a todas. Es la "parada óptima", también llamada el problema de la secretaria.
  > Lo simulamos en Python con 10,000 búsquedas de 100 candidatos: la regla encontró al mejor 37 % de las veces; elegir al azar, solo 1 %. Modelo matemático simplificado. Animación 3D.
