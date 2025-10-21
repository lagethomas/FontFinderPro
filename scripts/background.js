// scripts/background.js
// O Service Worker agora gerencia o estado e o toggle ao clicar no ícone.

const CONTENT_SCRIPT_FILE = 'scripts/content.js'; 
const STATE_KEY = 'fontFinderProActive'; 

// Função que envia a mensagem e injeta o script se necessário
async function toggleFinderMode(tab) {
    // 1. Obter o estado atual
    const data = await chrome.storage.local.get(STATE_KEY);
    let isActive = data[STATE_KEY] || false; 
    
    // Inverte o estado
    const newActiveState = !isActive;
    
    if (newActiveState) {
        // --- ATIVAR ---
        try {
            // 1. Injetar o Content Script (Manifest V3 exige injeção programática)
            await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: [CONTENT_SCRIPT_FILE] 
            });
            
            // 2. Enviar a mensagem para o script injetado ativar a funcionalidade
            // Pequeno delay para garantir que o listener esteja ativo
            setTimeout(() => {
                chrome.tabs.sendMessage(tab.id, { action: 'START_FONT_FINDER' });
            }, 100);

            // 3. Atualizar o estado
            updateExtensionStatus(true, tab.id);
            
        } catch (error) {
            console.error("Erro ao injetar script ou página não permitida:", error);
            // Em caso de erro (ex: página interna do Chrome), podemos desativar o modo para o próximo clique
            chrome.storage.local.set({ [STATE_KEY]: false });
            updateExtensionStatus(false, tab.id);
        }

    } else {
        // --- DESATIVAR ---
        
        // 1. Enviar mensagem de parada para o content script (assumimos que foi injetado)
        chrome.tabs.sendMessage(tab.id, { action: 'STOP_FONT_FINDER' });
        
        // 2. Atualizar o estado
        updateExtensionStatus(false, tab.id);
    }
}

// Função para atualizar o status no armazenamento e o ícone (Badge)
function updateExtensionStatus(isActive, tabId = null) {
    // 1. Persistir o estado
    chrome.storage.local.set({ [STATE_KEY]: isActive });

    // 2. Atualizar o ícone/badge para indicar o estado
    const badgeDetails = { tabId: tabId || undefined };

    if (isActive) {
        // Define um badge azul para indicar que está ativo
        chrome.action.setBadgeBackgroundColor({ color: '#007bff', ...badgeDetails }); // Azul Institucional
        chrome.action.setBadgeText({ text: 'ON', ...badgeDetails });
    } else {
        // Remove o badge para indicar que está inativo
        chrome.action.setBadgeText({ text: '', ...badgeDetails });
        // Limpa a cor do badge para garantir
        chrome.action.setBadgeBackgroundColor({ color: [0, 0, 0, 0], ...badgeDetails });
    }
}

// Listener principal para o clique no ícone (Chrome Action Button)
chrome.action.onClicked.addListener(async (tab) => {
    // Passamos a aba atual para a função de toggle
    toggleFinderMode(tab);
});

// Inicialização e Reativação (Garante que o Content Script esteja na aba se o modo estava ativo antes do refresh da página)
(async function initialize() {
    // Restaura o estado visual do ícone (badge) globalmente ao iniciar o Service Worker
    const data = await chrome.storage.local.get(STATE_KEY);
    const isActive = data[STATE_KEY] || false;
    updateExtensionStatus(isActive);

    // Listener para garantir que o content script seja injetado em novas abas ou após um refresh se o modo estava ativo
    chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
         // Verifica se a aba está totalmente carregada e não é uma página interna do Chrome
         if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
            const data = await chrome.storage.local.get(STATE_KEY);
            if (data[STATE_KEY] === true) {
                try {
                    // Injeta o content script
                    await chrome.scripting.executeScript({
                        target: { tabId: tabId },
                        files: [CONTENT_SCRIPT_FILE] 
                    });
                    
                    // Envia o comando de ativação
                    setTimeout(() => {
                        chrome.tabs.sendMessage(tabId, { action: 'START_FONT_FINDER' });
                    }, 100);
                    
                    // Atualiza o badge da aba
                    updateExtensionStatus(true, tabId);
                    
                } catch (error) {
                    // Ignorar erro de injeção em páginas restritas
                }
            } else {
                // Se estava inativo, garante que o badge esteja limpo para a aba
                updateExtensionStatus(false, tabId);
            }
        }
    });

    // Garante que o estado seja limpo quando a aba é fechada
    chrome.tabs.onRemoved.addListener((tabId) => {
        // Não é necessário limpar o estado global, apenas o estado de execução
    });

})();