# DR Moving Co. — Rediseño visual de `en/index.html`

> **Estado: EJECUTADO + AJUSTADO** (§5 = ejecución y verificación,
> §6 = ronda de 9 ajustes, §7 = ronda de ajustes del footer).
>
> Documento de trabajo del rediseño visual enfocado en la página en inglés
> (`en/index.html`). No cubre cambios de contenido, precios, ni lógica de
> negocio.

---

## 1. Alcance

| In scope | Fuera de alcance |
|---|---|
| `en/index.html` (markup de cabecera, clases, enlaces de CSS/JS) | Textos y contenido editorial |
| Archivo nuevo `public/css/en-home.css` | Precios, estimaciones, lógica del calculador |
| Archivo nuevo `public/js/en-home.js` | Teléfono placeholder, email, datos de contacto |
| Resto del HTML de la página (clases/efectos visuales) | `/es/`, formularios de solicitud, páginas de confirmación |

**Regla central:** los CSS compartidos (`main.css`, `components.css`,
`responsive.css`) y `navigation.js` **no se modifican**, de modo que `/es/` y
las páginas de formulario conservan su aspecto actual. Todo lo nuevo vive en
archivos dedicados y se carga solo desde `en/index.html`.

**Mecanismo de aislamiento:**

- `en/index.html` gana `class="home-en"` en `<body>`.
- Todas las reglas nuevas usan el prefijo `body.home-en` (o selectores
  descendientes de `body.home-en`), de modo que no se aplican en otras páginas.
- Se añade `<link rel="stylesheet" href="/public/css/en-home.css">` **después**
  de los tres CSS existentes, para que sus reglas ganen en cascada.
- `navigation.js` se reemplaza por `en-home.js` en esta página. Las demás
  páginas siguen cargando `navigation.js` sin cambios.

---

## 2. Diagnóstico (estado actual)

### 2.1 Logo
- `icon.jpeg` es un badge completo (montañas, camión, texto sobre fondo negro)
  con mucho detalle. A 36 px de altura (`components.css`) es ilegible y choca
  con el header blanco.
- **Solución:** usar `favicon.png` (96×96, versión circular compacta) a
  **60×60 px** en el header y en el footer.

### 2.2 Sin jerarquía visual
- `.btn` y `.btn-primary` son prácticamente idénticos (ambos amarillos), por lo
  que no hay diferencia entre acción principal y secundaria.
- `.benefit-list h3` usa `--color-accent` (amarillo) sobre fondo claro: contraste
  muy bajo.
- Todas las secciones son bloques blanco/gris con bordes genéricos y el mismo
  ritmo de espaciado; no hay eyebrow, separadores ni decoración.
- **Solución:** paleta carbón + dorado con contraste accesible, variedades de
  botón (primario dorado / secundario outline oscuro / link con flecha),
  eyebrow en mayúsculas, ritmo de espaciado y separadores por sección.

### 2.3 Menú móvil (problema principal)
- El botón `Menu` tiene `order: 3`, por lo que queda **debajo** del cambio de
  idioma y del CTA en una columna muy alta: hay que hacer scroll para
  encontrarlo y no tiene icono.
- El panel se despliega al final del header, con enlaces pequeños y sin
  jerarquía; no se parece a un menú móvil estándar.
- **Bug de especificidad:** la regla
  `header .container[aria-expanded="true"] nav` de `components.css`
  (especificidad 0,2,2) vence a `header nav` del media query de escritorio en
  `responsive.css` (0,0,2). Si se abre el menú en móvil y se rota/amplía a
  escritorio, la navegación queda en columna con borde superior y no hay
  botón para cerrarla (`.menu-toggle` está oculto en desktop).
- No hay cierre con Escape, clic fuera, ni bloqueo de scroll del body.
- **Solución:** header móvil de una sola fila (logo izquierda + hamburguesa
  SVG derecha), panel desplegable con nav + idioma + CTA, y JS que gestione
  `aria-expanded`/`aria-controls`, cierre por Escape/clic fuera/enlace/resize,
  y bloqueo de scroll. El bug de especificidad se resuelve en el CSS nuevo
  redefiniendo las reglas bajo `body.home-en` con mayor especificidad.

