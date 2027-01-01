# Cuenta regresiva

Cuenta regresiva al Año Nuevo con alarma y voz.

[Abrir la aplicación](https://danielsalvador14.github.io/cuenta-regresiva/)

Toma la hora del sistema y cuenta hasta el 1 de enero. Cuando faltan 10 segundos suena la
alarma, una voz cuenta del 10 al 1 y dice «¡Feliz Año Nuevo!».

1. Pulsa **Activar sonido**: los navegadores no dejan sonar nada hasta que haces clic.
2. Pulsa **Probar** para ver y oír los últimos segundos sin esperar a medianoche.
3. Deja la pestaña abierta y el equipo encendido. Si recargas, activa el sonido otra vez.

## Voz privada

La app incluye una segunda voz, cifrada con AES-256. Quien escribe la clave la oye; sin clave
suena la voz generada. La clave no se guarda ni se envía: se descifra en el navegador.

Para usar tu propia voz, pon tus grabaciones en `voz-propia/` (`1.mp3` a `10.mp3` y
`feliz.mp3`) y ejecuta `node scripts/cifrar-voz.mjs`. La clave queda en
`voz-propia/clave.txt`; esa carpeta no se sube. Para cambiarla, edita el archivo y repite.

## Desarrollo

```bash
git clone --recurse-submodules https://github.com/danielsalvador14/cuenta-regresiva.git
npm install
npm run dev      # http://localhost:5173
npm run build    # chequeo de tipos + versión de producción en dist/
```

Cada cambio integrado a `main` se publica solo en GitHub Pages.

## Estructura

```
.core-ai/                  reglas compartidas (submódulo)
docs/conventions.md        reglas propias del proyecto
scripts/generar-voces.sh   genera las voces con espeak-ng y ffmpeg
scripts/cifrar-voz.mjs     cifra las grabaciones de voz-propia/
src/
  App.tsx                  estado global y pantalla
  assets/voces/            voces de la cuenta (1 a 10 y feliz); se pueden reemplazar
  assets/voz-privada.bin   voz privada cifrada
  components/              confeti y controles reutilizables (ui.tsx)
  lib/                     tipos, cálculo del tiempo y audio
```

Para contribuir, sigue las reglas de `.core-ai/reglas/` y [docs/conventions.md](docs/conventions.md).
