# Cuenta regresiva

Cuenta regresiva al Año Nuevo con alarma y voz.

[Abrir la aplicación](https://danielsalvador14.github.io/cuenta-regresiva/)

Toma la hora del sistema y cuenta hasta el 1 de enero. Cuando faltan 10 segundos suena la
alarma, una voz cuenta del 10 al 1 y dice «¡Feliz Año Nuevo!».

1. Pulsa **Activar sonido**: los navegadores no dejan sonar nada hasta que haces clic.
2. Pulsa **Probar** para ver y oír los últimos segundos sin esperar a medianoche.
3. Deja la pestaña abierta y el equipo encendido. Si recargas, activa el sonido otra vez.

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
src/
  App.tsx                  estado global y pantalla
  assets/voces/            voces de la cuenta (1 a 10 y feliz); se pueden reemplazar
  components/              confeti y controles reutilizables (ui.tsx)
  lib/                     tipos, cálculo del tiempo y audio
```

Para contribuir, sigue las reglas de `.core-ai/reglas/` y [docs/conventions.md](docs/conventions.md).
