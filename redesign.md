# DR Moving Co. — Rediseño visual de las portadas `/en/` y `/es/`

> **Estado: EJECUTADO + AJUSTADO en `/en/`; flujo de cotización
> (solicitud + confirmación) rediseñado en ambos idiomas.**
> §5 = ejecución y verificación · §6 = ronda de 9 ajustes · §7 = ronda de
> ajustes del footer · **§8 = plan de extensión a `/es/` (ejecutado en
> código; su línea de estado quedó desactualizada — ver §10.5)** ·
> §9 = rediseño de `/en/request-a-quote/` (**ejecutado**) ·
> §10 = rediseño de `/es/solicitar-presupuesto/` (**ejecutado**) ·
> §11 = rediseño de `/en/request-received/` y
> `/es/solicitud-recibida/` (**ejecutado**) · §12 = página `404.html`
> alineada con el diseño (**ejecutado**).
>
> Documento de trabajo del rediseño visual de las páginas de inicio en
> inglés y español. No cubre cambios de contenido, precios, ni lógica de
> negocio.

---

## 1. Alcance

| In scope | Fuera de alcance |
|---|---|
| `en/index.html` (markup de cabecera, clases, enlaces de CSS/JS) — **ejecutado** | Textos y contenido editorial |
| `es/index.html` — **previsto en §8** | Precios, estimaciones, lógica del calculador |
| Archivo `public/css/en-home.css` → **renombrado a `home.css` en §8** | Teléfono placeholder, email, datos de contacto |
| Archivo `public/js/en-home.js` → **renombrado a `home.js` en §8** | Formularios de solicitud y páginas de confirmación |
| Resto del HTML de las dos portadas (clases/efectos visuales) | |

**Regla central:** los CSS compartidos (`main.css`, `components.css`,
`responsive.css`) y `navigation.js` **no se modifican**, de modo que las
páginas de formulario conservan su aspecto actual. Todo lo nuevo vive en
archivos dedicados y se carga solo desde las dos portadas.

**Mecanismo de aislamiento** (nombre actual hasta que se ejecute §8):

- La portada gana `class="home-en"` en `<body>` → **`class="home"` tras §8**.
- Todas las reglas nuevas usan el prefijo `body.home-en` → **`body.home`
  tras §8** (182 ocurrencias), de modo que no se aplican en otras páginas.
- Se añade `<link rel="stylesheet" href="/public/css/en-home.css">`
  → **`/public/css/home.css` tras §8**, después de los tres CSS existentes,
  para que sus reglas ganen en cascada.
- `navigation.js` se reemplaza por `en-home.js` → **`home.js` tras §8** en
  estas páginas. Las demás siguen cargando `navigation.js` sin cambios.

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

---

## 8. Plan de extensión del rediseño a `/es/` (documentado, pendiente)

> **Estado: PLANIFICADO — aún no ejecutado.** Este apartado se escribió
> *antes* de tocar código. Al ejecutarlo se marcará como ejecutado y se
> añadirá la tabla de verificación real.

### 8.1 Enfoque elegido y por qué

En vez de repetir sobre `/es/` los cambios de §3 y §6, se **copia la portada
ya rediseñada y se sustituyen los textos**:

```
/en/index.html  →  /es/index-es.html  →  (swap de textos/URLs)  →  /es/index.html
```

**Verificación previa que lo justifica:** `/es/index.html` actual tiene
**estructura idéntica** a `/en/index.html` — mismas secciones, mismas clases,
mismos `id`/`name` del calculador, mismo orden. Solo difieren en `lang`,
URLs, IDs de anclas y textos. Por tanto no se pierde contenido.

**Ahorro:** se reutiliza el 100 % del trabajo de §3, §5, §6 y §7 (≈1230 líneas
de CSS + markup de cabecera + iconos + lógica de menú) sin reescribirlo.

### 8.2 Tres problemas que la copia "tal cual" habría traído

Detectados en la inspección previa; hay que resolverlos **antes** de copiar.

