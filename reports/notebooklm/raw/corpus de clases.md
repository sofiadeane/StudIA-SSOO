# PARTE 1: Inventario Organizado por Unidades Temáticas

## Unidad 1: Introducción a los Sistemas Operativos, Arquitectura de Hardware y Kerneles

### Temas, Subtemas y Conceptos Clave

* **Conceptos de Hardware y Abstracción:** Estructura de la CPU, registros del procesador (Program Counter / PC, Stack Pointer / SP, Instruction Register / IR), buses de datos y direcciones, ciclo de instrucción (*Fetch-Decode-Execute*).  
* **Interrupciones y Llamadas al Sistema:** Interrupciones por hardware (dispositivos de E/S, reloj), interrupciones por software / trampas (*traps*), llamadas al sistema (*syscalls*), mecanismo de *polling*.  
* **Modos de Ejecución y Protección:** Modo Usuario (*User Mode* / Ring 3\) vs. Modo Kernel / Privilegiado (*Kernel Mode* / Ring 0). Cambio de modo mediante instrucción de interrupción o syscall.  
* **Arquitecturas de Kernel:**  
* *Kernel Monolítico:* Todos los servicios del SO (planificación, memoria, sistemas de archivos, drivers) se ejecutan dentro del mismo espacio de direcciones en modo kernel.  
* *Microkernel:* Kernel mínimo en modo privilegiado (gestión básica de memoria, IPC y planificación); los demás servicios (drivers, filesystem) se ejecutan como procesos de usuario.  
* *Kernel Híbrido:* Combinación de microkernel con componentes monolíticos por rendimiento.  
* *Exo-kernel:* Asignación directa de recursos físicos a aplicaciones sin abstracción intermedia.

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Modos de ejecución dual (Usuario/Kernel), mecanismo de interrupciones, funciones del SO como administrador de recursos y diferencias estructurales entre Kerneles Monolíticos y Microkerneles.  
* **Superficial / Mencionado:** Exo-kernels y sistemas híbridos (mencionados brevemente como modelos teóricos o de referencia histórica).  
* **Ejemplos y Procedimientos Prácticos:** Diagramado del flujo paso a paso de una *syscall*: ejecución en espacio de usuario \\\\(\\rightarrow\\\\) disparo de interrupción de software \\\\(\\rightarrow\\\\) cambio a modo kernel \\\\(\\rightarrow\\\\) atención en tabla de vectores de interrupción \\\\(\\rightarrow\\\\) retorno a modo usuario Video 008, 00:57:26; Video 014, 00:32:10.

## Unidad 2: Gestión de Procesos y Cambio de Contexto

### Temas, Subtemas y Conceptos Clave

* **Concepto de Proceso:** Programa en ejecución, entidad activa vs. binario pasivo en disco. Estructura de memoria del proceso: Código/Texto, Datos estáticos/globales, Heap (memoria dinámica) y Stack/Pila (variables locales y llamadas).  
* **Bloque de Control de Proceso (PCB \- Process Control Block):** Estructura de datos interna del kernel que almacena PID, estado del proceso, registros de la CPU (PC, SP, registros generales), punteros a memoria, tabla de descriptores de archivos abiertos e información de contabilidad/tiempo de CPU.  
* **Ciclo de Vida y Estados del Proceso:**  
* *Modelo de 5 Estados:* Nuevo (*New*), Listo (*Ready*), Ejecución (*Running*), Bloqueado (*Waiting/Blocked*), Terminado (*Terminated/Exit*).  
* *Modelo de 7 Estados:* Incorporación de los estados Suspendido Listo (*Ready Suspended*) y Suspendido Bloqueado (*Blocked Suspended*) por intercambio (*swapping*) a disco.  
* **Cambio de Contexto (*Context Switch*):** Proceso por el cual la CPU pasa de ejecutar un proceso a otro. Guardado del contexto actual en el PCB \\\\(\\rightarrow\\\\) selección del nuevo proceso por el *scheduler* \\\\(\\rightarrow\\\\) carga del contexto del nuevo PCB. Costo operativo (*overhead*).  
* **Llamadas al Sistema para Control de Procesos:** fork() (duplicación del proceso padre para crear un hijo), exec() (reemplazo de la imagen del proceso por un nuevo ejecutable), exit() (finalización voluntaria) y wait() / waitpid() (sincronización y recolección del estado de salida del hijo).

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Estructura del PCB, diagramas de 5 y 7 estados con todas sus transiciones, mecánica del cambio de contexto y semántica de las llamadas fork() y exec().  
* **Superficial / Mencionado:** Procesos *zombies* y *huérfanos* (mencionados conceptualmente al explicar la omisión de wait() por parte del padre).  
* **Ejemplos y Procedimientos Prácticos:** Análisis de traza de ejecución de código en C utilizando fork() (evaluación del valor de retorno: 0 en el hijo, PID del hijo en el padre, \<0 en caso de error) y construcción del árbol de procesos resultante Video 018, 00:42:15; Video 155, 00:35:10.

