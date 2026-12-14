# Rendimientos decrecientes de las estadísticas secundarias

Los límites de índice de golpe y pericia se eliminaron en Warlords of Draenor, con el parche 6.0.2, según las [notas del parche de Blizzard](https://worldofwarcraft.blizzard.com/es-es/news/16279304). El juego ya no tiene esos límites. Las estadísticas secundarias usan rendimientos decrecientes (DR): cuanto más índice de una estadística obtienes del equipo, menos aporta cada punto adicional.

Los DR se calculan a partir de los porcentajes que otorga el índice del equipo. Los valores base, los talentos y los beneficios no cuentan para estos umbrales. La penalización solo se aplica al índice que entra en el siguiente tramo; los porcentajes ya obtenidos no se reducen.

| Porcentaje de la estadística obtenido del índice | Penalización al índice en este tramo |
| --- | ---: |
| 0–30% | Ninguna |
| 30–39% | 10% |
| 39–47% | 20% |
| 47–54% | 30% |
| 54–66% | 40% |
| 66–126% | 50% |

Por ejemplo, tu equipo te da un 35% de Golpe crítico. Los primeros 30% no tienen penalización. De los siguientes 5%, solo cuentan 4,5%, así que el índice aporta un 34,5% de Golpe crítico. La estadística deja de aumentar al superar el 126% obtenido del índice del equipo.

No considero que los primeros tramos de DR sean motivo para cambiar de equipo de inmediato. Si una estadística funciona bien con tu configuración, una pequeña penalización no la vuelve inútil.

# Estadísticas principales y secundarias

La Fuerza, la Agilidad y el Intelecto aumentan el daño o la sanación de las facultades de tu especialización. Cuál necesita tu personaje depende de la especialización. Las estadísticas secundarias afectan a distintos aspectos del juego: Golpe crítico puede aumentar el daño o la sanación, la Celeridad acelera tus acciones, la Maestría potencia las mecánicas de tu especialización y la Versatilidad aumenta el daño que infliges y reduce el que recibes.

La estadística principal suele ser importante, pero eso no significa que cualquier objeto con más nivel de objeto sea automáticamente mejor. Si un objeto nuevo solo tiene 1–3 niveles más y sus estadísticas secundarias encajan peor con tu especialización, compara las opciones con una simulación. La diferencia puede ser de solo un 0,1–0,3%, o quizá el objeto nuevo siga siendo mejor.

Comparé a tres magos Arcanos de la clasificación de un jefe. Su DPS era parecido, aunque la distribución de sus estadísticas secundarias era distinta.

| Mago | Golpe crítico | Celeridad | Maestría | Versatilidad |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 762 | 701 | 1076 | 0 |
| 2 | 613 | 788 | 991 | 150 |
| 3 | 1009 | 443 | 1067 | 0 |

La suma de sus índices secundarios es casi la misma, aunque la distribución cambia bastante. Su DPS también es parecido. Es fácil atribuir un resultado bajo a la falta de Golpe crítico, Celeridad o Maestría. Pero estos ejemplos muestran que los jugadores pueden hacer un daño similar con distintas distribuciones de estadísticas.

# Mejores objetos por casilla (BiS)

BiS, o *best in slot*, significa el mejor objeto para cada casilla de una configuración concreta. Una lista BiS de una guía presupone que puedes conseguir todos los objetos indicados. En la práctica, tienes que completar tu equipo con lo que te haya salido.

En The War Within (TWW), un collar y un anillo de banda formaban parte del BiS de un Cazador Forestal oscuro. Sin el anillo, el collar perdía valor: juntos proporcionaban la combinación deseada de estadísticas secundarias.

Por lo que he visto, incluso los jugadores de las mejores clasificaciones llevan equipos distintos. Algunos usan el collar y los dos anillos de una lista BiS; otros juegan con lo que les ha caído. Aun así, completan piedras angulares altas y bandas míticas. Compara el conjunto entero en vez de perseguir cada objeto de una lista. Podrías pasarte toda la temporada buscando una pieza mientras ya tienes otras mejoras en las bolsas.

# SimulationCraft y Raidbots

SimulationCraft es un programa que simula un tipo de combate especificado siguiendo sus instrucciones y muestra el resultado en DPS.

Raidbots es un sitio web que ejecuta SimulationCraft en la nube con los datos que introduces y te devuelve el resultado.

No confundas Raidbots con SimulationCraft: Raidbots no es el simulador en sí.

Puedes descargar aquí la versión de SimulationCraft para la versión 11.2.5: http://downloads.simulationcraft.org/nightly/simc-1205.01.ac79c0f-win64.7z

También necesitas el addon SimulationCraft dentro del juego. Exporta una cadena con tu equipo que puedes pegar en el programa o en Raidbots.

Para preparar los datos de tu personaje, instala el addon SimulationCraft en el juego y escribe `/simc`. El addon generará una cadena con tu equipo y tus talentos. Puedes pegarla en SimC o Raidbots.

# Addon Pawn

No recomiendo elegir equipo basándote únicamente en Pawn. El addon compara los objetos según los pesos de estadísticas configurados. Si esos pesos están desactualizados o corresponden a otra configuración, la recomendación podría no servirle a tu personaje. Para comparar objetos concretos, ejecuta una simulación.
