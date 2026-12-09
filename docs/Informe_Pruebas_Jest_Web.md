# Informe de pruebas Jest — frontend web Sporting

## Alcance y entorno

| Dato | Resultado |
|---|---|
| Aplicación | `frontend_web/frontend` — React 19 |
| Suite | Jest 30 + jsdom + React Testing Library |
| Fecha de ejecución | 9 de diciembre de 2026 |
| Comando | `npm test -- --coverage` |
| Suite ejecutada | `src/views/auth/LoginView.test.jsx` |
| Resultado | 7 pruebas aprobadas, 0 fallidas |
| Cobertura reportada | 75,40 % statements; 69,69 % branches; 60 % functions; 80 % lines |

Las pruebas montan la vista web de inicio de sesión en jsdom. `useAuth` y la navegación se sustituyen por mocks: se verifica el comportamiento de la interfaz, no las respuestas HTTP reales, el backend ni la base de datos. El alcance de esta corrida se limita al flujo de login y acceso a recuperación de contraseña; no representa ejecución Jest de los 33 casos funcionales completos.

## Objetivo y estrategia de prueba

El objetivo es comprobar la respuesta observable de `LoginView` ante una autenticación exitosa o fallida, la validación del formulario y la navegación a recuperación de contraseña. Jest ejecuta el componente en un DOM simulado (`jsdom`), React Testing Library lo monta y `user-event` simula escritura y clics como interacciones de usuario.

La suite reemplaza deliberadamente `useAuth` y `useNavigate` por funciones mock. Así se puede verificar qué credenciales entrega la vista, cómo presenta los errores y qué ruta solicita sin enviar tráfico a un servidor ni cambiar la URL real del navegador. `jest-dom` aporta aserciones de visibilidad. CSS e imágenes se sustituyen mediante los mapeos de Jest; no se prueban la carga visual ni el diseño real del navegador.

### Preparación y configuración

| Componente | Configuración relevante |
|---|---|
| Entorno | Jest 30.2 + `jest-environment-jsdom` |
| Selección de pruebas | `src/**/*.test.jsx` |
| Transformación JSX | `babel-jest`, presets `@babel/preset-env` y `@babel/preset-react` |
| Interacción | React Testing Library y `@testing-library/user-event` |
| Aserciones DOM | `@testing-library/jest-dom`, cargado desde `src/test/setup.js` |
| Dependencias visuales | CSS e imágenes mapeadas a mocks |
| Aislamiento | `clearMocks: true`; los mocks se configuran antes de cada prueba |

El archivo de prueba es `frontend_web/frontend/src/views/auth/LoginView.test.jsx`. La suite no monta el router ni el hook de autenticación real; la única vista bajo prueba es el componente de login.

## Resultados y trazabilidad

Los identificadores corresponden a `CP-001` a `CP-005` y `CP-027` de `Casos_Prueba (1).xlsx`. Los nombres de HU no aparecen en dicho archivo, así que no se asignan HU inventadas.

| ID de caso | Escenario Jest | Resultado | Límite / observación |
|---|---|---|---|
| CP-001 | Credenciales válidas: invoca login con correo y contraseña y navega al dashboard. | PASS | La respuesta exitosa se simula; no valida autenticación real ni persistencia. |
| CP-002 | Rechazo de credenciales: presenta el mensaje recibido y no navega. | PASS | Se mockea el mensaje de error; no se verifica código HTTP ni usuario real. |
| CP-003 | Cuenta desactivada: presenta el mensaje de cuenta inactiva y no navega. | PASS | Se mockea el error; no se verifica el estado de cuenta en la API. |
| CP-004 | Correo no registrado: presenta el mensaje recibido y no navega. | PASS — interfaz | Se comprueba el renderizado del mensaje, no la búsqueda real del correo en el backend. |
| CP-005 | Campos vacíos: muestra validación y no invoca login. | PASS | Valida el comportamiento cliente del formulario. |
| CP-027 | Rol `user`: realiza login y navega a `/dashboard`. | PASS — parcial | No monta ni verifica las secciones del panel estudiantil; ese alcance se cubrió con Cypress, no Jest. |
| Sin ID formal | Enlace de recuperación: navega a `/forgot-password`. | PASS | Prueba complementaria de navegación, sin ID equivalente en la plantilla de casos. |

No se ejecutaron con Jest los casos CP-006 a CP-026 ni CP-028 a CP-033. En particular, esta suite no cubre CRUD de usuarios/estudiantes, horarios, torneos, inscripción ni catálogo.

## Detalle de ejecución por prueba

Cada fila corresponde a una prueba individual de la única suite ejecutada. El resultado PASS acredita las aserciones de componente con mocks, no una operación de autenticación real.

