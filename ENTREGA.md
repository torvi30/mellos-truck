# 🚛 MELLOS TRUCK S.A.S. — DOSSIER DE ENTREGA FINAL DE PROYECTO

> **Estado del Proyecto:** ✅ **100% Operativo, Probado y Desplegado en Producción**  
> **Fecha de Validación:** Noviembre 2026  
> **URL Pública en Producción:** [https://mellos-truck.web.app](https://mellos-truck.web.app)  
> **Acceso Administrativo:** [https://mellos-truck.web.app/admin/login](https://mellos-truck.web.app/admin/login)

---

## 1. 🔑 Credenciales y Accesos Oficiales

| Rol | Correo Electrónico | Contraseña | Enlace de Acceso |
| :--- | :--- | :--- | :--- |
| **Administrador Master** | `admin@mellostrucks.com` | `123456789` | [/admin/login](https://mellos-truck.web.app/admin/login) |

*Nota: Desde el panel administrativo o Firebase Authentication, el cliente puede cambiar la contraseña en cualquier momento o crear nuevos operadores con rol Taller / Recepción.*

---

## 2. 🌐 Arquitectura Técnica de Entrega

La plataforma opera bajo una **arquitectura Serverless de alto rendimiento** (Cero costos fijos de servidor, disponibilidad 99.99%):
- **Frontend SPA:** React 18 + Vite + Tailwind CSS (Estilo Dark Industrial Cinematográfico).
- **Base de Datos en Tiempo Real:** Google Cloud Firestore (8 colecciones activas y pobladas con datos reales).
- **Autenticación:** Firebase Authentication (Tokens JWT y sesiones persistentes).
- **Almacenamiento de Multimedia & CDN:** Cloudinary CDN (Direct Upload unsigned optimizado WebP/AVIF) con respaldo transparente en Google Cloud Storage.
- **Hosting & SSL:** Google Firebase Hosting con CDN global y certificados HTTPS automáticos.

---

## 3. 📦 Módulos Entregados y Funcionalidades Verificadas

### A. Portada y Showroom Comercial
- **Slider Interactivo Antes / Después:** Comparador táctil y de arrastre de transformaciones de mulas.
- **Hotspots 360° Interactivos:** Puntos visuales sobre la tractomula para ver detalles de bomper, viseras, rines y cornetas.
- **Rastreador de Mula por Placa:** Modal público donde el conductor o dueño ingresa su placa (ej: `WTL-892`) y conoce en tiempo real el porcentaje de avance y fase de su camión en patio.
- **Cotizador Rápido & Carrito Container:** Selección de repuestos y envío directo de cotización estructurada por WhatsApp.

### B. Gestión de Taller & Patio (Kanban)
- **Tablero Kanban Interactivo:** Columnas de flujo (Recepción, Corte Láser/Soldadura, Montaje, Acabados, Entregado).
- **Ficha Técnica de Orden:** Vinculación de cliente, placa, repuestos consumidos del inventario y costo de mano de obra.
- **Generación de Magic Links:** Enlace público único para enviar al dueño del vehículo por WhatsApp con fotos del avance.

### C. Container & Control de Inventario
- **Catálogo de Repuestos y Accesorios:** Precios, stock actual y alerta configurable de stock mínimo.
- **Carga de Imágenes Directa:** Soporte para subir fotos desde celular o PC directo a Cloudinary.
- **Descuento Automático:** Integrado con las órdenes de trabajo del taller.

### D. Facturación Proforma y Certificados 4K
- **Facturas Proforma con QR:** Generación de recibos con desglose de repuestos y mano de obra listos para imprimir o exportar a PDF.
- **Certificado de Transformación Oficial:** Hoja membretada con especificaciones técnicas y sello de calidad para entregar al cliente junto con la mula.

### E. CMS Administrable (Landing Editor)
- Edición en tiempo real desde `/admin/landing` de:
  - Número de WhatsApp y mensajes predeterminados.
  - Barra de anuncios superior (ofertas / avisos de cupos).
  - Textos del Hero, testimonios y proyectos destacados.
  - Dirección física, horarios y coordenadas de Waze / Google Maps.

---

## 4. 🧪 Diagnóstico de Salud del Sistema

Se incluye en el proyecto una herramienta de validación automatizada:
```bash
cd client
node test-firebase.mjs
```
**Resultado del diagnóstico:**
- ✅ Conexión con Cloud Firestore: **OK (8/8 colecciones sincronizadas)**
- ✅ Autenticación Firebase: **OK (Credenciales admin verificadas)**
- ✅ Servidor CDN Cloudinary: **OK (Preset activo)**
- ✅ Build de Vite: **0 errores / 100% optimizado**
- ✅ Reglas de Seguridad: **Desplegadas y validadas**

---

## 5. 🛠️ Comandos de Mantenimiento

Para el equipo de desarrollo o futuras actualizaciones:

```bash
# 1. Instalar dependencias
npm install
npm --prefix client install

# 2. Ejecutar localmente en desarrollo
npm run dev
# -> Disponible en http://localhost:5173

# 3. Compilar para producción
npm run build

# 4. Desplegar nueva versión a Firebase Hosting y Reglas
npm run deploy
```

---

*Proyecto desarrollado con altos estándares de calidad gráfica, código limpio y arquitectura en la nube lista para producción inmediata.*
