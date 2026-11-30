# Mi cuenta · Suscripción — 0.7.0

La vista de elección de plan toma la composición de «6.3 Perfil de usuario Qimera - Suscripción - Elegir Plan.png». La vista activa sigue «6.4 Perfil de usuario Qimera - Suscripción - Activa.png», ambos de 01_Mockups.

La cabecera combina texto editable sobre papel rosa, gato, trama de puntos y sello. Los beneficios comunes aparecen junto a Mensual y Anual; este último lleva fondo rosa y corona. Premium y Coleccionista aparecen debajo como ediciones con extra físico. La vista activa muestra plan y renovación en una tarjeta rosa, gestión y cancelación debajo, y beneficios al costado. Al final permanece la franja sobre suscripción opcional y Muro gratuito. Los bloques se reorganizan a una columna en móvil.

Se conservan las condiciones acordadas:

- Estándar Mensual: $15.000 CLP/mes.
- Estándar Anual: precio y porcentaje de descuento pendientes.
- Premium: $25.000 CLP por edición, revista y accesorio, un mes de beneficios; después Estándar Mensual a $15.000 CLP/mes, salvo cancelación.
- Coleccionista: $55.000 CLP por edición, revista y prenda, un mes de beneficios; después Estándar Mensual a $15.000 CLP/mes, salvo cancelación. Selección y tallas por confirmar.
- El extra físico no se repite en la renovación. La fecha aparecerá cuando exista una suscripción real; el prototipo no inventa una fecha ni un período pagado.
- El Muro es gratuito. Las acciones siguen siendo pruebas locales sin contratación ni cobros.

La implementación se limita a account-subscription.js y account-subscription.css. account.js conecta la vista y permite desplegar los planes con foco en el título y aria-expanded. La vista pública de suscripción para visitantes conserva su presentación anterior. Los demás apartados del perfil conservan su HTML; los archivos existentes de Revista, Entrevistas, Colección, Colaboradores, Comunidad, tipografías y estado no se modifican.

El gato se presenta mediante un recorte SVG del mockup original, guardado sin modificar en assets/recursos/suscripcion-collage.png. El recorte muestra únicamente la ornamentación; el resto de la página se compone de HTML. El sello utiliza el recurso original ya incorporado. El marco del perfil y el retrato completo de Macarena se conservan.

Validación: node scripts/check.mjs pasó 3270 comprobaciones, con sintaxis de 17 módulos y 329 referencias de recursos. Se probaron las seis modalidades de acceso, las confirmaciones de las cuatro suscripciones, gestión sin cambio inmediato, cancelación confirmada o descartada, renovación de Premium/Coleccionista y persistencia de perfil, guardados y carrito. La comparación de las demás vistas de cuenta pasó sin diferencias. El archivo independiente y el ZIP se regeneran con los recursos incluidos.

La revisión visual en Chrome está pendiente: esta sesión no dispone de una conexión de navegador. Los puntos de adaptación están definidos en CSS; no se afirma una validación visual de escritorio o móvil.
