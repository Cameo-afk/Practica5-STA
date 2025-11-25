Despliegue gratuito (Frontend + Firestore sin Cloud Functions)

Resumen
- Evitamos Cloud Functions (que requieren Blaze para deploy).
- El frontend escribe directamente en Firestore mediante el SDK web (cliente).
- Frontend puede desplegarse gratis en Vercel/Netlify/GitHub Pages.
- Firestore en el proyecto Firebase puede quedarse en Spark (gratuito).

Pasos rápidos
1. Crear proyecto Firebase (Spark - gratuito)
   - Ve a https://console.firebase.google.com/ y crea un nuevo proyecto.
   - Habilita Firestore (modo nativo).
   - En la sección "Project settings" -> "General" copia la configuración de Firebase (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).

2. Configurar variables de entorno para Vite
   - En la raíz del proyecto (o en la UI de Vercel/Netlify), añade estas variables (prefijo VITE_):
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`

   - Localmente puedes crear un archivo `.env.local` en `frontend/` con:
     VITE_FIREBASE_API_KEY=...
     VITE_FIREBASE_AUTH_DOMAIN=...
     VITE_FIREBASE_PROJECT_ID=...
     VITE_FIREBASE_STORAGE_BUCKET=...
     VITE_FIREBASE_MESSAGING_SENDER_ID=...
     VITE_FIREBASE_APP_ID=...

3. Instalar dependencias del frontend
```bash
cd frontend
npm install
npm install firebase
```

4. Probar localmente
```bash
# desde la carpeta root del proyecto
cd frontend
npm run dev
# abre http://localhost:5173
```

5. Desplegar frontend (opciones gratuitas)
- Vercel (recomendado): conectar tu repo de GitHub y en "Environment Variables" añadir las `VITE_FIREBASE_*` con los valores de tu proyecto Firebase. Vercel hará build automáticamente.
- Netlify: similar a Vercel, configura las env vars y el build command `npm run build` con `dist` como carpeta de salida.
- GitHub Pages: puedes hacer `npm run build` y subir `dist` a la rama `gh-pages` (no soporta env vars en build por UI tan fácilmente; usa GitHub Actions para inyectarlas si lo necesitas).

- DigitalOcean App Platform: puedes desplegar el frontend como "Static Site" o usando la especificación de `doctl`.
  - UI: en DigitalOcean → Apps → Create App → Connect GitHub → selecciona el repo y branch. Añade un componente "Static Site" con:
    - Build command: `npm install && npm run build`
    - Output directory: `frontend/dist`
    - Environment variables: añade los `VITE_FIREBASE_*` con sus valores.
  - doctl: instalar `doctl` y usar el archivo `digitalocean-app-spec.yaml` incluido en este repo:
    ```bash
    doctl auth init                # autentica doctl
    doctl apps create --spec digitalocean-app-spec.yaml
    ```
  - DigitalOcean tiene planes con opciones gratuitas para static sites en App Platform (revisa la UI para detalles actualizados).

6. Verificar
- Abre la URL del sitio desplegado.
- Envía un mensaje desde el formulario.
- Ve a Firebase Console -> Firestore y revisa la colección `demo_inputs`.

Notas de seguridad
- Las reglas actuales permiten lectura/escritura abierta. Para un proyecto público en producción deberías endurecerlas. Para la práctica está bien dejarlo abierto si lo deseas.

Si quieres, puedo:
- Añadir un ejemplo de `.env.local` (sin valores)
- Crear un flujo de despliegue para Vercel (instrucciones paso a paso)
- Cambiar el formato de los documentos guardados (ahora cada documento tiene un campo con la clave fecha y campo `createdAt`).
Nota importante sobre Cloud Functions
- En este repositorio he desactivado temporalmente la configuración de despliegue de Cloud Functions para evitar que Firebase intente desplegar funciones (esto requiere el plan Blaze). La aplicación ya funciona en modo "cliente-only" usando Firestore desde el navegador.
- Si en el futuro quieres volver a desplegar Cloud Functions con Firebase, tendrás que actualizar tu proyecto a Blaze (facturación) o mover las funciones a otro proveedor serverless. Para volver a habilitar las funciones, restaura la sección `functions` en `firebase.json` y realiza el deploy.
