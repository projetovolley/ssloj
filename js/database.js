// database.js - Gerenciamento de dados e localStorage

// Variáveis de dados (globais)
let battlesDB = [];
let savedAttackTeams = [];
let savedDefenseTeams = [];
let myKnights = [];
let lastBackupDate = null;
let autoSaveInterval = null;

// ========== FUNÇÕES DE BANCO DE DADOS ==========

function loadBattlesDB() {
    try {
        const storedData = localStorage.getItem('saintSeiyaBattles');
        
        if (!storedData) {
            battlesDB = [];
            return;
        }
        
        const parsedData = JSON.parse(storedData);
        
        if (Array.isArray(parsedData)) {
            battlesDB = parsedData;
        } else if (parsedData && typeof parsedData === 'object') {
            // ... código original completo da função loadBattlesDB ...
        }
        
        // Garantir que cada batalha tem ID
        battlesDB.forEach((battle, index) => {
            if (!battle.id) {
                battle.id = index + 1;
            }
        });
        
    } catch (error) {
        console.error('❌ Erro ao carregar dados:', error);
        battlesDB = [];
        localStorage.removeItem('saintSeiyaBattles');
    }
}

function loadAllData() {
    // Carregar configurações
    const savedConfig = localStorage.getItem('saintSeiyaConfig');
    if (savedConfig) {
        try {
            const config = JSON.parse(savedConfig);
            document.getElementById('defaultStars').value = config.stars || 16;
            document.getElementById('defaultArmor').value = config.armor || 0;
            document.getElementById('defaultConstellation').value = config.constellation || 0;
            document.getElementById('defaultArayas').value = config.arayas || 0;
        } catch (e) {
            console.error('Erro ao carregar configurações:', e);
        }
    }

    // Carregar meus cavaleiros
    try {
        const savedMyKnights = localStorage.getItem('myKnights');
        if (savedMyKnights) {
            myKnights = JSON.parse(savedMyKnights);
            if (!Array.isArray(myKnights)) {
                myKnights = [];
            }
        }
    } catch (e) {
        console.error('Erro ao carregar meus cavaleiros:', e);
        myKnights = [];
    }
    
    // Carregar times salvos
    try {
        const attackTeams = localStorage.getItem('saintSeiyaAttackTeams');
        const defenseTeams = localStorage.getItem('saintSeiyaDefenseTeams');
        
        savedAttackTeams = attackTeams ? JSON.parse(attackTeams) : [];
        savedDefenseTeams = defenseTeams ? JSON.parse(defenseTeams) : [];
        
        if (!Array.isArray(savedAttackTeams)) savedAttackTeams = [];
        if (!Array.isArray(savedDefenseTeams)) savedDefenseTeams = [];
        
    } catch (e) {
        console.error('Erro ao carregar times:', e);
        savedAttackTeams = [];
        savedDefenseTeams = [];
    }
    
    // Carregar último backup
    try {
        const backupData = localStorage.getItem(BACKUP_KEY);
        if (backupData) {
            const backup = JSON.parse(backupData);
            lastBackupDate = new Date(backup.timestamp);
        }
    } catch (e) {
        console.error('Erro ao carregar backup:', e);
    }
}

function saveAllData() {
    localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
    localStorage.setItem('saintSeiyaAttackTeams', JSON.stringify(savedAttackTeams));
    localStorage.setItem('saintSeiyaDefenseTeams', JSON.stringify(savedDefenseTeams));
    localStorage.setItem('myKnights', JSON.stringify(myKnights));
}

// ========== FUNÇÕES DE BACKUP ==========

function checkBackupStatus() {
    const now = new Date();
    const backupStatus = document.getElementById('backupStatus');
    const backupText = document.getElementById('backupText');
    
    if (!backupStatus || !backupText) return;
    
    if (!lastBackupDate) {
        backupStatus.className = 'backup-status danger';
        backupText.textContent = '⚠️ Sem backup';
        return;
    }
    
    const daysSinceBackup = Math.floor((now - lastBackupDate) / (1000 * 60 * 60 * 24));
    
    // Atualizar o texto sempre
    backupText.textContent = `Backup recente (${daysSinceBackup} dias)`;
    
    if (daysSinceBackup > 30) {
        backupStatus.className = 'backup-status danger';
    } else if (daysSinceBackup > 15) {
        backupStatus.className = 'backup-status warning';
    } else {
        backupStatus.className = 'backup-status good';
    }
}

