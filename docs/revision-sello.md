# Sello del suscriptor — 0.7.1

El usuario indicó que el sello anterior resultaba recargado, poco integrado al perfil y con forma y tamaño inadecuados. Se reemplaza la pegatina cuadrada por una etiqueta horizontal de proporción 1586:992. Su altura a 300 px de ancho es de aproximadamente 188 px, frente a los 300 px del recurso anterior.

La base nueva es una ilustración generada con transparencia: papel crema y rosa, un pequeño lazo dibujado, cinta de cuadros y franja negra. El logo rosa original de Qimera se integra como un recurso separado, conservando su archivo. «Aprobado por» y «Exclusivo» son texto web; no se generan sus letras dentro de la ilustración. El nombre de la marca queda protagonista y se reducen los detalles pequeños.

El mismo componente se usa en el resumen del perfil y en la cabecera de Suscripción. Esta última pasa de 135–190 px de ancho a 210–250 px, con proporciones horizontales para conservar espacio para el collage del gato. El componente tiene una descripción accesible completa y sus capas decorativas no se anuncian por separado.

La lógica mantiene el sello reservado a Mensual, Anual, Premium y Coleccionista. El perfil sin suscripción conserva su identificación anterior. El marco de la foto, la diagramación, las fuentes de los botones, los precios, los accesos y las confirmaciones no cambian. La pegatina original se conserva como archivo, sin modificar.

Implementación: account-seal.css; componente Q.subscriberSeal en account.js; uso del componente y tamaños del sello en account-subscription.js y account-subscription.css. La nueva base está en assets/recursos/sello-editorial-base.png.

Validación: node scripts/check.mjs pasó 3271 comprobaciones, incluidos los seis estados de acceso y las operaciones de suscripción y perfil ya cubiertas. Se comprobó que los demás archivos JS/CSS existentes conservaran sus hashes. El archivo independiente y el ZIP incluyen el nuevo recurso. La base ilustrada se inspeccionó durante su generación; la revisión visual del componente en Chrome está pendiente porque esta sesión no dispone de conexión de navegador.
