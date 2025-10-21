// scripts/popup.js

const toggleButton = document.getElementById('toggleFinder');
const statusDiv = document.getElementById('status');
const CONTENT_SCRIPT_FILE = 'scripts/content.js'; 
const STATE_KEY = 'fontFinderProActive'; 

// Função que envia a mensagem para o content script
function sendMessageToContent(action) {
    // Busca a aba ativa
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0) {
            // Envia a mensagem para o content script rodando na aba
            chrome.tabs.sendMessage(tabs[0].id, { action: action });
        }
    });
}

// Função para atualizar o status na UI do popup e no armazenamento
function updatePopupStatus(isActive) {
    // 1. Persistir o estado
    chrome.storage.local.set({ [STATE_KEY]: isActive });

    // 2. Atualizar a UI
    if (isActive) {
        toggleButton.textContent = 'Parar Localizador';
        toggleButton.classList.remove('button-primary');
        toggleButton.classList.add('button-danger');
        statusDiv.textContent = 'Modo: Ativo';
        statusDiv.classList.add('status-active');
        statusDiv.classList.remove('status-inactive');
    } else {
        toggleButton.textContent = 'Ativar Localizador';
        toggleButton.classList.remove('button-danger');
        toggleButton.classList.add('button-primary');
        statusDiv.textContent = 'Modo: Desativado';
        statusDiv.classList.add('status-inactive');
        statusDiv.classList.remove('status-active');
    }
}

// Função principal de toggle
async function toggleFinderMode() {
    // 1. Obter o estado atual
    const data = await chrome.storage.local.get(STATE_KEY);
    let isActive = data[STATE_KEY] || false; 

    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab) return;
    
    // Inverte o estado
    const newActiveState = !isActive;
    
    if (newActiveState) {
        // --- ATIVAR ---
        
        // 1. Injetar o Content Script (se já estiver injetado, não fará nada, mas garante que o listener esteja ativo)
        // Usamos um bloco try/catch para lidar com erros de injeção (ex: páginas internas do Chrome)
        try {
             await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: [CONTENT_SCRIPT_FILE] 
            });
            
            // 2. Enviar a mensagem para o script injetado ativar a funcionalidade
            sendMessageToContent('START_FONT_FINDER');
            
            // 3. Atualizar o estado do popup
            updatePopupStatus(true);
            
        } catch (error) {
            console.error("Erro ao injetar script ou página não permitida:", error);
            statusDiv.textContent = 'Erro! Página não permitida.';
            statusDiv.classList.remove('status-active');
            statusDiv.classList.add('status-inactive');
        }

    } else {
        // --- DESATIVAR ---
        
        // 1. Enviar mensagem de parada para o content script (assumimos que ele está lá)
        sendMessageToContent('STOP_FONT_FINDER');
        
        // 2. Atualizar o estado do popup
        updatePopupStatus(false);
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', async () => {
    // Carregar o estado persistente
    const data = await chrome.storage.local.get(STATE_KEY);
    const isActive = data[STATE_KEY] || false;
    
    // Se estava ativo antes, garantimos que o content script seja injetado (no caso de recarregar a página)
    if (isActive) {
         chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length > 0) {
                 chrome.scripting.executeScript({
                    target: { tabId: tabs[0].id },
                    files: [CONTENT_SCRIPT_FILE] 
                }, () => {
                     // Após injetar, enviamos o comando para ATIVAR, caso tenha estado ativo anteriormente
                    sendMessageToContent('START_FONT_FINDER');
                });
            }
        });
    }

    // Configurar a UI e listener
    updatePopupStatus(isActive);
    toggleButton.addEventListener('click', toggleFinderMode);
});