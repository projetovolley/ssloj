// main.js - Ponto de entrada principal do Saint Seiya Battle Tracker

// ========== VARIÁVEIS GLOBAIS ==========
window.battlesDB = [];
window.selectedWinner = null;
window.selectedStars = null;
window.savedAttackTeams = [];
window.savedDefenseTeams = [];
window.myKnights = [];
window.currentSwapPosition = null;
window.currentSwapTeam = null;
window.powerEstimationModel = null;
window.autoSaveInterval = null;
window.lastBackupDate = null;
window.databaseSync = null;

// Configurações de backup
window.BACKUP_KEY = 'saintSeiyaMonthlyBackup';
window.FORM_STATE_KEY = 'saintSeiyaFormState';

// Lista de cavaleiros (será preenchida por constants.js)
window.KNIGHTS = [];
window.STIGMA_TYPES = [];

// ========== FUNÇÕES QUE ESTAVAM FALTANDO ==========

// Função para adicionar controles de sincronização
function addSyncControls() {
    console.log('➕ Adicionando controles de sincronização...');
    
    // Verificar se já existe botão de sincronização
    if (document.getElementById('syncButtonAdded')) {
        console.log('✅ Controles de sincronização já existem');
        return;
    }
    
    // Adicionar botão de sincronização global
    const syncButton = document.createElement('button');
    syncButton.id = 'syncButtonAdded';
    syncButton.innerHTML = '<i class="fas fa-cloud-upload-alt"></i> Sincronizar Tudo';
    syncButton.onclick = function() {
        if (window.databaseSync && typeof window.databaseSync.syncAllData === 'function') {
            window.databaseSync.syncAllData();
        }
    };
    syncButton.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: linear-gradient(to right, #00bcd4, #0097a7);
        color: white;
        padding: 8px 15px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 0.9rem;
        display: flex;
        align-items: center;
        gap: 8px;
        z-index: 9998;
        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(syncButton);
    
    // Adicionar status da sincronização
    const syncStatus = document.createElement('div');
    syncStatus.id = 'syncStatus';
    syncStatus.innerHTML = `
        <div style="
            position: fixed;
            top: 120px;
            right: 20px;
            background: #f8f9fa;
            padding: 8px 12px;
            border-radius: 5px;
            border: 1px solid #ddd;
            font-size: 0.8rem;
            color: #666;
            z-index: 9997;
            display: flex;
            align-items: center;
            gap: 5px;
        ">
            <i class="fas fa-circle" style="color: #2ecc71; font-size: 0.6rem;"></i>
            <span id="syncStatusText">Online</span>
        </div>
    `;
    document.body.appendChild(syncStatus);
    
    console.log('✅ Controles de sincronização adicionados');
}

// Função para atualizar status da sincronização
function updateSyncStatus() {
    const statusText = document.getElementById('syncStatusText');
    const statusIcon = document.querySelector('#syncStatus i');
    
    if (!statusText || !statusIcon) return;
    
    if (window.databaseSync) {
        if (window.databaseSync.isOnline) {
            statusText.textContent = 'Online';
            statusIcon.style.color = '#2ecc71';
        } else {
            statusText.textContent = 'Offline';
            statusIcon.style.color = '#e74c3c';
        }
        
        // Verificar pendências
        const pending = window.databaseSync.getPendingSync ? window.databaseSync.getPendingSync() : [];
        if (pending.length > 0) {
            statusText.textContent = `Online (${pending.length} pendente${pending.length !== 1 ? 's' : ''})`;
            statusIcon.style.color = '#f39c12';
        }
    }
}

// Função para garantir que apenas um painel esteja visível
function ensureSinglePanel() {
    const battlesPanel = document.getElementById('battlesPanel');
    const statsPanel = document.getElementById('statisticsPanel');
    
    // Se ambos estiverem visíveis, ocultar estatísticas
    if (battlesPanel && battlesPanel.style.display !== 'none' &&
        statsPanel && statsPanel.style.display !== 'none') {
        statsPanel.style.display = 'none';
    }
}

// NOVO: Adicione esta função global
window.setupPowerFieldClearing = function() {
    const attackPower = document.getElementById('attackPower');
    const defensePower = document.getElementById('defensePower');
    
    if (attackPower) {
        attackPower.addEventListener('input', function() {
            if (this.dataset.estimated === 'true') {
                delete this.dataset.estimated;
                const icon = document.getElementById('attackPowerIcon');
                if (icon) icon.remove();
            }
        });
    }
    
    if (defensePower) {
        defensePower.addEventListener('input', function() {
            if (this.dataset.estimated === 'true') {
                delete this.dataset.estimated;
                const icon = document.getElementById('defensePowerIcon');
                if (icon) icon.remove();
            }
        });
    }
};

// ========== FUNÇÃO PARA CONFIGURAR PAINEL DE FERRAMENTAS ==========

// ========== CONFIGURAÇÃO DO PAINEL DE FERRAMENTAS ==========
function setupTools() {
    console.log('🔧 Configurando painel de ferramentas...');
    
    const toolsButton = document.getElementById('toolsButton');
    const toolsMenu = document.getElementById('toolsMenu');
    const toolsText = toolsButton.querySelector('span');
    
    if (!toolsButton || !toolsMenu) {
        console.error('❌ Elementos do painel não encontrados');
        return;
    }
    
    let isOpen = false;
    
    // Configurar clique no botão
    toolsButton.addEventListener('click', function(e) {
        e.stopPropagation();
        
        if (isOpen) {
            // Fechar menu
            toolsMenu.style.display = 'none';
            toolsText.textContent = 'Ferramentas';
            toolsButton.style.background = '#3498db';
        } else {
            // Abrir menu
            toolsMenu.style.display = 'block';
            toolsText.textContent = 'Fechar';
            toolsButton.style.background = '#e74c3c';
        }
        isOpen = !isOpen;
    });
    
    // Fechar menu ao clicar fora
    document.addEventListener('click', function(e) {
        if (isOpen && 
            !toolsButton.contains(e.target) && 
            !toolsMenu.contains(e.target)) {
            toolsMenu.style.display = 'none';
            toolsText.textContent = 'Ferramentas';
            toolsButton.style.background = '#3498db';
            isOpen = false;
        }
    });
    
    // Adicionar hover aos botões do menu
    const menuButtons = toolsMenu.querySelectorAll('button');
    menuButtons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.background = '#f0f8ff';
        });
        btn.addEventListener('mouseleave', function() {
            this.style.background = 'none';
        });
    });
    
    console.log('✅ Painel de ferramentas configurado');
}