| # | Problema | Ubicación | Solución |
|---|---|---|---|
| 1 | Texto en **inglés hardcodeado en CSS**: `content: "Colorado Moving Company"` (el eyebrow del hero). En `/es/` se vería en inglés. | `en-home.css:338` | **Mover el eyebrow al HTML.** `.hero-content::before` pasa a ser el elemento `.hero-eyebrow`. EN: `Colorado Moving Company` · ES: `Compañía de Mudanzas en Colorado`. Además es mejor práctica: el contenido no debe vivir en CSS. |
| 2 | `aria-label` en **inglés hardcodeado en JS**: `'Close menu'` / `'Open menu'`. | `en-home.js:29,36` | Leerlo de `data-label-open` / `data-label-close` en el botón. EN: `Open menu`/`Close menu` · ES: `Abrir menú`/`Cerrar menú`. |
| 3 | **Naming:** una página española con `class="home-en"` cargando `en-home.css` funcionaría, pero es una trampa de mantenimiento. | 2 HTML + 2 assets | Renombrar a neutro (§8.3). Verificado que **solo `en/index.html`** referencia estos archivos, así que el renombrado es seguro. |

### 8.3 Renombrado a naming neutro

| Antes | Después |
|---|---|
| `public/css/en-home.css` | `public/css/home.css` |
| `public/js/en-home.js` | `public/js/home.js` |
| `body.home-en` (182 ocurrencias en CSS) | `body.home` |
| `classList.contains('home-en')` (1 en JS) | `'home'` |
| `<body class="home-en">` (en ambos HTML) | `<body class="home">` |
| `<link href="/public/css/en-home.css">` | `<link href="/public/css/home.css">` |
| `<script src="/public/js/en-home.js">` | `<script src="/public/js/home.js">` |

Colisión de clase: comprobado que **ningún CSS compartido** (`main.css`,
`components.css`, `responsive.css`) define `.home`. La especificidad
`body.home` (0,1,1) es idéntica a `body.home-en`, así que todas las reglas
siguen ganando igual.

### 8.4 Hallazgo: el header se desborda en tablet (769–1165 px)

Cálculo del ancho de la barra (≥769 px aplica el layout de escritorio con
`flex-wrap: nowrap`):

| Rango | ¿Cabe? |
|---|---|
| EN, 769–986 px | ❌ desborda (~946 px necesarios) |
| ES, 769–1165 px | ❌ desborda (~1125 px necesarios, texto mucho más largo) |

Provoca scroll horizontal. No se detectó antes porque las pruebas se hicieron
a 375 px y a ancho completo. **Afecta a ambos idiomas; el español lo sufre
más** ("¿Por Qué Elegirnos?" + "Solicitar Presupuesto Gratis").

**Decisión:** corregirlo. Se aprobó originalmente un ajuste aditivo de
gap/fuente/CTA, pero al calcularlo resultó **insuficiente**: ahorra ~130 px,
mientras que en 769 px hay 729 px disponibles y el español necesita ~992 px.
Se aplica por tanto un fix en dos partes:

1. **Subir el breakpoint del menú de 769 px → 1024 px.** Solo se mueven a un
   bloque nuevo `@media (max-width: 1023px)` las reglas de **header / nav /
   toggle**; el contenido (hero, pasos, calculador, footer) **se queda en
   768 px** para no alterar su comportamiento. Requiere
   `display: inline-flex !important` en `.menu-toggle` para ganarle al
   `!important` de `components.css` (misma importancia → gana la mayor
   especificidad `body.home .menu-toggle` + el archivo que va después).
2. **Ajuste fino en `1024–1279 px`**: gap del contenedor y de la nav, fuente
   de la nav, píldora de idioma y padding/fuente del CTA → el español baja a
   ~900 px frente a 984 px disponibles ✓.
3. `home.js`: `matchMedia('(min-width: 769px)')` → `'(min-width: 1024px)'`.

