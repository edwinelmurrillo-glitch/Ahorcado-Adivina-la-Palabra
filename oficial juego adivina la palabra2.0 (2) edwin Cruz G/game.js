const c = document.getElementById('canvasJuego');// Obtiene el canvas del HTML
const ctx = c.getContext('2d');// Activa el modo 2D para dibujar
c.width = 800;// Tamaño del ancho del canvas
c.height = 400;// Tamaño del alto del canvas

// Obtiene botón Reiniciar
const btnR = resetBtn;
// Obtiene botón Iniciar
const btnI = startBtn;
// Obtiene selector de dificultad
const selDif = dificultad;
// Obtiene el texto donde se muestra mensaje
const msg = mensaje;
// Obtiene el contador de tiempo
const tEl = contadorTiempo;
// Muestra la pista en pantalla
const pistaEl = pistaDisplay;
// Contenedor donde va el teclado
const teclas = contenedorTeclado;

// Colores utilizados
const COLOR_GO = 'lightgreen';  // fondo al ganar
const COLOR_FAIL = 'lightcoral'; // fondo al perder
const COLOR_TXT = 'black'; // texto
const COLOR_MADERA = 'brown'; // palo
const COLOR_AHORCADO = 'purple'; // muñeco


// Lista de palabras y pistas
const palabras = [
  { palabra: 'BOLIVIA', pista: 'Un país con dos capitales.' },
  { palabra: 'DALMATA', pista: 'Perro blanco con manchas negras.' },
  { palabra: 'SACABA', pista: 'Municipio cochabambino famoso por su chicha.' },
  { palabra: 'FEBRERO', pista: 'Mes que puede tener 29 días.' },
  { palabra: 'LEON', pista: 'El rey de la selva.' },
  { palabra: 'GATO', pista: 'Animal doméstico que maúlla.' },
  { palabra: 'PERRO', pista: 'El mejor amigo del hombre.' },
  { palabra: 'NIÑO', pista: 'Persona de corta edad.' },
  { palabra: 'CAÑON', pista: 'Accidente geográfico profundo.' }
];

// Dificultades (intentos y tiempo)
const dif = {
  facil:  [8,120],   // fácil: 8 intentos, 120 segundos
  normal: [6,90],    // normal: 6 intentos, 90 segundos
  dificil:[4,60]     // difícil: 4 intentos, 60 segundos
};

// Variable que guarda la palabra elegida
let palabra='';
// Guarda la pista
let pista='';
// Letras correctas
let ok=[];
// Letras incorrectas
let fail=[];
// Máximo de fallas permitidas
let max=6;
// Tiempo disponible
let tiempo=0;
// Guarda el reloj
let timer=null;
// True si el juego está activo
let jugando=false;

// Habilita o deshabilita botones fácilmente
function hab(botones, activo){
  for(let i=0;i<botones.length;i++){
    botones[i].disabled = !activo; // si activo es true, botón queda habilitado
  }
}

// Acción del botón INICIAR
function iniciar(){
  if(jugando) return; // si ya se está jugando, no iniciar otra vez
  jugando = true; // marcar que ya empezó

  // Según la dificultad, toma intentos y tiempo
  max = dif[selDif.value][0];
  tiempo = dif[selDif.value][1];

  // Elige palabra al azar de la lista
  const pick = palabras[Math.floor(Math.random()*palabras.length)];
  palabra = pick.palabra; // guarda la palabra
  pista = pick.pista;     // guarda la pista

  ok=[];   // limpia letras correctas
  fail=[]; // limpia letras incorrectas

  pistaEl.textContent = "Pista: "+pista; // muestra la pista
  msg.textContent = "Adivina la palabra. Intentos: "+max; // muestra mensaje inicial

  teclas.classList.remove('hidden'); // muestra teclado
  dibujarTeclado(); // crea botones del teclado

  hab([btnR],true);        // habilita botón Reiniciar
  hab([btnI,selDif],false); // deshabilita iniciar y dificultad

  dibujar(); // dibuja guiones en canvas
  tEl.textContent = tiempo; // muestra tiempo

  clearInterval(timer); // limpia reloj viejo
  timer = setInterval(function(){ // crea reloj nuevo
    tiempo--; // resta 1 segundo
    tEl.textContent = tiempo; // actualiza texto
    if(tiempo<=0) terminar(false); // si llega a 0, pierde
  },1000);
}

// Dibuja palabra, guiones, letras y ahorcado
function dibujar(){
  ctx.clearRect(0,0,800,400); // limpia canvas

  ctx.fillStyle = COLOR_TXT; // color del texto

  // Recorre cada letra de la palabra
  for(let i=0;i<palabra.length;i++){
    let x = 80 + i * 50; // posición en pantalla
    let y = 300;

    ctx.beginPath(); // dibuja guión
    ctx.moveTo(x,y);
    ctx.lineTo(x+40,y);
    ctx.stroke();

    // Si la letra ya fue adivinada, mostrarla
    if(ok.indexOf(palabra[i])>-1){
      ctx.font="bold 30px Inter";
      ctx.fillText(palabra[i],x+10,y-10);
    }
  }

  ctx.font="20px Inter"; // tamaño texto pequeño
  ctx.fillText("Incorrectas: "+fail.join(', '),100,350); // muestra fallos
  ctx.fillText("Intentos restantes: "+(max-fail.length),100,380); // intentos restantes

  dibujarAho(fail.length); // dibuja el ahorcado
}

