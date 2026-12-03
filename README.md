# VisualHTML.Class

Proyecto de prácticas de desarrollo web con HTML, CSS, JavaScript y Bootstrap.

- **Catálogo** con carrito local, cantidades y totales en soles.
- **Registro y acceso de práctica** mediante alias ficticios en el navegador.
- **Sesión 2** con ejemplos interactivos de tipos primitivos de JavaScript.
- **Sesión 6** con carrusel Bootstrap y tabla de inventario filtrable, ordenable y paginada.

La demo funciona sin servidor de aplicación, cuentas reales ni pagos. El repositorio conserva las vistas originales y los ejercicios en `S2 - JS/` y `SESIÓN 6/`. [Créditos de las fotografías](site/assets/media/CREDITOS.md).

## Ejecutar en local

```sh
destino=$(mktemp -d)
python3 scripts/build_site.py "$destino"
python3 -m http.server 5501 --directory "$destino"
```

Abre [localhost:5501](http://localhost:5501).

## Hecho por

<a href="https://github.com/James20i789"><img src="https://avatars.githubusercontent.com/u/197356014?v=4" width="64" height="64" alt="Avatar de James Rios"></a>

© 2026 **James Rios** · Programador en desarrollo y autor de las prácticas de VisualHTML.Class - LABORATORIO.

[@James20i789 en GitHub](https://github.com/James20i789) · [Instagram](https://www.instagram.com/jamechouu.rs__/) · [Facebook](https://web.facebook.com/james.alfredo.3979489/)
