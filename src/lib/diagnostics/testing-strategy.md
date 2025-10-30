
# Estrategia de Pruebas Propuesta

La robustez de la aplicación depende en gran medida de la fiabilidad de su lógica de negocio, la cual está encapsulada en las **Server Actions** (`src/app/actions.ts`). Añadir pruebas a estas acciones es el paso más impactante para garantizar la calidad.

## ¿Por qué Probar las Server Actions?

- **Son el "Cerebro":** Contienen la lógica más crítica (integraciones con Pipedrive, Stripe, etc.).
- **Son Aislables:** No dependen directamente de la UI, lo que las hace más fáciles de probar que los componentes de React.
- **Previene Regresiones:** Una prueba que verifica el flujo de `upsertPipedriveLead` asegura que futuros cambios no rompan la sincronización con el CRM.

## Herramientas Recomendadas

Para mantener la simplicidad y la velocidad, recomiendo usar **Vitest**.

- **Vitest:** Es un framework de pruebas moderno, extremadamente rápido y compatible con el ecosistema de Vite (y por extensión, con Next.js). Su sintaxis es casi idéntica a la de Jest, lo que facilita su adopción.

## Ejemplo: Prueba de Integración para `upsertPipedriveLead`

A continuación, se muestra un ejemplo conceptual de cómo se vería una prueba para nuestra acción más importante, `upsertPipedriveLead`. Esta prueba no se ejecutará realmente en este entorno, pero sirve como una guía clara para implementarla.

**Ubicación del archivo de prueba:** `src/app/actions.test.ts` (junto al archivo de acciones).

### `actions.test.ts` (Ejemplo Conceptual)

```typescript
// NOTA: Este es un archivo conceptual. Para ejecutarlo, necesitarías instalar Vitest.
// `npm install -D vitest` y configurar un archivo `vitest.config.ts`.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { upsertPipedriveLead } from './actions'; // Asumiendo que la exportamos para pruebas

// 1. Simular (Mock) la API de `fetch`
// Esto nos permite controlar lo que `fetch` devuelve, sin hacer una llamada de red real.
global.fetch = vi.fn();

// 2. Definir los datos de entrada para la prueba
const leadData = {
  name: 'Juan de Prueba',
  email: 'juan.prueba@example.com',
  phone: '3001234567',
  title: 'Lead de Prueba Automatizada',
  noteContent: 'Esta es una nota de prueba.',
};

// 3. Escribir el "test suite"
describe('upsertPipedriveLead Server Action', () => {

  // Antes de cada prueba, reseteamos el mock de fetch.
  beforeEach(() => {
    vi.mocked(fetch).mockReset();
    // Configurar variables de entorno para la prueba
    process.env.PIPEDRIVE_API_TOKEN = 'test-token';
    process.env.PIPEDRIVE_DOMAIN = 'test-domain';
  });

  it('debería crear una nueva persona y un trato si no existen', async () => {
    // Configurar el mock de fetch para simular que Pipedrive no encuentra al usuario.
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ success: false, data: { items: [] } }), { status: 200 }));

    // Simular una creación de persona exitosa
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ success: true, data: { id: 123 } }), { status: 201 }));

    // Simular una creación de trato exitosa
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ success: true, data: { id: 456 } }), { status: 201 }));
    
    // Simular una creación de nota exitosa
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ success: true }), { status: 201 }));

    const dealId = await upsertPipedriveLead(leadData);

    // Afirmaciones (Assertions)
    expect(dealId).toBe(456);
    expect(fetch).toHaveBeenCalledTimes(4); // 2 búsquedas + 1 creación de persona + 1 creación de trato + 1 creación de nota
  });

  it('debería actualizar una persona existente y añadir una nota de auditoría', async () => {
    // Simular que Pipedrive encuentra una persona por email
    const existingPerson = {
        id: 123,
        name: 'Juan Antiguo',
        email: [{ value: 'juan.antiguo@example.com', primary: true }],
        phone: [{ value: '111222333', primary: true }],
    };
    
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: false, data: { items: [] } }), { status: 200 })) // Búsqueda por teléfono falla
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true, data: { items: [{ item: { id: 123 } }] } }), { status: 200 })) // Búsqueda por email acierta
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true, data: existingPerson }), { status: 200 })) // Obtener detalles
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true, data: { id: 123 } }), { status: 200 })) // Actualizar persona
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true, data: { id: 789 } }), { status: 201 })) // Crear trato
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true }), { status: 201 })); // Crear nota

    const dealId = await upsertPipedriveLead(leadData);

    expect(dealId).toBe(789);
    
    // Verificar que el cuerpo de la nota de auditoría es correcto
    const noteCall = vi.mocked(fetch).mock.calls.find(call => call[0].toString().includes('/notes'));
    const noteBody = JSON.parse(noteCall[1]?.body as string);
    expect(noteBody.content).toContain('• Nombre: "Juan Antiguo" → "Juan de Prueba"');
  });
});
```

### Pasos Siguientes

1.  **Instalar Vitest:** `npm install -D vitest`
2.  **Crear `vitest.config.ts`:** Un archivo de configuración básico en la raíz del proyecto.
3.  **Añadir un Script en `package.json`:** `"test": "vitest"`
4.  **Implementar Pruebas:** Usar el ejemplo anterior como base para crear pruebas reales para las Server Actions más importantes.

Empezar con una o dos pruebas clave como esta sentará una base sólida para la calidad y la mantenibilidad a largo plazo de la aplicación.
