"""Build and validate the static VisualHTML.Class site."""

import argparse
from html.parser import HTMLParser
from pathlib import Path
from shutil import copy2, copytree
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "site"
NAVIGATION = (
    ("index.html", "./", "Inicio"),
    ("productos.html", "productos.html", "Productos"),
    ("registro.html", "registro.html", "Registro"),
    ("login.html", "login.html", "Acceso"),
    ("sesion-2.html", "sesion-2.html", "Sesión 2"),
    ("sesion-6.html", "sesion-6.html", "Sesión 6"),
)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.labels = []
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if element_id := attrs.get("id"):
            if element_id in self.ids:
                raise ValueError(f"{self.path.name}: identificador repetido {element_id!r}")
            self.ids.add(element_id)
        if tag == "label":
            self.labels.append(attrs.get("for"))
        for key in ("href", "src"):
            if reference := attrs.get(key):
                self.links.append(reference)


def validate(output):
    pages = {path: Page(path) for path in output.glob("*.html")}
    for path, page in pages.items():
        for label in page.labels:
            if label not in page.ids:
                raise ValueError(f"{path.name}: etiqueta sin campo {label!r}")
        for reference in page.links:
            url = urlsplit(reference)
            if url.scheme or url.netloc:
                continue
            if url.path.startswith("/"):
                raise ValueError(f"{path.name}: usa una ruta relativa en {reference!r}")
            target = (path.parent / unquote(url.path)).resolve() if url.path else path
            if target.is_dir():
                target /= "index.html"
            if not target.is_relative_to(output) or not target.is_file():
                raise ValueError(f"{path.name}: recurso interno inexistente {reference!r}")
            if url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
                raise ValueError(f"{path.name}: ancla inexistente {reference!r}")


def build(output):
    if output == ROOT or ROOT.is_relative_to(output) or output.is_relative_to(SOURCE):
        raise ValueError("Usa un directorio vacío fuera de site/ y de la raíz del repositorio.")
    if output.exists() and (not output.is_dir() or any(output.iterdir())):
        raise ValueError(f"El destino debe ser un directorio vacío: {output}")

    output.mkdir(parents=True, exist_ok=True)
    copytree(SOURCE / "assets", output / "assets")
    copy2(ROOT / "asset/img/favicon.ico", output / "assets/favicon.ico")
    vendor = output / "assets/vendor"
    vendor.mkdir()
    copy2(ROOT / "SESIÓN 6/assets/css/bootstrap.min.css", vendor)
    copy2(ROOT / "SESIÓN 6/assets/js/bootstrap.bundle.min.js", vendor)

    header = (SOURCE / "partials/header.html").read_text(encoding="utf-8").strip()
    footer = (SOURCE / "partials/footer.html").read_text(encoding="utf-8").strip()
    for filename, _, _ in NAVIGATION:
        html = (SOURCE / filename).read_text(encoding="utf-8")
        if any(html.count(marker) != 1 for marker in ("<!-- site-header -->", "<!-- site-footer -->")):
            raise ValueError(f"{filename}: debe incluir una cabecera y un pie de página.")
        navigation = []
        for target, href, title in NAVIGATION:
            current = ' aria-current="page"' if target == filename else ""
            navigation.append(f'<a href="{href}"{current}>{title}</a>')
        page_header = header.replace("{{navigation}}", "\n      ".join(navigation))
        html = html.replace("<!-- site-header -->", page_header).replace("<!-- site-footer -->", footer)
        (output / filename).write_text(html, encoding="utf-8", newline="\n")

    validate(output)
    print(f"{len(NAVIGATION)} páginas comprobadas en {output}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="directorio de destino vacío")
    args = parser.parse_args()
    try:
        build(args.output.resolve())
    except (OSError, ValueError) as error:
        parser.exit(1, f"Error de compilación: {error}\n")
