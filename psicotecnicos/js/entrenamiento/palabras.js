// Palabras de los ejercicios de códigos y de orden alfabético.

// Grupos de palabras que empiezan parecido, para que ordenar tenga su miga.
export const FAMILIAS = [
  'abanico abeja abismo abogado abono abrazo abrigo abuelo abuso acabar accidente aceite acero acorde actor acuerdo',
  'balanza balcón ballena balón bambú banco bandeja bandera banquete barato barba barco barrera barrio báscula batalla',
  'cabello cabeza cabina cable cabra cacao cadena cadera caja calabaza calcetín calendario calidad caliente calle calma',
  'camarero cambio camello camino camisa campana campeón canal canción candado cangrejo cansado cantante cantidad capa capitán',
  'coagular codicia código codo coeficiente coherente cohete cojín colador colegio colgar colina collar colmena color columna',
  'comarca combate comedor comercio cometa cómodo compás completo común concierto conducir conejo confianza conocer consejo contar',
  'dado danza dardo dátil debate deber débil década decidir dedo defensa delantal delfín delgado delicado demora',
  'encargo enchufe encina enemigo energía enero enfado enfermo engaño enigma enorme ensalada enseñar entrada entrega envase',
  'fábrica fácil factura falda falso familia famoso farol fatiga favor febrero fecha feliz feria feroz festivo',
  'gabardina gafas gaita galería galleta gallina ganado gancho garaje garganta gasolina gato gaviota gazpacho gemelo general',
  'habitación hablar hacha hada halcón hamaca hambre harina hebilla hechizo helado hélice herencia herida hermano héroe',
  'ladera ladrillo lagarto laguna lámpara lana lancha langosta lanza lápiz largo látigo laurel lavabo lección lechuga',
  'madera madre madrina madrugada maestro magia mago maíz maleta malla mañana mancha mandarina manga manta manzana',
  'pabellón paciente padre página paisaje pájaro palabra palacio paleta palma paloma pantalla pantera pañuelo papel paquete',
  'parada paraguas paraíso parcela pared pareja párrafo parte partido pasajero pasillo paso pastel patata patio pausa',
  'rábano racimo radio raíz rama rana rápido raqueta rascacielos rata ratón raya razón reacción real rebaja',
  'sábado sábana saber sabor sacar saco sagrado sala salario salida salmón salón salsa saltar salud saludo',
  'tabaco tabla tacón talento taller tambor tamaño tapa tapiz tarde tarea tarifa tarjeta tarta taza teatro',
  'traje trampa tranquilo tranvía trapo trasto tratado trébol tregua tren trenza triángulo tribunal trigo triste triunfo',
  'vaca vacío vagón vainilla vajilla valiente valle valor vapor vaquero variable vaso vecino vegetal vela velero',
].map((grupo) => grupo.split(' '));

// Palabras largas de las que se pueden sacar otras con sus mismas letras.
export const CLAVES_Y_PALABRAS = {
  MURCIELAGO: 'CALOR LUGAR AMIGO CIELO MUELA REGALO MAGICO CARGUERO CLIMA GALERIA LEGUA CARAMELO GEMELO COLEGA CARICIA MURAL'.split(' '),
  SECUNDARIO: 'ESCUADRON DISECARON CURIOSEAN CORDURA SINCERA RUIDOSA CUADERNO RADIO DECISION NUDOS SUDOR CADERA CRUDOS DUCADO DOCENA'.split(' '),
  PERSONALIZADO: 'SALIDA LADRONES PIZARRAS SOLDADO PANADERO ESPALDA LIDERES PERSONA ZARPAS PLAZO PRISION SILLA ZAPADOR DOLOR LAPIZ'.split(' '),
  TELEGRAFICO: 'TRAFICO GRAFITO CALOR FRAGIL CIELO LETRA GALERIA CARTEL FACIL GOTERA ARTICO CORAL OFICIAL TIGRE CARRETERA'.split(' '),
  HIPNOTIZAR: 'PATRON PINZA ZARPA TRIO PINTOR PRONTO RITO ZANAHORIA PIRATA RATON PATIO NOTARIO HORA'.split(' '),
  AYUNTAMIENTO: 'MENTA MINUTO AYUNO TUYO NOMINA NIETO MITIN MAYO TIMON TOMATE MANTA AMIANTO EMINENTE'.split(' '),
};
