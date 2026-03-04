JavaScript

// ------------------- INICIO ESCENA -------------------
class InicioScene extends Phaser.Scene {
    constructor(){
        super("InicioScene");
    }

    preload(){
        this.load.image("fondoInicio","ben10_start_bg.png");
    }

    create(){
        this.add.image(0,0,"fondoInicio")
            .setOrigin(0)
            .setDisplaySize(this.scale.width, this.scale.height);

        this.add.text(this.scale.width / 2, 200, "TRIVIA DE BEN 10", {
            fontSize: "28px",
            color: "#00ff00",
            fontStyle: "bold"
        }).setOrigin(0.5);

        let boton = this.add.rectangle(this.scale.width / 2, 450, 200, 60, 0x00ff00)
            .setInteractive({ useHandCursor: true });

        this.add.text(this.scale.width / 2, 450, "COMENZAR", {
            fontSize: "20px",
            color: "#000000"
        }).setOrigin(0.5);

        boton.on("pointerdown", () => {
            this.scene.start("TriviaScene", { vidas: 3, puntaje: 0, indice: 0 });
        });
    }
}

// ------------------- ESCENA DEL JUEGO -------------------
class TriviaScene extends Phaser.Scene {
    constructor(){
        super("TriviaScene");
    }

    init(data){
        this.vidas = data.vidas ?? 3; 
        this.puntaje = data.puntaje ?? 0;
        this.indice = data.indice ?? 0;
    }

    preload(){
        this.load.image("fondoJuego","ben10_game_bg.png");
    }

    create(){
        this.add.image(0,0,"fondoJuego")
            .setOrigin(0)
            .setDisplaySize(this.scale.width, this.scale.height);

        this.preguntas = [
            {pregunta:"¿Cuál es el nombre completo de Ben?", opciones:["Benjamin Tennyson", "Benjamin Kirby Tennyson", "Ben Kirby Tennyson", "Ben Tennyson"], correcta:1},
            {pregunta:"¿Cuál es el nombre del dispositivo que Ben usa para transformarse en aliens?", opciones:["Ultimatrix", "Carnitrix", "Omnitrix", "Chaquetrix"], correcta:2},
            {pregunta:"¿Quién es el abuelo de Ben?", opciones:["Carl Tennyson", "Max Tennyson", "Phil Billings", "Frank Tennyson"], correcta:1},
            {pregunta:"¿Cuál es el primer alien en el que Ben se transforma?", opciones:["Cuatro brazos", "Diamante", "Fuego", "Fantasmatico"], correcta:2},
            {pregunta:"¿Quién es la prima de Ben?", opciones:["Kai Green", "Gwen Tennyson", "Sunny", "Lucy Mann"], correcta:1},
            {pregunta:"¿Cuántos años han pasado desde la serie original en Alien Force?", opciones:["3 años", "5 años", "10 años", "1 año"], correcta:1},
            {pregunta:"¿Cuál es el nombre completo de Kevin?", opciones:["Kevin Eleven", "Kevin Ethan Levin", "Kevin Osborn", "Kevin Levin"], correcta:1},
            {pregunta:"¿Cuál es el primer alien nuevo que Ben usa en Alien Force?", opciones:["Frio", "Fuego pantanoso", "Humungousaurio", "Echo Echo"], correcta:1},
            {pregunta:"¿Qué poder tiene Gwen en Alien Force?", opciones:["Absorción de energía", "Manipulación de mana", "Super fuerza", "Invisibilidad"], correcta:1},
            {pregunta:"¿Quiénes son los principales antagonistas en la primera temporada de Alien Force?", opciones:["Vilgax", "Forever Knights", "Highbreed", "Zs'Skayr"], correcta:2}
        ];

        this.textoVidas = this.add.text(20,20,"❤️".repeat(this.vidas),{fontSize:"22px"});
        this.textoPuntaje = this.add.text(240,20,"Puntos: "+this.puntaje,{fontSize:"22px"});

        this.mostrarPregunta();
    }