## Unidad 3: Hilos (Threads) y Multiprocesamiento

### Temas, Subtemas y Conceptos Clave

* **Concepto de Hilo:** Unidad mínima de ejecución programable dentro de un proceso (proceso ligero / *lightweight process*).  
* **Recursos Compartidos vs. Propios:**  
* *Compartidos dentro del proceso:* Espacio de direcciones (código, datos, heap), archivos abiertos, señales, variables globales.  
* *Propios del hilo:* ID de hilo (TID), conjunto de registros de CPU, Program Counter (PC), Pila (*Stack*) individual y Bloque de Control de Hilo (TCB \- *Thread Control Block*).  
* **Modelos de Implementación de Hilos:**  
* *ULT (User Level Threads / Modelo N:1):* Hilos gestionados íntegramente por una biblioteca en espacio de usuario. El kernel desconoce los hilos.  
* *KLT (Kernel Level Threads / Modelo 1:1):* Cada hilo de usuario es gestionado y planificado directamente por el kernel del SO.  
* *Modelo Híbrido (M:N):* Mapeo de \\\\(M\\\\) hilos de usuario sobre \\\\(N\\\\) hilos de kernel.  
* **Multiprocesamiento y Paralelismo:** Concurrencia (intercalado temporal en 1 solo núcleo) vs. Paralelismo (ejecución física simultánea en múltiples núcleos/CPUs). Multiprocesamiento Simétrico (SMP).

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Comparación entre ULT y KLT (ventajas y desventajas en bloqueo de I/O, cambio de contexto y aprovechamiento de *multicore*), estructura del TCB vs. PCB y modelos de mapeo.  
* **Superficial / Mencionado:** Implementación interna de la librería NPTL (*Native POSIX Thread Library*) en kernels Linux modernos.  
* **Ejemplos y Procedimientos Prácticos:** Matriz comparativa de aislamiento de recursos entre procesos e hilos Video 001, 00:22:15; Video 149, 00:30:00.

## Unidad 4: Planificación de CPU (CPU Scheduling)

### Temas, Subtemas y Conceptos Clave

* **Métricas y Criterios de Evaluación:**  
* *Tiempo de Retorno / Turnaround Time (\\\\(T\_r\\\\)):* Tiempo total transcurrido desde la llegada del proceso hasta su finalización (\\\\(T\_{fin} \- T\_{llegada}\\\\)).  
* *Tiempo de Espera / Waiting Time (\\\\(T\_e\\\\)):* Tiempo total invertido en la cola de listos (\\\\(T\_r \- \\text{Ráfaga CPU}\\\\)).  
* *Tiempo de Respuesta / Response Time (\\\\(T\_{resp}\\\\)):* Tiempo desde la llegada hasta que el proceso es atendido por primera vez.  
* *Throughput / Rendimiento:* Cantidad de procesos completados por unidad de tiempo.  
* *Utilización de CPU:* Porcentaje de tiempo que la CPU permanece ocupada.  
* **Tipos de Planificación:**  
* *No Apropriativa (Non-Preemptive):* El proceso conserva la CPU hasta que finaliza o se bloquea voluntariamente.  
* *Apropriativa (Preemptive):* El kernel puede desalojar al proceso en ejecución (por fin de *quantum*, llegada de un proceso más prioritario, etc.).  
* **Algoritmos de Planificación:**  
* *FCFS / FIFO (First-Come, First-Served):* No apropiativo. Sufre del *Efecto Convoy*.  
* *SJF (Shortest Job First / SPN):* No apropiativo. Óptimo en tiempo de espera promedio. Riesgo de inanición (*starvation*) para procesos largos.  
* *SRTF (Shortest Remaining Time First):* Versión apropiativa de SJF.  
* *Round Robin (RR):* Apropriativo por tiempo (*Quantum*). Sensible al tamaño del quantum: quantum muy grande \\\\(\\rightarrow\\\\) FCFS; quantum muy pequeño \\\\(\\rightarrow\\\\) sobrecosto por cambio de contexto.  
* *Prioridades (Estáticas y Dinámicas):* Apropriativo o No Apropriativo. Inanición corregida mediante *Envejecimiento (Aging)*.  
* *Colas Multinivel (MLQ) y Colas Multinivel con Retroalimentación (MLFQ / Feedback):* Múltiples colas con distintas prioridades y algoritmos. Clasificación dinámica de procesos (CPU-bound vs. I/O-bound).

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Mecánica y resolución completa de FCFS, SJF, SRTF, RR y MLFQ, cálculo exacto de promedios de \\\\(T\_r\\\\) y \\\\(T\_e\\\\).  
* **Superficial / Mencionado:** Estimación matemática de ráfagas futuras mediante promedios exponenciales (\\\\(\\tau\_{n+1} \= \\alpha t\_n \+ (1-\\alpha)\\tau\_n\\\\)).  
* **Ejemplos y Procedimientos Prácticos:** Construcción paso a paso de Diagramas de Gantt para conjuntos de procesos con tiempos de llegada y ráfagas heterogéneos Video 023, 00:35:00; Video 147, 00:50:00; Video 170, 00:20:00.