// Inicializar quando a página carregar
window.addEventListener('DOMContentLoaded', function() {
    // Pequeno delay para garantir que tudo carregou
    setTimeout(setupTools, 500);
});

// Função para debug do modelo (adicione ao power-model.js ou aqui)
window.debugPowerModel = function() {
    console.log('=== DEBUG DO MODELO DE PODER ===');
    
    if (!window.powerEstimationModel) {
        console.log('❌ Modelo não treinado');
        showNotification('Modelo não treinado. Clique em "Treinar Modelo" primeiro.', 'warning');
        return;
    }
    
    console.log('✅ Modelo treinado');
    console.log('- Amostras:', window.powerEstimationModel.trainingSamples);
    console.log('- R²:', window.powerEstimationModel.rSquared);
    console.log('- Último treino:', window.powerEstimationModel.lastTrained || 'N/A');
    
    // Mostrar em modal amigável
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal" style="max-width: 600px;">
                <h3><i class="fas fa-bug"></i> Debug do Modelo</h3>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 15px 0;">
                    <h4>Estatísticas do Modelo</h4>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                        <div>
                            <strong>Amostras de Treino:</strong><br>
                            ${window.powerEstimationModel.trainingSamples}
                        </div>
                        <div>
                            <strong>Precisão (R²):</strong><br>
                            ${(window.powerEstimationModel.rSquared * 100).toFixed(1)}%
                        </div>
                        <div>
                            <strong>Poder Médio:</strong><br>
                            ${Math.round(window.powerEstimationModel.targetMean).toLocaleString()}
                        </div>
                        <div>
                            <strong>Características:</strong><br>
                            ${window.powerEstimationModel.featureCount}
                        </div>
                    </div>
                </div>
                <button onclick="closeModal()" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Fechar
                </button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    window.setupModalAutoClose(document.querySelector('.modal-overlay'));
};

