import { HfInference } from 'https://cdn.jsdelivr.net/npm/@huggingface/inference@2.8.0/+esm';

class AIImageGenerator {
    constructor() {
        this.hf = new HfInference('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');
        this.initializeElements();
        this.bindEvents();
        this.gallery = [];
        this.currentSeed = null;
    }

    initializeElements() {
        this.promptInput = document.getElementById('prompt');
        this.aspectSelect = document.getElementById('aspect');
        this.transparentCheckbox = document.getElementById('transparent');
        this.generateBtn = document.getElementById('generateBtn');
        this.placeholderArea = document.getElementById('placeholderArea');
        this.imageArea = document.getElementById('imageArea');
        this.generatedImage = document.getElementById('generatedImage');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.regenerateBtn = document.getElementById('regenerateBtn');
        this.galleryContainer = document.getElementById('gallery');
    }

    bindEvents() {
        this.generateBtn.addEventListener('click', () => this.generateImage());
        this.downloadBtn.addEventListener('click', () => this.downloadImage());
        this.regenerateBtn.addEventListener('click', () => this.regenerateImage());
        
        // Enable Enter key to generate
        this.promptInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                this.generateImage();
            }
        });
        
        // Auto-resize textarea
        this.promptInput.addEventListener('input', () => {
            this.promptInput.style.height = 'auto';
            this.promptInput.style.height = this.promptInput.scrollHeight + 'px';
        });
    }

    async generateImage() {
        const prompt = this.promptInput.value.trim();
        
        if (!prompt) {
            this.showError('Please enter a prompt to generate an image');
            return;
        }

        this.setLoading(true);
        
        try {
            // Calculate dimensions based on aspect ratio
            const dimensions = this.calculateDimensions();
            
            // Use WebSim AI for better image generation
            const result = await websim.imageGen({
                prompt: prompt,
                width: dimensions.width,
                height: dimensions.height,
                seed: this.currentSeed || undefined
            });

            const imageUrl = result.url;
            
            // Fetch the image as blob for download
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            
            this.displayImage(imageUrl, prompt, blob);
            this.addToGallery(imageUrl, prompt);
            
        } catch (error) {
            console.error('Error generating image:', error);
            this.showError('Failed to generate image. Please try again.');
        } finally {
            this.setLoading(false);
        }
    }

    calculateDimensions() {
        const aspectValue = this.aspectSelect.value;
        let width, height;

        // Use high quality dimensions optimized for WebSim
        switch (aspectValue) {
            case '16:9':
                width = 1920;
                height = 1080;
                break;
            case '9:16':
                width = 1080;
                height = 1920;
                break;
            case '3:2':
                width = 1536;
                height = 1024;
                break;
            case '4:5':
                width = 1024;
                height = 1280;
                break;
            case '1:1':
            default:
                width = 1024;
                height = 1024;
                break;
        }

        return { width, height };
    }

    async regenerateImage() {
        if (this.lastPrompt) {
            // Use a different seed for variation
            this.currentSeed = Math.floor(Math.random() * 1000000);
            this.promptInput.value = this.lastPrompt;
            await this.generateImage();
        }
    }

    displayImage(imageUrl, prompt, blob) {
        this.generatedImage.src = imageUrl;
        this.generatedImage.alt = `AI generated: ${prompt}`;
        this.lastPrompt = prompt;
        this.lastImageUrl = imageUrl;
        this.lastBlob = blob;
        
        this.placeholderArea.style.display = 'none';
        this.imageArea.style.display = 'block';
    }

    downloadImage() {
        if (this.lastBlob) {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(this.lastBlob);
            link.download = `hibii-4k-${Date.now()}.png`;
            link.click();
        } else if (this.lastImageUrl) {
            // Fallback for older gallery items
            const link = document.createElement('a');
            link.href = this.lastImageUrl;
            link.download = `hibii-generated-${Date.now()}.png`;
            link.click();
        }
    }

    addToGallery(imageUrl, prompt) {
        const galleryItem = {
            url: imageUrl,
            prompt: prompt,
            timestamp: Date.now()
        };
        
        this.gallery.unshift(galleryItem);
        
        // Keep only last 12 images
        if (this.gallery.length > 12) {
            this.gallery = this.gallery.slice(0, 12);
        }
        
        this.renderGallery();
    }

    renderGallery() {
        this.galleryContainer.innerHTML = '';
        
        this.gallery.forEach((item, index) => {
            const galleryElement = document.createElement('div');
            galleryElement.className = 'gallery-item';
            galleryElement.style.animationDelay = `${index * 0.1}s`;
            
            galleryElement.innerHTML = `
                <img src="${item.url}" alt="Generated image" class="gallery-image">
                <div class="gallery-prompt">${this.truncateText(item.prompt, 100)}</div>
            `;
            
            galleryElement.addEventListener('click', () => {
                this.displayImage(item.url, item.prompt);
                this.promptInput.value = item.prompt;
            });
            
            this.galleryContainer.appendChild(galleryElement);
        });
    }

    truncateText(text, maxLength) {
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    setLoading(isLoading) {
        this.generateBtn.classList.toggle('loading', isLoading);
        this.generateBtn.disabled = isLoading;
        
        if (isLoading) {
            this.promptInput.disabled = true;
            this.aspectSelect.disabled = true;
            this.transparentCheckbox.disabled = true;
        } else {
            this.promptInput.disabled = false;
            this.aspectSelect.disabled = false;
            this.transparentCheckbox.disabled = false;
        }
    }

    showError(message) {
        // Create and show error toast
        const toast = document.createElement('div');
        toast.className = 'error-toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 2rem;
            right: 2rem;
            background: linear-gradient(135deg, #ff4757, #ff3838);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 10px 30px rgba(255, 71, 87, 0.3);
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }
}

// Add CSS animations for toast
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new AIImageGenerator();
});