## Unidad 5: Concurrencia y Sincronización

### Temas, Subtemas y Conceptos Clave

* **Sección Crítica y Condición de Carrera (*Race Condition*):** Región de código donde se accede a recursos compartidos. Ocurrencia de resultados inconsistentes según el orden fortuito de ejecución.  
* **Condiciones de Bernstein:** Condiciones formales para determinar si dos tareas pueden ejecutarse de manera concurrente sin interferencias.  
* **Requisitos para la Solución al Problema de la Sección Crítica:**  
* *Exclusión Mutua:* Solo un proceso a la vez en la sección crítica.  
* *Progreso:* La decisión de entrar a la sección crítica no se puede posponer indefinidamente si no hay nadie en ella.  
* *Espera Limitada (Bounded Waiting):* Existe un límite en la cantidad de veces que otros procesos entran antes que uno que solicitó acceso.  
* **Soluciones por Software y Hardware:**  
* *Software:* Algoritmos de Dekker (5 versiones iterativas hasta la correcta) y Algoritmo de Peterson.  
* *Hardware:* Inhabilitación de interrupciones, instrucciones atómicas de CPU (TestAndSet, Swap).  
* **Primitivas de Sincronización de Alto Nivel:**  
* *Semáforos (Dijkstra):* Variables enteras con operaciones atómicas wait() / P() y signal() / V(). Semáforo Binario (Mutex) vs. Semáforo Contador.  
* *Monitores:* Estructura de sincronización de alto nivel con exclusión mutua implícita y variables de condición.  
* **Problemas Clásicos de Sincronización:**  
* *Productor-Consumidor (Buffer Acotado):* Sincronización mediante semáforos mutex, elementos y huecos.  
* *Lectores-Escritores:* Acceso concurrente de múltiples lectores vs. exclusivo de escritores.  
* *Cena de los Filósofos:* Manejo de recursos compartidos circulares y prevención de bloqueos.

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Funcionamiento interno de semáforos, implementación del algoritmo Productor-Consumidor y Lectores-Escritores en pseudocódigo/C.  
* **Superficial / Mencionado:** Semántica de Monitores de Hoare vs. Mesa (diferencia en cuál hilo se ejecuta inmediatamente tras un signal()).  
* **Ejemplos y Procedimientos Prácticos:** Resolución de ejercicios prácticos de sincronización de procesos coordinados mediante código en C y llamadas POSIX (sem\_wait, sem\_post) Video 152, 00:05:00 \- 00:45:00.

## Unidad 6: Interbloqueo (Deadlock)

### Temas, Subtemas y Conceptos Clave

