"use strict";

/* Housing Copy — ES: home and ambient text. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.es = setup.Housing.copy.es || {};

Object.assign(setup.Housing.copy.es, {
  "home": {
    "shared": [
      "Tu dirección conduce a una habitación estrecha por una escalera reparada con tres maderas distintas. Alguien selló las peores grietas, reforzó el tejado con placas superpuestas y marcó con carbón una junta húmeda donde hay que revisar la Muerte Blanca cada mañana.",
      "El espacio es reducido, pero ya está habitado: dos lugares para dormir, estantes hechos con cajas viejas y una estufa cuya chimenea desaparece por una parte remendada de la pared. Una mitad de la habitación pertenece claramente a {name}; la otra ha sido despejada para ti."
    ],
    "private": [
      "La dirección te lleva a una única habitación al final de un pasadizo húmedo. Hay que levantar la puerta antes de que el pestillo acepte cerrarse, exactamente como advirtió el médico.",
      "Una ventana agrietada deja entrar un aire cargado de ceniza. La pared del fondo está negra de humedad, varias tablas ceden bajo tu peso y el Zumbido llega hasta aquí en sacudidas irregulares. Por todo mobiliario, una cama estrecha y una caja boca abajo. Pero nadie más tiene la llave."
    ]
  },
        ambientOpenings: [
            "Tras la cortina, alguien grita cuando despegan una venda de una quemadura de ácido. El médico espera a que termine antes de continuar.",
            "El Zumbido atraviesa las patas de la mesa con un temblor bajo. El carbón rueda un dedo y se detiene.",
            "Un asistente pasa con una palangana donde todavía se agita un filamento rojo, amarillo y negro cortado.",
            "Fuera, los porteadores piden paso mientras arrastran un carro de placas húmedas de micelio hacia las prensas.",
            "El médico se detiene cuando suena una campana en el muro oriental. No llega una segunda.",
            "Un olor medicinal y dulce escapa de un frasco y se mezcla con sangre, lona húmeda e insectos hervidos.",
            "Tras la siguiente cortina, alguien insiste en que las Crocheuses los siguieron más lejos de lo posible.",
            "Un cuenco intacto de pasta de insectos se enfría junto a los archivos. Ya se ha formado una piel en la superficie."
        ],
        ambientChoices: [
            "El médico te recuerda que el distrito inferior recibe el agua al final y la culpa al principio.",
            "Elijas la habitación que elijas, raspa cualquier crecimiento blanco antes de dormir. Si está caliente, llama a un limpiador.",
            "El Zumbido se transmite mal por los muros inferiores. Si cambia de tono, sigue a los vecinos que corran más rápido.",
            "No dejes comida descubierta. Los insectos deberían permanecer en sus jaulas, pero las jaulas no siempre están de acuerdo.",
            "Un techo compartido es un testigo. Una habitación para ti es también una puerta que alguien puede cruzar sin que nadie lo vea.",
            "Una cerradura impide que un vecino honrado cambie de idea. Contra alguien con hambre, no vale gran cosa.",
            "Si alguien te ofrece agua de micelio como bienvenida, pregunta por qué no la bebe.",
            "Nadie en el distrito inferior olvida una deuda. Algunos solo esperan más antes de cobrarla."
        ]
});