### 2.4 Footer desarmado
- `footer .container { flex-direction: column; align-items: center;
  text-align: center }` (en `main.css`) anula la grid de 4 columnas de
  `.footer-grid`: queda una columna estrecha y centrada.
- **Solución:** en `en-home.css`, restaurar `footer .container` a bloque y
  `.footer-grid` a `grid-template-columns` de 4 columnas (2 en tablet, 1 en
  móvil), con logo 60×60, slogan y enlaces alineados a la izquierda.

### 2.5 Botón flotante de llamada
- "Call Now" dentro de un círculo de 56 px: el texto se desborda.
- **Solución:** botón circular compacto con icono SVG de teléfono y etiqueta
  visualmente oculta (`.visually-hidden`), tamaño 56 px. El `tel:` sigue
  apuntando al placeholder porque **es contenido, no se toca**.

### 2.6 Otros puntos visuales
- Hero plano: sin fondo, sin acento, imagen sin marco ni sombra.
- Tarjetas de servicios con imagen pequeña y bordes grises sin personalidad.
- Pasos ("How It Works") en cajas aisladas sin conexión visual.
- Calculador: formulario largo y desnudo, sin agrupación visual.
- FAQ: `<details>` sin indicador ni estados hover.
- CTA final: bloque negro plano sin profundidad.

---

## 3. Cambios nuevos detallados

### 3.1 `en/index.html`
- `<body class="home-en">`.
- Añadir `<link rel="stylesheet" href="/public/css/en-home.css">` al final de
  los links de CSS.
- Sustituir `<script src="/public/js/navigation.js"></script>` por
  `<script src="/public/js/en-home.js"></script>`.
- Cabecera reestructurada (solo markup, textos iguales):

```html
<header>
  <div class="container">
    <a href="/en/" class="logo">
      <img src="/public/imgs/favicon.png" alt="DR Moving Co. logo" width="60" height="60">
    </a>
    <button class="menu-toggle" aria-label="Open menu" aria-expanded="false"
            aria-controls="site-nav">
      <span class="menu-toggle-bars" aria-hidden="true">…</span>
      <span class="visually-hidden">Menu</span>
    </button>
    <nav id="site-nav" class="site-nav" aria-label="Primary">
      <a href="/en/" aria-current="page">Home</a>
      <a href="#services">Services</a>
      <a href="#how-it-works">How It Works</a>
      <a href="#why-us">Why Choose Us</a>
      <a href="/en/request-a-quote/">Request a Quote</a>
      <a href="/es/" class="language-switch">Espa&ntilde;ol</a>
      <a href="/en/request-a-quote/" class="btn btn-primary nav-cta">Get a Free Quote</a>
    </nav>
  </div>
</header>
```

- El CTA y el switch de idioma pasan a vivir **dentro** del panel; desaparecen
  de la barra superior para que en móvil sólo queden logo y hamburguesa.
  En desktop, el nav se muestra como fila (logo | enlaces | idioma | CTA).

### 3.2 `public/css/en-home.css` (nuevo)
Prefijo: `body.home-en` en todo. Orden después de los CSS existentes.

**Tokens y tipografía**
- `--color-ink: #0B0B0C`, `--color-gold: #F5C400`, `--color-gold-dark: #C99E00`,
  `--color-surface: #F6F6F4`, `--color-line: #E4E4E1`, `--color-muted: #55555C`.
- Titulares en pila condensada pesada (`Arial Black`, `Impact`,
  `system-ui` como fallback) con `letter-spacing` negativo; eyebrows en
  mayúsculas con tracking positivo y color dorado.
- Escala tipográfica más marcada para `h1`/`h2` y medida de línea controlada.

