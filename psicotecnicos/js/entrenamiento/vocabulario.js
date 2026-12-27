// Palabras de los ejercicios verbales. Es una lista cerrada y revisada: si una
// palabra admite dos respuestas o dos formas de escribirse, no puede estar aquí.
// Antes de añadir alguna, comprobar en el diccionario de la RAE la correcta y las falsas.

const porNivel = (textos, montar) => Object.fromEntries(textos.map((texto, i) => [i + 1, texto.trim().split('\n').map((linea) => montar(linea.trim().split(' ')))]));
const conFalsas = ([palabra, correcta, ...falsas]) => ({ palabra, correcta, falsas });

// Palabra, su sinónimo y tres falsas.
export const SINONIMOS = porNivel(
  [
    `veloz rápido lento grande fuerte
    contento alegre triste cansado serio
    comenzar empezar acabar seguir mirar
    terminar acabar empezar llevar repetir
    hermoso bello feo alto caro
    enfadado enojado tranquilo dormido curioso
    vivienda casa calle mueble jardín
    automóvil coche camino motor garaje
    anciano viejo joven enfermo sabio
    alumno estudiante profesor director vecino
    doctor médico enfermo paciente hospital
    regresar volver marchar quedar buscar
    caminar andar nadar saltar parar
    charlar conversar callar escribir leer
    miedo temor valor sueño dolor
    pelea riña amistad juego carrera
    error fallo acierto premio consejo
    delgado flaco gordo bajo calvo
    elegir escoger rechazar perder pedir
    obsequio regalo deuda precio castigo
    lecho cama silla manta armario
    idioma lengua país libro viaje
    alimento comida cuchara plato cocina
    ordenar mandar obedecer esperar vender
    tirar lanzar recoger guardar pintar
    sencillo fácil complicado largo nuevo
    auxilio ayuda peligro aviso viaje
    cólera ira calma pena envidia
    atar amarrar soltar cortar doblar
    trozo pedazo total hueco peso
    bastante suficiente escaso ninguno distinto
    quebrar romper arreglar pintar mover
    ocultar esconder mostrar abrir limpiar
    famoso célebre desconocido rico moderno
    peligro riesgo seguridad refugio rescate
    habitación cuarto edificio pasillo ventana
    sendero camino bosque puente monte
    colegio escuela maestro oficina parque
    amable cortés grosero tímido puntual
    valiente audaz cobarde prudente torpe
    labor trabajo descanso sueldo fiesta
    respuesta contestación pregunta silencio duda
    hurtar robar devolver comprar prestar
    fatigado cansado descansado hambriento curioso
    pared muro techo suelo puerta
    nave barco puerto ancla remo
    orilla borde centro fondo agua
    observar contemplar ignorar tocar imaginar
    aroma olor sabor color ruido
    sanar curar enfermar herir operar
    narrar contar callar copiar borrar
    socorrer ayudar estorbar pagar insistir
    adquirir comprar vender alquilar limpiar`,
    `abundante copioso escaso pesado profundo
    astuto sagaz ingenuo honrado valiente
    perezoso holgazán trabajador enfermo torpe
    efímero pasajero eterno frágil antiguo
    disminuir menguar aumentar igualar repartir
    litigio pleito acuerdo castigo testigo
    tenaz perseverante voluble veloz violento
    arrogante altivo humilde puntual generoso
    enigma misterio solución novela mentira
    diminuto minúsculo enorme ligero redondo
    calumniar difamar elogiar condenar perdonar
    apacible sosegado agitado aburrido sombrío
    vestigio huella futuro objeto disfraz
    prohibir vedar permitir aplazar ordenar
    fidedigno fiable falso claro oficial
    cautela prudencia descuido secreto sospecha
    lamentar deplorar celebrar recordar olvidar
    opulento adinerado pobre tímido sabroso
    exhausto agotado descansado exacto ansioso
    ocioso desocupado atareado divertido antipático
    mendigo pordiosero rico ladrón viajero
    afable cordial huraño culto puntual
    subsanar corregir empeorar retrasar ocultar
    augurio presagio recuerdo castigo consuelo
    hostil adverso favorable extraño lejano
    osadía atrevimiento cobardía torpeza alegría
    sollozar llorar reír gritar dormir
    ingerir tragar expulsar cocinar mezclar
    verídico verdadero falso dudoso reciente
    centinela vigilante prisionero general mensajero
    coincidir concordar discrepar competir separar
    rehusar rechazar aceptar proponer devolver
    júbilo alegría tristeza triunfo orgullo
    lúgubre sombrío luminoso fresco reciente
    mitigar atenuar agravar provocar medir
    tedio aburrimiento diversión odio sueño
    insólito inusual habitual inútil peligroso
    veredicto fallo policía testigo abogado
    anhelar desear temer despreciar conseguir
    cooperar colaborar estorbar competir mandar
    persuadir convencer saludar prohibir insultar
    amparar proteger abandonar acusar medir
    nocivo dañino beneficioso amargo nocturno
    pausa interrupción continuación rapidez regreso
    minucioso meticuloso descuidado lento ruidoso
    aplacar calmar irritar aplastar derrotar
    cesar parar continuar caer volver
    carencia escasez abundancia ahorro tamaño
    fingir simular reconocer bromear confesar`,
    `locuaz hablador callado alocado lúcido
    taciturno callado hablador nocturno furioso
    soslayar eludir afrontar subrayar explicar
    ineludible inevitable evitable increíble ilegible
    conciso breve extenso confuso severo
    prolijo extenso breve secreto fértil
    ecuánime imparcial parcial inquieto anónimo
    indolente perezoso diligente doloroso insolente
    exiguo escaso abundante antiguo exigente
    inicuo injusto justo inofensivo inútil
    execrar aborrecer admirar ejecutar excavar
    mordaz cáustico halagador hambriento moribundo
    pusilánime cobarde valiente generoso pesimista
    pertinaz obstinado dócil oportuno pertinente
    vehemente apasionado indiferente evidente lejano
    lisonja adulación insulto lisura promesa
    ardid treta verdad quemadura nobleza
    apremiar urgir premiar tolerar exprimir
    fehaciente fidedigno dudoso eficiente feroz
    diáfano transparente opaco diabólico lejano
    vetusto antiguo moderno robusto elegante
    acicate estímulo freno adorno acierto
    desdén desprecio aprecio desafío destino
    encomio alabanza crítica encargo economía
    inerme desarmado armado inmóvil enorme
    sempiterno eterno fugaz semanal temprano
    lacónico escueto prolijo llorón lejano
    aquiescencia consentimiento negativa ciencia esencia
    dirimir resolver complicar redimir despedir
    menoscabar disminuir aumentar excavar comprobar
    candidez ingenuidad malicia candidatura calor
    ufano orgulloso avergonzado urbano humano
    incólume ileso herido incómodo incoloro
    exonerar eximir obligar acusar examinar
    reticente reservado hablador reciente repetido
    superfluo innecesario imprescindible superior profundo
    perspicaz sagaz torpe permanente perpetuo
    incipiente naciente acabado insípido incapaz
    urdir maquinar deshacer hundir unir
    altruismo generosidad egoísmo altura orgullo
    estupor asombro indiferencia estupidez enfado
    nimio insignificante importante nítido mimado
    ubicuo omnipresente ausente único ubicado
    derogar abolir promulgar abonar doblar
    idóneo adecuado inadecuado idéntico ajeno
    alborozo regocijo pena alborada albergue
    avezado experimentado novato avergonzado averiado
    zafio tosco refinado zurdo fiel
    pueril infantil maduro puro leve
    somero superficial profundo sombrío sonoro`,
  ],
  conFalsas,
);

