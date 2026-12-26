// Problemas de cálculo. Los datos se eligen para que la cuenta salga exacta y la
// explicación son los pasos de esa misma cuenta.

import { conOpciones, elegir, entero, insistir, muestra, numerosFalsos } from './azar.js';

const euros = (n) => `${n.toLocaleString('es-ES', { useGrouping: 'always' })} €`;
const lista = (cosas) => `${cosas.slice(0, -1).join(', ')} y ${cosas.at(-1)}`;

const mcd = (a, b) => (b ? mcd(b, a % b) : a);

// Cada problema devuelve { enunciado, respuesta, explicacion, tipicos, formato, paso }.
const PROBLEMAS = {
  1: [
    function minutos() {
      const [semanas, dias] = [entero(1, 3), entero(1, 6)];
      const total = semanas * 7 + dias;
      const respuesta = total * 24 * 60;
      return {
        enunciado: `¿Cuántos minutos hay en ${semanas} ${semanas > 1 ? 'semanas' : 'semana'} y ${dias} ${dias > 1 ? 'días' : 'día'}?`,
        respuesta,
        explicacion: `Son ${total} días. ${total} × 24 × 60 = ${respuesta}.`,
        tipicos: [total * 24 * 6, (total - 1) * 1440, respuesta + 1000, respuesta - 600],
        paso: 1440,
      };
    },
    function reparteEdades() {
      const base = entero(2, 6);
      const edades = [base, base * 2, base * 3];
      const porAnio = entero(3, 20) * 50;
      const total = porAnio * base * 6;
      const cual = entero(0, 2);
      const respuesta = porAnio * edades[cual];
      return {
        enunciado: `Se reparten ${euros(total)} entre tres hermanos de ${lista(edades)} años, de forma proporcional a su edad. ¿Cuánto recibe el de ${edades[cual]} años?`,
        respuesta,
        explicacion: `Las edades suman ${base * 6}: ${euros(total)} ÷ ${base * 6} = ${euros(porAnio)} por año. ${edades[cual]} × ${porAnio} = ${respuesta} €.`,
        tipicos: [total / 3, ...edades.map((e) => e * porAnio)],
        formato: euros,
        paso: porAnio,
      };
    },
    function cajas() {
      const [parte, veces] = [entero(12, 60), entero(2, 5)];
      const total = parte * (veces + 1);
      return {
        enunciado: `Dos cajas pesan juntas ${total} kg. Una pesa ${['', '', 'el doble', 'el triple', 'cuatro veces', 'cinco veces'][veces]} ${veces < 4 ? 'que' : 'lo que'} la otra. ¿Cuánto pesa la mayor?`,
        respuesta: parte * veces,
        explicacion: `Hay ${veces + 1} partes iguales: ${total} ÷ ${veces + 1} = ${parte}. La mayor tiene ${veces}: ${parte * veces} kg.`,
        tipicos: [parte, total / 2, total / veces, total - veces],
        formato: (n) => `${n} kg`,
      };
    },
    function descuento() {
      const [precio, rebaja] = [entero(3, 40) * 20, elegir([5, 10, 15, 20, 25, 30, 35, 40])];
      const respuesta = (precio * (100 - rebaja)) / 100;
      return {
        enunciado: `Una chaqueta cuesta ${euros(precio)} y se rebaja un ${rebaja} %. ¿Cuánto cuesta ahora?`,
        respuesta,
        explicacion: `El ${rebaja} % de ${precio} es ${(precio * rebaja) / 100}. ${precio} − ${(precio * rebaja) / 100} = ${respuesta} €.`,
        tipicos: [precio - rebaja, (precio * rebaja) / 100, (precio * (110 - rebaja)) / 100],
        formato: euros,
      };
    },
  ],
  2: [
    function cuentaNumeros() {
      const [desde, cuantos] = [entero(5, 60), entero(25, 60)];
      const hasta = desde + cuantos;
      const cifras = muestra([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], entero(2, 3)).sort();
      const fuera = [];
      for (let n = desde; n <= hasta; n++) if (cifras.includes(n % 10)) fuera.push(n);
      const respuesta = cuantos + 1 - fuera.length;
      return {
        enunciado: `¿Cuántos números hay del ${desde} al ${hasta}, ambos incluidos, sin contar los que acaban en ${lista(cifras)}?`,
        respuesta,
        explicacion: `Del ${desde} al ${hasta} hay ${cuantos + 1} números. Se quitan ${fuera.length}: ${fuera.join(', ')}. Quedan ${respuesta}.`,
        tipicos: [respuesta - 1, respuesta + 1, cuantos - fuera.length],
      };
    },
    function alcance() {
      const [ventaja, horas, lento] = [entero(1, 4), entero(2, 6), entero(4, 9) * 10];
      if ((ventaja * lento) % horas) return null;
      const gana = (ventaja * lento) / horas;
      const salida = entero(5, 9);
      if (gana < 5 || gana > 80) return null;
      const respuesta = salida + ventaja + horas;
      return {
        enunciado: `Un coche sale a las ${salida}:00 a ${lento} km/h. Otro sale del mismo sitio ${ventaja} ${ventaja > 1 ? 'horas' : 'hora'} más tarde, por la misma carretera, a ${lento + gana} km/h. ¿A qué hora alcanza al primero?`,
        respuesta,
        explicacion: `Cuando sale el segundo, el primero le lleva ${ventaja} × ${lento} = ${ventaja * lento} km. Recorta ${gana} km cada hora: ${ventaja * lento} ÷ ${gana} = ${horas} horas. ${salida + ventaja} + ${horas} = ${respuesta}.`,
        tipicos: [salida + horas, respuesta + ventaja, respuesta - 1],
        formato: (n) => `A las ${n}:00`,
      };
    },
    function encuentro() {
      const [a, b, horas] = [entero(4, 9), entero(15, 30), entero(2, 7)];
      const distancia = (a + b) * horas;
      return {
        enunciado: `Un corredor y un ciclista salen a la vez de dos pueblos separados ${distancia} km y van uno hacia el otro. El corredor va a ${a} km/h y el ciclista a ${b} km/h. ¿Cuántas horas tardan en encontrarse?`,
        respuesta: horas,
        explicacion: `Se acercan ${a} + ${b} = ${a + b} km cada hora. ${distancia} ÷ ${a + b} = ${horas} horas.`,
        tipicos: [],
        formato: (n) => `${n} ${n === 1 ? 'hora' : 'horas'}`,
      };
    },
    function sueldo() {
      const [hora, diario, sabado] = [entero(8, 20), entero(6, 8), entero(3, 5)];
      const semana = diario * 5 + sabado;
      const respuesta = hora * diario * 5;
      return {
        enunciado: `Una empleada gana ${euros(hora * semana * 4)} en un mes de cuatro semanas. Trabaja ${diario} horas al día de lunes a viernes y ${sabado} los sábados, y todas las horas se pagan igual. ¿Cuánto gana de lunes a viernes en una semana?`,
        respuesta,
        explicacion: `Cada semana gana ${hora * semana} € y trabaja ${semana} horas: ${hora} € la hora. De lunes a viernes, ${diario * 5} × ${hora} = ${respuesta} €.`,
        tipicos: [hora * semana, hora * diario * 6, hora * sabado * 5],
        formato: euros,
        paso: hora,
      };
    },
    function edades() {
      const [joven, faltan] = [entero(4, 15), entero(3, 20)];
      const mayor = (joven + faltan) * 2 - faltan;
      if (mayor < 20) return null;
      return {
        enunciado: `Marta tiene ${joven} años y su tía ${mayor}. ¿Cuántos años tienen que pasar para que la tía tenga el doble que Marta?`,
        respuesta: faltan,
        explicacion: `Se llevan ${mayor - joven} años y siempre se llevarán lo mismo. La tía tendrá el doble cuando Marta tenga ${mayor - joven}: faltan ${mayor - joven} − ${joven} = ${faltan} años.`,
        tipicos: [mayor - joven, mayor - joven * 2, joven],
      };
    },
    function camarotes() {
      const [dobles, simples] = [entero(12, 45), entero(12, 45)];
      const total = dobles + simples;
      return {
        enunciado: `Un hotel tiene ${total} habitaciones, unas dobles y otras individuales. En total hay ${dobles * 2 + simples} camas, dos en cada doble y una en cada individual. ¿Cuántas habitaciones son dobles?`,
        respuesta: dobles,
        explicacion: `Si todas fueran individuales habría ${total} camas. Sobran ${dobles * 2 + simples} − ${total} = ${dobles}, una por cada doble.`,
        tipicos: [simples, dobles + 2, dobles - 2],
      };
    },
  ],
  3: [
    function invitados() {
      const [gratis, gente] = [entero(2, 6), entero(10, 40)];
      const pagan = gente - gratis;
      const divisor = mcd(pagan, gente);
      const factor = entero(2, 12);
      const [precio, pagado] = [(pagan / divisor) * factor, (gente / divisor) * factor];
      if (precio < 10 || precio > 60 || precio === pagan) return null;
      return {
        enunciado: `Una comida cuesta ${precio} € por persona. Hay ${gratis} invitados que no pagan, y el resto pone ${pagado} € cada uno para cubrir el total exacto. ¿Cuántas personas asisten?`,
        respuesta: gente,
        explicacion: `Si asisten x, ${pagado} × (x − ${gratis}) = ${precio} × x. Entonces ${pagado - precio}x = ${pagado * gratis} y x = ${gente}.`,
        tipicos: [pagan, gente + gratis],
      };
    },
    function dosRebajas() {
      const [a, b] = [elegir([10, 15, 20, 25, 30]), elegir([5, 10, 15, 20])];
      const precio = entero(2, 12) * 200;
      const primero = (precio * (100 - a)) / 100;
      const respuesta = (primero * (100 - b)) / 100;
      return {
        enunciado: `Un ordenador cuesta ${euros(precio)}. Primero se rebaja un ${a} % y, sobre ese nuevo precio, otro ${b} %. ¿Cuál es el precio final?`,
        respuesta,
        explicacion: `${precio} menos el ${a} % son ${primero} €. ${primero} menos el ${b} % son ${respuesta} €. No es lo mismo que rebajar un ${a + b} % de golpe.`,
        tipicos: [(precio * (100 - a - b)) / 100, primero, (precio * (100 - b)) / 100],
        formato: euros,
        paso: 10,
      };
    },
    function restoYCuadrado() {
      const [divisor, veces, base] = [entero(4, 9), entero(3, 7), entero(11, 19)];
      const dividendo = entero(60, 200);
      const resto = dividendo % divisor;
      if (!resto) return null;
      const respuesta = resto * veces + base ** 2;
      const nombres = ['', '', '', 'triple', 'cuádruple', 'quíntuple', 'séxtuple', 'séptuple'];
      return {
        enunciado: `¿Qué número es igual al ${nombres[veces]} del resto de dividir ${dividendo} entre ${divisor}, más el cuadrado de ${base}?`,
        respuesta,
        explicacion: `${dividendo} entre ${divisor} da ${Math.floor(dividendo / divisor)} y de resto ${resto}. ${veces} × ${resto} = ${resto * veces} y ${base}² = ${base ** 2}. Suman ${respuesta}.`,
        tipicos: [base ** 2, resto + base ** 2, resto * veces + base * 2],
      };
    },
    function quienesPagan() {
      const [amigos, faltan, extra] = [entero(8, 20), entero(2, 6), entero(2, 9)];
      const pagan = amigos - faltan;
      if ((pagan * extra) % faltan) return null;
      const cuota = (pagan * extra) / faltan;
      if (cuota < 6 || cuota > 90) return null;
      return {
        enunciado: `Entre ${amigos} amigos tienen que pagar ${euros(amigos * cuota)} a partes iguales. Como algunos no llevan dinero, cada uno de los demás pone ${extra} € más. ¿Cuántos no llevan dinero?`,
        respuesta: faltan,
        explicacion: `A cada uno le tocaban ${cuota} €. Han puesto ${cuota + extra}: ${amigos * cuota} ÷ ${cuota + extra} = ${pagan} personas. No llevan dinero ${amigos} − ${pagan} = ${faltan}.`,
        tipicos: [pagan, extra],
      };
    },
    function obreros() {
      const [obreros, dias] = [entero(3, 12), entero(4, 20)];
      const otros = entero(3, 15);
      if (otros === obreros || (obreros * dias) % otros) return null;
      const respuesta = (obreros * dias) / otros;
      return {
        enunciado: `${obreros} pintores tardan ${dias} días en pintar un edificio. ¿Cuántos días tardarían ${otros} pintores al mismo ritmo?`,
        respuesta,
        explicacion: `El trabajo son ${obreros} × ${dias} = ${obreros * dias} jornadas. Entre ${otros} pintores, ${obreros * dias} ÷ ${otros} = ${respuesta} días.`,
        tipicos: [Math.round((dias * otros) / obreros), dias + obreros - otros, dias],
      };
    },
    function cadena() {
      const [moto, a, b, sube] = [entero(2, 9) * 1000, entero(2, 4), entero(2, 4), elegir([10, 20, 25, 30, 50])];
      const casa = moto * a * b;
      const respuesta = (casa * (100 + sube)) / 100;
      return {
        enunciado: `Un coche cuesta ${a} veces lo que una moto de ${euros(moto)}, y un barco cuesta ${b} veces lo que el coche. Si el barco se vende un ${sube} % más caro, ¿por cuánto se vende?`,
        respuesta,
        explicacion: `Coche: ${euros(moto * a)}. Barco: ${euros(casa)}. El ${sube} % son ${euros(respuesta - casa)}: en total, ${euros(respuesta)}.`,
        tipicos: [casa, casa - (respuesta - casa), casa + moto],
        formato: euros,
        paso: 1000,
      };
    },
  ],
};

export function problemaDeCalculo(nivel, problema) {
  return insistir(() => {
    const datos = (problema || elegir(PROBLEMAS[nivel]))();
    if (!datos || !Number.isInteger(datos.respuesta) || datos.respuesta < 1) return null;
    const { enunciado, respuesta, explicacion, tipicos, formato = String, paso = 1 } = datos;
    const falsos = [...new Set(numerosFalsos(respuesta, tipicos, paso))].map(formato);
    return conOpciones({ tipo: 'calculo', enunciado, explicacion }, formato(respuesta), falsos);
  });
}

export const TODOS_LOS_PROBLEMAS = Object.values(PROBLEMAS).flat();