**Botones**
- `.btn`: dorado con texto carbón (primario por defecto).
- `.btn-secondary`: contorno carbón, fondo transparente, hover relleno oscuro.
- `.btn-link`: texto con flecha y subrayado en hover.
- `.btn-primary` = variante dorada. Estados hover/active/focus-visible
  consistentes; foco con anillo dorado.

**Header**
- Escritorio: logo 60×60, nav horizontal, enlaces en mayúsculas pequeñas,
  idioma en "pill", CTA dorado.
- Móvil (≤768px): una fila (logo | hamburguesa). El nav pasa a panel
  desplegable debajo del header: enlaces grandes (≥44 px de alto), separadores,
  idioma y CTA al final. Animación de apertura (opacidad/altura) respetando
  `prefers-reduced-motion`.
- Hamburguesa con tres barras que se transforman en "X" cuando
  `aria-expanded="true"`.
- `scroll-margin-top` en las secciones con `id` para que el ancla no quede
  tapada por el header sticky.

**Secciones**
- **Hero:** fondo con gradiente carbón sutil o textura, eyebrow "Colorado
  Moving Company", `h1` con una palabra en dorado, botones (primario +
  secundario), imagen con borde redondeado, sombra y posible badge flotante
  "Moving Your World".
- **Benefits:** 4 tarjetas con icono SVG inline (escudo, reloj, etiqueta,
  personas) en círculo dorado, texto carbón (nada de amarillo sobre claro).
- **Services:** tarjetas con imagen más alta, hover con elevación y zoom
  suave de la imagen, lista con checks dorados, CTA como link con flecha.
- **How It Works:** línea conectora horizontal entre los 4 pasos en desktop
  (vertical en móvil), números en círculo dorado, tarjetas sin borde duro.
- **Calculator:** presentado como tarjeta con cabecera oscura y campos
  agrupados; el HTML del formulario y el JS existente **no cambian**.
- **Why Us / Service Areas:** grid de beneficios con iconos; service-areas
  conserva su `placeholder` (es contenido pendiente del dueño).
- **FAQ:** indicador +/− animado en `<summary>`, hover en la fila, fondo
  al expandir.
- **CTA final:** panel carbón con degradado, texto centrado, botón dorado.
- **Footer:** grid restaurada a 4 columnas, logo 60×60, slogan, enlaces con
  hover dorado, borde superior; `footer-bottom` separado.
- **Call button:** circular 56 px con icono SVG de teléfono; texto en
  `.visually-hidden`.

**Correcciones de bugs**
- Reglas de menú redefinidas bajo `body.home-en` con especificidad suficiente
  para ganar a `components.css`, tanto en móvil como en desktop, evitando el
  estado "nav en columna" al rotar pantalla.
- `header .container` sin `flex-wrap` en desktop para evitar saltos.

### 3.3 `public/js/en-home.js` (nuevo)
IIFE con `'use strict'`, sin dependencias. Encapsulado y sin efecto fuera de
`body.home-en` (se carga solo en esta página).

- Referencias: `header`, `toggle`, `panel` (`#site-nav`), `body`.
- `openMenu()` / `closeMenu()`:
  - `toggle.setAttribute('aria-expanded', …)`
  - clase `open` en el panel
  - `body.classList.toggle('menu-open')` para bloquear scroll
  - alterna el icono de hamburguesa → X
- Eventos:
  - clic en el toggle (alterna)
  - clic en cualquier enlace del panel → cierra
  - `keydown` con `Escape` → cierra y devuelve foco al toggle
  - clic fuera del header → cierra
  - `matchMedia('(min-width: 769px)')` con `change` → cierra al pasar a
    desktop (corrige el bug de especificidad en runtime)
- Accesibilidad: `aria-expanded` siempre sincronizado; foco manejable; el
  botón mantiene `aria-label`.

---

## 4. Detalles a tener en cuenta

1. **Compartir CSS con `/es/` y formularios** — por eso todo lo nuevo está en
   archivos aparte y con scope `body.home-en`. Si en el futuro se quiere el
   mismo look en español, habrá que decidirlo explícitamente (mover reglas a
   `main.css` o crear `es-home.css`).