* **Concepto de Deadlock:** Estado en el que dos o más procesos están bloqueados de forma permanente esperando recursos asignados a otros procesos del mismo grupo.  
* **Las 4 Condiciones Necesarias de Coffman:**  
* *Exclusión Mutua:* Los recursos involucrados no son compartibles.  
* *Retención y Espera (Hold & Wait):* Un proceso retiene recursos mientras espera otros.  
* *No Apropiación (No Preemption):* Los recursos no pueden ser quitados por la fuerza.  
* *Espera Circular:* Existe una cadena cerrada de procesos donde cada uno espera un recurso del siguiente.  
* **Estrategias de Manejo de Deadlock:**  
* *Prevención (Prevention):* Restricción estática en el diseño del sistema que inhabilita al menos una de las 4 condiciones de Coffman.  
* *Evitación (Avoidance):* Evaluación dinámica de cada solicitud. Mantenimiento del sistema en un *Estado Seguro*. Algoritmo del Banquero de Dijkstra (matrices de Asignación, Máximos, Necesidad y vector Disponibles).  
* *Detección y Recuperación:* Inspección del sistema mediante Grafos de Asignación de Recursos (RAG) o matrices de reducción. Métodos de recuperación: abortar procesos o expropiar recursos.  
* *Ignorar (Algoritmo del Avestruz):* Ignorar el problema asumiendo baja frecuencia de ocurrencia.

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Condiciones de Coffman, mecánica completa del Algoritmo del Banquero y análisis de Grafos RAG con recursos uninstancia y multinstancia.  
* **Superficial / Mencionado:** Algoritmo del Avestruz (mencionado como la estrategia adoptada por SO comerciales de propósito general).  
* **Ejemplos y Procedimientos Prácticos:** Resolución numérica completa de matrices del Banquero para determinar si una solicitud de recursos dada ubica al sistema en un estado seguro o inseguro Video 110, 00:00:44; Video 175, 00:00:40 \- 01:10:00.

## Unidad 7: Gestión de Memoria y Memoria Virtual

### Temas, Subtemas y Conceptos Clave

* **Traducción de Direcciones y MMU:** Direcciones Lógicas/Virtuales vs. Fisicas. Enlace de direcciones (*Binding*) en tiempo de compilación, carga y ejecución. Unidad de Gestión de Memoria (MMU).  
* **Esquemas de Asignación Contigua:**  
* *Particiones Fijas / Estáticas:* Fragmentación Interna.  
* *Particiones Variables / Dinámicas:* Fragmentación Externa. Algoritmos de asignación: *First Fit*, *Best Fit*, *Worst Fit*, *Next Fit*. Compacición.  
* **Esquemas de Asignación No Contigua:**  
* *Paginación Simple:* División en Páginas (lógicas) y Marcos/Frames (físicos). Tabla de Páginas (*Page Table*). Traducción: \\\\((p, d) \\rightarrow (f, d)\\\\).  
* *Segmentación Simple:* División en segmentos lógicos. Tabla de Segmentos (Base y Límite).  
* **Memoria Virtual:**  
* *Paginación a Demanda (Demand Paging):* Carga de páginas en RAM solo cuando son accedidas. Bit de Validez/Presencia.  
* *Estructuras Avanzadas:* Tablas de páginas multinivel (jerárquicas) y Tablas invertidas.  
* *TLB (Translation Lookaside Buffer):* Caché de traducción de direcciones. Tasa de aciertos (*Hit ratio*) y Tiempo de Acceso Efectivo (EAT).  
* *Fallo de Página (Page Fault):* Interrupción lanzada cuando se accede a una página no presente en RAM.  
* *Algoritmos de Reemplazo de Páginas:* FIFO, LRU (*Least Recently Used*), Óptimo (OPT), Reloj / Segunda Oportunidad (*Clock*), NRU (*Not Recently Used*).  
* *Anomalía de Belady:* Incremento de fallos de página al aumentar el número de marcos (ocurre en FIFO).  
* *Trasteo (Thrashing) y Working Set Model:* Colapso del sistema por exceso de fallos de página. Frecuencia de Fallos de Página (PFF).

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Paginación simple y a demanda, cálculo bitwise/aritmético de direcciones lógicas a físicas, TLB, gestión de fallos de página y algoritmos de reemplazo (FIFO, LRU, Reloj).  
* **Superficial / Mencionado:** Tablas de páginas invertidas (mencionadas conceptualmente sin desarrollo de ejercicios prácticos).  
* **Ejemplos y Procedimientos Prácticos:** Traducción numérica de direcciones de memoria en hexadecimal/decimal y simulación paso a paso de reemplazo de páginas en cadenas de referencia Video 177, 00:00:40; Video 178, 00:00:30 \- 00:50:00.