| ID / escenario | Preparación e interacción | Resultado comprobado | Estado |
|---|---|---|---|
| CP-001 — credenciales válidas | `login` resuelve un usuario admin; se escriben correo y contraseña y se pulsa Iniciar Sesión. | `login` recibe ambos valores exactos y la vista solicita navegación a `/dashboard`. | PASS |
| CP-002 — contraseña/correo incorrecto | `login` rechaza con el mensaje de credenciales incorrectas; se completa y envía el formulario. | El mensaje de error queda visible y no se solicita navegación. | PASS |
| CP-003 — cuenta desactivada | `login` rechaza con mensaje de cuenta desactivada; se envían credenciales de una cuenta inactiva. | Se muestra el mensaje completo y no se solicita navegación. | PASS |
| CP-004 — correo no registrado | `login` rechaza con el mensaje de correo inexistente. | La vista presenta el mensaje recibido y no solicita navegación. La prueba no busca el correo en una base de datos. | PASS — interfaz |
| CP-005 — campos vacíos | Se renderiza la vista y se envía el formulario sin completar datos. | Aparece la validación de campos vacíos; `login` y `navigate` no son llamados. | PASS |
| CP-027 — rol `user` | `login` resuelve un usuario con rol `user`; se completan credenciales y se envía el formulario. | Se solicita navegación a `/dashboard`; no se monta el dashboard ni se comprueban sus secciones. | PASS — parcial |
| Complementaria — recuperación | Se pulsa el enlace “¿Olvidaste tu contraseña?” sin depender del hook real. | Se solicita navegación a `/forgot-password`. No tiene ID de caso equivalente en el libro. | PASS |

### Interpretación de resultados

- Los casos CP-001 a CP-004 comprueban el contrato entre el componente y la función `login` mockeada, más la presentación de mensajes.
- CP-005 comprueba validación previa a la llamada de autenticación.
- CP-027 verifica únicamente el resultado de navegación del rol `user`; no demuestra control de acceso ni contenido del panel.
- La interacción complementaria confirma el destino solicitado por el enlace, no el formulario de recuperación ni el envío de correo.
- La suite no hace solicitudes HTTP, no consulta ni altera datos y no prueba seguridad, expiración de tokens, carga real de imágenes, renderizado en navegador o accesibilidad completa.

## Evidencia visual

Jest/jsdom no captura imágenes del navegador. Las siguientes capturas son evidencia visual complementaria de la corrida Cypress anterior del mismo frontend; **no fueron generadas por Jest**. Las aserciones Jest se encuentran en `frontend_web/frontend/src/views/auth/LoginView.test.jsx`.

### CP-001 — Inicio de sesión válido

![Vista posterior al login válido](./Pruebas_Jest_Web/Evidencias/CP-001-login-exitoso.png)

### CP-002 — Credenciales incorrectas

![Mensaje de credenciales incorrectas](./Pruebas_Jest_Web/Evidencias/CP-002-login-credenciales-invalidas.png)

### CP-003 — Cuenta inactiva

![Mensaje de cuenta inactiva](./Pruebas_Jest_Web/Evidencias/CP-003-login-cuenta-inactiva.png)

### CP-005 — Campos vacíos

![Validación de campos vacíos](./Pruebas_Jest_Web/Evidencias/CP-005-login-campos-vacios.png)

### CP-027 — Panel de estudiante, referencia Cypress

![Panel del estudiante](./Pruebas_Jest_Web/Evidencias/CP-027-panel-estudiante.png)

## Cobertura de código

El reporte de Jest señaló:

| Archivo | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| `LoginView.jsx` | 79,54 % | 75,00 % | 60,00 % | 82,92 % |

| Conjunto medido por Jest | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| Archivos incluidos en el reporte de esta corrida | 75,40 % | 69,69 % | 60,00 % | 80,00 % |

Además de `LoginView.jsx`, el reporte incluye `AlertMessage.jsx` y los módulos de mock para estilos e imágenes. En esta corrida, Jest reportó líneas no cubiertas 18, 31, 69–70 y 98–165 de `LoginView.jsx`, y 10–11 y 25–26 de `AlertMessage.jsx`. Estos datos se refieren exclusivamente a los archivos instrumentados por esta configuración y **no son cobertura global del frontend ni porcentaje de casos de negocio aprobados**.

La cobertura de ramas y funciones inferior a la de líneas indica que las siete pruebas no recorren todas las decisiones y funciones del componente. Conviene añadir casos para los caminos aún no ejercitados si se amplía el objetivo de cobertura; este informe no afirma que la cobertura restante represente defectos.

## Reproducir

Desde `frontend_web/frontend`:

```bash
npm test -- --coverage
```

La corrida de verificación del 9 de diciembre de 2026 terminó con 1 suite aprobada, 7 pruebas aprobadas, 0 fallidas y 0 snapshots. La configuración está en `jest.config.cjs` y `babel.config.cjs`. La salida de cobertura se genera en `frontend_web/frontend/coverage`.

## Conclusión

Las siete pruebas de componente pasan y cubren los resultados visibles del formulario de login, sus errores y el enlace a recuperación, con trazabilidad explícita a los casos pertinentes. El nivel de prueba es de componente y se apoya en mocks: no certifica API, base de datos, autorización real ni los flujos funcionales completos.

