<div align="center">

# Code Strokes

### Software escalable para operaciones reales

Portfolio profesional de **Victor Manuel García Rojas**, Full-Stack Developer / Software Engineer especializado en aplicaciones empresariales, plataformas ERP, CRM y POS, APIs REST y automatización de procesos.

[Ver portfolio](https://codestrokes.tech) · [GitHub](https://github.com/GRVictor) · [LinkedIn](https://linkedin.com/in/victor-garc%C3%ADa-245150357) · [Contacto](mailto:grojasvictor@gmail.com)

</div>

---

## Sobre mí

Soy Ingeniero en Desarrollo y Gestión de Software y trabajo como Full-Stack Developer, desarrollando soluciones web empresariales de extremo a extremo.

Mi experiencia se ha centrado en sistemas ERP, CRM y POS personalizados, participando en frontend, backend, bases de datos, APIs, arquitectura, despliegue e infraestructura. Busco construir software que no sólo funcione técnicamente, sino que también simplifique procesos y responda a necesidades reales del negocio.

Actualmente trabajo en **Tecnologías Plásticas Jorial**, donde participo en el desarrollo y evolución de su plataforma web corporativa y de sistemas empresariales personalizados.

## Proyecto principal

### Monsync — Punto de venta e inventario

Punto de venta para negocios mexicanos que reúne caja, inventario por sucursal, crédito a clientes y facturación CFDI 4.0. La aplicación está disponible en Windows y en el navegador.

El personal puede seguir cobrando y emitiendo tickets cuando se interrumpe la conexión. Las ventas se sincronizan cuando vuelve internet.

[Consultar el caso de estudio](https://codestrokes.tech/proyectos/plataforma-empresarial-erp-crm-pos) · [Sitio oficial](https://monsync.com.mx/) · [Abrir aplicación](https://app.monsync.com.mx/)

### JORIAL — Plataforma web y catálogo digital B2B

Sitio corporativo en producción con más de 4,300 productos, búsqueda, filtros por categoría y fichas con presentaciones comerciales. Los compradores pueden reunir artículos y cantidades en una lista y solicitar una cotización sin crear una cuenta.

`Next.js` `React` `TypeScript` `Tailwind CSS` `Laravel` `Filament`

[Ver sitio](https://www.jorial.com.mx) · [Consultar el caso de estudio](https://codestrokes.tech/proyectos/sitio-corporativo-catalogo-jorial)

### Metal Festival Landing Page

Proyecto personal de práctica frontend desarrollado en 2024 para presentar un festival ficticio de música metal. Incluye navegación por secciones, programación por escenarios, galería dinámica y opciones visuales de boletos.

`HTML5` `Sass` `JavaScript` `Gulp` `NPM`

[Ver proyecto](https://grvictor.github.io/metal_festival/) · [Consultar repositorio](https://github.com/GRVictor/metal_festival)

## Stack tecnológico

**Frontend**

`React` `Angular` `TypeScript` `JavaScript` `HTML5` `CSS3`

**Backend y datos**

`Laravel` `PHP` `APIs REST` `MySQL`

**Arquitectura empresarial**

`MVC` `ERP` `CRM` `POS` `Automatización de procesos`

**Infraestructura y herramientas**

`Linux` `DigitalOcean` `VPS` `Docker` `Git`

## Este portfolio

El sitio está diseñado como una presentación profesional orientada a producto. En lugar de limitarse a enumerar tecnologías, documenta qué se construyó, qué problema buscaba resolver y cuál fue mi participación.

Características principales:

- Caso de estudio profesional con contenido verificable.
- Navegación responsive y accesible.
- Modos claro y oscuro.
- Animaciones vinculadas al scroll con soporte para movimiento reducido.
- Metadata, imagen Open Graph, sitemap y robots configurados.
- Contenido desacoplado de los componentes para facilitar su mantenimiento.

### Tecnologías del sitio

`Next.js 16` `React 19` `TypeScript` `Tailwind CSS 4` `shadcn/ui` `Motion` `Lucide`

## Estructura

```text
src/
├── app/          Rutas, páginas y metadata
├── components/   Componentes del sitio y UI
├── config/       Identidad y configuración general
├── data/         Proyectos, experiencia y tecnologías
├── lib/          Utilidades
└── types/        Modelos de contenido
```

## Desarrollo local

```bash
npm install
npm run dev
```

Verificación de producción:

```bash
npm run lint
npm run build
```

La URL pública se configura mediante:

```env
NEXT_PUBLIC_SITE_URL=https://codestrokes.tech
```

### Conectar Spotify

Crea una app personal con Web API en el Dashboard de Spotify. Registra la URL de redirección `http://127.0.0.1:4382/callback` y ejecuta desde la raíz del proyecto:

```bash
node scripts/connect-spotify.mjs TU_CLIENT_ID
```

Abre `http://127.0.0.1:4382/` y autoriza la cuenta cuyo historial quieres mostrar. El script guarda `SPOTIFY_CLIENT_ID` y `SPOTIFY_REFRESH_TOKEN` en `.env.local`. Reinicia Next.js para comprobar la tarjeta. El flujo PKCE no necesita Client Secret. Mientras el servidor local esté encendido, consulta la reproducción cada 15 segundos, aunque cierres la pestaña. Las observaciones locales persisten al reiniciar el servidor.

Para producción, configura las mismas dos variables en Netlify en el contexto Production y con alcance Functions donde el plan lo permita. Marca el refresh token como secreto y vuelve a desplegar. El comando de compilación de Netlify retira ambas variables del proceso de Next.js para evitar que las guarde la caché de compilación. Netlify Blobs conserva las renovaciones de la autorización entre ejecuciones. En producción, la función programada spotify-playback consulta la reproducción una vez por minuto, incluso con el sitio cerrado. Conserva hasta seis observaciones temporales (la reproducción actual y cinco anteriores) durante un máximo de 48 horas. El portafolio las combina con el historial oficial. Una reproducción que empiece y termine entre consultas puede quedar fuera hasta que Spotify la reporte. Si Spotify pide reconectar, repite el comando y actualiza el token en Netlify.

## Contacto

- **Email:** [grojasvictor@gmail.com](mailto:grojasvictor@gmail.com)
- **LinkedIn:** [Victor García](https://linkedin.com/in/victor-garc%C3%ADa-245150357)
- **GitHub:** [@GRVictor](https://github.com/GRVictor)
- **Ubicación:** Estado de México, México

---

<div align="center">

Desarrollado bajo la marca **Code Strokes**.

</div>