## Unidad 8: Sistemas de Archivos (Filesystem)

### Temas, Subtemas y Conceptos Clave

* **Conceptos Fundamentales:** Archivo (abstracción de almacenamiento), atributos, métodos de acceso y estructuras de directorios.  
* **Métodos de Asignación de Espacio en Disco:**  
* *Asignación Contigua:* Bloques consecutivos en disco. Fragmentación externa.  
* *Asignación Enlazada:* Punteros de bloque a bloque. Variante FAT (*File Allocation Table*): Tabla centralizada de punteros en memoria.  
* *Asignación Indexada / Inodos Unix:* Bloque de índice con punteros directos (12 habituales), indirecto simple, indirecto doble e indirecto triple.  
* **Estructura Interna del Filesystem:**  
* Superbloque, Bitmap de Bloques, Bitmap de Inodos, Tabla de Inodos, Bloques de Datos.  
* Directorios como archivos especiales que mapean Nombre de Archivo \\\\(\\rightarrow\\\\) Número de Inodo (o Primer Bloque en FAT).  
* **Consistencia y Journaling:**  
* *Journaling:* Registro de transacciones para garantizar la consistencia en fallos de alimentación. Modos: *Journal* (datos y metadatos), *Ordered* (metadatos ordenados) y *Writeback*.  
* **Virtual File System (VFS):** Capa de abstracción que unifica el acceso a múltiples sistemas de archivos.

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Estructura completa del Inodo Unix/Linux, cálculo del tamaño máximo teórico de archivo, arquitectura de la FAT y componentes del Superbloque.  
* **Superficial / Mencionado:** Protocolos de archivos distribuidos/red (NFS, SMB) al explicar el alcance del VFS.  
* **Ejemplos y Procedimientos Prácticos:** Cálculos numéricos de cantidad de bloques de datos e indirectos requeridos para almacenar archivos de determinado tamaño (ej. 5 MB) según el tamaño de bloque e inodo Video 028, 00:15:00; Video 179, 00:00:40 \- 00:50:00.

## Unidad 9: Entrada/Salida (E/S) y Almacenamiento Secundario

### Temas, Subtemas y Conceptos Clave

* **Arquitectura de E/S:** Dispositivos físicos, Controladores de Dispositivos (*Device Controllers*), Registros de Control, Estado y Datos.  
* **Métodos de Transferencia de Datos:**  
* *E/S Programada / Polling:* Consulta continua del estado del controlador por la CPU.  
* *E/S por Interrupciones:* Notificación asíncrona del dispositivo a la CPU.  
* *DMA (Direct Memory Access):* Transferencia directa de bloques de datos entre dispositivo y memoria RAM sin intervención continua de la CPU.  
* **Capas del Software de E/S:** Manejadores de Interrupciones, Drivers de Dispositivos, Software de E/S independiente del dispositivo y Software en Espacio de Usuario.  
* **Geometría y Tiempos de Disco Rígido (HDD):** Platos, Pistas, Cilindros, Sectores. Tiempo de Búsqueda (*Seek Time*), Latencia Rotacional y Tiempo de Transferencia.  
* **Algoritmos de Planificación de Disco:** FCFS, SSTF (*Shortest Seek Time First*), SCAN (Algoritmo del Ascensor), C-SCAN (SCAN Circular), LOOK y C-LOOK.

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Mecanismos de DMA vs. Polling vs. Interrupciones y trazado de recorridos del cabezal en algoritmos de planificación de disco (SSTF, SCAN, LOOK, C-LOOK).  
* **Superficial / Mencionado:** Configuración de arreglos de discos redundantes RAID (RAID 0, 1, 5).  
* **Ejemplos y Procedimientos Prácticos:** Ejercicios numéricos de conteo de cilindros recorridos por el cabezal para secuencias de peticiones de disco Video 030, 00:55:00 \- 01:15:00.

## Unidad 10: Sistemas de Tiempo Real (RTOS)

### Temas, Subtemas y Conceptos Clave

