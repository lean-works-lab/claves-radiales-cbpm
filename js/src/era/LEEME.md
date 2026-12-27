Fuente del modelo 3D del 3M Scott Air-Pak X3 Pro (`modelos/era.glb`).

1. `pip install bpy pillow numpy fonttools brotli`
2. `mkdir tx && python3 tex.py` crea las texturas.
3. `python3 exp.py --ao` arma las 25 piezas y crea `era_raw.glb` y `sombra.webp` (sombra del piso, se copia a `modelos/era-sombra.webp`).
4. `npx @gltf-transform/cli optimize era_raw.glb ../../../modelos/era.glb --compress meshopt --texture-compress false --simplify false --palette false --join false --flatten false --instance false`
5. Si el modelo cambia, subir `v: "?v=4"` en `js/src/visor3d.mjs` y compilar de nuevo el visor.