2. **Contenido pendiente del dueño** — no se inventa nada. Siguen como
   `placeholder`: teléfono `+1-XXX-XXX-XXXX`, email, dirección, horarios,
   zonas de servicio, enlaces de Privacy/Terms y la configuración de precios
   del calculador. El botón "Call Now" no funcionará hasta que haya teléfono
   real.
3. **Calculador** — sólo se recubre visualmente. No tocar `calculator.js`,
   `calculator-config.js`, `config.js` ni los `name`/`id` de los campos
   (el handoff al formulario depende de ellos).
4. **Imágenes** — `favicon.png` (60×60) en el header y como `<link rel="icon">`;
   `icon.jpeg` en el footer; `hero.jpeg` en el hero y los JPEG de
   `public/imgs/services/` en las tarjetas. No crear ni renombrar assets.
5. **Presupuesto de imágenes** — añadir `width`/`height` a las imágenes nuevas
   para evitar layout shift; `loading="lazy"` donde ya existía.
6. **Accesibilidad** — mantener `aria-current="page"`, `aria-controls`,
   contraste AA (dorado sobre carbón, carbón sobre blanco), foco visible,
   `prefers-reduced-motion` y objetivos táctiles ≥44 px en móvil.
7. **Sin dependencias** — HTML5 + CSS3 + JS vanilla, como exige el proyecto.
   Sin frameworks, bundlers ni pasos de build.
8. **Verificación posterior** — probar en 375 / 768 / 1024 / 1440 px: apertura
   y cierre del menú (incluido con Escape y al rotar), sin scroll horizontal,
   footer en 4 columnas, y confirmar que `/es/` y los formularios siguen
   idénticos.
9. **Servidor local** — hay `static-web-server.exe` y `server-config.toml` en
   la raíz para comprobar la página en local antes de desplegar.

---

## 5. Estado de ejecución

### 5.1 Archivos modificados / creados

| Archivo | Acción |
|---|---|
| `en/index.html` | Modificado: CSS nuevo enlazado, `class="home-en"` en `<body>`, cabecera reestructurada, iconos en beneficios, `<span class="accent">` en el H1, logo del footer, SVG del botón de llamada, `navigation.js` → `en-home.js` |
| `public/css/en-home.css` | **Creado** (1230 líneas). Todo el rediseño, 100 % con scope `body.home-en` |
| `public/js/en-home.js` | **Creado** (97 líneas). Comportamiento del menú móvil |
| `redesign.md` | **Creado**. Este documento |

**No se modificaron** `main.css`, `components.css`, `responsive.css`,
`navigation.js`, `calculator.js`, `calculator-config.js`, `config.js`,
ni ningún HTML fuera de `en/index.html`.

### 5.2 Desviaciones respecto al plan

1. **`p:not(:where(...))` en vez de tres `:not()` encadenados.** Una cadena
   `:not(.a):not(.b):not(.c)` acumula especificidad (0,3,n) y llegaba a ganar
   a reglas más concretas (párrafo del CTA oscuro, intro del calculador),
   dejando texto gris invisible sobre fondo negro. Usar `:where()` hace que
   las excepciones valgan 0 y las reglas específicas puedan ganar.
2. **`a.language-switch` en vez de `.site-nav .language-switch`.** Empataba
   con la genérica `a:not(.btn)`; se subió la especificidad para que el orden
   del archivo decida de forma predecible.
3. **Imagen del hero por debajo del texto en móvil.** Se valoró ponerla
   primero (`order: -1`) pero se descartó: retrasaría el titular y los CTA
   por debajo del pliegue.
4. **Rejilla de servicios a 2 columnas** (no 4) a partir de 769 px. Las
   tarjetas tienen listas de texto; en 4 columnas a 1200 px quedan a ~277 px
   y se leen mal.
