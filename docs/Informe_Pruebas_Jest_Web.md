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

El porcentaje global también incluye los pequeños módulos de mocks de CSS e imágenes y `AlertMessage.jsx`, importado por la vista. No debe interpretarse como cobertura global del frontend.

## Reproducir

Desde `frontend_web/frontend`:

```bash
npm install
npm test -- --coverage
```

La configuración está en `jest.config.cjs` y `babel.config.cjs`. La salida de cobertura se genera en `frontend_web/frontend/coverage`.

## Conclusión

Las siete pruebas de componente pasan. La suite da una verificación automatizada del comportamiento de la pantalla de login y sus mensajes, con trazabilidad explícita a los casos pertinentes. Para declarar conformes los flujos de negocio completos se requieren pruebas adicionales contra la API/BD de pruebas, además de ampliar Jest o Cypress para los casos que aquí se marcan como no ejecutados.
