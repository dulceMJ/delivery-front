# Delivery Frontend

Aplicación web para la gestión y seguimiento de entregas, desarrollada con **Angular 19**. Permite administrar usuarios, registrar paquetes, asignar entregas y consultar su estado y ubicación en tiempo real.

## Tecnologías utilizadas

- Angular 19
- TypeScript
- PrimeNG
- RxJS
- Socket.IO Client
- Leaflet
- HTML y CSS

## Funcionalidades

### Administrador
- Inicio de sesión con autenticación mediante JWT.
- Consulta de usuarios con rol de repartidor.
- Registro y asignación de paquetes.
- Consulta de todos los paquetes registrados.
- Seguimiento de repartidores en el mapa.
- Actualización en tiempo real de los estados de los paquetes.

### Repartidor
- Inicio de sesión con autenticación mediante JWT.
- Consulta de paquetes asignados.
- Actualización del estado de los paquetes.
- Envío de ubicación en tiempo real durante las entregas.

## Arquitectura

El frontend se comunica con una API REST desarrollada en Node.js y Express, además de utilizar Socket.IO para la comunicación en tiempo real.

El backend utiliza:

- **PostgreSQL:** almacenamiento de usuarios y paquetes.
- **Prisma ORM:** acceso y gestión de datos en PostgreSQL.
- **MongoDB:** almacenamiento de ubicaciones y registros de seguimiento.
- **JWT:** autenticación y control de acceso según roles.

Repositorio del backend:  
https://github.com/dulceMJ/back-deliver

## Requisitos previos

Antes de ejecutar el proyecto, asegúrate de tener instalado:

- Node.js
- npm
- Angular CLI 19

## Instalación

Clona el repositorio:

```bash
git clone https://github.com/dulceMJ/delivery-front.git
```

Accede al directorio:

```bash
cd delivery-front
```

Instala las dependencias:

```bash
npm install
```

## Servidor de desarrollo

Inicia el servidor local:

```bash
ng serve
```

Abre el navegador en:

```text
http://localhost:4200/
```

La aplicación se actualizará automáticamente cuando realices cambios en los archivos fuente.

**Importante:** Para utilizar todas las funcionalidades, el backend debe estar instalado y ejecutándose en `http://localhost:4000`.

## Compilación

Para generar la compilación del proyecto:

```bash
ng build
```

Los archivos compilados se almacenarán en el directorio `dist/`.

## Pruebas

Para ejecutar las pruebas unitarias:

```bash
ng test
```

## Estructura general

```text
src/
└── app/
    ├── guards/
    ├── interceptors/
    ├── pages/
    │   ├── admin/
    │   ├── auth/
    │   └── delivery/
    └── services/
```
## Usuarios de prueba

El sistema utiliza autenticación JWT y maneja dos roles:

- **Administrador:** administra usuarios y paquetes, asigna entregas y consulta el seguimiento en tiempo real.
- **Repartidor:** consulta sus paquetes asignados, actualiza sus estados y comparte su ubicación.

Para obtener credenciales de demostración, es necesario solicitarlas al autor del proyecto.

Puedes iniciar sesión con las siguientes cuentas de demostración:

| Rol | Correo electrónico | Contraseña |
|---|---|---|
| Administrador | admin@gmail.com | admin123 |
| Repartidor | delivery1@gmail.com | delivery123 |

Estas cuentas permiten probar las funcionalidades correspondientes a cada rol.
## Repositorios

- Frontend: https://github.com/dulceMJ/delivery-front
- Backend: https://github.com/dulceMJ/back-deliver

**Importante:** La aplicación desplegada se conecta al backend alojado en Render. Para ejecutar el proyecto localmente, configura el backend y las variables de entorno correspondientes.