// ========== INICIALIZAÇÃO ==========

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Sistema Saint Seiya inicializando...');
    
    // 1. Carregar dados principais
    if (typeof loadBattlesDB === 'function') {
        loadBattlesDB();
    }
    
    if (typeof loadAllData === 'function') {
        loadAllData();
    }
    
    // 2. Inicializar o sistema de sincronização com a nuvem
    setTimeout(() => {
        try {
            window.databaseSync = new DatabaseSync();
            console.log('✅ Sistema de banco de dados inicializado');
        } catch (error) {
            console.error('❌ Erro ao inicializar sistema de banco:', error);
        }
    }, 500);
    
    // 3. Criar formulários de cavaleiros
    if (typeof createKnightForms === 'function') {
        createKnightForms();
    }
    
    // 4. Popular select de cavaleiros base
    if (typeof populateKnightSelect === 'function') {
        populateKnightSelect();
    }
    
    // 5. Tentar carregar estado salvo do formulário
    let stateLoaded = false;
    if (typeof loadFormState === 'function') {
        stateLoaded = loadFormState();
    }
    
    // 6. Se não tinha estado salvo, carregar configurações padrão
    if (!stateLoaded) {
        loadAndApplyDefaults();
    }
    
    // 7. Carregar meus cavaleiros
    if (typeof loadMyKnightsSelect === 'function') {
        loadMyKnightsSelect();
    }
    
    // 8. Configurar eventos para salvar estado automaticamente
    if (typeof setupAutoSave === 'function') {
        setupAutoSave();
    }
    
    // 9. Configurar eventos para atualizar estatísticas E converter números simples para milhões
    setupPowerInputs();
    
    // 10. Verificar status do backup
    if (typeof checkBackupStatus === 'function') {
        checkBackupStatus();
    }
    
    startAutoBackupCheck();

    // 11. Garantir que apenas um painel esteja visível
    if (typeof ensureSinglePanel === 'function') {
        ensureSinglePanel();
    }
    
    // 12. Configurar evento para uso de defaults
    const useDefaultsCheckbox = document.getElementById('useDefaults');
    if (useDefaultsCheckbox) {
        useDefaultsCheckbox.addEventListener('change', function() {
            const isEnabled = this.checked;
            const defaults = ['defaultStars', 'defaultArmor', 'defaultConstellation', 'defaultArayas'];
            
            defaults.forEach(id => {
                const element = document.getElementById(id);
                if (element) {
                    element.disabled = !isEnabled;
                }
            });
            
            if (typeof saveFormState === 'function') {
                saveFormState();
            }
        });
    }
    
    console.log('✅ Sistema inicializado com sucesso!');
    
    if (typeof showNotification === 'function') {
        showNotification('Sistema carregado com sucesso!', 'success');
    }

    // 13. NOVO: Configurar limpeza de marcação de poder estimado
    if (typeof setupPowerFieldClearing === 'function') {
        setupPowerFieldClearing();
    } else {
        // Se a função não existir ainda, defina-a aqui mesmo
        window.setupPowerFieldClearing = function() {
            const attackPower = document.getElementById('attackPower');
            const defensePower = document.getElementById('defensePower');
            
            if (attackPower) {
                attackPower.addEventListener('input', function() {
                    if (this.dataset.estimated === 'true') {
                        delete this.dataset.estimated;
                        const icon = document.getElementById('attackPowerIcon');
                        if (icon) icon.remove();
                    }
                });
            }
            
            if (defensePower) {
                defensePower.addEventListener('input', function() {
                    if (this.dataset.estimated === 'true') {
                        delete this.dataset.estimated;
                        const icon = document.getElementById('defensePowerIcon');
                        if (icon) icon.remove();
                    }
                });
            }
        };
        
        // Chame a função agora
        setupPowerFieldClearing();
    }
    
    // 14. Configurar painel de ferramentas retrátil
    if (typeof SetupTools === 'function') {
        // Pequeno delay para garantir que o DOM esteja completamente renderizado
        setTimeout(SetupTools, 500);
    } else {
        console.warn('Função SetupTools não encontrada');
    }
    
    console.log('✅ Sistema inicializado com sucesso!');
    
    if (typeof showNotification === 'function') {
        showNotification('Sistema carregado com sucesso!', 'success');
    }

    setTimeout(() => {
        addSyncControls();
        updateSyncStatus();
    }, 2000);
});

