# SIGIE — Frontend (Módulo de Noticias)

Interfaz web del sistema **SIGIE** para la gestión de **noticias institucionales**:
panel administrativo (CRUD de noticias y categorías) y una vista pública de solo
lectura, con internacionalización (ES/EN) y modo oscuro. Construido con Angular
usando componentes standalone y signals.

> **Proyecto académico.** Trabajo en equipo de **3 personas** para el curso
> **Desarrollo de Software IV** — Proyecto académico 1, II semestre 2026,
> Universidad de Costa Rica.

## Demo en vivo

> Instancia académica desplegada en Oracle Cloud (Nginx + systemd).
> Puede no estar siempre disponible.

- **Vista pública:** http://129.146.102.12/publico/noticias — catálogo de noticias, filtros y detalle.
- **Panel administrativo:** http://129.146.102.12/ — clic en **Ingresar** e iniciar sesión como `ADMIN`.

## Equipo

- José Andrés Ramírez Jiménez — [@Jose01R](https://github.com/Jose01R)
- [@Sebas17z-x](https://github.com/Sebas17z-x)
- [@adrianpiedra-dev](https://github.com/adrianpiedra-dev)

## Stack

- **Angular 22** — componentes standalone y signals
- **TypeScript**
- **Vitest** (pruebas unitarias)

## Arquitectura

| Capa | Carpeta | Responsabilidad |
| --- | --- | --- |
| Dominio (modelos) | `src/app/domain/` | Interfaces TS que reflejan los DTO del backend. |
| Servicios HTTP | `src/app/services/` | Llamadas a la API, manejo de CSRF y credenciales. |
| Componentes | `src/app/news/`, `news-category/`, `public/`, `menu/`, `auth/` | Vistas y validaciones de UI. |
| Rutas / Guard | `app.routes.ts`, `guards/auth.guard.ts` | Navegación y protección de la vista administrativa. |
| Estado UI | `services/ui-state.service.ts`, `auth-state.service.ts` | Idioma (ES/EN), modo oscuro y sesión en cliente. |

## Características

- Panel administrativo protegido por guard de autenticación.
- Manejo de CSRF y credenciales contra el backend.
- Vista pública de noticias (acceso anónimo, solo lectura).
- Internacionalización ES/EN y modo oscuro.

## Requisitos

- Node.js y npm.
- Backend de SIGIE en ejecución (por defecto `http://localhost:8084/`).
  Ajusta la URL de la API en `src/environment.ts`.

## Instalar y ejecutar

```bash
npm install
ng serve
```

Abre el navegador en `http://localhost:4200/`.

## Pruebas

```bash
ng test
```
