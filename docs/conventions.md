# Convenciones propias de Cuenta regresiva

Las reglas comunes están en
[core-ai](https://github.com/danielsalvador14/core-ai/tree/main/reglas) y se cargan desde el
submódulo `.core-ai`. Aquí solo va lo que es exclusivo de este proyecto.

## Tiempo y audio

- El tiempo restante siempre se calcula con `Date.now()`; nunca se acumulan intervalos.
- Los sonidos se programan por adelantado con Web Audio, no con temporizadores: así suenan a
  tiempo aunque la pestaña esté oculta.
- Cada voz de un número dura menos de 0.7 s para no encimarse con el siguiente.
- `voz-propia/` (grabaciones y clave) **nunca** se commitea: solo su versión cifrada. El
  repositorio es público y un archivo cifrado viejo sigue en el historial con su clave vieja.
- No hay hojas para imprenta ni ajustes guardados: esas reglas de `react-vite.md` no aplican.

## Antes de abrir el merge request

- [ ] Se hizo una prueba completa con el botón **Probar**, con sonido.