// ========== FUNÇÕES DE INICIALIZAÇÃO ==========

// Função para carregar e aplicar configurações padrões
function loadAndApplyDefaults() {
    // Configurações padrão já estão nos valores iniciais dos inputs
    // Apenas carregue do localStorage se existir
    const savedConfig = localStorage.getItem('saintSeiyaConfig');
    if (savedConfig) {
        try {
            const config = JSON.parse(savedConfig);
            
            // Aplicar configurações salvas
            const ids = ['defaultStars', 'defaultArmor', 'defaultConstellation', 'defaultArayas'];
            const fields = ['stars', 'armor', 'constellation', 'arayas'];
            
            ids.forEach((id, index) => {
                const element = document.getElementById(id);
                if (element && config[fields[index]] !== undefined) {
                    element.value = config[fields[index]];
                }
            });
        } catch (e) {
            console.error('Erro ao carregar configurações:', e);
        }
    }
}

function adjustBackupPosition() {
    const backupStatus = document.getElementById('backupStatus');
    const backupText = document.getElementById('backupText');
    
    if (backupStatus && backupText) {
        // Atualizar o texto do backup com a informação de dias
        const now = new Date();
        if (lastBackupDate) {
            const daysSinceBackup = Math.floor((now - lastBackupDate) / (1000 * 60 * 60 * 24));
            backupText.textContent = `Backup recente (${daysSinceBackup} dias)`;
        }
    }
}

// Configurar eventos para inputs de poder
function setupPowerInputs() {
    const attackPowerInput = document.getElementById('attackPower');
    const defensePowerInput = document.getElementById('defensePower');
    
    // Função para converter números simples para milhões
    function convertToMillionsSimple(inputElement) {
        // Guardar referência à função para poder remover depois
        const blurHandler = function(e) {
            // IMPORTANTE: Se for valor estimado, NÃO converter
            if (this.dataset.estimated === 'true') {
                console.log('Valor estimado detectado - ignorando conversão automática');
                return;
            }
            
            let value = e.target.value.trim();
            let cleanValue = value.replace(/[^0-9.]/g, '');
            
            if (!cleanValue) {
                e.target.value = '0';
                return;
            }
            
            let num = parseFloat(cleanValue);
            let numStr = cleanValue.replace('.', '');
            
            // Lógica: divide por 10 para cada dígito acima de 1
            // Exceto se já tiver ponto decimal
            if (!value.includes('.')) {
                if (numStr.length === 1) {
                    // 7 → 7.000.000
                    num = num * 1000000;
                } else if (numStr.length >= 2) {
                    // Para 2+ dígitos, divide por 10
                    // 87 → 8.7 milhões → 8.700.000
                    // 1555 → 155.5 milhões → 155.500.000
                    num = (num / 10) * 1000000;
                }
            } else {
                // Se já tem ponto decimal: 8.7 → 8.700.000
                num = num * 1000000;
            }
            
            num = Math.round(num);
            e.target.value = num.toString();
            
            if (typeof updateStats === 'function') updateStats();
            if (typeof saveFormState === 'function') saveFormState();
        };
        
        // Armazenar a referência para poder remover depois
        inputElement._blurHandler = blurHandler;
        
        inputElement.addEventListener('blur', blurHandler);
    }

    // Aplicar a conversão para os campos de poder
    if (attackPowerInput) {
        convertToMillionsSimple(attackPowerInput);
        if (typeof updateStats === 'function') {
            attackPowerInput.addEventListener('input', updateStats);
        }
    }

    if (defensePowerInput) {
        convertToMillionsSimple(defensePowerInput);
        if (typeof updateStats === 'function') {
            defensePowerInput.addEventListener('input', updateStats);
        }
    }
}

// Funções de backup
window.createManualBackup = function() {
    if (createBackup()) {
        showNotification('Backup criado com sucesso!', 'success');
        checkBackupStatus();
    }
};

