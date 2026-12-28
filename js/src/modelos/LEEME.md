Fuente de los modelos 3D de los demás equipos (`modelos/*.glb`, menos `era.glb`).

1. `pip install bpy pillow numpy fonttools brotli`
2. Copiar `../era/lib.py` a esta carpeta y crear `tx/` y `out/`. `python3 ../era/tex.py` y `python3 tex4.py` crean las texturas (`python3 tx5.py` agrega la malla y la tela del interior del casco).
3. `git show d1af1e9:modelos/<equipo>.glb` entrega el modelo de partida; pasarlo por `gltf-transform dequantize` y guardarlo en `base/`. `python3 mk.py <equipo> --ao` lo toma, aplica las mejoras de `f_<equipo>.py` y crea `out/<equipo>_raw.glb`, `out/<equipo>-sombra.webp` y `out/<equipo>.json` (lado y centro de la sombra, para la tabla `PISO`). El dosificador y las capas se arman completos, sin archivo base.
4. `npx @gltf-transform/cli optimize out/<equipo>_raw.glb ../../../modelos/<equipo>.glb --compress meshopt --texture-compress false --simplify false --palette false --join false --flatten false --instance false`
5. Si un modelo cambia, subir `VER` en `js/src/visor3d.mjs` y compilar de nuevo el visor.