* **Definición y Clasificación:** Sistemas donde la corrección depende de la validez temporal del resultado.  
* *Hard Real-Time (Tiempo Real Estricto):* El incumplimiento del *deadline* (fecha límite) genera un fallo catastrófico.  
* *Soft Real-Time (Tiempo Real Flexible):* El incumplimiento degrada la calidad pero el resultado sigue siendo útil.  
* **Parámetros Temporales:** Período (\\\\(T\\\\)), Tiempo de Ejecución (\\\\(C\\\\)) y Deadline (\\\\(D\\\\)).  
* **Algoritmos de Planificación RTOS:**  
* *RMS (Rate Monotonic Scheduling):* Prioridades estáticas apropiativas basadas en la frecuencia/período (menor período \\\\(\\rightarrow\\\\) mayor prioridad). Test de utilizabilidad de Liu & Layland.  
* *EDF (Earliest Deadline First):* Prioridades dinámicas apropiativas basadas en la proximidad del deadline (menor tiempo restante hasta el deadline \\\\(\\rightarrow\\\\) mayor prioridad). Soporta hasta el 100% de utilización.

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Clasificación Hard/Soft, asignación de prioridades en RMS y EDF y criterio de utilizabilidad.  
* **Superficial / Mencionado:** Inversión de Prioridades y Protocolo de Herencia de Prioridad (*Priority Inheritance Protocol*) Video 154, 00:42:10.  
* **Ejemplos y Procedimientos Prácticos:** Construcción de cronogramas de ejecución temporales para tareas periódicas concurrentes bajo RMS y EDF Video 153, 00:20:00; Video 154, 00:25:00.

## Unidad 11: Repasos Integradores, Prácticas de Parciales y Trabajo Práctico (TP)

### Temas, Subtemas y Conceptos Clave

* **Resolución Integradora de Exámenes:** Prácticas guiadas de parciales que integran Memoria, Planificación, Deadlock, Filesystem y Concurrencia.  
* **Desarrollo del Trabajo Práctico Cátedra (TP):**  
* *Arquitectura Distribuida:* Interconexión de módulos (Kernel, CPU, Memoria, FileSystem).  
* *Programación en C y Posix:* Uso de la librería so-commons-library, Sockets TCP/IP POSIX, serialización/deserialización de estructuras, hilos POSIX (pthread\_create), mutex (pthread\_mutex\_t) y semáforos (sem\_t).  
* *Buenas Prácticas:* Manejo de archivos de configuración (.config), logs y control de punteros/memoria dinámica (malloc/free).

### Nivel de Profundidad de la Explicación

* **En Profundidad:** Estructuración de conexiones por Sockets, manejo de concurrencia en C y resolución modelo de consignas de 1er y 2do Parcial.  
* **Superficial / Mencionado:** Uso de herramientas de detección de fugas de memoria (Valgrind) y configuración avanzada de Makefiles Video 172, 00:18:00.  
* **Ejemplos y Procedimientos Prácticos:** Resolución paso a paso de consignas de parciales integradores Video 186, 00:02:00; Video 187, 00:05:00; Video 188, 00:01:00.

# PARTE 2: Análisis Comparativo entre Clases, Comisiones y Turnos

### 1\. Explicaciones Equivalentes y Reutilizaciones

* **Teoría de Procesos, Planificación y Deadlock:** Las definiciones formales del **PCB**, los **diagramas de 5 y 7 estados**, las **4 condiciones de Coffman** y la lógica básica de los algoritmos **FCFS, SJF, Round Robin y Banquero** mantienen una estructura conceptual e idéntica en todas las comisiones (*Martes Noche*, *Jueves Noche* y *K3572/73/74*). Los docentes emplean la misma terminología teórica de referencia Video 005, 017, 023, 071, 114, 118, 147\.

### 2\. Explicaciones Complementarias

* **Hilos y Arquitecturas de Kernels (Martes Noche vs. Jueves Noche):**  
* En la clase del *Martes Noche* Video 001, Video 150, el docente profundiza en el nivel de implementación de los hilos ULT vs. KLT a nivel de registros de CPU, cambiando el contexto en espacio de usuario mediante manipulación de la pila sin realizar llamadas al sistema.  
* En la clase del *Jueves Noche* Video 149, Video 173, el enfoque es complementario y orientado a diagramas de bloques funcionales, detallando las ventajas relativas de los modelos 1:1 y N:1 ante operaciones de I/O bloqueantes.  
* **Cálculo de Inodos en Filesystem (Teoría vs. Práctica K3572/73/74):**  
* Las clases teóricas de Filesystem Video 035, Video 082, Video 120 explican la estructura del inodo de forma conceptual (punteros directos e indirectos).  
* Las clases de práctica de la comisión *K3572/73/74* Video 179, Video 180 complementan esto desarrollando el algoritmo matemático paso a paso para calcular cuántos bloques de datos e indirectos requiere un archivo de 5 MB con bloques de 1 KB y punteros de 4 bytes.