// Função auxiliar para pegar configuração atual
window.getCurrentConfig = function() {
    return {
        stars: parseInt(document.getElementById('defaultStars').value) || 16,
        armor: parseInt(document.getElementById('defaultArmor').value) || 0,
        constellation: parseInt(document.getElementById('defaultConstellation').value) || 0,
        arayas: parseInt(document.getElementById('defaultArayas').value) || 0
    };
};

// Iniciar verificação automática de backup
window.startAutoBackupCheck = function() {
    if (window.autoSaveInterval) {
        clearInterval(window.autoSaveInterval);
    }
    
    window.autoSaveInterval = setInterval(() => {
        if (typeof checkBackupStatus === 'function') {
            checkBackupStatus();
        }
    }, 60 * 60 * 1000); // A cada 1 hora
};

// Inicializar controles de cavaleiros
function initKnightControls() {
    // Carregar cavaleiros locais
    if (typeof loadMyKnightsSelect === 'function') {
        loadMyKnightsSelect();
    }
    
    // Se o sistema de sincronização estiver disponível, mostrar botão de nuvem
    if (window.databaseSync) {
        const syncBtn = document.getElementById('syncKnightsBtn');
        const cloudControls = document.getElementById('cloudControls');
        
        if (syncBtn) syncBtn.style.display = 'flex';
        if (cloudControls) cloudControls.style.display = 'block';
        
        // Verificar se já tem dados na nuvem (em background)
        setTimeout(async () => {
            try {
                const hasCloudData = await checkCloudKnights();
                if (hasCloudData) {
                    showCloudNotification();
                }
            } catch (error) {
                console.log('Verificação de nuvem em background:', error);
            }
        }, 3000);
    }
}

// Verificar se há cavaleiros na nuvem
async function checkCloudKnights() {
    if (!window.databaseSync || !window.databaseSync.isOnline) return false;
    
    try {
        const cloudKnights = await window.databaseSync.loadKnightsFromCloud();
        return cloudKnights.length > 0;
    } catch (error) {
        return false;
    }
}

// Mostrar notificação sobre dados na nuvem
function showCloudNotification() {
    const notification = document.createElement('div');
    notification.innerHTML = `
        <div style="
            position: fixed;
            bottom: 80px;
            left: 20px;
            background: linear-gradient(to right, #4CAF50, #45a049);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.3s ease;
        ">
            <i class="fas fa-cloud" style="font-size: 1.2rem;"></i>
            <div>
                <strong>Cavaleiros disponíveis na nuvem!</strong>
                <div style="font-size: 0.9rem; opacity: 0.9;">
                    Clique em "Recarregar da Nuvem" para sincronizar
                </div>
            </div>
            <button onclick="this.parentElement.remove()" 
                    style="background: none; border: none; color: white; 
                           cursor: pointer; margin-left: 10px;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remover automaticamente após 10 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 10000);
}

// Chamar na inicialização
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        initKnightControls();
    }, 500);
});

// ========== FUNÇÕES DE FECHAMENTO DE MODAIS ==========

// Função melhorada para fechar modais
window.closeModal = function() {
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(modal => modal.remove());
    
    // Resetar variáveis de troca
    window.currentSwapPosition = null;
    window.currentSwapTeam = null;
    
    // Remover event listeners
    document.removeEventListener('keydown', handleEscKey);
    document.removeEventListener('click', handleOutsideClick);
};

// Função para lidar com tecla ESC
window.handleEscKey = function(event) {
    if (event.key === 'Escape' || event.keyCode === 27) {
        closeModal();
    }
};

// Função para lidar com clique fora do modal
window.handleOutsideClick = function(event) {
    const modal = document.querySelector('.modal-overlay');
    if (modal && event.target === modal) {
        closeModal();
    }
};

// Configurar fechamento automático para um modal
window.setupModalAutoClose = function(modalElement) {
    if (!modalElement) return;
    
    // Adicionar listener para tecla ESC
    document.addEventListener('keydown', handleEscKey);
    
    // Adicionar listener para clique fora
    document.addEventListener('click', handleOutsideClick);
    
    // Prevenir que clique dentro do modal feche
    const modalContent = modalElement.querySelector('.modal');
    if (modalContent) {
        modalContent.addEventListener('click', function(event) {
            event.stopPropagation();
        });
    }
};

// ========== LOG DE INICIALIZAÇÃO ==========

console.log('main.js carregado - sistema inicializado');