### 1\. Repetición Literal

Preguntas teóricas (Verdadero/Falso) o ejercicios prácticos que reaparecen palabra por palabra o con cambios imperceptibles de redacción en distintos exámenes finales.

#### A. Afirmación Teórica: *Bitmap de bloques libres en FAT32*

* **Instancias localizadas**:  
* Final 26/05/2022 (finales.pdf, Pág. 4, Ej. Teoría 1.2) 2  
* Final variante s/f (finales.pdf, Pág. 10, Ej. Teoría 1.4) 5  
* Final variante s/f (finales.pdf, Pág. 23, Ej. Teoría 1.3) 6  
* **Consigna**: *"En un filesystem como FAT, agregar un bitmap de bloques libres (solamente en memoria, sin persistir a disco) mejoraría la performance del sistema."* 2, 5, 6  
* **Temas / Subtemas**: Sistemas de Archivos / Estructura FAT32, Gestión de espacio libre.  
* **Habilidades cognitivas / Prerrequisitos**: Evaluar y Justificar / Conocer el funcionamiento de la tabla FAT como mapa enlazado y asignación de clusters.  
* **Procedimiento esperado**: Determinar FALSO o VERDADERO explicando que en FAT la búsqueda de clusters libres requiere recorrer la propia tabla FAT en memoria; agregar un bitmap acelera la búsqueda sin romper la estructura en disco.  
* **Solución en fuente**: No se incluye resolución explícita oficial en las fuentes (se debe responder según la teoría de la cátedra) 2\.

#### B. Afirmación Teórica: *Multiprocesamiento en ULTs y Jacketing*

* **Instancias localizadas**:  
* Final 26/05/2022 (finales.pdf, Pág. 4, Ej. Teoría 1.4) 2  
* Final variante s/f (finales.pdf, Pág. 10, Ej. Teoría 1.2) 5  
* **Consigna**: *"Uno de los grandes problemas de las bibliotecas de ULTs es que no permiten multiprocesamiento. Afortunadamente, esto puede solucionarse si se implementa jacketing."* 2, 5  
* **Temas / Subtemas**: Hilos y Concurrencia / Bibliotecas de Hilos de Usuario (ULT), Jacketing, Multiprocesamiento.  
* **Habilidades cognitivas / Prerrequisitos**: Analizar y Criticar / Diferencia de planificación entre nivel de usuario (ULT) y kernel (KLT).  
* **Procedimiento esperado**: Determinar FALSO. Explicar que el *jacketing* evita el bloqueo del proceso completo ante una syscall bloqueante de un ULT, pero **no** otorga capacidad de ejecución paralela multinúcleo a los ULTs si el kernel solo mapea 1 KLT al proceso.  
* **Solución en fuente**: No provista en el PDF (se infiere de la teoría de la cátedra) 2\.

#### C. Afirmación Teórica: *Algoritmo del Banquero y Reacción ante Deadlock*

* **Instancias localizadas**:  
* Final variante s/f (finales.pdf, Pág. 18, Ej. Teoría 1.2) 7  
* Final variante s/f (finales.pdf, Pág. 23, Ej. Teoría 1.1) 6  
* **Consigna**: *"El algoritmo del banquero permite que el sistema reaccione inmediatamente ante la ocurrencia de Deadlock."* 6, 7  
* **Temas / Subtemas**: Concurrencia e Interbloqueos / Algoritmo del Banquero, Evasión de Deadlocks.  
* **Habilidades cognitivas / Prerrequisitos**: Diferenciar conceptos / Prevención vs. Evasión vs. Detección/Recuperación.  
* **Procedimiento esperado**: Determinar FALSO. Justificar que el Algoritmo del Banquero es una técnica de **evasión** (previene caer en estados inseguros), no de *reacción/detección* post-ocurrencia.  
* **Solución en fuente**: Evaluada mediante criterio Falso directo 7\.

### 2\. Variante de Parámetros

Misma estructura formal y tipo de consigna práctica, pero modificando valores numéricos (tamaños de bloque, bits de dirección, quantums, ráfagas de CPU/IO) o algoritmos específicos solicitados.

#### A. Arquetipo: *Cálculo de Inodos y Copia entre UFS/EXT2 y FAT32*

