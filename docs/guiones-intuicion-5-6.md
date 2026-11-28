# Serie 3D "Tu intuición pierde": guiones #5 y #6

Misma plantilla que los guiones anteriores:
- Paradoja en la primera frase y giro entre los segundos 11 y 18.
- Un cambio visual cada 4 s o menos.
- Entre 55 y 65 palabras, con cierre en bucle.

Escenas 3D con el kit (`src/kit/three/`); números y gráficas en 2D encima.

---

## 5 · Tus amigos tienen más amigos que tú

**Datos**
- **Paradoja de la amistad** (Scott Feld, 1991, *American Journal of Sociology*, "Why Your Friends Have More Friends Than You Do"). Las personas populares aparecen en muchas listas de amigos, así que pesan de más en el promedio de "los amigos de cada quien".
- **Dato real (Feld, con datos de una escuela de Coleman, 1961):** de 146 alumnas con amistades mutuas, **80 tenían menos amigas que el promedio de sus amigas** y solo 41 tenían más.
- **Simulación aquí ✔:** red de **1,000 personas** donde los nuevos se hacen amigos de preferencia de los populares (como en las redes reales).
  - La mitad tiene 2 o 3 amigos; la persona más popular tiene **119**.
  - En promedio, cada quien tiene **4 amigos**, pero sus amigos tienen **14**.
  - **El 89 % tiene menos amigos que el promedio de sus amigos.**
- El dato de Facebook (Ugander et al., 2011) que suele citarse no lo pude confirmar en la fuente, así que no va en el video.

**Bucle:** el video termina con "…Así que, la próxima vez que sientas que todos son más populares, recuerda:" y arranca con "Tus amigos tienen más amigos que tú."

| Tiempo | Voz (Alex) | En pantalla (3D salvo donde se indica) |
|---|---|---|
| 0:00–0:04 | "Tus amigos tienen más amigos que tú… y a casi todos nos pasa." | **Cuadro 0:** una persona marcada "TÚ" con 3 líneas brillantes hacia sus 3 amigos; sobre cada amigo, un número (8, 21, 13). En 2D: "tú: 3 · ellos: 14 en promedio" |
| 0:04–0:08 | "No es que seas raro. Mira la red completa." | La cámara se aleja de golpe: aparece una red de **1,000 personas** unidas por líneas, que suben del piso con resorte |
| 0:08–0:12 | "Casi todos tienen dos o tres amigos. Unos pocos, muchísimos." | Las personas crecen en altura según sus amigos; unas pocas torres altas destacan. Histograma 2D en miniatura |
| 0:12–0:17 | "Y aquí está el truco: el popular aparece en la lista de ciento diecinueve personas." | **Giro:** un reflector cae sobre la persona más popular y salen **119 líneas** hacia sus amigos, que se encienden en cadena; contador 2D "119" |
| 0:17–0:22 | "Por eso, al promediar a tus amigos, los populares cuentan muchas veces." | Las 119 líneas se agrupan y el promedio 2D sube: 4 → 14 |
| 0:22–0:26 | "En esta red, el ochenta y nueve por ciento tiene menos amigos que sus amigos." | La red se ilumina en azul (89 %) y en gris (11 %); tarjeta 2D "89 %" y la nota "simulación · 1,000 personas" |
| 0:26–0:29 | "Así que, la próxima vez que sientas que todos son más populares, recuerda:" | Vuelve "TÚ" con sus 3 amigos |

**≈ 70 palabras · 27 a 29 s.** Si pasa de 30 s, recorto la frase de los 0:17.

- **Título:** `Tus amigos tienen más amigos que tú` (35 caracteres, linter 94/100; solo pide un número).
- **Miniatura:** "3 VS 14" sobre la persona y sus amigos brillando. Revisada con el linter: no repite palabras del título.
- **#:** `#estadistica #redes #psicologia #cienciadedatos #shorts`
- **Descripción:**
  > ¿Sientes que tus amigos tienen más amigos que tú? Probablemente es cierto, y a casi todos nos pasa: es la paradoja de la amistad (Scott Feld, 1991). Las personas populares aparecen en muchas listas de amigos, así que pesan de más en el promedio.
  > Simulamos una red de 1,000 personas: el 89 % tiene menos amigos que el promedio de sus amigos (4 contra 14). Simulación hecha en Python. Animación 3D.

