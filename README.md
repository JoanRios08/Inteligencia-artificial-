# JoanMotors — app de pedidos de repuestos

Aplicación responsive, mobile-first, exclusiva para JoanMotors. HTML, CSS y JavaScript puro, sin dependencias de ejecución, fuentes externas ni backend. Permite buscar, seleccionar, editar e importar pedidos, validar compatibilidad y stock de ejemplo, revisar un resumen explicable y **simular** el envío exclusivamente a JoanMotors.

## Abrir en 30 segundos

1. Descomprime el proyecto y abre `index.html` en un navegador moderno con JavaScript activado.
2. Pulsa **Modo de prueba → Ejecutar pruebas rápidas**: muestra 37 comprobaciones aisladas, sin modificar tu pedido.
3. Pulsa **Agregar pedido de ejemplo**: añade 2 filtros y 3 bujías para Toyota Corolla 2020. En un pedido vacío: **5 unidades, 55,05 USD**.
4. Completa nombre, correo y teléfono con datos ficticios; confirma la casilla de simulación.
5. Pulsa **1. Validar y ver resumen**, lee los seis pasos y el resumen, y pulsa **2. Simular envío a JoanMotors**.
6. Revisa la confirmación y descarga, si quieres, el comprobante JSON. No se transmite nada al comercio.