1. **Instancia 1**: Final variante s/f (finales.pdf, Pág. 11, Ej. Práctico 2\) 8  
2. **Parámetros**: Inodo con 12 directos, 1 ind. simple, 1 ind. doble. Bloque: 2 KiB, Puntero: 4 bytes. Copia de 2 hardlinks de un archivo de 25 KiB a FAT32 con bloques de 2048 bytes 8\.  
3. **Instancia 2**: Final variante s/f (finales.pdf, Pág. 23, Ej. Práctico 1\) 6  
4. **Parámetros**: Identicos a la Instancia 1 en configuración de inodo (12 directos, 1 ind. simple, 1 ind. doble, bloque 2 KiB), evaluando copia de 2 hardlinks de 25 KiB a FAT32 6\.  
5. **Instancia 3**: Final "Constructora SRL" (finales.pdf, Pág. 22, Ej. Práctico 1\) 9  
6. **Parámetros**: Disco 0.5 TiB EXT2, bloque 1024 B, punteros 32 bits, 12 directos, 1 ind. simple, 2 ind. dobles. Archivo de 52 MiB 9\.  
7. **Instancia 4**: Final variante s/f (finales.pdf, Pág. 34, Ej. Práctico 2\) 10  
8. **Parámetros**: Copia de archivo de 16 MiB en EXT2 con 10 directos, 1 ind. simple, 1 ind. doble, puntero 64 bits, bloque 1 KiB 10\.  
9. **Temas / Subtemas**: File Systems / EXT2, UFS, FAT32, Inodos, Asignación de Bloques.  
10. **Habilidades cognitivas**: Aplicar y Calcular / Conversiones de unidades (KiB/MiB/GiB), punteros por bloque de indirección, accesos a disco.  
11. **Procedimiento esperado**:  
12. Calcular capacidad por bloque de indirección: \\\\(\\text{Punteros por bloque} \= \\text{Tamaño bloque} / \\text{Tamaño puntero}\\\\).  
13. Determinar bloques de datos y bloques de punteros necesarios para el tamaño del archivo.  
14. Evaluar accesos a memoria/disco y compatibilidad de límites en FAT32/EXT2.  
15. **Solución en fuente**: En Pág. 22/23 se detallan los pasos de cálculo de capacidad teórica y real 6, 9\.

#### B. Arquetipo: *Diagramas de Gantt con Hilos ULT/KLT, Syscalls de E/S y Jacketing*

* **Instancia 1**: Final variante s/f (finales.pdf, Pág. 11, Ej. Práctico 1\) 8  
* **Parámetros**: Planificador SO: Round Robin (Q=2). Hilos de usuario (ULT): SJF sin desalojo. Traza con P1-u1, P1-u2, P2-u1, P2-u2 8\.  
* **Instancia 2**: Final variante s/f (finales.pdf, Pág. 13, Ej. Práctico 1\) 11  
* **Parámetros**: Planificador SO: Round Robin (Q=3). Proceso A (2 ULTs en SJF sin desalojo), Proceso B (KLTB1, KLTB2) 11\.  
* **Instancia 3**: Final variante s/f (finales.pdf, Pág. 19, Ej. Práctico 1\) 12  
* **Parámetros**: Planificador SO: Virtual Round Robin (Q=3). Hilos de usuario: SJF sin desalojo 12\.  
* **Instancia 4**: Final variante s/f (finales.pdf, Pág. 26, Ej. Práctico 1\) 13  
* **Parámetros**: Planificador SO: Round Robin (Q=2). Hilos: KLTA1, KLTA2, ULTB1, ULTB2 en SJF con desalojo 13\.  
* **Temas / Subtemas**: Planificación de Procesos / Diagramas de Gantt, Multithreading (ULT vs KLT), RR, VRR, SJF, Jacketing.  
* **Habilidades cognitivas**: Aplicar y Simular / Trazado de diagramas temporales, manejo de colas Ready/Blocked a nivel usuario y kernel.  
* **Procedimiento esperado**: Graficar la línea de tiempo de la CPU indicando estados de hilos/procesos, conmutaciones de contexto e impacto de Jacketing en el momento que se dispara una E/S bloqueante.

