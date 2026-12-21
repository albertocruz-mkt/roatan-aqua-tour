# Roatan Aqua Tours — Sitio web bilingüe

Sitio web **bilingüe (inglés / español)** para **Roatan Aqua Tours**, operador de tours y actividades en Roatán, Islas de la Bahía, Honduras. Diseñado para convertir visitantes (cruceristas y turistas) en reservas por WhatsApp.

Proyecto de portafolio de **Alberto Cruz / Marichal Growth Agency**.

## Secciones

- **Hero** con video de la isla y llamada a la acción para reservar por WhatsApp.
- **Tours y actividades** con precios reales tomados del flyer oficial: snorkeling, tours privados, East & West Island Tour, West Bay, West End, Glass Bottom Boat, Zipline/Sloth Park, Gumbalimba Park, Monkey & Sloth Park, Horseback Riding, entre otros.
- **Deportes acuáticos** (jet ski, kayak, paddleboard) con cotización por WhatsApp.
- **Renta de carros** por categoría (económico, SUV, van) con botón de cotización.
- **Por qué elegirnos**, **Cómo funciona**, **Galería**, **Preguntas frecuentes** y **Contacto**.
- Cambio de idioma EN/ES en el navegador, diseño responsive y animaciones al hacer scroll.

## Stack

- HTML5 + CSS3 + JavaScript vanilla (sin dependencias ni paso de build).
- Video e imágenes locales en `img/` y `video/`.
- Enlaces de reserva por WhatsApp (`wa.me`) con mensajes precargados.

## Uso

Abre `index.html` directamente en el navegador o sirve el sitio en local:

```bash
python -m http.server 8080
# http://localhost:8080
```

## Estructura

```
index.html      # Página única bilingüe
styles.css      # Estilos y responsive
script.js       # Cambio de idioma, navegación, enlaces de WhatsApp, animaciones
img/            # Fotos, flyer de precios y logo
video/          # Video de fondo del hero
```

## Notas

- Los textos se traducen con atributos `data-en` / `data-es` definidos en el HTML.
- Los precios y datos de contacto provienen del material publicitario del negocio; conviene confirmarlos con el cliente antes de publicar en producción (el brief interno del proyecto no se incluye en el repositorio).
