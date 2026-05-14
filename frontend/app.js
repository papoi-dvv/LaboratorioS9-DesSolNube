const API = 'http://localhost:3000';

document.getElementById('uploadBtn').addEventListener('click', async () => {
    const fileInput = document.getElementById('file');
    const file = fileInput.files[0];
    if (!file) return alert('Selecciona un archivo');

    document.getElementById('status').textContent = 'Subiendo...';

    // 1. Obtener URL prefirmada
    const res = await fetch(`${API}/api/upload-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, contentType: file.type, sizeBytes: file.size })
    });
    
    if (!res.ok) {
        const error = await res.json();
        return alert(error.error);
    }
    
    const { uploadUrl } = await res.json();

    // 2. Subida DIRECTA a S3
    await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file
    });

    document.getElementById('status').textContent = '¡Subida exitosa!';
    loadGallery();
});

async function loadGallery() {
    try {
        const res = await fetch(`${API}/api/images`);
        const items = await res.json();

        // Verificamos si es un array antes de usar .map()
        if (!Array.isArray(items)) {
            console.error("La respuesta no es un array:", items);
            return;
        }

        const gallery = document.getElementById('gallery');
        gallery.innerHTML = items.map(i => `
            <div class="card">
                <img src="${i.url}">
                <p>${(i.size/1024).toFixed(1)} KB</p>
                <button onclick="deleteImg('${i.key}')">Eliminar</button>
            </div>
        `).join('');
    } catch (error) {
        console.error("Error cargando galería:", error);
    }
}

async function deleteImg(key) {
    if (!confirm('¿Borrar imagen?')) return;
    
    // Cambiamos la URL para pasar la key como parámetro de consulta (?)
    const url = `${API}/api/images?key=${encodeURIComponent(key)}`;
    
    await fetch(url, { method: 'DELETE' });
    loadGallery();
}

loadGallery();