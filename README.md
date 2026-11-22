# JoanMotors — landing page y aplicación frontend

Sitio responsivo en español, sin dependencias ni compilación. HTML semántico, variables CSS, componentes reutilizables en JavaScript y recursos SVG locales. No requiere imágenes, fuentes ni servicios externos.

## Publicar en Netlify

1. Descomprime el archivo ZIP.
2. Arrastra la carpeta `joanmotors` a la zona de despliegue manual de Netlify (Netlify Drop). `index.html` debe quedar en la raíz de la carpeta publicada.
3. Abre la URL HTTPS que genere Netlify.

Para despliegue desde Git, usa la raíz del sitio como directorio de publicación y deja vacío el comando de construcción. La configuración incluida establece las cabeceras de seguridad. Si integras proveedores externos, actualiza la política únicamente con los orígenes necesarios.

## Probar localmente

Sirve esta carpeta con un servidor estático en localhost, por ejemplo Live Server de tu editor. La creación de cuentas requiere Web Crypto en HTTPS o localhost. No dependas de abrir el HTML con doble clic.

## Funciones incluidas

- Navegación móvil, enlaces de sección y enlace para saltar al contenido.
- Hero ilustrado con SVG, llamadas a la acción y beneficios.
- Seis productos de ejemplo, filtros por auto/moto y búsqueda por nombre, código, categoría o compatibilidad, con tolerancia a tildes.
- Registro validado: nombre, correo, teléfono, tipo de vehículo, marca, modelo, año, contraseña, confirmación y consentimiento.
- Visualización de contraseñas, errores asociados a campos, carga y confirmación.
- Inicio y cierre de sesión de demostración. Conserva la pieza elegida al registrarse o iniciar sesión.
- Encargo de una pieza del catálogo o personalizada, cantidad entera de 1 a 99, notas y resumen antes de confirmar.
- Confirmación con identificador de demo e historial por cuenta durante la vida de la pestaña.
- Diálogos nativos accesibles, cierre con Escape, foco controlado y reducción de movimiento.
- Pie de página y aviso de privacidad explicando las limitaciones del prototipo.

## Demo frontend: no servicio de producción

No existe backend, envío de solicitudes, autenticación real, reserva de stock, correo, WhatsApp ni pagos. Los datos permanecen en memoria de la pestaña y se borran al recargar o cerrarla. No se usa almacenamiento persistente ni cookies. No ingreses datos personales ni contraseñas reales.

Las contraseñas de demo no se guardan en texto plano: se utiliza una huella PBKDF2 con sal aleatoria mediante Web Crypto. Esta simulación no proporciona autenticación ni autorización seguras: el usuario controla su navegador. No debe utilizarse para proteger datos o gestionar clientes reales.

El catálogo, los códigos, las compatibilidades, el stock y los horarios son ilustrativos. Las marcas identifican ejemplos de compatibilidad, no afiliaciones. Deben verificarse con la tienda y las referencias del fabricante. La entrega rápida es un mensaje comercial solicitado, no un plazo garantizado. No se inventaron dirección, teléfono ni correo comercial.

## Convertirlo en una aplicación real

Antes de aceptar clientes:
- Conecta registro e inicio de sesión a un proveedor de identidad o backend seguro. Gestiona sesiones en servidor con cookies seguras HttpOnly; no almacenes contraseñas en el cliente.
- Guarda clientes y encargos en una base de datos, con validación, autorización por usuario, protección CSRF donde corresponda, límites de solicitudes y controles antiabuso.
- Sustituye el registro de demo por una API de encargos. Muestra éxito solo tras la aceptación del servidor; agrega reintentos controlados y prevención de duplicados.
- Integra notificaciones y administración si se necesitan.
- Actualiza catálogo, referencias, stock, precios y horarios con información verificable.
- Publica un aviso de privacidad revisado para la jurisdicción correspondiente y configura conservación y ejercicio de derechos.
- Quita los avisos de demo únicamente después de implementar y comprobar estas funciones.

Netlify aloja el frontend estático. Por sí solo no convierte estas cuentas ni encargos en un sistema persistente. No se ha desplegado este sitio en una cuenta de Netlify.

## Archivos y personalización

- `index.html`: contenido, formularios, ilustración y diálogos.
- `styles.css`: colores, dimensiones y tipografía en `:root`; componentes y puntos de adaptación a móvil.
- `app.js`: catálogo, estado temporal, validaciones y flujo de encargos. Los productos se editan en la lista inicial.
- `favicon.svg`: icono de marca.
- `netlify.toml`: publicación estática y cabeceras de seguridad.

Los textos introducidos por el usuario se insertan como texto, no como HTML. No hay manejadores inline ni scripts inline. Compatible con navegadores modernos con soporte de `dialog`, Web Crypto y CSS Grid.