Como siguientes pasos, se recomienda probar validación de formato de correo y cambios de estado de carga/error, añadir pruebas de la vista de recuperación y de los dashboards, y reservar una suite de integración/E2E contra servicios de prueba para los comportamientos que requieren API y persistencia.

## Anexo A. Inventario completo de la suite Cypress

Este anexo incorpora el inventario de `frontend_web/frontend/cypress` para que el informe Jest sitúe sus siete pruebas dentro de la cobertura automatizada total del frontend. **Los casos de esta tabla pertenecen a Cypress; no se ejecutaron con Jest.** Los pasos, resultados individuales, evidencias y trazabilidad CP de cada uno están en el informe Cypress.

| Spec | Casos | Escenarios Cypress incluidos | Relación con Jest |
|---|---:|---|---|
| `auth.cy.js` | 8 | “HU01 - inicia sesión con credenciales válidas”; “muestra el catálogo web como sección del dashboard sin cambiar de ruta”; “redirige al dashboard si una sesión activa intenta abrir login o registro”; “HU01 - rechaza credenciales inválidas”; “HU01 - informa que una cuenta inactiva no puede iniciar sesión”; “HU01 - valida los campos vacíos antes de enviar la petición”; “HU01 - bloquea un email con formato inválido”; “HU02 - cierra sesión y limpia el token persistido”. | Jest comparte login válido, credenciales incorrectas, cuenta inactiva y campos vacíos (CP-001–CP-005); añade correo no registrado y navegación a recuperación. Solo Cypress comprueba email inválido, logout, rutas protegidas y catálogo del dashboard. |
| `password-recovery.cy.js` | 1 | “redirige al formulario, bloquea el correo y permite reenviar el código”. | Jest solo comprueba que el enlace de login solicite `/forgot-password`; no monta el formulario ni prueba solicitud/reenvío. |
| `public.cy.js` | 2 | “muestra el catálogo sin iniciar sesión”; “registra una cuenta pública de padre con email único”. | No hay prueba Jest equivalente. |
| `students.cy.js` | 5 | “HU - lista estudiantes y categorías”; “HU - filtra estudiantes por categoría”; “HU - crea un estudiante con una categoría existente”; “muestra la portada completa y el catálogo de productos dentro de Mi Panel”; “presenta el próximo entrenamiento y el resumen semanal”. | Jest solo verifica navegación del rol `user` al dashboard (CP-027); no monta el panel, consulta estudiantes, crea registros ni prueba horarios. |
| `users.cy.js` | 10 | “HU05 - lista usuarios en tabla”; “HU06 - crea un usuario nuevo con correo único”; “HU08 - edita los datos de un usuario”; “HU09 - activa o desactiva una cuenta y confirma la acción”; “HU09 - activa una cuenta inactiva”; “HU10 - elimina un usuario y confirma la acción”; “HU10 - impide la auto-eliminación”; “HU09 - impide la auto-desactivación”; “HU05 - restringe al vendedor la eliminación y el cambio de estado”; “HU05 - impide al vendedor la auto-eliminación y auto-desactivación”. | No hay pruebas Jest de administración de usuarios. |
| **Total Cypress** | **26** | Cinco specs E2E; todos los escenarios enumerados arriba. | Suite distinta: E2E de navegador/API interceptada frente a pruebas de componente con mocks. |

### Comandos y fixtures de soporte Cypress

Los siguientes comandos son utilidades de `cypress/support/e2e.js`, no pruebas Jest ni funcionalidades adicionales de producción. Se documentan aquí porque participan en los escenarios E2E anteriores.

| Comando / hook | Uso en la suite |
|---|---|
| `stubDashboardApi(role)` | Intercepta GET de usuarios, estudiantes, categorías, productos, horarios, torneos, equipos y detalle de usuario con fixtures. |
| `loginAs(role)` | Simula respuesta de login y token; completa la pantalla de login y verifica `/dashboard`. |
| `roleUser(role)` | Elige el usuario fixture del rol solicitado, con alternativa fixture; no consulta la aplicación. |
| `tokenFor(...)` en el soporte y en `auth.cy.js` | Crea el token JWT sintético utilizado en las respuestas Cypress de login. No valida firma criptográfica. |
| `loginResponse(user)` | Crea el objeto de respuesta simulada del caso de login válido de Cypress. |
| `loginAsAdmin()` / `loginAsSeller()` / `loginAsUser()` | Atajos para establecer las sesiones de esos roles de prueba. |
| `loginAsStudent()` | Alias del helper para rol `user`; no configura un rol diferente. |
| `beforeEach` de los specs | Limpia cookies/localStorage; los casos pertinentes aceptan diálogos `confirm`. |
| `afterEach` y `screenshotOnRunFailure` | Guarda captura al aprobar y habilita captura automática al fallar. |

El inventario reporta 26 pruebas Cypress, 26 capturas y cinco videos en la corrida documentada. Los helpers hacen que los datos sean repetibles, pero no prueban API real ni persistencia en MySQL. Para la ejecución, rutas de evidencias, resultados por caso y limitaciones de CP, consultar [el informe E2E de Cypress](../frontend_web/frontend/cypress/TEST-REPORT.md).