---

## 6 · 800 extraños adivinaron el peso de un buey

**Datos (verificados en el artículo original)**
- **Francis Galton, "Vox Populi", *Nature*, 7 de marzo de 1907.** En una feria de ganado de Plymouth, Inglaterra (1906), la gente pagaba 6 peniques por una tarjeta para adivinar el peso del buey **en canal** (ya preparado como carne).
  - Se vendieron unas **800** tarjetas y **787** se pudieron leer.
- **El valor de en medio (mediana): 1,207 libras ≈ 547 kg.** El buey pesó **1,198 libras ≈ 543 kg**, así que el error fue de **0.8 %**.
  - Una revisión de 2014 (Wallis, *Statistical Science*) corrige la mediana a 1,208 libras, que sigue siendo un error **menor al 1 %**. Por eso el guion dice "menos del uno por ciento".
- La dispersión de las apuestas individuales en pantalla es **ilustrativa** y va marcada así.

**Bucle:** el video termina con "…Y así fue como" y arranca con "ochocientos extraños adivinaron el peso de un buey."

| Tiempo | Voz (Alex) | En pantalla |
|---|---|---|
| 0:00–0:04 | "Ochocientos extraños adivinaron el peso de un buey… y juntos fallaron por menos del uno por ciento." | **Cuadro 0 (3D):** el buey sobre una báscula en la feria y una fila de personas con tarjetas; en 2D "800 apuestas · error < 1 %" |
| 0:04–0:08 | "Inglaterra, mil novecientos seis. Cada quien anotó un número en una tarjeta." | La cámara recorre la fila; las tarjetas salen volando de las manos hacia una urna (física de proyectil) |
| 0:08–0:12 | "Muchos fallaron por mucho: unos dijeron demasiado; otros, muy poco." | Las tarjetas caen sobre una regla gigante en el piso (400 a 700 kg), muy dispersas; nota 2D "dispersión ilustrativa" |
| 0:12–0:17 | "Francis Galton las ordenó de menor a mayor… y tomó la de en medio." | **Giro:** las tarjetas se acomodan en fila por orden y la del centro sube con un reflector encima |
| 0:17–0:22 | "Quinientos cuarenta y siete kilos. El buey pesó quinientos cuarenta y tres." | La aguja de la báscula 3D oscila con un resorte y se detiene en 543. En 2D: "547 vs 543 · 0.8 %" |
| 0:22–0:26 | "Los errores de unos cancelan los de otros… si cada quien piensa por su cuenta." | Los errores de más (rojo) y de menos (azul) se juntan y se anulan en el centro |
| 0:26–0:28 | "Y así fue como…" | Vuelve el buey sobre la báscula con la fila de gente |

**≈ 70 palabras · 27 a 29 s.** Si pasa de 30 s, recorto la frase de los 0:04.

- **Título:** `800 extraños adivinaron el peso de un buey` (42 caracteres, linter 98/100).
- **Miniatura:** "543 KG" sobre el buey en la báscula. Revisada con el linter: no repite palabras del título.
- **#:** `#estadistica #sabiduriadelasmasas #datos #cienciadedatos #shorts`
- **Descripción:**
  > En 1906, en una feria de Inglaterra, casi 800 personas apostaron cuánto pesaría un buey. Nadie en particular era experto, pero el valor de en medio de todas las apuestas (547 kg) quedó a menos del 1 % del peso real (543 kg). Los errores de unos cancelan los de otros, siempre que cada quien piense por su cuenta.
  > Es la "sabiduría de las masas", publicada por Francis Galton en Nature en 1907 ("Vox Populi"). Animación 3D.

---

**Fuentes**
- #5: Feld (1991), PDF en cs.umd.edu; Wikipedia, "Friendship paradox". Simulación propia.
- #6: Galton (1907), "Vox Populi", *Nature* (reproducción en galton.org y gwern.net); Wallis (2014), "Revisiting Francis Galton's Forecasting Competition", *Statistical Science* (arXiv 1410.3989).
