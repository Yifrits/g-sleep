# G SLEEP

Registro de sueño de un toque: tres botones guardan la hora de fin del día, de acostarse y de despertar.
Es una app web instalable (PWA), sin paso de compilación y sin dependencias que instalar.

## Probar en tu computadora

Necesitas Node.js.

    npm start      # http://localhost:5173
    npm test       # pruebas de la lógica de horarios

## Instalar en el teléfono

La app debe estar publicada en una dirección HTTPS (por ejemplo GitHub Pages, Netlify o Cloudflare Pages).
Sube la carpeta tal cual; las rutas son relativas.

- Android (Chrome): menú ⋮ → *Instalar app*.
- iPhone (Safari): *Compartir* → *Añadir a pantalla de inicio*.

La primera carga necesita internet (React se descarga de cdnjs); después funciona sin conexión.

## Tus datos

Se guardan solo en el dispositivo (`localStorage`). No se sincronizan entre equipos.
Usa *Historial → Exportar JSON* para respaldarlos.

Para traer lo registrado en el artefacto de Claude: expórtalo allí y usa *Importar JSON* en la app.
(El objetivo de horas no se importa; ajústalo en *Mi progreso*.)

## Estructura

| Ruta | Contenido |
|---|---|
| `js/logic.js` | Cálculo de ciclos, promedios y validaciones |
| `js/app.js` | Interfaz (React) y almacenamiento |
| `css/styles.css` | Diseño |
| `sw.js`, `manifest.webmanifest`, `icons/` | Instalación y modo sin conexión |