5. **Iconos añadidos también en "Why Choose Us"** (no solo en "Benefits"),
   para que las dos rejillas de beneficios compartan lenguaje visual.

### 5.3 Verificaciones realizadas

- **Servicio HTTP**: `/en/`, `/es/`, `/en/request-a-quote/` y los tres
  recursos nuevos devuelven **200** con el `Content-Type` correcto.
- **Aislamiento**: `/es/` y `/en/request-a-quote/` **no** cargan
  `en-home.css` ni `en-home.js` y no contienen `home-en`. `/es/` sigue usando
  `navigation.js` e `icon.jpeg` (comprobado por grep en los 6 HTML).
- **CSS**: 176 llaves abiertas / 176 cerradas; **0 selectores sin scoper** a
  `body.home-en`; 120 clases referenciadas, todas existentes en el HTML
  (sin erratas de nombre).
- **JS**: `node --check` sin errores; incluye cierre con `Escape`, reset por
  `matchMedia('(min-width: 769px)')` y bloqueo de scroll.
- **Especificidad**: verificador propio con las reglas del navegador sobre
  los 6 conflictos críticos → **todos en verde** (CTA, cómo-funciona, intro
  del calculador, píldora de idioma, botón secundario del hero, CTA de la
  navegación).

### 5.4 Pendiente (requiere decisión del propietario, no es visual)

- Teléfono real: el botón flotante y el `tel:` siguen apuntando a
  `+1-XXX-XXX-XXXX`.
- Email, dirección, horarios y zonas de servicio confirmadas.
- Enlaces de Privacy Policy y Terms & Conditions.
- Precios del calculador (la sección sigue mostrando el aviso de
  "pricing configuration pending").

---

## 6. Ronda de ajustes (2.ª iteración)

Nueve correcciones pedidas tras revisar el resultado. Archivos tocados:
`en/index.html` y `public/css/en-home.css` (`redesign.md` documenta).

| # | Petición | Cambio aplicado |
|---|---|---|
| 1 | Header sin bold, salvo el botón "Get a Free Quote" | `.site-nav a:not(.btn)` y `a.language-switch` pasan de `700`/`800` a `400`. Sigue en `800` `.btn` (el CTA). En móvil también el panel |
| 2 | Hero sin bold en "Colorado Moving Company" y en los 4 elementos | `.hero-content::before` y `.hero-support` de `800` a `400` |
| 3 | Quitar la línea clara bajo los botones del hero | Eliminado `border-top` (y su `padding-top`) de `.hero-support` |
| 4 | Móvil: logo a la izquierda y botón de menú a la derecha; al abrir, el botón de cerrar no desaparecía | **Causa raíz:** faltaba `flex-direction: row` en `header .container`, así que seguía vigente la regla `flex-direction: column` de `responsive.css`. Con columna + `height:72px` + `justify-content:space-between` el logo se centraba, el toggle caía debajo y quedaba tapado por el panel absoluto. Añadido `flex-direction: row` a la regla con scope |
| 5 | Quitar la línea amarilla que cruza los 4 pasos (escritorio) | Eliminada la regla `.steps::before` dentro de `@media (min-width: 1024px)`. Se conserva `grid-template-columns: repeat(4, 1fr)` |
| 6 | Acordeón del FAQ centrado | `.faq .faq-list` pasa de `margin-top: 2.5rem` a `margin: 2.5rem auto 0` (respeta `max-width: 760px` de `main.css`) |
| 7 | Footer con el logotipo en vez del ícono | `<img src="/public/imgs/icon.jpeg">` en `.footer-logo`; el header sigue con `favicon.png` |
| 8 | Favicon en el `head` | Añadido `<link rel="icon" href="/public/imgs/favicon.png">` |
| 9 | Documentar | Este apartado |

### 6.1 Verificación de esta ronda

- CSS: **175 llaves abiertas / 175 cerradas**, JS sin cambios (`node --check` OK).
- Confirmado por lectura del CSS servido: `font-weight: 400` en los 4 sitios
  del header/hero, `border-top` de `.hero-support` ausente, `.steps::before`
  ausente, `flex-direction: row` presente, `.faq .faq-list` con `margin` auto.
