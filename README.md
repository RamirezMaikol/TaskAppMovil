# Offline-first Kanban App

Aplicación móvil de gestión de tareas estilo Kanban construida con React Native (Expo) enfocado en un entorno Android offline-first y Clean Architecture.

## Características
- Sincronización offline-first mediante API y base de datos local embebida.
- Arquitectura limpia (Domain, Data, Presentation, Store).
- Módulos nativos de Android: `AvatarView` (componente nativo interactivo) y `CameraModule` (módulo de plataforma para captura de fotos).
- Manejo de estados y filtros de UI en memoria con Zustand.

## Instrucciones de Instalación
1. Clona este repositorio público de GitHub y navega al interior del proyecto.
2. Descarga e instala dependencias ejecutando: `npm install`
3. Genera la integración nativa y el entorno Android ejecutando: `npx expo prebuild --clean` (Importante para regenerar `android/` en caso de errores en la plataforma destino).
4. El proyecto usa módulos nativos customizados, por tanto **no** se ejecuta en la app Expo Go estándar. Debes tener tu entorno Android configurado (Android Studio y un Emulador abierto o un dispositivo Android conectado por USB).
5. Lanza el proyecto nativamente con: `npx expo run:android`.

## Arquitectura Offline-First y SQLite / Realm
Se eligió **Realm** como motor de persistencia local porque al ser orientado a objetos y puramente reactivo (mediante observables / suscriptores locales en variables rebotadas a nivel de react hooks (`useQuery`), es extremadamente ideal para UI de listas instantáneas.
Bajo nuestra filosofía y arquitectura, la fuente de la verdad absoluta recae **solamente** en la base de datos Realm: la API externa de pruebas (`dummyjson.com`) se invoca de forma transparente al usuario únicamente para hidratar la app en el listado inicial. Las tareas de UI jamás conocen nada sobre la API; leen y emiten mutations directas a la DB, permitiendo con ello que el funcionamiento y cambio de estado o adición de fotografías pueda ser guardado al vuelo 100% desconectado de la web.

## Uso de IA supervisada
- **Antigravity (Google DeepMind)**: Automatización inicial en la estructura del código, inyección de andamiaje base y corrección de bloqueos causados nativamente.
  - Implementación de React Native Bridge para `AvatarView` calculando dinámicamente colores de hex hashes en Kotlin para Android nativo y comunicándolos hacia el `TaskItem.tsx`.
  - Redacción de Test suites basados en Jest y de lógica de hidratación robusta con `@realm/react` en paralelo con `Zustand` en `TaskStore.ts`.
- La **supervisión humana** aportó el molde de la arquitectura (Clean Architecture), la selección de dependencias apropiadas (`Realm` en lugar de Async Storage), la revisión de código crítico respecto a permisos de archivo temporales en `CameraModule.kt` y `file_paths.xml`, además del control de bifurcaciones de los comandos CLI del proyecto.