// Palabra, su contraria y tres falsas. Una de ellas suele significar lo mismo.
export const ANTONIMOS = porNivel(
  [
    `alto bajo grande largo fuerte
    subir bajar trepar saltar empujar
    entrar salir pasar llamar mirar
    abrir cerrar tirar romper mirar
    limpio sucio blanco nuevo seco
    encender apagar quemar brillar soplar
    rico pobre dulce famoso feliz
    ancho estrecho largo gordo plano
    duro blando fuerte pesado áspero
    lleno vacío repleto hondo pesado
    ganar perder luchar jugar correr
    amigo enemigo vecino hermano compañero
    antes después ayer pronto siempre
    dentro fuera encima cerca junto
    encima debajo delante detrás lejos
    mojado seco húmedo frío limpio
    joven viejo niño alto nuevo
    cobarde valiente miedoso tranquilo débil
    fácil difícil sencillo rápido posible
    verdad mentira razón duda historia
    comprar vender pagar gastar elegir
    construir destruir levantar pintar ordenar
    recordar olvidar pensar contar repetir
    llorar reír gritar sufrir cantar
    dulce amargo azucarado blando suave
    claro oscuro luminoso blanco limpio
    amor odio cariño amistad deseo
    guerra paz batalla ejército victoria
    éxito fracaso triunfo premio intento
    sano enfermo fuerte alegre joven
    barato caro rebajado pequeño viejo
    rápido lento veloz ligero fuerte
    ruido silencio sonido golpe música
    permitir prohibir dejar pedir aceptar
    acertar fallar adivinar intentar contestar
    meter sacar guardar llenar empujar
    llegada salida entrada camino viaje
    norte sur este polo viento
    atacar defender golpear vencer correr
    juntar separar unir pegar sumar
    grueso delgado gordo ancho pesado
    peor mejor menor malo último
    frío calor hielo nieve viento
    aparecer desaparecer mostrar llegar brotar
    aprobar suspender estudiar examinar aceptar
    generoso tacaño amable rico simpático`,
    `escaso abundante pobre breve caro
    aumentar disminuir crecer cambiar igualar
    ascender descender trepar empujar caminar
    humilde soberbio modesto pobre amable
    culpable inocente acusado cómplice peligroso
    exterior interior superficial lejano superior
    anterior posterior previo inferior interior
    superior inferior mejor interior exterior
    optimista pesimista confiado realista feliz
    avanzar retroceder progresar girar alcanzar
    profundo superficial hondo oscuro grave
    voluntario obligatorio libre gratuito solidario
    sencillez complejidad claridad humildad rapidez
    flexible rígido elástico blando amplio
    aceptar rechazar admitir pedir buscar
    máximo mínimo total superior exacto
    verdadero falso real evidente raro
    elogiar criticar alabar premiar imitar
    público privado común popular abierto
    temporal permanente breve pasado futuro
    unión separación alianza acuerdo suma
    prudente imprudente cauto sabio lento
    amplio reducido extenso alto plano
    valentía cobardía coraje fuerza honor
    orden caos norma fila mandato
    tranquilo nervioso sereno callado lento
    contratar despedir emplear pagar ascender
    victoria derrota triunfo batalla empate
    oscuridad luz sombra noche miedo
    absolver condenar perdonar juzgar defender
    áspero suave rugoso amargo duro
    habitual inusual frecuente antiguo diario
    artificial natural falso moderno eléctrico
    reciente antiguo nuevo próximo actual
    útil inservible práctico caro sencillo
    ganancia pérdida beneficio sueldo inversión
    acelerar frenar correr conducir adelantar
    ingenuo astuto inocente simpático tímido
    ignorancia sabiduría torpeza olvido estupidez
    presente ausente actual cercano puntual
    charlatán callado hablador simpático gritón
    diligente perezoso rápido amable atento
    alabanza crítica elogio premio saludo
    nativo extranjero natural ciudadano campesino
    estéril fértil árido limpio débil
    introvertido extrovertido tímido reservado inteligente
    singular plural único raro general
    vertical horizontal recto diagonal inclinado
    transparente opaco claro limpio frágil
    cóncavo convexo hueco curvo hondo
    adelantar retrasar avanzar pasar correr`,
    `efímero duradero breve frágil ligero
    prolijo conciso extenso detallado confuso
    diáfano opaco claro ligero limpio
    locuaz taciturno charlatán elocuente alegre
    magnánimo mezquino generoso enorme valeroso
    altruismo egoísmo generosidad caridad orgullo
    ensalzar denigrar alabar levantar festejar
    inocuo dañino inofensivo vacío insípido
    sedentario nómada inmóvil tranquilo perezoso
    bisoño veterano novato joven torpe
    ameno aburrido entretenido agradable extraño
    insulso sabroso soso frío ligero
    homogéneo heterogéneo uniforme igual compacto
    tácito explícito callado secreto táctil
    opulencia miseria riqueza abundancia fuerza
    innato adquirido natural hereditario reciente
    discordia concordia pelea envidia tristeza
    vituperar elogiar insultar gritar condenar
    exhaustivo incompleto minucioso cansado profundo
    lucidez confusión claridad brillo inteligencia
    osado timorato atrevido valiente violento
    mesura exceso moderación medida calma
    acatar desobedecer cumplir aceptar atacar
    anverso reverso cara moneda borde
    cenit nadir cumbre horizonte sol
    apogeo decadencia esplendor cumbre apoyo
    pretérito futuro pasado antiguo perfecto
    diestro zurdo hábil astuto fuerte
    oriental occidental asiático central polar
    díscolo dócil rebelde travieso distraído
    exculpar inculpar perdonar explicar disculpar
    superávit déficit beneficio ahorro exceso
    pleamar bajamar marea oleaje corriente
    veraz mentiroso sincero rápido real
    incrementar mermar aumentar acumular mejorar
    desdeñar apreciar despreciar insultar olvidar
    lacónico extenso breve seco triste
    liviano pesado ligero suave pequeño
    perecedero eterno caduco frágil débil
    indigencia riqueza pobreza hambre enfermedad
    impío piadoso cruel ateo malvado
    terso arrugado liso brillante suave
    abstemio bebedor sobrio austero sano
    detractor defensor enemigo crítico tractor
    óptimo pésimo excelente mejor máximo
    benévolo malévolo bondadoso anciano ligero
    vigilia sueño desvelo guardia noche
    epílogo prólogo final capítulo índice
    filántropo misántropo benefactor humanista filósofo
    hostilidad cordialidad enemistad guerra odio
    atenuar intensificar suavizar calmar reducir
    endeble robusto débil delgado flojo
    sosiego agitación calma descanso silencio
    altivez humildad orgullo altura nobleza
    fortuito previsto casual raro fuerte`,
  ],
  conFalsas,
);