- Confirmado en el HTML servido: `rel="icon"` presente, footer → `icon.jpeg`,
  header → `favicon.png`.
- `.btn` conserva `font-weight: 800`, así que el CTA sigue destacando.

---

## 7. Ronda de ajustes del footer (3.ª iteración)

Dos correcciones pedidas tras revisar el resultado. Archivos tocados:
`public/css/en-home.css`, `en/index.html` y este documento.

| # | Petición | Cambio aplicado |
|---|---|---|
| 1 | Logo del footer más grande (tamaño a elección) | `width: clamp(84px, 9vw, 104px)` + `height: auto` + `max-height: 104px`. Da ~104 px en escritorio y 84 px en móvil (footer de 1 columna). Atributos HTML a `width="100" height="100"` para evitar salto de layout. Subido también `margin-bottom` de `.footer-logo` de `0.75rem` a `1rem` |
| 2 | El fondo del logo es negro → el footer debe ser negro | `background: var(--color-ink)` (#0B0B0C) → `background: #000000` en `body.home-en footer` |

### 7.1 Justificación de diseño

- **Logo a 60 px era ilegible**: ni "MOVING CO" ni el anillo dorado se leían,
  y la columna de marca quedaba descompensada frente a las otras 3 columnas.
  La columna izquierda es la que ancla la marca; necesitaba peso.
- **Las dos peticiones van de la mano**: el badge `icon.jpeg` tiene el cuadrado
  en negro puro. Sobre el footer anterior (`#0B0B0C`) ese cuadrado se
  distingía, y **cuanto más grande el logo, más se veía el borde**. Poner el
  footer en `#000000` hace que el cuadrado desaparezca y solo queden flotando
  el anillo dorado y la ilustración.
- **El header se queda en 60×60**: ahí sí es su sitio (barra de 72–76 px).
- **Separador añadido**: `border-top: none` → `1px solid rgba(255,255,255,0.10)`.
  El CTA de encima termina con un degradado con tinte dorado (`#2C2509`) y sin
  separador el corte se veía sucio.

### 7.2 Alcance decidido: solo el footer (Opción A)

Se valoró llevar el negro puro a **todas** las zonas oscuras (cambiar
`--color-ink` + los dos degradados literales del hero y el CTA) y se descartó:
había que tocar 3 secciones no pedidas. Se eligió el cambio literal.

- `--color-ink` **sigue en `#0B0B0C`** → textos, botones, How It Works, hero y
  CTA intactos (28 usos de la variable sin tocar).
- La diferencia entre el footer (`#000000`) y How It Works (`#0B0B0C`) es
  ~4 % de luminancia: invisible en pantalla, y además no son secciones
  adyacentes (separadas por FAQ blanco y CTA).

### 7.3 Verificación de esta ronda

- CSS: **175 llaves abiertas / 175 cerradas** (sin cambios en el recuento).
- Leído del CSS servido:
  - `body.home-en footer { … background: #000000; border-top: 1px solid rgba(255,255,255,0.1); … }`
  - `body.home-en .footer-brand .footer-logo img { width: clamp(84px, 9vw, 104px); height: auto; max-height: 104px; object-fit: contain; }`
  - `--color-ink` ya **no** aparece en la regla del footer, pero sigue
    definido como `#0B0B0C` y con 28 usos en el resto del archivo.
- Leído del HTML servido: logo del footer con `width="100" height="100"`;
  logo del **header** sigue en `width="60" height="60"`.

### 7.4 Advertencia técnica pendiente

`icon.jpeg` es JPEG. Sobre negro puro puede verse un halo grisáceo muy tenue
alrededor del anillo dorado (artefactos de compresión). Si llega a notarse,
la solución es un PNG del asset **aportado por el dueño**: no se generan
assets nuevos en este proyecto.