// Dibuja el muñeco según fallos
function dibujarAho(f){
  const L=(a,b,x,y)=>{ ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(x,y); ctx.stroke(); };

  const bx=650; // base X
  const by=350; // base Y

  ctx.strokeStyle=COLOR_MADERA; // color madera
  ctx.lineWidth=4;

  L(bx-50,by,bx+50,by); // base
  L(bx,by,bx,by-250); // palo vertical
  L(bx,by-250,bx+70,by-250); // palo horizontal
  L(bx+70,by-250,bx+70,by-220); // cuerda

  ctx.strokeStyle=COLOR_AHORCADO; // color del muñeco
  ctx.lineWidth=3;

  if(f>0){ ctx.beginPath(); ctx.arc(bx+70,by-200,20,0,Math.PI*2); ctx.stroke(); } // cabeza
  if(f>1) L(bx+70,by-180,bx+70,by-120); // cuerpo
  if(f>2) L(bx+70,by-160,bx+40,by-140); // brazo izq
  if(f>3) L(bx+70,by-160,bx+100,by-140); // brazo der
  if(f>4) L(bx+70,by-120,bx+40,by-80); // pierna izq
  if(f>5) L(bx+70,by-120,bx+100,by-80); // pierna der
}

// Crea los botones del teclado
function dibujarTeclado(){
  teclas.innerHTML = ''; // limpia teclado
  const letras="QWERTYUIOPASDFGHJKLÑZXCVBNM"; // abecedario

  for(let i=0;i<letras.length;i++){
    const b=document.createElement('button'); // crea botón
    b.textContent = letras[i]; // muestra letra
    b.classList.add('tecla-letra'); // da estilo

    b.onclick=function(){ verLetra(letras[i],b); }; // cuando se hace click, verificar

    teclas.appendChild(b); // lo agrega a la pantalla
  }
}

// Revisa si la letra es correcta o incorrecta
function verLetra(l,b){
  if(!jugando || b.disabled) return; // si el juego no está activo o ya se presionó, no hacer nada

  if(ok.indexOf(l)>-1 || fail.indexOf(l)>-1){
    msg.textContent = "Letra repetida."; // ya la usó antes
    b.disabled = true; // desactiva botón
    return;
  }

  b.disabled = true; // desactiva botón

  if(palabra.indexOf(l)>-1){ // si la letra está en la palabra
    ok.push(l); // la guarda en correctas
    msg.textContent = "Correcta!";
    b.classList.add('tecla-acierto'); // cambia color botón
  } else {
    fail.push(l); // la guarda en fallos
    msg.textContent = "Incorrecta. Te quedan "+(max-fail.length)+" intentos.";
    b.classList.add('tecla-fallo'); // cambia color botón
  }

  dibujar(); // vuelve a dibujar

  let ganar=true; // asume que ganó
  for(let i=0;i<palabra.length;i++){
    if(ok.indexOf(palabra[i])===-1) ganar=false; // si falta una letra, no ganó
  }

  if(ganar || fail.length>=max) terminar(ganar); // si ganó o perdió, terminar
}

// Termina el juego
function terminar(gana){
  jugando=false; // desactiva juego
  clearInterval(timer); // detiene reloj
  teclas.classList.add('hidden'); // esconde teclado
  hab([btnR],true); // habilita reiniciar

  ctx.fillStyle = gana? COLOR_GO : COLOR_FAIL; // fondo de victoria o derrota
  ctx.fillRect(0,0,800,400); // cubre el canvas

  msg.textContent = gana ?
    "¡GANASTE! La palabra era: "+palabra : // si ganó
    "Perdiste. La palabra era: "+palabra;   // si perdió

  if(!gana){ // si pierde
    ctx.fillStyle = COLOR_TXT; // color negro
    let y=300;
    for(let i=0;i<palabra.length;i++){
      ctx.font="bold 30px Inter";
      ctx.fillText(palabra[i],80+i*50+10,y-10); // muestra cada letra
    }
  }
}

// Acción del botón REINICIAR
btnR.onclick=function(){
  clearInterval(timer); // para reloj
  ctx.clearRect(0,0,800,400); // limpia canvas
  jugando=false; // indica que no hay juego

  hab([btnI,selDif],true); // habilita iniciar y dificultad
  hab([btnR],false); // deshabilita reiniciar

  teclas.classList.add('hidden'); // esconde teclado
  msg.textContent="Presiona Iniciar Juego para comenzar."; // mensaje inicial
  pistaEl.textContent="Pista: ---";
  tEl.textContent="--";
};

// Al entrar a la página
btnI.onclick = iniciar; // botón iniciar ejecuta iniciar()
dibujarTeclado(); // crea teclado
teclas.classList.add('hidden'); // lo oculta
msg.textContent="Presiona Iniciar Juego para comenzar."; // texto de bienvenida
