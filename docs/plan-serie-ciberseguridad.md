# Plan: serie suelta de Ciberseguridad en 3D ("Así te hackean")

**Idea:** cada Short muestra algo cotidiano que el espectador cree seguro (su contraseña, el candado del navegador, una USB que encontró) y lo voltea con un dato real.

**Formato** (reglas de `CLAUDE.md`):
- Plantilla de 5 bloques (gancho, analogía, concepto, ejemplo real y cierre en bucle).
- 24–28 s y 65–75 palabras.
- Estilo 3D obligatorio: sombras, colores saturados, utilería con detalle y personas con peinados.
- Sin número ni nombre de serie en pantalla.

**Regla extra para esta serie:** se explica cómo **protegerse**, nunca cómo atacar. No hay pasos de ataque, solo la idea y la defensa.

Las cifras con ✔ se pueden calcular aquí. Las marcadas "≈" hay que **verificarlas en la fuente** antes de cada guion.

## Orden de la lista (del gancho más fuerte al cierre)

| # | Título tentativo | Gancho (primeros 3 s) | En 3D | Dato o giro |
|---|---|---|---|---|
| 1 | Tu contraseña de 8 letras cae en minutos | Un candado gigante de 8 letras se abre solo | Una caja fuerte con 8 diales que giran rápido y, junto a ella, una de 4 palabras que no se abre | ✔ Cálculo de combinaciones: 8 caracteres contra una frase de 4 palabras ("caballo correcto batería grapa"). La longitud gana a lo raro |
| 2 | Tiraron 297 USB en un campus… y conectaron casi la mitad | Una persona recoge una USB del piso y la conecta | Un campus 3D con USB tiradas en el pasto y estudiantes que las recogen | ≈ Tischer et al., 2016 (Universidad de Illinois): cerca del 45–48 % las conectaron. Defensa: no conectar lo que encuentres |
| 3 | El candado del navegador no significa "seguro" | Una página falsa con candado verde | Un navegador 3D con un candado brillante y un pescador con caña detrás de la pantalla | ≈ La mayoría de las páginas de phishing ya usan HTTPS (informes APWG). El candado solo cifra el camino, no garantiza quién está al otro lado |
| 4 | Un chavo de 17 años hackeó a Obama y a Elon Musk… por teléfono | Un adolescente con un teléfono y cuentas famosas que caen como dominó | Una oficina 3D, un teléfono que suena y pantallas que se encienden | ≈ Hackeo de Twitter, julio de 2020 (Graham Ivan Clark): fue ingeniería social, no código. Defensa: verificar quién llama |
| 5 | La máquina "imposible" se rompió por un saludo | Una Enigma 3D con sus rotores girando | Los rotores, una mesa de Bletchley Park y personas descifrando | ≈ Los mensajes repetían frases predecibles (el parte del clima y saludos), y eso ayudó a romperla. Lección: lo predecible delata |
| 6 | Un código de tu celular frena casi todos los robos de cuentas | Un ladrón 3D con la contraseña correcta… frente a una segunda puerta | Dos puertas: la contraseña abre la primera; el código del celular cierra la segunda | ≈ Microsoft (2019): la verificación en dos pasos bloquea más del 99.9 % de los ataques automatizados a cuentas |
| 7 | La contraseña más usada del mundo se adivina en 1 segundo | Un teclado 3D tecleando "123456" solo | Una montaña de candados abiertos con "123456" | ≈ Lista anual de NordPass: "123456" sigue en el top. Defensa: frase larga y un gestor de contraseñas |
| 8 | La mayoría de los hackeos empiezan con un clic humano | Una persona a punto de dar clic en un correo urgente | Un buzón 3D, sobres con anzuelo y un cursor gigante | ≈ Verizon DBIR: el "elemento humano" aparece en cerca de 2 de cada 3 brechas. Defensa: desconfiar de la urgencia |
| 9 | Un estudiante tumbó el 10 % de internet sin querer | Un mapa de computadoras de 1988 que se apagan una por una | Una red 3D de computadoras viejas y un gusano de luz que salta entre ellas | ≈ Gusano Morris (1988): unas 6,000 de ~60,000 máquinas. Un error de cálculo lo hizo copiarse sin parar |
| 10 | Tu correo ya se filtró (y puedes comprobarlo) | Tu correo aparece en una pared de datos filtrados | Una pared 3D de cajones que se abren con correos | ≈ Have I Been Pwned: miles de millones de cuentas filtradas. Cierre práctico: revisar tu correo en el sitio y cambiar la contraseña |

## Por qué engancha
- **Toca algo del espectador en el cuadro 0:** su contraseña, su correo, su celular. Es el "anclaje al cuerpo y la pantalla" de la fórmula ganadora.
- **Cada video deja una defensa práctica:** es el remate útil que invita a guardar y compartir.
- **Personas 3D en situaciones reales:** el que recoge la USB, el que contesta la llamada, el que da clic.

## Para producir (de uno en uno)
1. Verificar las cifras "≈" en su fuente original antes de cada guion.
2. Calcular las cifras ✔ (combinaciones de contraseñas).
3. Guion con tabla Tiempo | Bloque | Voz | En pantalla y revisión con el linter de títulos.
4. Revisar pocos cuadros, renderizar y entregar el paquete completo.