### 3\. Mismo Arquetipo con Contexto Diferente

Ejercicios con la misma mecánica de resolución técnica o pseudocódigo equivalente, pero vestidos con narrativas, metáforas o temas de actualidad distintos.

#### A. Arquetipo: *Sincronización de Patrones de Impresión Secuencial con Semáforos*

* **Variante "Messi"**: Final variante s/f (finales.pdf, Pág. 9, Ej. Práctico 1\) 14  
* **Contexto**: Tres procesos reproduciendo la frase: *“¿Qué mirás? bobo. Andá pa allá, bobo”* seguido de *“Tranquilo Leo”* 14\.  
* **Variante "Música Queen"**: Final 25/02/2025 (finales.pdf, Pág. 28, Ej. Práctico 1\) 3  
* **Contexto**: Procesos Vocalistas y Bateristas coordinando el tema: *“Tun, tun, We will we will rock you\!”* 3\.  
* **Variante "Macarena"**: Final Resumen.pdf (Pág. 1, Ej. 3\) 1  
* **Contexto**: Hilos A, M, C, R, E, N imprimiendo la palabra *“MACARENA”* 1\.  
* **Variante "Patrón Abstracto PA-PB-PC-PD"**: Final variante s/f (finales.pdf, Pág. 18, Ej. Práctico 2\) 7  
* **Contexto**: Procesos ejecutando la secuencia permanente \\\\(PA, PB, PA, PC, PA, PD, PA, PB \\dots\\\\) 7\.  
* **Temas / Subtemas**: Concurrencia y Sincronización / Semáforos, Exclusión Mutua, Secuenciación Estricta.  
* **Habilidades cognitivas**: Sintetizar y Diseñar / Inicialización de contadores de semáforos, colocación de primitivas wait() y signal().  
* **Procedimiento esperado**: Definir los semáforos necesarios, inicializarlos en 0 o 1 según el turno inicial, y estructurar los bucles while(true) de cada proceso.

#### B. Arquetipo: *Detección de Errores y Carrera en Pseudocódigo Práctico*

* **Variante "Red Social Z"**: Resumen.pdf (Pág. 1, Ej. Práctico) 1  
* **Contexto**: Pseudocódigo con \\\\(N\\\\) Usuarios posteando y 1 Analizador leyendo la cola postsNuevos 1\.  
* **Variante "Manejo de Automóvil \- Chano"**: Final variante s/f (finales.pdf, Pág. 44, Ej. Práctico) 15  
* **Contexto**: Procesos representando las extremidades del conductor (Pie Izquierdo, Pie Derecho, Manos) coordinando pedales y cambios sin generar deadlock 15\.  
* **Variante "Penales del Dibu"**: Final Resumen.pdf (Pág. 2, Ej. 2\) 16  
* **Contexto**: Árbitro, Pateador y Dibu Martínez coordinando la secuencia de un tiro penal 16\.

### 4\. Habilidad Similar pero Problema Distinto

Ejercicios que pertenecen al mismo dominio conceptual y evalúan la misma competencia analítica, pero sobre una estructura o mecanismo del sistema operativo completamente diferente.

#### A. Dominio: *Traducción de Direcciones y Estructuras de Memoria Virtual*

* **Problema A: Paginación Multinivel y Tamaño de Tablas** (finales.pdf, Pág. 39, Ej. Práctico 2\) 17  
* **Habilidad**: Traducir direcciones hexadecimales de 64 bits con segmentación paginada en 2 niveles (18 bits nivel 1, 20 bits nivel 2\) y calcular el peso en bytes de la estructura de tablas 17\.  
* **Problema B: Algoritmo Clock / LRU con Trazas de Referencias y Estado de Marcos** (finales.pdf, Pág. 29, Ej. Práctico 2\) 18  
* **Habilidad**: Evaluar la política de reemplazo local/global en paginación por demanda a partir de una secuencia de referencias numéricas, determinando fallos de página (*page faults*) y escrituras en disco (*dirty bit*) 18\.  
* **Problema C: Segmentación Paginada con TLB y Verificación de Límites** (finales.pdf, Pág. 24, Ej. Práctico 2\) 19  
* **Habilidad**: Traducir direcciones lógicas a físicas mediante tablas de segmentos y páginas en 16 bits, detectando violaciones de segmento (desplazamientos fuera de límite) 19\.