Queda así el menú desplegable en tablet, donde el espacio no da para la barra
completa.

### 8.5 IDs de anclas: se conservan los españoles

Las secciones tienen anclas distintas por idioma:

| EN (llega con la copia) | ES (se conserva) |
|---|---|
| `#services` | `#servicios` |
| `#how-it-works` | `#como-funciona` |
| `#why-us` | `#por-que-nosotros` |
| `#service-areas` | `#zonas-servicio` |
| `#faq` | `#preguntas-frecuentes` |

Se traducen de vuelta (5 `id` + sus `href`). **Todas las referencias están en
el propio `/es/index.html`**, así que es un mapeo cerrado y seguro. Se
conservan las URLs existentes.

Comprobado: `sitemap.xml` **no** referencia anclas (solo `/es/` y
`/es/solicitar-presupuesto/`), y ningún otro HTML enlaza a `/es/#…`.

### 8.6 Pasos de ejecución

| # | Paso | Archivo |
|---|---|---|
| 1 | Añadir `.hero-eyebrow` al HTML y quitarle el `content` al CSS | `en/index.html`, `en-home.css` |
| 2 | `aria-label` del menú desde `data-label-*` | `en-home.js`, `en/index.html` |
| 3 | Renombrado: `body.home-en` → `body.home`, comentarios, y reglas del breakpoint 1024 | `en-home.css` |
| 4 | Renombrar archivos y ajustar la guardia de la clase | `home.css`, `home.js` |
| 5 | Actualizar enlaces de assets y `<body>` | `en/index.html` |
| 6 | **Copia**: `/en/index.html` → `/es/index-es.html` | — |
| 7 | **Swap de textos**: español actual + `lang="es"`, URLs `/es/…`, switcher → `English`/`/en/`, `alt`/`aria-label` en español, eyebrow en español, `<span class="accent">complicado.</span>`, IDs de ancla españoles | `es/index-es.html` |
| 8 | Borrar `/es/index.html` y renombrar `index-es.html` → `index.html` | `es/` |
| 9 | Documentar la ejecución y actualizar el estado de §1 y §8 | `redesign.md` |

### 8.7 Verificación prevista

- `grep home-en` y `grep en-home` → **0 ocurrencias** en todo el repo.
- CSS balanceado (recuento de llaves) y `node --check` en ambos JS.
- `/es/` y `/en/` → **200**, con `class="home"` y los assets nuevos.
- **`id`/`name` del calculador idénticos entre EN y ES** (comparación
  automática) — crítico, ambas páginas comparten `calculator.js`.
- Anclas ES: cada `href="#…"` tiene su `id` correspondiente.
- Sin restos de inglés en `/es/` (eyebrow, `aria-label`, nav, CTA).
- Regresión EN: mismos enlaces, mismo menú, sin desborde nuevo; probar en
  375 / 768 / 1024 / 1440 px.
- `/es/solicitar-presupuesto/`, los formularios y las páginas de
  confirmación siguen **byte-idénticos**.

---

## 9. Extensión del rediseño a `/en/request-a-quote/` (4.ª iteración)

> **Estado: EJECUTADO.** Extiende la capa visual compartida a la página de
> solicitud de cotización, añade un hero compacto y rediseña el formulario.

### 9.1 Decisiones (acordadas antes de ejecutar)

1. **Reutilizar `home.css` + `home.js`** en lugar de duplicar estilos: la
   página gana `<body class="home">` y enlaza `home.css` (header, menú,
   footer, botones, tipografía) + `home.js` (menú móvil). Todo lo nuevo va
   en un archivo dedicado `public/css/quote.css`, cargado **después** de
   `home.css` para ganar en cascada. Ningún CSS compartido se modificó.
2. **Nav en versión corta** (petición explícita): Home · Request a Quote
   (`aria-current="page"`) · Español (pill) · CTA "Get a Free Quote"
   (apunta a la propia página). Sin anclas a secciones del home.
