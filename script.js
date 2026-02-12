document.addEventListener('DOMContentLoaded', () => {
    
    // --- DOM ELEMENTS ---
    const scenes = {
        creator: document.getElementById('creator-scene'),
        share: document.getElementById('share-scene'),
        receiver: document.getElementById('receiver-scene')
    };

    function switchScene(sceneName) {
        Object.values(scenes).forEach(el => el.classList.remove('active'));
        scenes[sceneName].classList.add('active');
    }

    // --- WARNING MODAL LOGIC ---
    const modal = document.getElementById('warning-modal');
    const warningBtn = document.getElementById('warning-btn');
    const closeBtn = document.getElementById('close-modal');
    const acceptBtn = document.getElementById('accept-warning');

    if(warningBtn) {
        warningBtn.addEventListener('click', () => modal.classList.remove('hidden'));
        closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
        acceptBtn.addEventListener('click', () => modal.classList.add('hidden'));
    }

    // --- INITIALIZATION ---
    const params = new URLSearchParams(window.location.search);
    const compressedData = params.get('id');

    if (compressedData) {
        try {
            const decompressed = LZString.decompressFromEncodedURIComponent(compressedData);
            if (decompressed) {
                const data = JSON.parse(decompressed);
                setupGift(data);
            } else { switchScene('creator'); }
        } catch (err) { switchScene('creator'); }
    } else { switchScene('creator'); }

    // --- CREATOR LOGIC ---
    const createBtn = document.getElementById('create-btn');
    if(createBtn) {
        createBtn.addEventListener('click', () => {
            const from = document.getElementById('sender').value.trim();
            const to = document.getElementById('receiver').value.trim();
            const msg = document.getElementById('message').value.trim();

            if (!from || !to || !msg) { alert("Please fill in all fields! ❤️"); return; }

            const data = JSON.stringify({ f: from, t: to, m: msg });
            const compressed = LZString.compressToEncodedURIComponent(data);
            const url = `${window.location.origin}${window.location.pathname}?id=${compressed}`;

            document.getElementById('share-link').value = url;
            switchScene('share');
        });
    }

    const copyBtn = document.getElementById('copy-btn');
    if(copyBtn) {
        copyBtn.addEventListener('click', function() {
            const input = document.getElementById('share-link');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value);
            this.innerText = "COPIED!";
            this.style.background = "#ff0055";
            setTimeout(() => { this.innerText = "COPY"; this.style.background = "#222"; }, 2000);
        });
    }

    // --- RECEIVER LOGIC ---
    function setupGift(data) {
        document.getElementById('preview-to').innerText = data.t;
        document.getElementById('show-to').innerText = data.t;
        document.getElementById('show-from').innerText = data.f;
        document.getElementById('show-message').innerText = data.m;
        document.title = `A Gift for ${data.t} 🎁`;
        switchScene('receiver');
    }

    // --- GIFT OPENING ANIMATION ---
    const giftBox = document.getElementById('gift-box-btn');
    const giftContainer = document.getElementById('gift-container');
    const letterContainer = document.getElementById('letter-container');
    const lid = document.querySelector('.box-lid');

    if(giftBox) {
        giftBox.addEventListener('click', () => {
            giftBox.classList.add('shake');
            setTimeout(() => {
                giftBox.classList.remove('shake');
                lid.classList.add('open-lid');
                fireConfetti();
                setTimeout(() => {
                    giftContainer.style.opacity = '0';
                    giftContainer.style.transition = 'opacity 0.5s';
                    setTimeout(() => {
                        giftContainer.classList.add('hidden');
                        letterContainer.classList.remove('hidden');
                        fireConfettiSlow();
                    }, 500);
                }, 500);
            }, 1000);
        });
    }

    // --- SAVE PHOTO FEATURE (UPDATED WATERMARK SIZE) ---
    const savePhotoBtn = document.getElementById('save-photo-btn');
    if(savePhotoBtn) {
        savePhotoBtn.addEventListener('click', () => {
            const originalPaper = document.getElementById('capture-area');
            
            // 1. Create a "Clean Clone"
            const clone = originalPaper.cloneNode(true);
            
            // 2. Style the clone (Remove 3D)
            clone.style.position = 'absolute';
            clone.style.top = '-9999px';
            clone.style.left = '0';
            clone.style.transform = 'none'; 
            clone.style.animation = 'none'; 
            clone.style.boxShadow = 'none'; 
            clone.style.maxWidth = '600px'; 
            clone.style.margin = '0';
            clone.style.background = '#fff0f5'; 
            clone.style.color = '#333'; 
            
            // 3. CUSTOMIZE WATERMARK FOR PHOTO
            const watermark = clone.querySelector('.watermark');
            if(watermark) {
                watermark.style.display = 'block';
                watermark.style.position = 'absolute';
                watermark.style.bottom = '30px';
                watermark.style.left = '40px'; // Bottom Left Corner
                watermark.style.textAlign = 'left';
                watermark.style.color = '#333'; 
                watermark.style.opacity = '0.5'; 
                
                // Inject the new text layout with SMALLER font sizes (0.9rem and 0.5rem)
                watermark.innerHTML = `
                    <div style="font-family: 'Outfit', sans-serif; font-size: 0.9rem; font-weight: 900; letter-spacing: 1px; line-height: 1;">UR-VALENTINE</div>
                    <div style="font-family: 'Outfit', sans-serif; font-size: 0.5rem; font-weight: 400; margin-top: 4px; opacity: 0.8;">Used for making this letter</div>
                `;
            }

            // 4. Append and Capture
            document.body.appendChild(clone);

            html2canvas(clone, {
                scale: 2, 
                useCORS: true,
                backgroundColor: '#fff0f5'
            }).then(canvas => {
                const link = document.createElement('a');
                link.download = `Valentine_For_${document.getElementById('show-to').innerText}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
                document.body.removeChild(clone);
            });
        });
    }

    // --- CONFETTI HELPERS ---
    function fireConfetti() {
        if(typeof confetti === 'function') {
            const colors = ['#ff0055', '#ff3366', '#ffffff'];
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: colors });
        }
    }

    function fireConfettiSlow() {
        if(typeof confetti === 'function') {
            const end = Date.now() + 3000;
            (function frame() {
                confetti({ particleCount: 2, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#ff0055', '#ffffff'] });
                confetti({ particleCount: 2, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#ff0055', '#ffffff'] });
                if (Date.now() < end) requestAnimationFrame(frame);
            }());
        }
    }
});