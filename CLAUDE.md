# CLAUDE.md

Cuenta regresiva: Cuenta regresiva al Año Nuevo con alarma y voz. Ver `README.md` para uso y estructura.

## Reglas compartidas (obligatorias)

@.core-ai/reglas/base.md
@.core-ai/reglas/react-vite.md
@docs/conventions.md

Vienen del submódulo `.core-ai`. **Si `.core-ai/` está vacío, las reglas no se cargaron**:
antes de cualquier otra cosa ejecuta `git submodule update --init` y lee
`.core-ai/reglas/base.md` y `.core-ai/reglas/react-vite.md`. Las reglas comunes no se
editan aquí, sino en el repositorio `core-ai`.

## Mapa del código

**Si un cambio altera este mapa, actualízalo en el mismo merge request.**

```
App.tsx  ── estado: hora actual, prueba en curso y sonido
  ├─ lib/countdown.ts  (próximo Año Nuevo y tiempo restante; lógica pura)
  ├─ lib/audio.ts      (alarma y voces; sync(target) se llama en cada tic)
  │    └─ lib/privateVoice.ts  (descifra assets/voz-privada.bin con la clave)
  ├─ Confetti.tsx      (festejo)
  └─ ui.tsx            (Button)
```

La prueba solo cambia `target`: recorre el mismo código que la cuenta de verdad.

### Recetas

- **Cambiar la voz**: editar y ejecutar `scripts/generar-voces.sh`, o reemplazar los `.mp3` de
  `src/assets/voces/` con los mismos nombres.
- **Cambiar la voz privada**: ver «Voz privada» en `README.md`.
- **Cambiar los segundos finales**: `FINAL_SECONDS` en `lib/countdown.ts` y una voz por número.