3. **Hero compacto** `.page-hero`: ancho completo, bajo (2.75rem de
   padding ≈ 160–190 px), fondo oscuro con resplandor dorado (misma
   gramática que el hero del home), `h1` **"Get a quote"** con `quote` en
   dorado y el párrafo intro como lead centrado. El `h2` aprobado
   **"Let's Plan Your Move."** (skill `dr-moving-forms`) se conserva sobre
   la tarjeta del formulario.
4. **`quote-form.js` intacto**: no se tocaron `name`, `id`, clases
   (`form-step`, `hidden`, `conditional-group`, `form-error`) ni estilos
   inline que el script alterna. Los `<legend>` se dividieron en
   `<span class="step-kicker">` + `<span class="step-title">` (el texto
   legible por lector de pantalla es equivalente; ningún JS lee legends).

### 9.2 Archivos

| Archivo | Acción |
|---|---|
| `en/request-a-quote/index.html` | Modificado: favicon, `home.css` + `quote.css`, `<body class="home">`, header/menú corto, hero, `h1`→`h2`, legends con spans, footer de 4 columnas con `icon.jpeg`, call-button SVG, `navigation.js` → `home.js` |
| `public/css/quote.css` | **Creado** (~500 líneas). Hero, página, tarjeta del formulario, progreso, campos, checkboxes, grupos condicionales, errores, navegación, responsive — 100 % con scope `body.home` |
| `public/css/home.css`, `public/js/home.js` | Solo actualizado el comentario de alcance (ahora incluyen la página de cotización). Sin cambios de reglas ni de lógica |
| `redesign.md` | Este apartado |

**No se modificaron** `main.css`, `components.css`, `responsive.css`,
`quote-form.js`, `calculator.js`, `config.js`, ni ningún otro HTML
(`/es/`, `/es/solicitar-presupuesto/`, `/en/request-received/` intactos).

### 9.3 Bugs encontrados en el camino y corregidos (en `quote.css`)

1. **Los errores por campo nunca se veían.** `components.css` define
   `.form-error { display: block }` (línea 113) y lo redefines
   `.form-error { display: none }` (línea 251); gana el último. Se
   restaura `display: block` y se oculta solo cuando está vacío
   (`:empty`), que es como lo limpia `quote-form.js`.
2. **`<fieldset>` con el borde nativo del navegador.** Ningún CSS del
   proyecto lo resetea; los pasos del formulario se mostraban con el
   borde "groove" por defecto. `border: none; padding: 0` en `.form-step`.
3. **Foco de campo poco claro.** `components.css` dejaba
   `border-color: transparent` + outline amarillo (contraste bajo sobre
   blanco). Ahora: borde tinta + anillo doble (dorado interior + tinta
   exterior, contraste AA).
4. **Estado inválido borraba la flecha del `<select>`.** La regla de
   inválido usaba el shorthand `background:`; cambiado a
   `background-color`.

### 9.4 Detalles de diseño del formulario

- Fondo de página `--color-surface` y formulario como **tarjeta blanca**
  (radio 18px, borde, sombra), contenedor de 760px.
- Progreso: barra de 10px con relleno en degradado dorado; indicador en
  mayúsculas. `#form-status` vacío no ocupa espacio (`display:none`) y se
  muestra como banner rojo cuando hay errores de validación.
- Legend = chip dorado ("Step N of 4") + título en tipografía display.
- Campos: padding generoso, radio 10px, hover, foco doble anillo; selects
  con chevron propio (SVG data-URI, sin dependencias del SO).
- Checkboxes personalizados: cuadro tinta con check dorado, fila con
  borde y hover; grupos condicionales como panel interior con fondo
  `--color-surface`.
- Navegación: `Previous` a la izquierda, `Next`/`SUBMIT MY REQUEST` a la
  derecha con separador superior; `:disabled` al 45 % de opacidad (el JS
  deshabilita `Next` hasta validar el paso). En ≤560px pasa a rejilla de
  2 columnas con el submit a ancho completo.