function createBackup() {
    try {
        const backupData = {
            battles: battlesDB,
            config: getCurrentConfig(),
            attackTeams: savedAttackTeams,
            defenseTeams: savedDefenseTeams,
            myKnights: myKnights,
            formState: JSON.parse(localStorage.getItem(FORM_STATE_KEY) || '{}'),
            timestamp: new Date().toISOString(),
            totalBattles: battlesDB.length,
            version: '3.0'
        };
        
        // Salvar backup mensal
        localStorage.setItem(BACKUP_KEY, JSON.stringify(backupData));
        lastBackupDate = new Date();
        
        // Criar arquivo para download
        const dataStr = JSON.stringify(backupData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const link = document.createElement('a');
        link.setAttribute('href', dataUri);
        link.setAttribute('download', `backup_saint_seiya_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Efeito visual
        const status = document.getElementById('backupStatus');
        status.style.transform = 'scale(1.1)';
        setTimeout(() => {
            status.style.transform = 'scale(1)';
        }, 300);
        
        return true;
    } catch (error) {
        console.error('Erro no backup:', error);
        showNotification('Erro ao criar backup!', 'error');
        return false;
    }
}

function createManualBackup() {
    if (createBackup()) {
        showNotification('Backup criado com sucesso!', 'success');
        checkBackupStatus();
    }
}

// ========== FUNÇÕES DE EXPORT/IMPORT ==========

function exportBattles() {
    try {
        const exportData = {
            batalhas: battlesDB,
            configuracao: getCurrentConfig(),
            times_ataque_salvos: savedAttackTeams,
            times_defesa_salvos: savedDefenseTeams,
            meus_cavaleiros: myKnights,
            estado_formulario: JSON.parse(localStorage.getItem(FORM_STATE_KEY) || '{}'),
            data_exportacao: new Date().toISOString(),
            total_batalhas: battlesDB.length
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const link = document.createElement('a');
        link.setAttribute('href', dataUri);
        link.setAttribute('download', `batalhas_saint_seiya_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('Arquivo JSON exportado com sucesso!', 'success');
        return true;
    } catch (error) {
        console.error('Erro ao exportar:', error);
        showNotification('Erro ao exportar arquivo!', 'error');
        return false;
    }
}

function importBattles() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                let battlesToImport = [];
                
                if (importedData.batalhas && Array.isArray(importedData.batalhas)) {
                    battlesToImport = importedData.batalhas;
                } else if (importedData.battles && Array.isArray(importedData.battles)) {
                    battlesToImport = importedData.battles;
                } else if (Array.isArray(importedData)) {
                    battlesToImport = importedData;
                } else {
                    showNotification('❌ Formato do arquivo não reconhecido!', 'error');
                    return;
                }
                
                if (battlesToImport.length === 0) {
                    showNotification('⚠️ O arquivo não contém batalhas!', 'warning');
                    return;
                }
                
                const currentBackup = {
                    originalData: battlesDB,
                    originalMyKnights: myKnights,
                    originalFormState: JSON.parse(localStorage.getItem(FORM_STATE_KEY) || '{}'),
                    timestamp: new Date().toISOString()
                };
                localStorage.setItem('backupBeforeImport', JSON.stringify(currentBackup));
                
                const confirmMsg = `Importar ${battlesToImport.length} batalhas?\n\n` +
                                `Isso substituirá os ${battlesDB.length} batalhas atuais.\n` +
                                `Um backup dos dados atuais foi criado.`;
                
                if (confirm(confirmMsg)) {
                    battlesDB = battlesToImport;
                    
                    if (!Array.isArray(battlesDB)) {
                        battlesDB = [];
                    }
                    
                    battlesDB.forEach((battle, index) => {
                        if (!battle.id) battle.id = index + 1;
                    });
                    
                    // Carregar meus cavaleiros
                    if (importedData.meus_cavaleiros && Array.isArray(importedData.meus_cavaleiros)) {
                        myKnights = importedData.meus_cavaleiros;
                        localStorage.setItem('myKnights', JSON.stringify(myKnights));
                        // loadMyKnightsSelect será chamada depois
                    }
                    
                    // Carregar estado do formulário
                    if (importedData.estado_formulario) {
                        localStorage.setItem(FORM_STATE_KEY, JSON.stringify(importedData.estado_formulario));
                    }
                    
                    localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
                    
                    showNotification(`✅ ${battlesToImport.length} batalhas importadas com sucesso!`, 'success');
                    
                    // Recarregar a página para aplicar todos os dados
                    setTimeout(() => {
                        if (confirm('Dados importados com sucesso! Recarregar a página para aplicar as alterações?')) {
                            location.reload();
                        }
                    }, 1000);
                }
                
            } catch (error) {
                console.error('Erro ao importar:', error);
                showNotification(`❌ Erro ao importar: ${error.message}`, 'error');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

function clearAllBattles() {
    if (confirm('ATENÇÃO: Esta ação irá deletar TODAS as batalhas registradas. Tem certeza?')) {
        battlesDB = [];
        localStorage.removeItem('saintSeiyaBattles');
        // loadSavedBattles será chamada depois
        showNotification('Todas as batalhas foram deletadas!', 'success');
    }
}

// ========== EXPORTAR VARIÁVEIS GLOBAIS ==========

window.battlesDB = battlesDB;
window.savedAttackTeams = savedAttackTeams;
window.savedDefenseTeams = savedDefenseTeams;
window.myKnights = myKnights;
window.loadBattlesDB = loadBattlesDB;
window.loadAllData = loadAllData;
window.saveAllData = saveAllData;
window.checkBackupStatus = checkBackupStatus;
window.createBackup = createBackup;
window.createManualBackup = createManualBackup;
window.exportBattles = exportBattles;
window.importBattles = importBattles;
window.clearAllBattles = clearAllBattles;