// scripts/content.js

// Variável de controle global para o estado do modo localizador
let isFinderModeActive = false;
let hoverElement = null;

// Tenta encontrar o overlay existente ou cria um novo
let fontInfoOverlay = document.getElementById('font-finder-overlay');
if (!fontInfoOverlay) {
    fontInfoOverlay = document.createElement('div');
    fontInfoOverlay.id = 'font-finder-overlay'; 
    fontInfoOverlay.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        z-index: 9999999; /* Z-index MUITO alto */
        padding: 8px 15px;
        background-color: #007bff; 
        color: white;
        border-radius: 4px;
        font-family: Arial, sans-serif;
        font-size: 14px;
        font-weight: bold;
        pointer-events: none; 
        opacity: 0;
        transition: opacity 0.2s, transform 0.2s;
        transform: translateY(-20px);
    `;
    document.body.appendChild(fontInfoOverlay);
}


// ------------------ LÓGICA DE DETECÇÃO ------------------

function getFontFamily(element) {
    if (!element || element === document.body) return null;
    try {
        const style = window.getComputedStyle(element);
        // Pega a primeira opção e remove aspas
        return style.getPropertyValue('font-family').split(',')[0].trim().replace(/"/g, '').replace(/'/g, ''); 
    } catch (e) {
        return 'N/A';
    }
}

function handleMouseMove(event) {
    if (!isFinderModeActive) return;

    const target = event.target;
    
    // Ignora o overlay e elementos não visuais
    if (target.id === 'font-finder-overlay' || target === document.body) {
        // Limpa o destaque se sair para o body
        if (hoverElement && hoverElement !== document.body) {
            hoverElement.style.outline = ''; 
            hoverElement = null;
        }
        fontInfoOverlay.style.opacity = '0';
        return;
    }

    if (hoverElement !== target) {
        // 1. Limpa o destaque anterior
        if (hoverElement && hoverElement.style.outline) {
            hoverElement.style.outline = ''; 
        }

        // 2. Processa o novo elemento
        hoverElement = target;
        
        const fontFamily = getFontFamily(target);
        
        // 3. Atualiza e mostra o overlay
        fontInfoOverlay.textContent = `Fonte: ${fontFamily || 'N/A'}`;
        fontInfoOverlay.style.opacity = '1';
        fontInfoOverlay.style.transform = 'translateY(0)';
        
        // 4. Destaca o elemento atual
        target.style.outline = '2px dashed #ffc107'; 
    }
}

// ------------------ ATIVAÇÃO / DESATIVAÇÃO ------------------

function activateFinder() {
    if (isFinderModeActive) return; 
    isFinderModeActive = true;
    
    // Adiciona os event listeners
    document.addEventListener('mousemove', handleMouseMove);
    
    // Garante que o overlay esteja visível no DOM
    if (!document.body.contains(fontInfoOverlay)) {
         document.body.appendChild(fontInfoOverlay);
    }
    
    console.log("FontFinderPro: Modo Localizador Ativado.");
}

function deactivateFinder() {
    if (!isFinderModeActive) return;
    isFinderModeActive = false;
    
    // Remove os event listeners
    document.removeEventListener('mousemove', handleMouseMove);
    
    // Limpa o destaque do último elemento
    if (hoverElement && hoverElement.style.outline) {
        hoverElement.style.outline = '';
        hoverElement = null;
    }

    // Esconde e remove o overlay
    fontInfoOverlay.style.opacity = '0';
    
    // Remove o elemento do DOM para limpeza completa
    setTimeout(() => {
        const overlay = document.getElementById('font-finder-overlay');
        if (overlay) overlay.remove();
    }, 200);

    console.log("FontFinderPro: Modo Localizador Desativado.");
}


// ------------------ LISTENER DE MENSAGENS ------------------

// Ouve mensagens enviadas pelo background.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'START_FONT_FINDER') {
        activateFinder();
    } else if (request.action === 'STOP_FONT_FINDER') {
        deactivateFinder();
    }
});

// Garante que, se for injetado, comece DESATIVADO. O background decide a ativação via mensagem.
deactivateFinder();