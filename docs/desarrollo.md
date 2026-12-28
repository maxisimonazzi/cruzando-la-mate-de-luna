# Desarrollo y pruebas

Abrí [index.html](../index.html) con el navegador. El juego funciona sin servidor
y sin instalar dependencias. Las fuentes están en [src/](../src/) y la portada,
el ícono y las capturas en [images/](../images/).

Para probar un cruce puntual, elegí **Probar niveles** en la portada. Podés combinar
los cinco niveles con cualquier comida y dificultad sin modificar la campaña.

## Verificar el juego

Desde la raíz del repositorio, con Node.js 24, ejecutá

```sh
node test/pruebas.cjs
node scripts/preparar.cjs
node test/publicacion.cjs
```

El primer comando simula cruces, colisiones, entregas y guardado. El segundo copia
los recursos que usa el juego a `dist/` y ajusta las rutas. El último comprueba
el contenido de esa carpeta y las imágenes del README. Para probar las vistas
previas de redes, pasá la misma URL pública HTTPS como argumento a los dos últimos
comandos.

## Publicación

[GitHub Actions](../.github/workflows/quality.yml) verifica las propuestas de cambio
y las actualizaciones de `main`. Al actualizar `main`, publica solo `dist/` en Pages
y compara cada archivo servido con el que pasó las pruebas.

Una ejecución manual corre las pruebas. Para publicar también, elegí la rama
`main` y marcá **Publicar en Pages**.
