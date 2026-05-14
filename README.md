# 📸 AWS S3 Direct Upload Lab

Proyecto Full-Stack para la gestión de imágenes utilizando **Amazon S3** con arquitectura de **URLs Prefirmadas (Presigned URLs)**. Este sistema permite que el cliente suba archivos directamente a la nube, optimizando el rendimiento del servidor.


## 🚀 Características
- **Carga Directa**: Los archivos no pasan por el backend (Node.js), van directo de la web a S3.
- **Seguridad**: Firmas temporales con tiempo de expiración para visualización y carga.
- **Gestión Completa**: Listado dinámico y eliminación de objetos en el bucket.
- **Validación**: Filtros por tipo de archivo y tamaño en ambos lados (Client/Server).

## 🛠️ Tecnologías
- **Frontend**: HTML5, CSS3 (BEM), JavaScript (Vanilla).
- **Backend**: Node.js, Express 5.
- **Cloud**: AWS SDK v3 (S3 Client).
- **Entorno**: Dotenv para gestión de secretos.

## ⚙️ Configuración
1. Clonar el repositorio.
2. En la carpeta `/backend`, crear un archivo `.env` con:
   ```env
   AWS_ACCESS_KEY_ID=tu_key
   AWS_SECRET_ACCESS_KEY=tu_secret
   AWS_REGION=us-east-2
   S3_BUCKET=tu-nombre-de-bucket

## 👥 Credenciales y Colaboración

Este proyecto fue desarrollado y depurado en conjunto por:

*   **Lead Developer:** [papoi-dvv](https://github.com/papoi-dvv)
*   **AI Collaborator:** **Gemini (Google AI)** - *Especialista en Debugging y Arquitectura Cloud.*