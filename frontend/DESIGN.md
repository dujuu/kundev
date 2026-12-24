# KUNDEV DESIGN SYSTEM

Identidad tomada de la página de LinkedIn de KunDev (la versión más actual de la marca), fijada el 11 de
noviembre de 2026. Sustituye a la paleta de desierto y cobre anterior.

## Marca

KunDev proviene de "Kuntur", el cóndor andino.

Representa:
* Visión y perspectiva estratégica
* Libertad y amplitud
* Protección
* Raíces regionales y geografía de Arica

Propósito:
No solo crear software, sino generar oportunidades para las empresas y los nuevos talentos de la región de Arica y Parinacota.

## Estilo Visual y Personalidad

* **Personalidad:** Profesional, cercana, confiable, innovadora, humana.
* **Inspiración:** Vercel, Notion, GitHub, Apple.
* **Estilo:** Minimalista, alta densidad de espacio en blanco, diseño premium, limpio.
* **Lemas:** "Tecnología con visión" (principal) y "A la altura de lo que necesita" (promesa). El trato es de "usted".

## Logo

* **Cóndor de píxeles** azul marino con cabeza y pico naranjos y collar crema (`shared/brand/kuntur.ts`, generado del
  logo oficial). Es el único cóndor de la marca: no se dibuja otro ni se le agregan alas que aleteen.
* **Logotipo `KUNDEV`:** siempre la imagen (`public/logotipo-kundev.webp`), nunca escrito con una fuente parecida.
* Sobre fondos navy, el cóndor se tiñe con `.kuntur--on-dark`, o se usa la silueta de un color (`appKunturMark`).

## Colores

| Token | Hex | Uso |
| --- | --- | --- |
| `--color-navy` | `#002135` | Titulares, texto, botón principal, franjas oscuras |
| `--color-navy-light` | `#0B3552` | Hover del botón principal |
| `--color-orange` | `#D06C38` | Logo, trazos, puntos y acentos grandes (3,6:1 sobre blanco: **no para texto normal**) |
| `--color-orange-text` | `#A64B1A` | Texto y enlaces naranjos sobre claro (5,8:1 sobre blanco) |
| `--color-cream` | `#F7EFE9` | Fondo del hero y de la escena de Cotizar; texto sobre navy |
| `--color-text-muted` | `#5A6570` | Texto secundario (6,0:1 sobre blanco) |
| `--color-sand` | `#FAFAF9` | Fondos de secciones alternas |
| `--color-border` | `#EAEAEA` | Bordes de 1px |

* **Fondo base:** blanco; crema en el hero; navy en las franjas oscuras (franja regional, cierre, puente del Manifiesto).
* **Botón principal:** navy con texto blanco. Sobre navy, naranjo con texto navy (4,6:1). Nunca texto blanco sobre naranjo (3,6:1).
* **Foco:** anillo naranjo de 2 px.

## Motivo gráfico: los escalones de píxeles

Las alas del logo bajan en escalones; ese escalón es la firma de la marca (`shared/brand/pixel-steps.ts`).
Se usa **solo en dos lugares**: una esquina del hero (navy al 5 %) y las franjas navy (crema al 6 %).
La doble franja naranja + navy (4 px + 4 px) es el borde superior del pie.
Movimiento de interfaz: pulsar un botón lo reduce a 97 % (120 ms); no hay ondas ni cursor propio. El tablero de inventario de la portada usa datos ficticios y debe seguir rotulado como ejemplo.

Nada de estética retro o de 8 bits fuera del logo: ni tipografías pixeladas, ni cuadrículas de fondo, ni más escalones.

## Tipografía

Moderna, sans-serif limpia: Geist para titulares e Inter para el texto (auto-alojadas en `public/fonts/`).

## Componentes y UI (lo que queremos evitar)

* Sin apariencia de plantilla de IA genérica.
* Sin gradientes genéricos morado-azul ni degradados de arena.
* Sin emojis decorativos en la interfaz.
* Sin exceso de tarjetas (evitar sobrecargar).
* Sin iconografía folclórica explícita.
* Sin paisajes de desierto (dunas, sol, montañas, curvas de nivel): la identidad ya no los usa.

## Elementos Estructurales

* Navegación simple, sin saturación visual.
* Botones sólidos y delineados (estilo macOS/Vercel) con bordes precisos (radio sutil, no excesivamente redondeados). **Excepción aprobada por el equipo (11 nov 2026):** la cabecera y los botones del menú mantienen forma de píldora (`border-radius: 999px`).
* Sombras muy difusas y ligeras solo cuando sean estrictamente necesarias (preferiblemente diseños flat-layered).
* Bordes delicados (1px sólido `#EAEAEA`) para destacar secciones suavemente.

## Estados al pasar el cursor

* **Botón principal:** navy → `--color-navy-light` y 1 px hacia arriba. Sobre navy, naranjo → crema. Nunca cambiar el
  fondo del botón sin cambiar también el color del texto.
* **Enlaces de texto en naranjo:** subrayado al pasar el cursor o con foco. Nunca bajar la opacidad (el naranjo de
  texto pierde contraste).
* **Tarjetas que no son enlaces:** sin levantarse ni ganar sombra; si parecen clicables, la gente las toca.
* **Áreas táctiles:** al menos 44 px de alto en pantallas táctiles.
