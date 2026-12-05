# Serie 3D de Ciberseguridad: guiones #1 y #2

Plantilla oficial de 5 bloques (gancho, analogía, concepto, ejemplo real y cierre en bucle), 24–28 s y 65–75 palabras.

Estilo 3D obligatorio: sombras, colores saturados, utilería con detalle y personas con peinados.

**Regla de la serie:** se explica cómo **protegerse**, nunca cómo atacar.

---

## 1 · Tu contraseña de 8 letras cae en 2 segundos

**Datos**
- **Velocidad (verificada):** una tarjeta gráfica RTX 4090 prueba unos **160 mil millones de claves por segundo** (benchmarks de hashcat, MD5). Para el cálculo uso **100 mil millones/s**, una cifra conservadora: es el caso de una contraseña filtrada que se guardó con un método "rápido".
- **Cálculo hecho aquí ✔:**

  | Contraseña | Combinaciones | Tiempo para probarlas todas |
  |---|---|---|
  | 8 letras minúsculas | 26⁸ ≈ 2.1 × 10¹¹ | **≈ 2 segundos** |
  | 8 caracteres de todo tipo | 95⁸ ≈ 6.6 × 10¹⁵ | ≈ 18 horas |
  | 5 palabras al azar (lista de 7,776, con dados) | 7,776⁵ ≈ 2.8 × 10¹⁹ | **≈ 9 años** |
  | 6 palabras al azar | 7,776⁶ ≈ 2.2 × 10²³ | ≈ 70,000 años |

- **En pantalla:** "ejemplo simplificado · 1 tarjeta gráfica · contraseña filtrada".
- **El candado de bici de 4 números** tiene 10,000 combinaciones (analogía visual).
- **Defensa que deja el video:** una frase de **palabras al azar** (no una frase famosa) y la verificación en dos pasos, que es el tema del #6.

**Bucle:** el video termina con "…Así que cámbiala, porque" y arranca con "tu contraseña de ocho letras cae en dos segundos."

| Tiempo | Bloque | Voz (Alex) | En pantalla (3D salvo donde se indica) |
|---|---|---|---|
| 0:00–0:03 | **1 · Gancho** | "Tu contraseña de ocho letras cae en dos segundos." | **Cuadro 0:** una caja fuerte con 8 diales de letras que giran a toda velocidad y se abre de golpe. En 2D: "⏱ 2 s" |
| 0:03–0:07 | **2 · Analogía** (1/2) | "Es como un candado de bici: el ladrón no adivina, prueba todas las combinaciones." | Un candado de bici 3D con sus 4 ruedas de números girando solas (0000 → 9999). Contador 2D de combinaciones probadas |
| 0:07–0:11 | **2 · Analogía** (2/2) | "Y una tarjeta de videojuegos prueba cien mil millones por segundo." | Una tarjeta gráfica 3D con ventiladores que giran y luces; un chorro de claves sale de ella. En 2D: "100,000,000,000 / s" |
| 0:11–0:15 | **3 · Concepto** | "Se llama fuerza bruta: cada letra más multiplica el trabajo por veintiséis." | Una fila de cubos-letra: cada cubo nuevo cae con física y el contador salta ×26 |
| 0:15–0:22 | **4 · Ejemplo real** (2 frases) | "Ocho letras: dos segundos. Cinco palabras al azar, como gato, nube, tren, mango, silla: nueve años." | Dos cajas fuertes lado a lado: la de 8 letras abierta ("2 s") y la de 5 palabras con cinco cubos-palabra, cerrada, mientras corre un reloj ("9 años"). Nota "ejemplo simplificado" |
| 0:22–0:25 | **5 · Cierre en bucle** | "Así que cámbiala, porque…" | Vuelve la caja fuerte de 8 diales |

**≈ 66 palabras · 24 a 26 s**

**Cómo cumple cada bloque:**
1. **Gancho:** toca algo del espectador (su contraseña) con un dato que sorprende. Se completa con el cierre.
2. **Analogía:** el candado de bici en el que se prueban todas las combinaciones, más la escala de la tarjeta de videojuegos, en dos frases.
3. **Concepto:** "fuerza bruta" y cómo funciona (cada letra más multiplica el trabajo ×26), en una frase.
4. **Ejemplo real:** el cálculo con la velocidad real de una tarjeta (2 segundos contra 9 años), en dos frases.
5. **Cierre en bucle:** "Así que cámbiala, porque" + "tu contraseña de ocho letras cae en dos segundos".

- **Título:** `Tu contraseña de 8 letras cae en 2 segundos` (43 caracteres, linter 98/100).
- **Miniatura:** "PRUEBA TODO" sobre la caja fuerte abierta. Revisada con el linter.
- **#:** `#ciberseguridad #contraseñas #seguridadinformatica #cienciadedatos #shorts`
- **Descripción:**
  > Una contraseña de 8 letras minúsculas tiene unos 200 mil millones de combinaciones, y una sola tarjeta gráfica de videojuegos puede probar unas 100 mil millones por segundo: cae en 2 segundos si se filtra. Cinco palabras al azar tardarían unos 9 años.
  > Es la "fuerza bruta": cada letra extra multiplica el trabajo. Usa frases de palabras al azar y verificación en dos pasos. Ejemplo simplificado. Animación 3D.