### 3\. Ejemplos y Aclaraciones Exclusivas

* **Aclaración Exclusiva sobre el Algoritmo LOOK (E/S):**  
* En la *Clase 14 de E/S* Video 030 — Clase 14 \- E/S \- Teoría/Práctica, Timestamp: 01:14:36, se brinda una aclaración puntual sobre el comportamiento de LOOK: *"LOOK no avanza obligatoriamente hasta el extremo físico del disco como SCAN; si no hay más solicitudes pendientes en la dirección actual, invierte su sentido de recorrido inmediatamente"*.  
* **Aclaración Exclusiva sobre Fin de Quantum Coincidente (Planificación):**  
* En la clase del *Martes Noche* Video 148 — Clase Planificación (parte 2\) y Hilos (martes noche), Turno: martes noche, Timestamp: 00:45:10, se aclara explícitamente que si la ráfaga de CPU de un proceso finaliza en el mismo instante exacto en que vence el quantum de Round Robin, el proceso pasa al estado Bloqueado o Terminado sin ingresar a la cola de listos por desalojo.  
* **Tips Exclusivos de Arquitectura del TP:**  
* En el *Video 172 — Consejos para organizar el proyecto para el TP y otros tips, Timestamp: 00:00:00 \- 00:35:00*, se detallan pautas de diseño exclusivas para el trabajo práctico (uso de estructuras compartidas, lectura de archivos .config y prevención de *deadlocks* en hilos de servidor mediante mutex).

### 4\. Diferencias de Procedimiento, Enfoques o Criterios

* **Criterios de Desempate en Diagramas de Gantt (Planificación):**  
* En algunas grabaciones generales Video 023, Timestamp: 00:40:00, ante un empate de tiempo de ráfaga o llegada entre dos procesos en SJF/SRTF, se adopta por convención el orden FCFS (orden en que fueron presentados en la tabla).  
* En la clase de repaso práctica del *Martes Noche* Video 165 — Clase de repaso práctica (Martes noche), Turno: martes noche, Timestamp: 01:10:00, se señala que si no se especifica un criterio de desempate en la consigna, el alumno puede optar por el criterio de PID menor, siempre que se deje explícitamente aclarado el supuesto en la resolución.  
* **Inclusión del Tiempo de Cambio de Contexto (\\\\(C\_{switch}\\\\)):**  
* En las clases teóricas de planificación Video 024, Timestamp: 00:20:00, los diagramas de Gantt se grafican asumiendo un tiempo de cambio de contexto nulo (\\\\(C\_{switch} \= 0\\\\)).  
* En las resoluciones prácticas de parciales Video 186 — Resolución (a nivel general) de la práctica del 1er Parcial, Timestamp: 00:15:20, se resuelve incorporando explícitamente un intervalo de tiempo (\\\\(C\_{switch} \= 1\\\\)) entre cada proceso, lo cual desplaza los tiempos de fin, respuesta y espera de todos los procesos subsiguientes.  
* **Exigencia Notacional en el Algoritmo del Banquero (Deadlock):**  
* En las clases teóricas de Deadlock Video 071, Timestamp: 00:50:06, el Algoritmo del Banquero se demuestra aplicando directamente la matriz de Necesidad (\\\\(Need \= Max \- Allocation\\\\)).  
* En las clases de práctica del *Jueves Noche* Video 115 — Clase Deadlock (jueves noche), Turno: jueves noche, Timestamp: 01:21:27, los docentes explicitan que en las entregas de examen es obligatorio escribir las tres matrices completas (Asignación, Máximo y Necesidad) junto con el vector de Disponibles actualizado en cada paso para dar por válida la resolución.

💡 **Siguiente paso sugerido:**  
Si lo deseas, podemos tomar cualquiera de estas 10 unidades temáticas o la sección del TP y desarrollar un cuadro detallado de ejercitación paso a paso o profundizar en las variantes de parcial de alguna comisión en particular.  