    mostrarPregunta(){
        if(this.indice >= this.preguntas.length){
            this.scene.start("FinalScene",{gano:true,puntaje:this.puntaje});
            return;
        }

        let actual = this.preguntas[this.indice];

        this.textoPregunta = this.add.text(180,150,actual.pregunta,{
            fontSize:"20px",
            wordWrap:{width:300},
            align:"center",
            color:"#ffea00"
        }).setOrigin(0.5);

        this.botones = [];
        for(let i=0;i<4;i++){
            let boton = this.add.rectangle(180, 250 + i * 80, 300, 60, 0x006400)
                .setInteractive({ useHandCursor: true });

            let texto = this.add.text(180, 250 + i * 80, actual.opciones[i], {
                fontSize: "18px",
                color: "#00ff00"
            }).setOrigin(0.5);

            boton.on("pointerdown", () => { this.verificar(i); });
            this.botones.push(boton);
        }

        this.tiempoRestante = 10;
        this.textoTiempo = this.add.text(150,20,"⏳ 10",{fontSize:"22px"});

        this.temporizador = this.time.addEvent({
            delay: 1000,
            callback: () => {
                this.tiempoRestante--;
                this.textoTiempo.setText("⏳ " + this.tiempoRestante);
                if(this.tiempoRestante <= 0) this.verificar(-1); // -1 cuenta como error
            },
            loop: true
        });
    }

    verificar(respuesta){
        // BLOQUEO DE BOTONES: Evita que el juego se trabe por clics rápidos
        this.botones.forEach(b => b.disableInteractive());
        if (this.temporizador) this.temporizador.remove();

        let actual = this.preguntas[this.indice];

        if(respuesta === actual.correcta){
            this.puntaje++;
            this.textoPuntaje.setText("Puntos: "+this.puntaje);
            this.efectoVerde();
        } else {
            this.vidas--;
            this.textoVidas.setText("❤️".repeat(this.vidas > 0 ? this.vidas : 0));
            this.efectoRojo();
            if(this.vidas <= 0){
                this.time.delayedCall(500, () => {
                    this.scene.start("FinalScene",{gano:false,puntaje:this.puntaje});
                });
                return;
            }
        }

        this.time.delayedCall(800, () => {
            this.limpiarPregunta();
            this.indice++;
            this.mostrarPregunta();
        });
    }

    limpiarPregunta(){
        if (this.textoPregunta) this.textoPregunta.destroy();
        this.botones.forEach(boton => boton.destroy());
        this.botones = [];
        if (this.textoTiempo) this.textoTiempo.destroy();
    }

    efectoRojo(){
        let overlay = this.add.rectangle(180,320,360,640,0xff0000,0.4);
        this.tweens.add({targets: overlay, alpha: 0, duration: 200, onComplete: ()=> overlay.destroy()});
    }

    efectoVerde(){
        let overlay = this.add.rectangle(180,320,360,640,0x00ff00,0.3);
        this.tweens.add({targets: overlay, alpha: 0, duration: 200, onComplete: ()=> overlay.destroy()});
    }
}

// ------------------- ESCENA FINAL -------------------
class FinalScene extends Phaser.Scene {
    constructor(){ super("FinalScene"); }
    init(data){
        this.gano = data.gano;
        this.puntaje = data.puntaje;
    }
    create(){
        this.cameras.main.setBackgroundColor("#000000");
        let mensaje = this.gano ? "🎉¡OMNI-GANADOR!🎉" : "💀¡OMNI-PERDEDOR!💀";
        
        this.add.text(180,250,mensaje,{fontSize:"30px", color:"#00ff00"}).setOrigin(0.5);
        this.add.text(180,320,"Puntaje: "+this.puntaje,{fontSize:"26px", color:"#ffffff"}).setOrigin(0.5);

        let boton = this.add.rectangle(180,450,200,60,0x00ff00).setInteractive();
        this.add.text(180,450,"REINICIAR",{fontSize:"20px", color:"#000000"}).setOrigin(0.5);

        boton.on("pointerdown",()=>{ this.scene.start("InicioScene"); });
    }
}

// ------------------- CONFIGURACIÓN -------------------
const config = {
    type: Phaser.AUTO, // MEJORA: Usa la GPU del teléfono
    width: 360,
    height: 640,
    backgroundColor: '#000000',
    parent: "juego",
    scale:{
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene:[InicioScene,TriviaScene,FinalScene]
};

const game = new Phaser.Game(config);

// Registro del SW
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(err => console.log("Error SW", err));
  });
}