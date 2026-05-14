require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const s3 = new S3Client({ 
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});
const BUCKET = process.env.S3_BUCKET;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 5;

// 1) Generar presigned URL para subir (PUT)
app.post('/api/upload-url', async (req, res) => {
    try {
        const { filename, contentType, sizeBytes } = req.body;

        if (!ALLOWED_TYPES.includes(contentType)) return res.status(400).json({ error: 'Tipo no permitido' });
        
        const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
        const key = `originales/${Date.now()}-${safeName}`;

        const cmd = new PutObjectCommand({
            Bucket: BUCKET,
            Key: key,
            ContentType: contentType,
            // ESTO ES VITAL: Evita que el SDK genere parámetros de checksum automáticos
            ChecksumAlgorithm: undefined 
        });

        // Generar la URL prefirmada
        const url = await getSignedUrl(s3, cmd, { 
            expiresIn: 300,
            // Forzamos a que NO incluya los headers de checksum en la firma
            signableHeaders: new Set(['host', 'content-type']) 
        });

        res.json({ uploadUrl: url, key });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2) Listar imágenes con URLs de visualización (GET)
app.get('/api/images', async (req, res) => {
    try {
        const listCommand = new ListObjectsV2Command({ 
            Bucket: BUCKET, 
            Prefix: 'originales/' 
        });

        const data = await s3.send(listCommand);
        
        const items = await Promise.all((data.Contents || [])
            .filter(obj => obj.Size > 0)
            .map(async (obj) => {
                const getCommand = new GetObjectCommand({ Bucket: BUCKET, Key: obj.Key });
                const url = await getSignedUrl(s3, getCommand, { expiresIn: 900 });
                return { key: obj.Key, size: obj.Size, url };
            }));

        res.json(items);
    } catch (err) {
        console.error("DETALLE DEL ERROR:", err); // Esto saldrá en tu terminal negra
        res.status(500).json({ error: err.message });
    }
});

// 3) Eliminar imagen usando Query Parameter
app.delete('/api/images', async (req, res) => {
    try {
        // Ahora recibiremos la clave así: /api/images?key=nombre-del-archivo.jpg
        const key = req.query.key; 

        if (!key) {
            return res.status(400).json({ error: 'Falta el parámetro key' });
        }

        await s3.send(new DeleteObjectCommand({ 
            Bucket: BUCKET, 
            Key: key 
        }));
        
        res.json({ deleted: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});


app.listen(process.env.PORT, () => console.log(`Backend en puerto ${process.env.PORT}`));