---

## 2 · Tiraron 297 USB en un campus… y conectaron casi la mitad

**Datos (verificados)**
- **El estudio:** Tischer et al., "Users Really Do Plug in USB Drives They Find", IEEE Symposium on Security and Privacy, 2016. Fue un experimento de investigadores: las USB solo avisaban que alguien había abierto un archivo, no hacían daño.
- **Los números:**
  - Tiraron **297 memorias** en la Universidad de Illinois (Urbana-Champaign).
  - **Al menos 135 (45 %)** las conectaron y abrieron archivos. El rango estimado por el estudio llega hasta el 98 %.
  - La **primera se conectó en menos de 6 minutos**.
  - El **68 %** dijo que lo hizo para encontrar al dueño y el 18 % por curiosidad.
- **Defensa que deja el video:** no conectarla y entregarla al área de sistemas o a objetos perdidos.

**Bucle:** el video termina con "…Así que, si encuentras una, recuerda:" y arranca con "tiraron doscientas noventa y siete memorias USB en una universidad… y casi la mitad se conectó."

| Tiempo | Bloque | Voz (Alex) | En pantalla (3D salvo donde se indica) |
|---|---|---|---|
| 0:00–0:04 | **1 · Gancho** | "Tiraron doscientas noventa y siete memorias USB en una universidad… y casi la mitad se conectó." | **Cuadro 0:** un campus 3D (edificio, pasto y bancas) con USB brillantes tiradas en el piso; varias ya se encienden en verde ("conectada"). En 2D: "297 → 135" |
| 0:04–0:08 | **2 · Analogía** (1/2) | "Es como hallar una cartera tirada: quieres saber de quién es." | Una estudiante (peinado coleta) encuentra una cartera en una banca y la abre buscando una identificación |
| 0:08–0:11 | **2 · Analogía** (2/2) | "Pero esta puede abrirle la puerta a un ladrón." | La cartera se vuelve una USB; de la laptop sale una puerta que se abre y una sombra entra |
| 0:11–0:15 | **3 · Concepto** | "Se llama ataque de cebo: dejan el anzuelo y tu curiosidad hace el resto." | Un anzuelo 3D con una USB colgando, que baja sobre una mano. Etiqueta 2D "ataque de cebo" |
| 0:15–0:22 | **4 · Ejemplo real** (2 frases) | "En 2016, en la Universidad de Illinois, la primera se conectó en seis minutos. La mayoría dijo que solo quería devolverla." | Un reloj 2D corre a "6 min" mientras un estudiante conecta la USB. Luego, una barra 2D: "68 %: para encontrar al dueño". Fuente "Tischer et al., 2016" |
| 0:22–0:25 | **5 · Cierre en bucle** | "Así que, si encuentras una, recuerda:" | La USB en el pasto y, en 2D, "🚫 no la conectes → entrégala a sistemas" |

**≈ 74 palabras · 25 a 27 s**

**Cómo cumple cada bloque:**
1. **Gancho:** un dato real que sorprende (casi la mitad). Se completa con el cierre.
2. **Analogía:** la cartera tirada (curiosidad buena) que se vuelve puerta para un ladrón, en dos frases.
3. **Concepto:** "ataque de cebo" (el anzuelo y la curiosidad), en una frase.
4. **Ejemplo real:** el experimento de Illinois (6 minutos y que la mayoría quería devolverla), en dos frases.
5. **Cierre en bucle:** "Así que, si encuentras una, recuerda:" + "tiraron 297 memorias…". El remate práctico va en pantalla.

- **Título:** `Tiraron 297 USB en un campus… y conectaron casi la mitad` (56 caracteres, linter 100/100).
- **Miniatura:** "¿TÚ LO HARÍAS?" sobre la USB brillante en el pasto. Revisada con el linter.
- **#:** `#ciberseguridad #usb #seguridadinformatica #cienciadedatos #shorts`
- **Descripción:**
  > En 2016, unos investigadores dejaron 297 memorias USB en la Universidad de Illinois: al menos el 45 % fueron conectadas y abiertas, y la primera en menos de 6 minutos. La mayoría lo hizo para encontrar al dueño.
  > Es un "ataque de cebo": la curiosidad hace el trabajo. Si encuentras una USB, no la conectes: entrégala a sistemas. (Tischer et al., IEEE S&P 2016). Animación 3D.

---

**Fuentes**
- #1: benchmarks de hashcat con RTX 4090 (foro de hashcat; Tom's Hardware). Cálculo propio de combinaciones.
- #2: Tischer et al. (2016), PDF en faculty.cc.gatech.edu y en Google Research; cobertura de Vice y Sophos.