- Transición de paso (`opacity`/`translateY`) solo con
  `prefers-reduced-motion: no-preference`; `responsive.css` ya anula las
  duraciones bajo `reduce`.
- En ≤768px, `padding-bottom` extra en `.quote-page` para que el botón
  flotante de llamada no tape el submit.

### 9.5 Verificación realizada

- **HTTP**: `/en/request-a-quote/`, `/en/`, `/es/`,
  `/es/solicitar-presupuesto/`, `/en/request-received/`,
  `quote.css`, `home.css`, `home.js` → **200** con el `Content-Type`
  correcto (servidor local `static-web-server.exe`).
- **Aislamiento**: `/es/`, `/es/solicitar-presupuesto/` y
  `/en/request-received/` **no** cargan `quote.css`; `/es/solicitar-presupuesto/`
  sigue usando `navigation.js`; `/en/` no carga `quote.css`. La página de
  cotización ya no referencia `navigation.js`.
- **Integridad del formulario**: 47 atributos `name=` antes y después
  (idénticos); todos los `id` que usa `quote-form.js` presentes;
  etiquetas balanceadas (div/fieldset/nav/form/button/label/… todos
  cuadrados).
- **CSS**: `quote.css` 66 llaves abiertas / 66 cerradas; `home.css`
  182/182; **0 selectores sin scope** `body.home`; las 31 clases del
  archivo existen en el HTML.
- **JS**: `node --check` en `home.js` y `quote-form.js` sin errores
  (solo comentarios cambiados en el primero).

### 9.6 Pendientes

- Revisión visual en navegador a 375 / 768 / 1024 / 1440 px (menú,
  footer, tarjeta del formulario, estados de validación y prefill desde
  la calculadora) — sin automatización de navegador en el proyecto.
- El endpoint sigue siendo `YOUR_FORMSPREE_ID_PLACEHOLDER`; el envío real
  no se puede probar hasta que el propietario configure Formspree.

---

## 10. Extensión del rediseño a `/es/solicitar-presupuesto/` (5.ª iteración)

> **Estado: EJECUTADO.** Replica en la página de cotización en español el
> mismo plan de §9 (header/menú corto, hero compacto, formulario en
> tarjeta), reutilizando `home.css` + `quote.css` sin tocar el CSS ni el
> JS compartido.

### 10.1 Decisiones

1. **Mismo mecanismo que §9**: `<body class="home">`, enlaces a
   `home.css` + `quote.css` (este último cargado después para ganar en
   cascada), `navigation.js` → `home.js`. **`quote.css` no necesitó
   cambios funcionales**: no contiene texto ni reglas específicas de
   idioma, así que ambas páginas comparten el archivo tal cual (solo se
   actualizó su comentario de alcance).
2. **Nav corta en español**: Inicio · Solicitar Presupuesto
   (`aria-current="page"`) · English (pill) · CTA "Solicitar Presupuesto
   Gratis" (apunta a la propia página). Sin anclas a secciones del home.
3. **Hero**: `h1` "Solicita tu **presupuesto**" (`presupuesto` en dorado
   vía `<span class="accent">`) con el párrafo intro existente como lead,
   movido desde la sección del formulario. Se conserva el `h2` aprobado
   **"Vamos a planificar tu mudanza."** sobre la tarjeta del formulario.