// Cómo se escribe y una falta frecuente.
export const ORTOGRAFIA = porNivel(
  [
    `cabeza cabesa
    vivir bivir
    hormiga ormiga
    gigante jigante
    jirafa girafa
    caballo cavallo
    nube nuve
    verde berde
    árbol árvol
    lápiz lápis
    guitarra gitarra
    hospital ospital
    viernes biernes
    ventana bentana
    hermano ermano
    ahora aora
    zapato sapato
    queso keso
    escoba escova
    bicicleta vicicleta
    naranja naranga
    jueves gueves
    trabajo travajo
    verano berano
    invierno imvierno
    campo canpo
    tiempo tienpo
    sombrero sonbrero
    barrer varrer
    cocina cosina
    dibujo divujo
    noviembre novienbre
    favor fabor
    nieve niebe
    nueve nuebe
    amarillo amariyo
    lluvia yuvia
    llave yave
    botella boteya
    cuchillo cuchiyo
    genial jenial
    pingüino pinguino
    cigüeña cigueña
    hambre ambre
    hombro ombro
    aguja aguga
    dulce dulze
    veces vezes
    teléfono telefono
    camión camion`,
    `absorber absorver
    ahorrar aorrar
    alhaja alaja
    almohada almoada
    bahía baía
    burbuja burbuga
    proteger protejer
    corregir correjir
    escoger escojer
    exigir exijir
    dirigir dirijir
    tejer teger
    crujir crugir
    extranjero estranjero
    extraño estraño
    exprimir esprimir
    excelente exelente
    excepción exepción
    escena excena
    espléndido expléndido
    espontáneo expontáneo
    estrategia extrategia
    hervir herbir
    hélice élice
    herencia erencia
    inhalar inalar
    nervioso nerbioso
    observar obserbar
    prohibir proibir
    prever preveer
    vehículo veículo
    vergüenza verguenza
    voluntad boluntad
    vacuna bacuna
    víbora vívora
    salvaje salbaje
    gobierno govierno
    evidente ebidente
    conversación conbersación
    agujero agugero
    mensajero mensagero
    conserje conserge
    paisaje paisage
    equipaje equipage
    cirugía cirujía
    lección leción
    dirección direción
    traducción tradución
    piscina picina
    zanahoria sanahoria`,
    `exuberante exhuberante
    exhausto exausto
    exhibir exibir
    exhortar exortar
    inherente inerente
    desahucio desaucio
    ahínco aínco
    contracción contración
    discreción discrección
    aflicción aflición
    concreción concrección
    objeción objección
    innovar inovar
    connotación conotación
    inexorable inexhorable
    hegemonía egemonía
    vorágine vorájine
    bisturí visturí
    ávido ábido
    bóveda bóbeda
    convalecencia convalescencia
    susceptible suceptible
    disciplina diciplina
    adolescencia adolecencia
    obsceno obseno
    ascensor acensor
    fascículo facículo
    enhebrar enebrar
    adherir aderir
    cohibir coibir
    rehén reén
    zaherir zaerir
    ahuyentar auyentar
    absorción absorsión
    malversación malbersación
    advertencia adbertencia
    sobrevivir sobrebivir
    polvareda polbareda
    clarividente claribidente
    efervescencia efervecencia
    irascible irrascible
    reivindicar reinvindicar
    interceptar interseptar
    hojalata ojalata
    antigüedad antiguedad
    bilingüe bilingue
    lingüística linguística
    ambigüedad ambiguedad
    cónyuge cónyugue`,
  ],
  ([bien, mal]) => ({ bien, mal }),
);
