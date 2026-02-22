document.getElementById('downloadBtn').addEventListener('click', async () => {
    const videoUrl = document.getElementById('videoUrl').value;
    const resultDiv = document.getElementById('result');

    if (!videoUrl) {
        alert("Please enter a valid URL!");
        return;
    }

    // 1. Professional Loading Animation show karna 
    resultDiv.innerHTML = `
    <div class="loader"></div>
    <p style="color: #555; font-weight: bold;">Fetching video details, please wait...</p>`;

    try {
        // 2. Backend API ko request bhejna
        const response = await fetch('http://localhost:3000/api/download', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ videoUrl })
        });

        // 3. Backend se data receive karna
        const data = await response.json();

        if (data.success) {
            // 4. Agar data successfully aagaya, toh Direct Download ka link banana
            const originalUrl = document.getElementById('videoUrl').value;
            const downloadApiUrl = `http://localhost:3000/api/download-file?url=${encodeURIComponent(originalUrl)}`;

            // 5. Screen par result (Title, Image aur Naya Button) show karna
            resultDiv.innerHTML = `
                <h3>${data.title}</h3>
                <img src="${data.thumbnail}" alt="Thumbnail">
                <br>
                <a href="${downloadApiUrl}">
                    <button style="background-color: #007bff; padding: 10px 20px; color: white; border: none; border-radius: 5px; cursor: pointer; margin-top: 15px; font-size: 16px;">
                        ⬇️ Download MP4 Direct
                    </button>
                </a>
            `;
        } else {
            resultDiv.innerHTML = `<p style="color: red;">Error: ${data.error}</p>`;
        }
    } catch (error) {
        resultDiv.innerHTML = `<p style="color: red;">Network error. Make sure server is running.</p>`;
    }
});