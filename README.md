# Bora! 🦜

App para aprender **portugués de Brasil** pensada para quien ya habla **español (de México)**. Funciona sin internet, no tiene anuncios y equivocarte no te castiga.

## Qué incluye

- **Camino A1 con metas reales.** Cada unidad termina con una *misión*: una conversación completa (presentarte en la oficina, pedir en una padaria, intercambiar contactos…).
- **Puente desde el español.** Cada palabra viene marcada:
  - 🟢 *Esto ya lo sabes*
  - 🔴 *¡Trampa!* (falsos amigos)
  - 🎧 *Sonido nuevo*
  - 🇧🇷 *Así se dice en Brasil*
  - 🧩 *Regla clave*
- **Ejercicios variados:** opción múltiple, completar, ordenar palabras, dictado, escribir (tolera acentos), parejas, diálogos y pronunciación (te grabas y te comparas).
- **Repaso espaciado** (cajas de Leitner): las palabras vuelven justo antes de que se te olviden.
- **Motivación:** racha, XP, meta diaria en minutos, logros, confeti y a Tuca, el tucán.
- **Personalizado:** usa tu nombre y tu forma (*obrigado* / *obrigada*, *mexicano* / *mexicana*…).
- **Voz de Brasil sin internet:** usa las voces de iOS. Para que suene más natural, descarga una voz "Mejorada" en Ajustes → Accesibilidad → Contenido leído → Voces → Português (Brasil).

## Probarla en tu iPhone (Expo Go)

1. Instala **Expo Go** desde la App Store.
2. En tu computadora:
   ```bash
   npm install
   npx expo start
   ```
3. Escanea el QR con la cámara del iPhone. Si el teléfono y la compu no están en la misma red, usa `npx expo start --tunnel`.

## Instalarla "de verdad" (TestFlight / App Store)

Con una cuenta de Apple Developer (por ejemplo, la de tu novio):

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios
```

Después aparece en TestFlight y puedes instalarla como cualquier app. El `bundleIdentifier` está en `app.json` (`com.rodrigoshez.bora`); cámbialo si la cuenta de Apple lo pide.

## Comandos

| Comando | Para qué |
| --- | --- |
| `npm start` | Servidor de desarrollo |
| `npm run web` | Verla en el navegador |
| `npm test` | Pruebas del motor y validación del contenido |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |

## Estructura

```
src/
  app/            Pantallas (Expo Router): pestañas, lección, repaso, onboarding
  components/     UI: botones, Tuca, reproductor de lecciones, ejercicios
  content/        Cursos: tipos, mini-DSL y unidades por nivel (a1/, a2/, b1/, b2/)
  engine/         Lógica pura y probada: progreso, racha, repaso espaciado, comparación de respuestas
  lib/            Voz, vibración, guardado local
  theme/          Colores y tipografía
```

## Cómo agregar contenido

Las lecciones se escriben con un mini-DSL en `src/content/dsl.ts`. **En las opciones, la primera siempre es la correcta** (la app las baraja):

```ts
lesson('a1-u06-l1', 'Tu familia', [
  item('mae', 'minha mãe', 'mi mamá', '"ãe" es nasal: "mãi".', 'sonido'),
], [
  toEs('Minha mãe é professora.', ['Mi mamá es maestra.', 'Mi mamá es profesional.']),
  fill('___ irmão mora no Rio.', 'Mi hermano vive en Río.', ['Meu', 'Minha']),
  build('Tengo dos hermanas.', 'Tenho duas irmãs.', ['dois']),
]);
```

- `{o|a}` se vuelve la forma de tu perfil (obrigad{o|a}) y `{name}` tu nombre.
- Cada palabra nueva necesita su pronunciación escrita en `src/content/pronunciation.ts` (mismo id).
- `npm test` revisa que no haya ids repetidos, opciones duplicadas, huecos mal puestos ni diálogos sin una única respuesta correcta.

## Plan

- [x] Base de la app y unidades A1 1 a 5
- [x] A1 completo: familia, gustos, ciudad, fin de semana
- [x] A2: compras, salud, viajes, casa, infancia, juntas y correos
- [x] B1: entrevista, opinar, equipo tech, planes y deseos, imprevistos, jerga brasileña
- [x] B2: noticias, presentar y negociar, cultura, escritura formal, matices, debate y feedback
- [ ] Extras: conversación con IA, recomendaciones de series y podcasts, notificaciones de racha