#### B. Dominio: *Análisis Teórico de Interbloqueos (Deadlocks)*

* **Problema A: Verificación de Condiciones de Coffman y Algoritmo del Banquero** (finales.pdf, Pág. 14, Ej. Práctico 1\) 20  
* **Habilidad**: Analizar matrices de asignación/solicitud de recursos \\\\(R1, R2, R3, R4\\\\) y aplicar el criterio de reducción para determinar si el sistema está en estado seguro o en interbloqueo 20\.  
* **Problema B: Detección de Deadlocks en Pseudocódigo con Espera Activa** (finales.pdf, Pág. 2, Ej. 1\) 16  
* **Habilidad**: Trazar el orden de intercalación de instrucciones entre hilos competidores por semáforos inicializados en valores limitados, identificando la secuencia exacta que provoca la espera circular 16\.

### 5\. Ejercicio Integrador

Consignas complejas de examen final que enlazan dos o más módulos temáticos principales (por ejemplo: Planificación \+ Entrada/Salida \+ Memoria Virtual, o Sincronización \+ Locks de Archivos \+ Sistema de Archivos).

#### A. Integrador: *Planificación de CPU (VRR) \+ Inodos UNIX \+ Invocación a Syscalls de E/S*

1. **Instancia**: Final variante s/f (finales.pdf, Pág. 41, Ej. Práctico 1\) 21  
2. **Localización**: finales.pdf, Pág. 41, Ejercicio Práctico 1 21\.  
3. **Consigna**:  
4. *"Se tiene un sistema operativo con planificador RR con Q=2, con un filesystem de tipo Unix. Los procesos A, B y C que llegan en los instantes 0, 4 y 5 respectivamente..."* 21  
5. **Integración Temática**:  
6. **Modulo 1 (Planificación)**: Ejecución en corte por Quantum y cola de listos (Round Robin Q=2).  
7. **Modulo 2 (Sistemas de Archivos)**: Cálculo del tiempo de E/S según los bloques e inodos accedidos en la partición UNIX.  
8. **Habilidades cognitivas / Prerrequisitos**: Sintetizar y Evaluar / Integrar la resolución de accesos a disco por inodo dentro de la traza temporal de ráfagas del planificador.  
9. **Procedimiento esperado**: Resolver en primer lugar el tiempo en unidades de tiempo (ut) que tomará la lectura del archivo consultando su inodo en el FS UNIX, y luego integrar dicho tiempo como ráfaga de E/S en la construcción del Diagrama de Gantt 21\.

#### B. Integrador: *Planificación SJF \+ Locks de Escritura de Archivos (Concurrencia)*

1. **Instancia**: Final variante s/f (finales.pdf, Pág. 40, Ej. Práctico 1\) 22  
2. **Localización**: finales.pdf, Pág. 40, Ejercicio Práctico 1 22\.  
3. **Consigna**:  
4. *"Un SO corre dos procesos P1 y P2. P1 posee 2 KLTs que abren archivos con locks exclusivos de escritura. P2 utiliza una biblioteca ULT en SJF sin desalojo..."* 22  
5. **Integración Temática**:  
6. **Modulo 1 (Hilos y Planificación)**: Coordinación entre KLTs del sistema operativo y ULTs administrados por la biblioteca.  
7. **Modulo 2 (Gestión de Archivos / Sincronización)**: Bloqueo de procesos en estado *Blocked* no solo por ráfaga de E/S, sino por contención de locks de archivos (*file locks*) compartidos.  
8. **Procedimiento esperado**: Construir el Diagrama de Gantt evaluando en cada instante si un hilo puede avanzar en su CPU o si queda en espera por la liberación del *lock* exclusivo del archivo solicitado por otro hilo 22\.

🧠 **Siguiente paso recomendado**: Si lo deseas, podemos tomar cualquiera de los **arquetipos integradores** o una **variante de parámetros** (como el cálculo completo de inodos en EXT2/FAT32) y resolverlo paso a paso utilizando las reglas exactas formuladas por la cátedra.  
