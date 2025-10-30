# Archivo de Ejemplo para .env.local
#
# INSTRUCCIONES:
# 1. Copia este contenido.
# 2. Crea un nuevo archivo en la raíz de tu proyecto llamado ".env.local".
# 3. Pega este contenido en ".env.local".
# 4. Reemplaza los valores de ejemplo con tus claves reales.
# 5. Genera una nueva clave privada en tu consola de Firebase (Project Settings > Service accounts) y pégala como un string JSON en FIREBASE_SERVICE_ACCOUNT_KEY.
# 6. Reinicia tu servidor de desarrollo (Ctrl+C y luego npm run dev).

# --- Claves de Firebase (Públicas para el Cliente) ---
# Estas claves deben tener el prefijo NEXT_PUBLIC_
NEXT_PUBLIC_FIREBASE_API_KEY="your_firebase_api_key_here"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your_firebase_auth_domain_here"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your_firebase_project_id_here"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your_firebase_storage_bucket_here"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your_firebase_messaging_sender_id_here"
NEXT_PUBLIC_FIREBASE_APP_ID="your_firebase_app_id_here"
NEXT_PUBLIC_FIREBASE_CLIENT_ID="your_google_oauth_client_id.apps.googleusercontent.com"

# --- URL Base de la Aplicación ---
# Usada para construir URLs de redirección (ej. KYC, pagos)
NEXT_PUBLIC_BASE_URL="http://localhost:3000"

# --- Claves de APIs de Terceros (Solo para el Servidor) ---
# Estas claves son secretas y NUNCA deben tener el prefijo NEXT_PUBLIC_

# Credenciales del SDK de Admin de Firebase (Clave de Cuenta de Servicio)
# Genera esto en la Consola de Firebase -> Configuración del Proyecto -> Cuentas de Servicio
# Pega el contenido COMPLETO del archivo JSON aquí, escapando las comillas.
FIREBASE_SERVICE_ACCOUNT_KEY='{"type": "service_account", "project_id": "...", ...}'

# Pipedrive
PIPEDRIVE_API_TOKEN="your_pipedrive_api_token_here"
PIPEDRIVE_DOMAIN="your_pipedrive_domain_here"

# Truora (KYC)
TRUORA_API_KEY="your_truora_api_key_here"

# DocuSign (Firma de Documentos) - Usamos valores de ejemplo para simulación
DOCUSIGN_ACCESS_TOKEN="your_docusign_access_token_here"
DOCUSIGN_ACCOUNT_ID="your_docusign_account_id_here"

# Stripe (Pasarela de Pagos)
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key_here"