4. **`quote-form.js` intacto**: mismos `name`/`id`, mismas clases y
   valores; solo se dividieron los `<legend>` en
   `<span class="step-kicker">` + `<span class="step-title">` ("Paso N de
   4" + título del paso), igual que en §9.

### 10.2 Archivos

| Archivo | Acción |
|---|---|
| `es/solicitar-presupuesto/index.html` | Modificado: favicon, `home.css` + `quote.css`, `<body class="home">`, header/menú corto, hero, `h1`→`h2`, legends con spans, footer de 4 columnas (anclas `/es/#…`), call-button SVG, `navigation.js` → `home.js` |
| `public/css/quote.css` | Solo el comentario de alcance (ahora indica que lo cargan ambas páginas de cotización) |
| `public/css/home.css`, `public/js/home.js` | Solo el comentario de alcance |
| `redesign.md` | Este apartado |

**No se modificaron** `main.css`, `components.css`, `responsive.css`,
`quote-form.js`, `calculator.js`, `config.js` ni ningún otro HTML.

### 10.3 Detalles de idioma

- Todo el texto visible es español; verificado **0 cadenas en inglés**
  filtradas ("Get a Free Quote", "Request a Quote", "Step 1 of 4",
  "SUBMIT MY REQUEST", "Previous/Next", "Open menu", "Call Now").
- `data-label-open`/`data-label-close` del menú en español ("Abrir
  menú"/"Cerrar menú"); `aria-label` de secciones, progreso y call-button
  en español.
- Footer copiado del home en español con las cuatro columnas; las anclas
  apuntan a `/es/#servicios`, `/es/#como-funciona` y `/es/#por-que-nosotros`
  (§8.5: los IDs de ancla en español se conservan).
- Metadatos, hreflang y `robots: noindex` originales intactos.

### 10.4 Verificación realizada

- **HTTP**: `/es/solicitar-presupuesto/`, `/es/`, `/en/`,
  `/en/request-a-quote/`, `/en/request-received/` y
  `/es/solicitud-recibida/` → **200**. La página servida incluye
  `quote.css`, `home.js` y `.page-hero`; ya **no** referencia
  `navigation.js`.
- **Aislamiento**: `/es/`, `/en/` y las dos páginas de confirmación
  siguen **sin** `quote.css`. (La comprobación de aislamiento de §9.5
  reflejaba el estado anterior: entonces
  `/es/solicitar-presupuesto/` aún no cargaba `quote.css`.)
- **Integridad del formulario**: 47 atributos `name=` antes y después —
  idénticos y en el mismo orden; todos los `id` que usa `quote-form.js`
  presentes; 16 tipos de etiqueta balanceados.
- **CSS/JS**: `home.js` pasa `node --check` (solo comentarios cambiados);
  `quote.css` sin cambios funcionales (66 llaves abiertas / 66 cerradas,
  0 selectores sin scope `body.home` — verificado en §9.5).

### 10.5 Notas y pendientes

- **§8 quedó desactualizado**: su línea de estado dice "PLANIFICADO —
  aún no ejecutado", pero el código muestra que la extensión a `/es/` ya
  se ejecutó (`es/index.html` usa `body.home` + `home.css` + `home.js`, y
  el renombrado neutro de §8.3 está hecho). Conviene actualizar esa línea
  al revisar §8.
- Revisión visual en navegador (375 / 768 / 1024 / 1440 px) y prefill
  desde la calculadora en español — pendiente igual que en §9.6.
- El endpoint sigue siendo `YOUR_FORMSPREE_ID_PLACEHOLDER`.

---

## 11. Extensión del rediseño a las páginas de confirmación (6.ª iteración)

> **Estado: EJECUTADO.** Aplica el mismo patrón de §9/§10 a
> `/en/request-received/` y `/es/solicitud-recibida/`: header/menú corto,
> hero compacto con chip de estado, tarjeta de confirmación, footer de 4
> columnas y call-button. (Estructura y ubicación del CSS acordadas con el
> propietario antes de ejecutar: **hero + tarjeta** y **ampliar
> `quote.css`**.)

### 11.1 Decisiones

1. **Estructura hero + tarjeta**:
   - **Hero** `.page-hero` con chip `.page-hero-kicker` ("Request
     received" / "Solicitud recibida" — estado factual tomado del título
     de la ruta, no contenido nuevo), el `h1` aprobado actual como
     titular (acento dorado en "Contacting"/"contactar") y el párrafo 1
     como lead.
   - **Sección** `.confirmation` como tarjeta blanca centrada sobre
     `--color-surface`: badge dorado con check, párrafo 2 literal y el
     enlace de retorno convertido en botón `.btn btn-primary`.
2. **Reutilización sin duplicar**:
   - Chip = mismo estilo que `.step-kicker`, en nueva regla
     `.page-hero-kicker` (en dorado porque va sobre fondo oscuro;
     `.step-kicker` usa `gold-deep` sobre blanco).
   - Badge = clase `.benefit-icon` ya existente en `home.css` (scoped a
     `body.home`, no al home) + el SVG de check del home. Cero CSS nuevo
     para el badge.
   - Estilos nuevos en `quote.css`, cuyo comentario de alcance pasó a
     "flujo de cotización: solicitud + confirmación" (4 páginas).
3. **Texto aprobado intacto**: `h1`, párrafo 1, párrafo 2 y texto del
   enlace se movieron/convertieron **byte-idénticos** (verificado contra
   `git show HEAD:`). No se inventó contenido; el único texto nuevo es
   el chip de estado y los `aria-label` descriptivos.
4. **Scripts**: solo `config.js`, `main.js`, `home.js` + script del año.
   Estas páginas nunca cargaron `calculator.js`/`quote-form.js` (no hay
   formulario) y no se añade `navigation.js`. La redirección al éxito
   (`window.location.href` en `quote-form.js` + rutas en `config.js`) no
   cambió: las rutas siguen idénticas.
5. **Nav sin `aria-current`** (ningún ítem del menú es la página actual);
   el CTA apunta a la página de cotización de su idioma
   (`/en/request-a-quote/` / `/es/solicitar-presupuesto/`).

### 11.2 Archivos

| Archivo | Acción |
|---|---|
| `en/request-received/index.html` | Reestructurado: favicon, `home.css` + `quote.css`, `<body class="home">`, header/menú corto, hero con chip, tarjeta con badge, footer de 4 columnas, call-button SVG, `home.js` |
| `es/solicitud-recibida/index.html` | Ídem, en español |
| `public/css/quote.css` | `+ .page-hero-kicker`, `+ bloque "13. Confirmation pages"` (responsive renumerado a 14), `+ padding móvil con holgura para el call-button`; comentario de alcance ampliado. 72 llaves abiertas / 72 cerradas |
| `public/css/home.css`, `public/js/home.js` | Solo comentarios de alcance |
| `redesign.md` | Este apartado |

**No se modificaron**: `main.css`, `components.css`, `responsive.css`,
`quote-form.js`, `config.js`, `calculator.js` ni ningún otro HTML. Los
metadatos, canonical, hreflang y `robots: noindex` de ambas páginas
quedan intactos.

### 11.3 Verificación realizada

- **HTTP**: las 4 páginas del flujo + `/en/` + `/es/` → **200**. Las de
  confirmación se sirven con `home.css`, `quote.css`, `home.js`, hero y
  tarjeta; **sin** `navigation.js`.
- **Copia aprobada byte-idéntica**: `h1`, párrafo 1, párrafo 2 y enlace
  de retorno comparados contra `git show HEAD:` en ambas páginas → OK.
- **Idioma**: 0 cadenas del otro idioma (EN sin
  "Gracias/Solicitud/Regresar…"; ES sin
  "Thank You/Return to homepage/Get a Free Quote…").
- **CSS**: `quote.css` 72/72 llaves y **0 selectores sin scope**
  `body.home`; `content:` solo `""`; `home.css` 182/182.
- **JS**: `node --check home.js` sin errores (solo comentarios).
- **Integridad**: etiquetas balanceadas; las 30 clases de cada página
  existen en algún CSS (los hooks `footer-nav`/`footer-services` no
  tienen regla propia — igual que en el resto del sitio, sus hijos
  `.footer-grid a/h3` sí están estilados); metadatos `noindex`,
  canonical y hreflang presentes.
- **Redirección**: `config.js` sigue apuntando a estas rutas.

### 11.4 Notas y pendientes

- **§9.5 y §10.4 quedan desactualizados** en su frase de aislamiento
  ("las páginas de confirmación siguen sin `quote.css`"): desde §11 sí
  lo cargan. El resto de sus comprobaciones sigue vigente.
- Revisión visual en navegador (375 / 768 / 1024 / 1440 px) — pendiente
  como en §9.6 y §10.5.
- El endpoint sigue siendo `YOUR_FORMSPREE_ID_PLACEHOLDER`; la
  redirección real al éxito no se puede probar sin él.

---

## 12. Página 404 alineada con el diseño (7.ª iteración)

> **Estado: EJECUTADO.** `404.html` (raíz, **única** para ambos idiomas —
> regla explícita en `docs/technical/architecture.md`: "Do not add
> language-specific 404 routes") pasa de un stub con estilos inline a la
> capa visual completa del sitio.

### 12.1 Qué cambió

| Antes | Ahora |
|---|---|
| Sin header, sin footer, sin favicon | Header/menú corto, footer de 4 columnas, call-button, favicon |
| `font-family: system-ui` en atributo `style` inline | `<body class="home">` + `home.css` + `quote.css` (tipografía, botones y tokens del sitio) |
| Solo dos enlaces de texto | Hero `.page-hero` + tarjeta `.confirmation` con acciones |
| Sin JavaScript | `config.js` + `main.js` + `home.js` + script del año |

- **Hero**: `h1` "404 — Page not found" (acento dorado en "404", mismo
  texto que antes) y lead = frase original literal "The page you are
  looking for does not exist."
- **Tarjeta**: "The link may be broken or the page may have been moved."
  + botón primario "Return to the homepage →" (`/en/`) + botón de idioma
  "Español" (`/es/`).
- **Idioma**: `lang="en"` con contenido EN (inglés primario, coherente
  con el redirect de raíz a `/en/`); el acceso ES es el conmutador
  "Español" en nav, tarjeta y footer-bottom — sin texto español mezclado
  (verificado: 0 acentos crudos fuera de las etiquetas de idioma).
- **Paths root-relative** (`/public/…`): obligatorio, porque la página se
  sirve para cualquier URL perdida anidada.
- Metadatos intactos: `title`, `robots: noindex, nofollow`, canonical
  `/404.html`.
- `quote.css`: `.confirmation-actions` gana `display:flex` + `gap` +
  `justify-content:center` para la fila de 2 botones; en las dos
  páginas de confirmación (un solo botón) el resultado visual es
  idéntico.
- Comentarios de alcance actualizados en `home.css`, `home.js` y
  `quote.css` (ahora incluyen `/404.html`).

### 12.2 Verificación

- **`GET /ruta-inexistente` → 404 con el nuevo cuerpo** (4671 bytes,
  `confirmation-card` presente, sin el stub `system-ui`), comprobado con
  `curl` contra la instancia configurada (`server-config.toml` →
  `page404 = "404.html"`) y contra la instancia del puerto 80. Nota: la
  primera lectura con `Invoke-WebRequest` devolvió "cuerpo vacío" — era
  un artefacto de PowerShell al leer streams de error, no del servidor.
- `/404.html` → **200**; las 6 páginas del flujo + `quote.css` → **200**.
- CSS: llaves balanceadas (72/72 y 182/182), **0 selectores sin scope**
  `body.home`; `node --check home.js` sin errores.
- Página: etiquetas balanceadas; las 28 clases existen en algún CSS (los
  hooks `footer-nav`/`footer-services` sin regla propia, igual que en
  todo el sitio); **0** estilos inline; **0** rutas relativas.

### 12.3 Pendiente

- Revisión visual en navegador — pendiente como §9.6, §10.5 y §11.4.
- `docs/deployment/checklist.md:11` ("Unknown paths show the single root
  `404.html` with HTTP 404") queda **verificado en local**; en producción
  sigue pendiente como el resto del checklist de despliegue.