Se probó la apertura directa desde archivo. Si tu navegador o entorno restringe archivos locales, sirve esta carpeta con un servidor estático. Ejemplo opcional, desde la carpeta del proyecto:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8000`. Python o Node no son necesarios para usar la app en un alojamiento estático.

## Archivos

- `index.html`: estructura, formularios, diálogos, accesibilidad y política de seguridad.
- `styles.css`: diseño mobile-first, variables CSS, estados y adaptación responsive.
- `core.js`: catálogo y motor de reglas; compartido por la app y las pruebas.
- `app.js`: interacción, carrito, importación atómica, estados, explicación y comprobante.
- `tests.js`: 36 pruebas del motor; ejecutables con Node o desde la interfaz, que añade una prueba de renderizado DOM (37 en total).
- `ejemplos/`: siete archivos válidos e inválidos para comprobar la importación.
- `verificacion.json`: resultados obtenidos durante la revisión en Chromium.
- `netlify.toml`: configuración de alojamiento estático y cabeceras de seguridad.
- `README.md`: instrucciones, criterios y límites.

## Los cinco criterios, visibles y verificables

El objetivo de diseño es **Nivel 5 / Excelente**. La aplicación hace explícitos los criterios, pero no declara una certificación externa ni garantiza seguridad absoluta. Los porcentajes indicados son los pesos solicitados; no se inventa un peso para precisión.

| Criterio | Implementación | Cómo verificar |
| --- | --- | --- |
| Alta precisión y consistencia | Cantidades y años estrictos; códigos del catálogo; precios en centavos enteros; agrupación por código y vehículo; demanda de stock agregada entre vehículos; motor único para entrada manual y archivos. | Pruebas de 3 unidades, varios ítems, 999 unidades, 200 filas, límite exacto de stock y formatos equivalentes. |
| Explicabilidad · 20% | Panel “¿Cómo procesó el sistema tu pedido?” con seis pasos: campos, compatibilidad, repetidos, stock, subtotales, reglas uniformes y destino. Resumen previo y comprobante auditable. | Validar un pedido y comparar cada precio × cantidad con el subtotal y total. |
| Robustez y seguridad · 20% | Validación de esquema, longitud, tipo, límites, caracteres de control y UTF-8. Solo CSV/TXT/JSON. Importación todo-o-nada. Texto no confiable mediante `textContent`; sin `innerHTML` ni evaluación de contenido. CSP sin scripts inline, conexiones, objetos ni envío de formularios. | Cargar ejemplos inválidos; probar cantidades negativas o decimales, códigos inexistentes, precios/destinatarios externos y notas con etiquetas. |
| Ética y equidad · 15% | Precio por código, reglas por compatibilidad y stock. Nombre, ubicación, dispositivo y formato no intervienen en los importes. Sin cuentas, perfiles, descuentos ocultos ni recargos personales. | Comparar entrada manual/CSV/JSON, distintos nombres y datos de dispositivo/ubicación en pruebas del motor. |
| UX/UI · 15% | Mobile-first, navegación por anclas, barra móvil de pedido, búsqueda, filtros, botones de al menos 44 px de alto, etiquetas, foco visible, diálogos nativos, estados de carga/validado/enviado y errores comprensibles. Respeta movimiento reducido. | Recorrer el flujo con teclado y móvil; cambiar un dato tras validar y comprobar que envío se deshabilita. |

## Reglas de negocio

- **Empresa y destino fijo:** JoanMotors. No hay campo de destinatario editable ni ruta de envío configurable desde archivos.
- **Moneda de ejemplo:** USD. Los valores del catálogo están en centavos enteros: 1.290 significa 12,90 USD. Todos los cálculos usan enteros seguros; la conversión a formato monetario es únicamente de presentación.
- **Cantidades:** enteros entre 1 y 999 por código/marca/modelo/año, incluidas las filas agrupadas. Sin signos, decimales, notación exponencial ni cantidades cero. La demanda total de cada código entre vehículos debe ser menor o igual al stock.
- **Vehículo obligatorio por ítem:** marca, modelo y año. Años permitidos: 1980–2027; además deben pertenecer al rango de aplicaciones del producto. Espacios exteriores y mayúsculas se normalizan. No se adivina compatibilidad.
- **Máximo:** 200 filas por archivo y por pedido evaluado. Archivos de hasta 128 KiB. Repetidos se agrupan por código + marca + modelo + año.
- **Sin stock:** no se permite agregar ni importar el producto. Stock de demo no se reduce tras la simulación, porque no representa inventario real.
- **Totales:** únicamente repuestos. Envío e impuestos **no cotizados**, no “gratuitos” ni “incluidos”. Sin descuentos ni recargos por cliente.
- **Contacto:** nombre 1–80 caracteres; correo válido de hasta 120; teléfono de 7–15 dígitos, con separadores permitidos; notas opcionales de hasta 600 caracteres. No hay envío real de correo/WhatsApp.
- **Revalidación:** cualquier cambio del pedido, contacto o consentimiento deshabilita el envío hasta nueva validación. La carga o el envío bloquean controles durante la operación; se evita doble clic de envío.
- **Carga atómica:** primero se analiza la lista, luego se verifica junto con el carrito. Si falla, no se modifica el carrito. Una carga inválida tampoco invalida una validación previa si nada cambió.

## Formatos de importación

CSV/TXT UTF-8, con encabezado en este orden (también admite `;`, BOM UTF-8, CRLF y comillas de CSV):

```csv
codigo,cantidad,marca,modelo,anio
JM-A001,2,Toyota,Corolla,2020
JM-A004,3,Toyota,Corolla,2020
```

JSON: un arreglo de objetos con **únicamente** estos cinco campos. No se aceptan precios, claves adicionales, destinatarios externos ni objetos de configuración:

```json
[
  {"codigo":"JM-A001","cantidad":2,"marca":"Toyota","modelo":"Corolla","anio":2020},
  {"codigo":"JM-A004","cantidad":3,"marca":"Toyota","modelo":"Corolla","anio":2020}
]
```

No se admite Excel binario, PDF ni imágenes. Para Excel, exporta primero como CSV UTF-8. TXT debe contener la misma tabla delimitada; no se interpreta lenguaje natural.

## Ejemplos incluidos y resultados esperados

Importar desde un pedido vacío, salvo que se indique lo contrario:

| Archivo | Resultado |
| --- | --- |
| `pedido-pequeno.csv` | 2 filtros + 3 bujías; 5 unidades; 55,05 USD. |
| `pedido-grande-200-filas.csv` | 200 filas se agrupan en 1 ítem; 200 filtros; 2.580,00 USD. |
| `pedido-motos.json` | 1 kit + 2 juegos de pastillas; 3 unidades; 112,30 USD. |
| `invalido-cantidad.csv` | Rechaza cantidad negativa; carrito intacto. |
| `invalido-compatibilidad.csv` | Rechaza filtro Toyota para Honda Civic; carrito intacto. |
| `invalido-stock-agregado.csv` | Rechaza 1.598 filtros entre Corolla/Yaris por stock de 1.500. |
| `invalido-destinatario.json` | Rechaza campo externo `destinatario`; carrito intacto. |

La importación **suma** al pedido actual. Para comparar importes exactos, usa un pedido vacío. El botón de plantilla descarga el mismo pedido pequeño.

## Pruebas

Desde la carpeta del proyecto, si tienes Node:

```bash
node tests.js
```

Resultado verificado: **36/36** pruebas del motor. La interfaz añade la comprobación de etiquetas renderizadas como texto: **37/37**.

Se verificaron también **18 grupos de comprobaciones en navegador**: filtros, incompatibilidad, edición, reversión de cantidad, importación CSV/JSON, importaciones rechazadas, errores de contacto, notas literales, revalidación, estado de carga, envío local sin red, descarga y exactitud del comprobante, reinicio, 200 filas, diálogo y foco, errores de JavaScript y apertura directa. Detalle en `verificacion.json`.

Se comprobaron anchos de 320, 360, 390, 430, 680, 768, 1024, 1280 y 1440 px, sin desbordamiento horizontal de la página y con altura mínima de 44 px en botones visibles. Se revisaron visualmente capturas de escritorio, móvil, diálogo, confirmación y centro de pruebas.

**Límites de la verificación:** Chromium 149 con vistas emuladas; no dispositivos físicos ni todos los navegadores; no auditoría externa, evaluación jurídica, certificación de accesibilidad o prueba de un backend inexistente. Se recomienda probar Safari/iOS, Firefox y TalkBack/VoiceOver antes de una publicación comercial.

## Seguridad y privacidad

- Se preserva texto literal en notas; no se interpreta HTML. Esto es preferible a eliminar caracteres legítimos o confiar solo en filtros de palabras.
- Los campos numéricos y códigos tienen listas/reglas estrictas. La entrada JSON nunca se mezcla como configuración; claves adicionales, incluidas las de prototipo, se rechazan.
- Política CSP: recursos locales, sin scripts inline ni evaluación dinámica, sin conexiones de datos (`connect-src 'none'`), sin objetos embebidos ni envío HTML de formularios. La cabecera de Netlify añade protección contra embebido en otros sitios y MIME sniffing.
- No cookies, localStorage, sessionStorage, rastreadores, geolocalización, pagos ni peticiones de red para los pedidos. Al cargar desde alojamiento, el servidor recibe las peticiones normales de archivos estáticos y puede registrar accesos; la app no controla esos registros.
- El pedido, contacto y último comprobante están solo en memoria de la pestaña. Al recargar/cerrar se pierden. “Crear otro pedido” limpia los datos de la app; no borra archivos que el usuario haya descargado.
- La descarga del comprobante contiene los datos de contacto y notas que escribiste. Guárdalo y compártelo solo si quieres; usar datos ficticios en la demo.
- Una app frontend no protege contra una persona que modifica su propio navegador o el código fuente. Para ventas reales, el servidor debe recalcular precios, validar disponibilidad/compatibilidad, fijar JoanMotors como destino autorizado y aplicar autenticación/autorización, rate limiting, logs, idempotencia y políticas de privacidad. No se deben confiar los valores enviados por el cliente.

## Publicar en Netlify

- Con Netlify Drop, arrastra la carpeta que contiene `index.html` y sus CSS/JS, sin necesidad de compilar. Comprueba las cabeceras de seguridad del sitio; un despliegue manual puede requerir configurar las cabeceras por separado.
- Con un repositorio, usa la raíz del proyecto como carpeta publicada y ningún comando de compilación. `netlify.toml` está incluido para este flujo.
- Mantén juntos `index.html`, `styles.css`, `core.js`, `tests.js` y `app.js`. No cambies la política CSP a `unsafe-inline` o `unsafe-eval`.

## Pasar de demo a producción

Sustituye el catálogo de ejemplo por datos oficiales y conecta una API propia autorizada **solo de JoanMotors**. Debes validar otra vez en servidor cada ítem, importe, stock, compatibilidad, consentimiento y contacto; confirmar costos de envío/impuestos y seguridad operativa. Ajusta `connect-src` únicamente al dominio autorizado de esa API. No basta con cambiar el texto de “simulado”: el envío real y los pagos requieren implementación y comprobación independiente.

No se inventaron teléfonos, correos comerciales, domicilios ni horarios de JoanMotors. Los datos de contacto del cliente se usan exclusivamente para el resumen local.
