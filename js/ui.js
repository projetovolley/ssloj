// ui.js - Interface e manipulação DOM

// Variáveis de estado da interface
let selectedWinner = null;
let selectedStars = null;
let currentSwapPosition = null;
let currentSwapTeam = null;

// ========== FUNÇÕES DE NOTIFICAÇÃO ==========

function showNotification(message, type = 'success') {
    const oldNotifications = document.querySelectorAll('.notification');
    oldNotifications.forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `<i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}-circle"></i> ${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

function updateBackupStatus(status, text) {
    const backupStatus = document.getElementById('backupStatus');
    const backupText = document.getElementById('backupText');
    
    if (backupStatus && backupText) {
        backupStatus.className = 'backup-status ' + status;
        backupText.textContent = text;
    }
}

// ========== FUNÇÕES DE FORMULÁRIO ==========

function createKnightForms() {
    const attackTeam = document.getElementById('attackTeam');
    const defenseTeam = document.getElementById('defenseTeam');
    
    attackTeam.innerHTML = '';
    defenseTeam.innerHTML = '';
    
    for (let i = 1; i <= 5; i++) {
        attackTeam.appendChild(createKnightCard(i, 'attack'));
        defenseTeam.appendChild(createKnightCard(i, 'defense'));
    }
}

function createKnightCard(position, team) {
    const card = document.createElement('div');
    card.className = `knight-card ${team}`;
    card.dataset.position = position;
    card.dataset.team = team;
    
    const armorOptions = [0, 10, 20, 30, 40].map(value => 
        `<option value="${value}" ${value === 0 ? 'selected' : ''}>${value}</option>`
    ).join('');
    
    const constellationOptions = [0, 3, 9, 10].map(value => 
        `<option value="${value}" ${value === 0 ? 'selected' : ''}>${value}</option>`
    ).join('');
    
    const arayasOptions = [0, 5, 10, 15, 20, 25, 30].map(value => 
        `<option value="${value}" ${value === 0 ? 'selected' : ''}>${value}</option>`
    ).join('');
    
    card.innerHTML = `
        <button class="swap-btn" onclick="initiateSwap(${position}, '${team}')" title="Trocar posição">
            <i class="fas fa-exchange-alt"></i>
        </button>
        
        <div class="form-group">
            <label>Posição ${position}</label>
            <select class="knight-select" data-position="${position}" data-team="${team}">
                <option value="">Selecione um cavaleiro</option>
            </select>
        </div>
        <div class="attributes-grid">
            <div class="attribute-group">
                <label>Estrelas</label>
                <input type="number" class="knight-stars" data-position="${position}" data-team="${team}" 
                    min="5" max="16" value="${document.getElementById('defaultStars').value}">
            </div>
            <div class="attribute-group">
                <label>Armadura</label>
                <select class="knight-armor" data-position="${position}" data-team="${team}">
                    ${armorOptions}
                </select>
            </div>
            <div class="attribute-group">
                <label>Constelação</label>
                <select class="knight-constellation" data-position="${position}" data-team="${team}">
                    ${constellationOptions}
                </select>
            </div>
            <div class="attribute-group">
                <label>Arayas</label>
                <select class="knight-arayas" data-position="${position}" data-team="${team}">
                    ${arayasOptions}
                </select>
            </div>
        </div>
    `;
    
    setTimeout(() => {
        const select = card.querySelector('.knight-select');
        const isMyTeam = document.getElementById(`${team}IsMyTeam`).checked;
        updateKnightSelectOptions(select, team, isMyTeam);
    }, 0);
    
    return card;
}

function updateTeamKnightSelects(team, isMyTeam) {
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`select[data-position="${i}"][data-team="${team}"]`);
        if (select) {
            updateKnightSelectOptions(select, team, isMyTeam);
        }
    }
}

async function toggleMyTeam(team) {
    const checkbox = document.getElementById(`${team}IsMyTeam`);
    const isMyTeam = checkbox.checked;
    const teamNameInput = document.getElementById(`${team}TeamName`);
    
    if (isMyTeam) {
        // SEMPRE define como "bafama-Arkanos" quando ativar
        teamNameInput.value = "bafama-Arkanos";
        
        // Primeiro, garantir que myKnights está sincronizado com a nuvem
        await ensureMyKnightsLoaded();
        
        // Depois atualizar os selects
        updateTeamKnightSelects(team, true);
        
        showNotification(`Nome do time definido como "bafama-Arkanos"`, 'success');
    } else {
        // Quando desativar, mantém o que está no campo
        updateTeamKnightSelects(team, false);
        showNotification(`Filtro "Meu Time" desativado`, 'info');
    }
    
    // Salvar estado
    saveFormState();
}

// Função auxiliar para garantir que myKnights está carregado
async function ensureMyKnightsLoaded() {
    // Se myKnights já estiver carregado, não faz nada
    if (window.myKnights && window.myKnights.length > 0) {
        return true;
    }
    
    showNotification('🔄 Carregando seus cavaleiros...', 'info');
    
    try {
        // Tentar carregar da nuvem primeiro
        if (window.databaseSync && window.databaseSync.isOnline) {
            const cloudKnights = await window.databaseSync.loadKnightsFromCloud();
            if (cloudKnights && cloudKnights.length > 0) {
                window.myKnights = cloudKnights;
                localStorage.setItem('myKnights', JSON.stringify(cloudKnights));
                console.log(`✅ ${cloudKnights.length} cavaleiros carregados da nuvem`);
                return true;
            }
        }
        
        // Fallback para localStorage
        const localKnights = JSON.parse(localStorage.getItem('myKnights') || '[]');
        window.myKnights = localKnights;
        console.log(`📱 ${localKnights.length} cavaleiros carregados do cache local`);
        return true;
        
    } catch (error) {
        console.error('❌ Erro ao carregar cavaleiros:', error);
        showNotification('⚠️ Erro ao carregar seus cavaleiros', 'warning');
        return false;
    }
}

function updateKnightSelectOptions(select, team, isMyTeam) {
    const currentValue = select.value;
    
    select.innerHTML = '<option value="">Selecione um cavaleiro</option>';
    
    if (isMyTeam) {
        // Verificar se myKnights existe e tem itens
        if (!window.myKnights || window.myKnights.length === 0) {
            console.warn('⚠️ myKnights vazio ao tentar popular select');
            
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Carregando cavaleiros...';
            option.disabled = true;
            select.appendChild(option);
            
            // Tentar carregar assincronamente
            setTimeout(async () => {
                await ensureMyKnightsLoaded();
                updateKnightSelectOptions(select, team, isMyTeam);
                
                // Restaurar valor anterior se existir
                if (currentValue) {
                    select.value = currentValue;
                    select.dispatchEvent(new Event('change'));
                }
            }, 500);
            
            return;
        }
        
        // Ordenar meus cavaleiros por nome
        const sortedKnights = [...window.myKnights].sort((a, b) => 
            a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
        );
        
        sortedKnights.forEach(knight => {
            const option = document.createElement('option');
            option.value = knight.id;
            option.textContent = knight.name;
            option.dataset.isMyKnight = 'true';
            option.dataset.baseKnightId = knight.baseKnightId;
            option.dataset.stars = knight.stars;
            option.dataset.armor = knight.armor;
            option.dataset.constellation = knight.constellation;
            option.dataset.arayas = knight.arayas;
            select.appendChild(option);
        });
        
        console.log(`✅ Select ${team} populado com ${sortedKnights.length} cavaleiros`);
    } else {
        // Ordenar cavaleiros normais por nome
        const sortedKnights = [...KNIGHTS].sort((a, b) => 
            a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
        );
        
        sortedKnights.forEach(knight => {
            const option = document.createElement('option');
            option.value = knight.id;
            option.textContent = knight.name;
            select.appendChild(option);
        });
        
        console.log(`✅ Select ${team} populado com cavaleiros base`);
    }
    
    if (currentValue) {
        select.value = currentValue;
    }
    
    // Configurar evento change
    select.onchange = function() {
        handleKnightSelectChange(this, team);
        saveFormState();
    };
}

function handleKnightSelectChange(select, team) {
    const selectedOption = select.options[select.selectedIndex];
    const position = select.dataset.position;
    
    if (!selectedOption || !selectedOption.value) return;
    
    if (selectedOption.dataset.isMyKnight === 'true') {
        // É meu cavaleiro - carregar atributos salvos
        loadMyKnightAttributes(team, position, parseInt(select.value));
    } else {
        // É cavaleiro base - aplicar atributos padrão
        applyDefaultAttributes(team, position);
    }
}

function loadMyKnightAttributes(team, position, knightId) {
    const knight = myKnights.find(k => k.id === knightId);
    if (!knight) return;
    
    const starsInput = document.querySelector(`.knight-stars[data-position="${position}"][data-team="${team}"]`);
    const armorSelect = document.querySelector(`.knight-armor[data-position="${position}"][data-team="${team}"]`);
    const constellationSelect = document.querySelector(`.knight-constellation[data-position="${position}"][data-team="${team}"]`);
    const arayasSelect = document.querySelector(`.knight-arayas[data-position="${position}"][data-team="${team}"]`);
    
    if (starsInput) starsInput.value = knight.stars;
    if (armorSelect) armorSelect.value = knight.armor;
    if (constellationSelect) constellationSelect.value = knight.constellation;
    if (arayasSelect) arayasSelect.value = knight.arayas;
    
    saveFormState();
}

function applyDefaultAttributes(team, position) {
    const config = getCurrentConfig();
    
    const starsInput = document.querySelector(`.knight-stars[data-position="${position}"][data-team="${team}"]`);
    const armorSelect = document.querySelector(`.knight-armor[data-position="${position}"][data-team="${team}"]`);
    const constellationSelect = document.querySelector(`.knight-constellation[data-position="${position}"][data-team="${team}"]`);
    const arayasSelect = document.querySelector(`.knight-arayas[data-position="${position}"][data-team="${team}"]`);
    
    if (starsInput) starsInput.value = config.stars || 16;
    if (armorSelect) armorSelect.value = config.armor || 0;
    if (constellationSelect) constellationSelect.value = config.constellation || 0;
    if (arayasSelect) arayasSelect.value = config.arayas || 0;
}

function getCurrentConfig() {
    return {
        stars: parseInt(document.getElementById('defaultStars').value),
        armor: parseInt(document.getElementById('defaultArmor').value),
        constellation: parseInt(document.getElementById('defaultConstellation').value),
        arayas: parseInt(document.getElementById('defaultArayas').value)
    };
}

function saveDefaults() {
    const config = getCurrentConfig();
    localStorage.setItem('saintSeiyaConfig', JSON.stringify(config));
    
    document.getElementById('myKnightStars').value = config.stars;
    document.getElementById('myKnightArmor').value = config.armor;
    document.getElementById('myKnightConstellation').value = config.constellation;
    document.getElementById('myKnightArayas').value = config.arayas;
    
    saveFormState();
    showNotification('Configurações salvas com sucesso!', 'success');
}

// ========== FUNÇÕES DE PERSISTÊNCIA DO FORMULÁRIO ==========

function saveFormState() {
    try {
        const formState = {
            attack: {
                teamName: document.getElementById('attackTeamName').value,
                resonance: document.getElementById('attackResonance').value,
                power: document.getElementById('attackPower').value,
                stigma: document.getElementById('attackStigma').value,
                stigmaLevel: document.getElementById('attackStigmaLevel').value,
                isMyTeam: document.getElementById('attackIsMyTeam').checked,
                knights: collectKnightsDataForState('attack')
            },
            defense: {
                teamName: document.getElementById('defenseTeamName').value,
                resonance: document.getElementById('defenseResonance').value,
                power: document.getElementById('defensePower').value,
                stigma: document.getElementById('defenseStigma').value,
                stigmaLevel: document.getElementById('defenseStigmaLevel').value,
                isMyTeam: document.getElementById('defenseIsMyTeam').checked,
                knights: collectKnightsDataForState('defense')
            },
            result: {
                winner: selectedWinner,
                stars: selectedStars
            },
            config: {
                defaultStars: document.getElementById('defaultStars').value,
                defaultArmor: document.getElementById('defaultArmor').value,
                defaultConstellation: document.getElementById('defaultConstellation').value,
                defaultArayas: document.getElementById('defaultArayas').value,
                useDefaults: document.getElementById('useDefaults').checked
            },
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem(FORM_STATE_KEY, JSON.stringify(formState));
    } catch (error) {
        console.error('Erro ao salvar estado do formulário:', error);
    }
}

function collectKnightsDataForState(team) {
    const knights = [];
    
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`select[data-position="${i}"][data-team="${team}"]`);
        const knightId = select.value;
        
        if (knightId) {
            // Função auxiliar para pegar valor, preservando 0
            const getValue = (selector) => {
                const element = document.querySelector(`${selector}[data-position="${i}"][data-team="${team}"]`);
                if (!element) return 0;
                const value = element.value;
                // Se estiver vazio, retornar 0
                if (value === '' || value === null || value === undefined) {
                    return 0;
                }
                const parsed = parseInt(value);
                return isNaN(parsed) ? 0 : parsed;
            };
            
            knights.push({
                position: i,
                knightId: knightId,
                stars: getValue('.knight-stars'),
                armor: getValue('.knight-armor'),
                constellation: getValue('.knight-constellation'),
                arayas: getValue('.knight-arayas')
            });
        }
    }
    
    return knights;
}

async function loadFormState() {
    try {
        const savedState = localStorage.getItem(FORM_STATE_KEY);
        if (!savedState) return false;
        
        const state = JSON.parse(savedState);
        
        // Restaurar configurações
        if (state.config) {
            document.getElementById('defaultStars').value = state.config.defaultStars || 16;
            document.getElementById('defaultArmor').value = state.config.defaultArmor || 0;
            document.getElementById('defaultConstellation').value = state.config.defaultConstellation || 0;
            document.getElementById('defaultArayas').value = state.config.defaultArayas || 0;
            document.getElementById('useDefaults').checked = state.config.useDefaults !== false;
        }
        
        // Restaurar time de ataque
        if (state.attack) {
            document.getElementById('attackTeamName').value = state.attack.teamName || '';
            document.getElementById('attackResonance').value = state.attack.resonance || 0;
            document.getElementById('attackPower').value = state.attack.power || 1000000;
            document.getElementById('attackStigma').value = state.attack.stigma || 1;
            document.getElementById('attackStigmaLevel').value = state.attack.stigmaLevel || 30;
            document.getElementById('attackIsMyTeam').checked = state.attack.isMyTeam || false;
            
            // Primeiro garantir que myKnights está carregado
            if (state.attack.isMyTeam) {
                await ensureMyKnightsLoaded();
            }
            
            // Atualizar selects
            updateTeamKnightSelects('attack', state.attack.isMyTeam);
            
            // Depois restaurar cavaleiros
            setTimeout(() => {
                restoreKnightsData('attack', state.attack.knights || []);
            }, 300);
        }
        
        // Restaurar time de defesa
        if (state.defense) {
            document.getElementById('defenseTeamName').value = state.defense.teamName || '';
            document.getElementById('defenseResonance').value = state.defense.resonance || 0;
            document.getElementById('defensePower').value = state.defense.power || 10000;
            document.getElementById('defenseStigma').value = state.defense.stigma || 1;
            document.getElementById('defenseStigmaLevel').value = state.defense.stigmaLevel || 30;
            document.getElementById('defenseIsMyTeam').checked = state.defense.isMyTeam || false;
            
            // Primeiro garantir que myKnights está carregado
            if (state.defense.isMyTeam) {
                await ensureMyKnightsLoaded();
            }
            
            // Atualizar selects
            updateTeamKnightSelects('defense', state.defense.isMyTeam);
            
            // Depois restaurar cavaleiros
            setTimeout(() => {
                restoreKnightsData('defense', state.defense.knights || []);
            }, 300);
        }
        
        // Restaurar resultado
        if (state.result) {
            if (state.result.winner) {
                selectWinner(state.result.winner);
            }
            if (state.result.stars) {
                selectStars(state.result.stars);
            }
        }
        
        // Atualizar estatísticas
        updateStats();
        
        return true;
    } catch (error) {
        console.error('Erro ao carregar estado do formulário:', error);
        return false;
    }
}

async function restoreKnightsData(team, knightsData) {
    // Primeiro garantir que myKnights está carregado se for "Meu Time"
    const isMyTeam = document.getElementById(`${team}IsMyTeam`).checked;
    
    if (isMyTeam) {
        await ensureMyKnightsLoaded();
    }
    
    // Aguardar um pouco para os selects serem populados
    await new Promise(resolve => setTimeout(resolve, 300));
    
    knightsData.forEach(knight => {
        const position = knight.position;
        const select = document.querySelector(`select[data-position="${position}"][data-team="${team}"]`);
        
        if (select) {
            // Verificar se o valor existe nas opções
            const optionExists = Array.from(select.options).some(opt => opt.value === knight.knightId.toString());
            
            if (optionExists) {
                select.value = knight.knightId;
                
                // Disparar evento change para carregar atributos
                setTimeout(() => {
                    select.dispatchEvent(new Event('change'));
                    
                    // Preencher atributos manualmente (fallback)
                    const starsInput = document.querySelector(`.knight-stars[data-position="${position}"][data-team="${team}"]`);
                    const armorSelect = document.querySelector(`.knight-armor[data-position="${position}"][data-team="${team}"]`);
                    const constellationSelect = document.querySelector(`.knight-constellation[data-position="${position}"][data-team="${team}"]`);
                    const arayasSelect = document.querySelector(`.knight-arayas[data-position="${position}"][data-team="${team}"]`);
                    
                    const setValue = (element, value, defaultValue) => {
                        if (element) {
                            element.value = (value !== undefined && value !== null) ? value : defaultValue;
                        }
                    };
                    
                    setValue(starsInput, knight.stars, 16);
                    setValue(armorSelect, knight.armor, 0);
                    setValue(constellationSelect, knight.constellation, 0);
                    setValue(arayasSelect, knight.arayas, 0);
                }, 100);
            } else {
                console.warn(`⚠️ Cavaleiro ID ${knight.knightId} não encontrado no select ${team} pos ${position}`);
            }
        }
    });
}

function setupAutoSave() {
    // Salvar estado quando houver mudanças nos campos principais
    const saveFields = [
        'attackTeamName', 'attackResonance', 'attackPower', 'attackStigma', 'attackStigmaLevel', 'attackIsMyTeam',
        'defenseTeamName', 'defenseResonance', 'defensePower', 'defenseStigma', 'defenseStigmaLevel', 'defenseIsMyTeam',
        'defaultStars', 'defaultArmor', 'defaultConstellation', 'defaultArayas', 'useDefaults'
    ];
    
    saveFields.forEach(fieldId => {
        const element = document.getElementById(fieldId);
        if (element) {
            element.addEventListener('change', saveFormState);
            element.addEventListener('input', saveFormState);
        }
    });
    
    // Salvar estado quando cavaleiros forem alterados
    document.addEventListener('change', function(event) {
        if (event.target.classList.contains('knight-select') || 
            event.target.classList.contains('knight-stars') ||
            event.target.classList.contains('knight-armor') ||
            event.target.classList.contains('knight-constellation') ||
            event.target.classList.contains('knight-arayas')) {
            saveFormState();
        }
    });
    
    // Salvar estado periodicamente a cada 30 segundos
    setInterval(saveFormState, 30000);
}

// ========== FUNÇÕES DE RESULTADO ==========

function selectWinner(winner) {
    selectedWinner = winner;
    
    document.querySelectorAll('.result-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    const winnerElement = document.querySelector(`.result-option[data-winner="${winner}"]`);
    if (winnerElement) {
        winnerElement.classList.add('selected');
    }
    saveFormState();
}

function selectStars(stars) {
    selectedStars = stars;
    
    document.querySelectorAll('.star').forEach(star => {
        star.classList.remove('selected');
    });
    
    const starElement = document.querySelector(`.star[data-stars="${stars}"]`);
    if (starElement) {
        starElement.classList.add('selected');
    }
    saveFormState();
}

function updateStats() {
    const attackPower = parseInt(document.getElementById('attackPower').value) || 0;
    const defensePower = parseInt(document.getElementById('defensePower').value) || 0;
    const difference = Math.abs(attackPower - defensePower);
    
    const attackPowerElement = document.getElementById('totalAttackPower');
    const defensePowerElement = document.getElementById('totalDefensePower');
    const differenceElement = document.getElementById('differencePower');
    
    if (attackPowerElement) attackPowerElement.textContent = attackPower.toLocaleString('pt-BR');
    if (defensePowerElement) defensePowerElement.textContent = defensePower.toLocaleString('pt-BR');
    if (differenceElement) differenceElement.textContent = difference.toLocaleString('pt-BR');
}

// ========== FUNÇÕES DE EVENTOS ==========

function ensureSinglePanel() {
    const panels = ['battlesPanel', 'statisticsPanel'];
    let visiblePanel = null;
    
    panels.forEach(panelId => {
        const panel = document.getElementById(panelId);
        if (panel && panel.style.display !== 'none') {
            if (visiblePanel) {
                panel.style.display = 'none';
            } else {
                visiblePanel = panelId;
            }
        }
    });
}

// Função para inicializar após carregamento
async function initializeUI() {
    console.log('🎮 Inicializando UI...');
    
    // Garantir que myKnights está carregado
    await ensureMyKnightsLoaded();
    
    // Criar formulários de cavaleiros
    createKnightForms();
    
    // Configurar event listeners
    setupAutoSave();
    
    // Atualizar estatísticas iniciais
    updateStats();
    
    console.log('✅ UI inicializada');
}

// Exportar nova função
window.initializeUI = initializeUI;

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initializeUI, 500);
});

// ========== EXPORTAR FUNÇÕES ==========

window.showNotification = showNotification;
window.updateBackupStatus = updateBackupStatus;
window.createKnightForms = createKnightForms;
window.toggleMyTeam = toggleMyTeam;
window.saveDefaults = saveDefaults;
window.getCurrentConfig = getCurrentConfig;
window.saveFormState = saveFormState;
window.loadFormState = loadFormState;
window.setupAutoSave = setupAutoSave;
window.selectWinner = selectWinner;
window.selectStars = selectStars;
window.updateStats = updateStats;
window.ensureSinglePanel = ensureSinglePanel;

// Variáveis globais
window.selectedWinner = selectedWinner;
window.selectedStars = selectedStars;
window.currentSwapPosition = currentSwapPosition;
window.currentSwapTeam = currentSwapTeam;