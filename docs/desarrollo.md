# Desarrollo y pruebas

Abrí [index.html](../index.html) con el navegador. El juego funciona sin servidor
y sin instalar dependencias. Las fuentes están en [src/](../src/) y la portada,
el ícono y las capturas en [images/](../images/).

Para probar un cruce puntual, elegí **Probar niveles** en la portada. Podés combinar
los cinco niveles con cualquier comida y dificultad sin modificar la campaña.

## Guardado

[partida.js](../src/partida.js) administra el progreso, las preferencias y los
récords del navegador. Si otra pestaña ya cambió la partida, el juego vuelve a
la portada y avisa antes de seguir. Elegí **Continuar** para retomar la partida
actual.

Si ves el aviso de progreso temporal, mantené esa pestaña abierta. Si falta
espacio para guardar el récord, liberá espacio sin borrar los datos del juego
y elegí **Continuar** para volver a pasar el final e intentar guardar de nuevo.

## Verificar el juego

Desde la raíz del repositorio, con Node.js 24, ejecutá

```sh
node test/pruebas.cjs
node scripts/preparar.cjs
node test/publicacion.cjs
```

El primer comando simula cruces, entregas, recargas y conflictos entre pestañas.
El segundo copia los recursos a `dist/` y ajusta las rutas. El último comprueba
esa carpeta, las imágenes del README y la política de carga de recursos de la
web y del HTML portátil. Para probar las vistas previas de redes, pasá la misma
URL pública HTTPS como argumento a los dos últimos comandos.

### Prueba opcional en navegador

Después de preparar `dist/`, ejecutá `node test/navegador.cjs` con el módulo
`playwright` y Chromium disponibles. Si usás Chrome instalado, definí la variable
de entorno `PLAYWRIGHT_CHANNEL` con el valor `chrome`. El juego y las pruebas
anteriores siguen funcionando sin instalar paquetes.

La prueba abre las fuentes, la web de `dist/` y un HTML portátil temporal en
perfiles aislados. Comprueba la orientación de pantalla, los controles táctiles,
el teclado, la pausa y la continuación de la campaña entre dos pestañas.
Usa archivos locales y no publica nada.

## Publicación

[GitHub Actions](../.github/workflows/quality.yml) verifica las propuestas de cambio
y las actualizaciones de `main`. Al actualizar `main`, publica solo `dist/` en Pages
y compara cada archivo servido con el que pasó las pruebas.

Una ejecución manual corre las pruebas. Para publicar también, elegí la rama
`main` y marcá **Publicar en Pages**.
