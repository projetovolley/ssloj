// ============================================
// FUNÇÕES DE MODAIS
// ============================================

// Função melhorada para fechar modais
window.closeModal = function() {
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(modal => modal.remove());
    
    // Resetar variáveis de troca
    currentSwapPosition = null;
    currentSwapTeam = null;
    
    // Remover event listeners
    document.removeEventListener('keydown', handleEscKey);
    document.removeEventListener('click', handleOutsideClick);
};

// Função para lidar com tecla ESC
function handleEscKey(event) {
    if (event.key === 'Escape' || event.keyCode === 27) {
        closeModal();
    }
}

// Função para lidar com clique fora do modal
function handleOutsideClick(event) {
    const modal = document.querySelector('.modal-overlay');
    if (modal && event.target === modal) {
        closeModal();
    }
}

// Configurar fechamento automático para um modal
function setupModalAutoClose(modalElement) {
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
}

// Mostrar modal de troca
function showSwapModal(position, team) {
    const teamName = team === 'attack' ? 'Ataque' : 'Defesa';
    
    let optionsHTML = '';
    
    const teamKnights = [];
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`select[data-position="${i}"][data-team="${team}"]`);
        const selectedOption = select.options[select.selectedIndex];
        
        if (selectedOption && selectedOption.value) {
            const knightName = selectedOption.textContent;
            teamKnights[i] = knightName;
        } else {
            teamKnights[i] = 'Vazio';
        }
    }
    
    for (let i = 1; i <= 5; i++) {
        if (i !== position) {
            const knightName = teamKnights[i] || 'Vazio';
            optionsHTML += `
                <div class="swap-option" onclick="selectSwapOption(${i}, '${team}')">
                    <div style="font-weight: bold; margin-bottom: 5px;">Posição ${i}</div>
                    <div style="font-size: 0.8rem; color: #666; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${knightName}">
                        ${knightName}
                    </div>
                </div>
            `;
        } else {
            const currentKnightName = teamKnights[position] || 'Vazio';
            optionsHTML += `
                <div class="swap-option" style="opacity: 0.7; cursor: default; background: #f0f0f0; border: 2px solid #3498db;">
                    <div style="font-weight: bold; margin-bottom: 5px; color: #3498db;">Posição ${i}</div>
                    <div style="font-size: 0.8rem; color: #3498db; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${currentKnightName}">
                        ${currentKnightName}
                    </div>
                    <div style="font-size: 0.7rem; color: #3498db; margin-top: 3px; font-weight: bold;">
                        (ATUAL)
                    </div>
                </div>
            `;
        }
    }
    
    const modalHTML = `
        <div class="modal-overlay swap-modal">
            <div class="modal" style="max-width: 600px;">
                <h3><i class="fas fa-exchange-alt"></i> Trocar Posição</h3>
                <p style="color: #7f8c8d; margin-bottom: 15px; font-size: 0.9rem;">
                    Selecione a posição para trocar com a Posição ${position} (${teamName}):
                </p>
                
                <div style="margin-bottom: 15px; padding: 10px; background: #e8f4fc; border-radius: 6px; border-left: 4px solid #3498db;">
                    <div style="font-weight: bold; color: #2c3e50;">Trocar posição com:</div>
                    <div style="font-size: 0.85rem; color: #7f8c8d; margin-top: 3px;">
                        Clique em uma das posições abaixo para trocar os cavaleiros
                    </div>
                </div>
                
                <div class="swap-options" id="swapOptions" style="grid-template-columns: repeat(5, 1fr); gap: 10px;">
                    ${optionsHTML}
                </div>
                
                <div style="margin-top: 20px; padding: 10px; background: #f8f9fa; border-radius: 6px;">
                    <div style="font-size: 0.85rem; color: #7f8c8d; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-info-circle" style="color: #3498db;"></i>
                        Clique fora desta janela ou pressione ESC para fechar
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('.modal-overlay.swap-modal'));
}

// Selecionar opção de troca
function selectSwapOption(targetPosition, targetTeam) {
    if (!currentSwapPosition || !currentSwapTeam) {
        closeModal();
        return;
    }
    
    if (currentSwapTeam === targetTeam) {
        swapKnights(
            currentSwapPosition, currentSwapTeam,
            targetPosition, targetTeam
        );
        
        closeModal();
        showNotification('Posições trocadas com sucesso!', 'success');
        saveFormState();
    }
}

// Excluir time salvo
function deleteSavedTeam(teamType, index) {
    console.log(`Tentando excluir time: tipo=${teamType}, índice=${index}`);
    
    if (index === undefined || index === null || index < 0) {
        showNotification('Índice do time inválido!', 'error');
        return;
    }
    
    const confirmMsg = `Tem certeza que deseja excluir este time?`;
    
    if (confirm(confirmMsg)) {
        try {
            let success = false;
            
            if (teamType === 'ataque') {
                if (savedAttackTeams && Array.isArray(savedAttackTeams) && savedAttackTeams[index]) {
                    const teamName = savedAttackTeams[index].name;
                    savedAttackTeams.splice(index, 1);
                    localStorage.setItem('saintSeiyaAttackTeams', JSON.stringify(savedAttackTeams));
                    showNotification(`Time de ataque "${teamName}" excluído!`, 'success');
                    success = true;
                }
            } else if (teamType === 'defesa') {
                if (savedDefenseTeams && Array.isArray(savedDefenseTeams) && savedDefenseTeams[index]) {
                    const teamName = savedDefenseTeams[index].name;
                    savedDefenseTeams.splice(index, 1);
                    localStorage.setItem('saintSeiyaDefenseTeams', JSON.stringify(savedDefenseTeams));
                    showNotification(`Time de defesa "${teamName}" excluído!`, 'success');
                    success = true;
                }
            }
            
            if (success) {
                // Fechar o modal atual
                closeModal();
                
                // Aguardar um momento e reabrir o modal atualizado
                setTimeout(() => {
                    showTeamManagementModal();
                }, 300);
            } else {
                showNotification('Time não encontrado ou já excluído!', 'error');
            }
            
        } catch (error) {
            console.error('Erro ao excluir time:', error);
            showNotification(`Erro ao excluir time: ${error.message}`, 'error');
        }
    }
}

// Mostrar modal de gerenciamento de times
function showTeamManagementModal() {
    closeModal();
    
    const allTeams = [
        ...savedAttackTeams.map(team => ({...team, tipo: 'ataque', tipoTexto: 'Ataque'})),
        ...savedDefenseTeams.map(team => ({...team, tipo: 'defesa', tipoTexto: 'Defesa'}))
    ];
    
    if (allTeams.length === 0) {
        showNotification('Nenhum time salvo para gerenciar!', 'warning');
        return;
    }
    
    allTeams.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
    
    const teamListHTML = allTeams.map((team, index) => `
        <div class="team-management-item" style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8f9fa; border-radius: 6px; margin-bottom: 8px; border-left: 4px solid ${team.tipo === 'ataque' ? '#e74c3c' : '#2ecc71'}">
            <div>
                <div style="font-weight: bold; color: #2c3e50;">${team.name}</div>
                <div style="font-size: 0.85rem; color: #7f8c8d;">
                    <span>${team.tipoTexto}</span> • 
                    <span>${team.data ? team.data.length + ' cavaleiro(s)' : '0 cavaleiros'}</span> • 
                    <span>${new Date(team.timestamp).toLocaleDateString('pt-BR')}</span>
                    ${team.isMyTeam ? ' • <span style="color:#9b59b6;">Meu Time</span>' : ''}
                </div>
            </div>
            <button onclick="deleteSavedTeam('${team.tipo}', ${team.tipo === 'ataque' ? savedAttackTeams.findIndex(t => t.name === team.name && new Date(t.timestamp).getTime() === new Date(team.timestamp).getTime()) : savedDefenseTeams.findIndex(t => t.name === team.name && new Date(t.timestamp).getTime() === new Date(team.timestamp).getTime())})"
                    style="background: #e74c3c; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 0.85rem;">
                <i class="fas fa-trash"></i> Excluir
            </button>
        </div>
    `).join('');
    
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal">
                <h3><i class="fas fa-cog"></i> Gerenciar Times Salvos</h3>
                <p style="color: #7f8c8d; font-size: 0.9rem; margin-bottom: 15px;">
                    ${allTeams.length} time(s) salvo(s)
                </p>
                
                <div style="max-height: 300px; overflow-y: auto; margin-bottom: 20px;">
                    ${teamListHTML}
                </div>
                
                <div style="text-align: center; margin-top: 20px; font-size: 0.85rem; color: #7f8c8d;">
                    Clique fora desta janela ou pressione ESC para fechar
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('.modal-overlay'));
}

function showTeamSelectionModal(forAttack) {
    const isForAttack = forAttack === true || forAttack === 'true' || forAttack === 'attack';
    
    // Buscar todos os times do localStorage
    const allTeams = JSON.parse(localStorage.getItem('saintSeiyaTeams') || '[]');
    
    if (allTeams.length === 0) {
        showNotification('Nenhum time salvo!', 'warning');
        return;
    }
    
    // Criar array com os times e seus índices originais
    const teamsWithOriginalIndex = allTeams.map((team, originalIndex) => ({
        ...team,
        originalIndex
    }));
    
    // Ordenar por nome mantendo referência ao índice original
    teamsWithOriginalIndex.sort((a, b) => {
        return a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'pt-BR', { sensitivity: 'base' });
    });
    
    // Criar opções para o select usando o índice original
    const options = teamsWithOriginalIndex.map((team, displayIndex) => {
        const sourceTeam = team.sourceTeam === 'attack' ? 'Ataque' : 'Defesa';
        const date = new Date(team.timestamp).toLocaleDateString('pt-BR');
        return `<option value="${team.originalIndex}" data-display-index="${displayIndex}">${team.name} (Salvo do: ${sourceTeam}, ${date})</option>`;
    }).join('');
    
    const targetPosition = isForAttack ? 'ATAQUE' : 'DEFESA';
    
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal">
                <h3><i class="fas fa-users"></i> Carregar Time para ${targetPosition}</h3>
                <p style="color: #7f8c8d; font-size: 0.9rem; margin-bottom: 15px;">
                    Selecione um time para carregar
                </p>
                <select id="teamSelect" style="width:100%; padding:12px; margin-bottom:15px; font-size:1rem; border:2px solid #ddd; border-radius:6px;">
                    <option value="">Escolha um time...</option>
                    ${options}
                </select>
                
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <button onclick="deleteSelectedTeam()" style="background: #e74c3c; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 0.9rem; flex: 1;">
                        <i class="fas fa-trash"></i> Excluir Time
                    </button>
                </div>
                
                <div class="modal-actions" style="display: flex; gap: 10px; margin-top: 20px;">
                    <button class="modal-btn cancel" onclick="closeModal()" style="flex: 1;">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button class="modal-btn confirm" onclick="loadSelectedTeam(${isForAttack})" style="flex: 2;">
                        <i class="fas fa-download"></i> Carregar no ${targetPosition}
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('.modal-overlay'));
}

window.loadSelectedTeam = function(forAttack) {
    const select = document.getElementById('teamSelect');
    const originalIndex = parseInt(select.value);
    
    if (!isNaN(originalIndex) && originalIndex >= 0) {
        // Buscar todos os times do localStorage SEM ordenar
        const allTeams = JSON.parse(localStorage.getItem('saintSeiyaTeams') || '[]');
        
        if (originalIndex < allTeams.length) {
            const selectedTeam = allTeams[originalIndex];
            
            if (selectedTeam) {
                const targetPrefix = forAttack ? 'attack' : 'defense';
                const targetPosition = forAttack ? 'ATAQUE' : 'DEFESA';
                
                // Carregar os dados do time
                loadTeamToPosition(targetPrefix, selectedTeam);
                
                closeModal();
                showNotification(`Time "${selectedTeam.name}" carregado no ${targetPosition}!`, 'success');
            }
        } else {
            showNotification('Índice do time inválido!', 'error');
        }
    } else {
        showNotification('Por favor, selecione um time!', 'error');
    }
};

// Função auxiliar para carregar um time específico
function loadTeamToPosition(targetPrefix, team) {
    // Primeiro limpar todas as posições
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`select[data-position="${i}"][data-team="${targetPrefix}"]`);
        if (select) select.value = '';
        
        const starsInput = document.querySelector(`.knight-stars[data-position="${i}"][data-team="${targetPrefix}"]`);
        if (starsInput) starsInput.value = document.getElementById('defaultStars').value;
        
        const armorSelect = document.querySelector(`.knight-armor[data-position="${i}"][data-team="${targetPrefix}"]`);
        if (armorSelect) armorSelect.value = document.getElementById('defaultArmor').value;
        
        const constellationSelect = document.querySelector(`.knight-constellation[data-position="${i}"][data-team="${targetPrefix}"]`);
        if (constellationSelect) constellationSelect.value = document.getElementById('defaultConstellation').value;
        
        const arayasSelect = document.querySelector(`.knight-arayas[data-position="${i}"][data-team="${targetPrefix}"]`);
        if (arayasSelect) arayasSelect.value = document.getElementById('defaultArayas').value;
    }
    
    // Preencher com os dados do time
    if (team.data && team.data.length > 0) {
        team.data.forEach(knight => {
            const position = knight.position || knight.posicao || 1;
            
            // Acessar myKnights globalmente
            const myKnights = window.myKnights || [];
            
            // Procurar cavaleiro nos meus cavaleiros se for myKnight
            if (knight.isMyKnight && knight.myKnightId) {
                const myKnight = myKnights.find(k => k.id === knight.myKnightId);
                if (myKnight) {
                    const select = document.querySelector(`select[data-position="${position}"][data-team="${targetPrefix}"]`);
                    if (select) {
                        select.value = myKnight.id;
                    }
                }
            } else if (knight.knightId) {
                const select = document.querySelector(`select[data-position="${position}"][data-team="${targetPrefix}"]`);
                if (select) {
                    select.value = knight.knightId;
                }
            }
            
            // FUNÇÃO AUXILIAR para verificar se valor está definido (incluindo 0)
            const getValue = (value, defaultValue) => {
                return (value !== undefined && value !== null) ? value : defaultValue;
            };
            
            // Atualizar atributos - CORRIGIDO para preservar 0
            const starsInput = document.querySelector(`.knight-stars[data-position="${position}"][data-team="${targetPrefix}"]`);
            if (starsInput) {
                starsInput.value = getValue(knight.stars, knight.estrelas, document.getElementById('defaultStars').value);
            }
            
            const armorSelect = document.querySelector(`.knight-armor[data-position="${position}"][data-team="${targetPrefix}"]`);
            if (armorSelect) {
                armorSelect.value = getValue(knight.armor, knight.armadura, document.getElementById('defaultArmor').value);
            }
            
            const constellationSelect = document.querySelector(`.knight-constellation[data-position="${position}"][data-team="${targetPrefix}"]`);
            if (constellationSelect) {
                constellationSelect.value = getValue(knight.constellation, knight.constelacao, document.getElementById('defaultConstellation').value);
            }
            
            const arayasSelect = document.querySelector(`.knight-arayas[data-position="${position}"][data-team="${targetPrefix}"]`);
            if (arayasSelect) {
                arayasSelect.value = getValue(knight.arayas, document.getElementById('defaultArayas').value);
            }
        });
    }
    
    // Carregar os outros dados do time
    document.getElementById(`${targetPrefix}TeamName`).value = team.name || '';
    document.getElementById(`${targetPrefix}Resonance`).value = team.resonance || 0;
    document.getElementById(`${targetPrefix}Power`).value = team.power || 0;
    document.getElementById(`${targetPrefix}Stigma`).value = team.stigma || 1;
    document.getElementById(`${targetPrefix}StigmaLevel`).value = team.stigmaLevel || 30;
    
    // Atualizar checkbox "Meu Time"
    const myTeamCheckbox = document.getElementById(`${targetPrefix}IsMyTeam`);
    if (myTeamCheckbox) {
        myTeamCheckbox.checked = team.isMyTeam || false;
        // Chamar toggleMyTeam para atualizar os selects
        if (typeof window.toggleMyTeam === 'function') {
            window.toggleMyTeam(targetPrefix);
        }
    }
    
    saveFormState(); // Salvar estado após carregar
    updateStats(); // Atualizar estatísticas
}

// Corrigir a função deleteSelectedTeam também
window.deleteSelectedTeam = function() {
    const select = document.getElementById('teamSelect');
    const originalIndex = parseInt(select.value);
    
    if (!isNaN(originalIndex) && originalIndex >= 0) {
        // Buscar todos os times do localStorage
        const allTeams = JSON.parse(localStorage.getItem('saintSeiyaTeams') || '[]');
        
        if (originalIndex < allTeams.length) {
            const teamToDelete = allTeams[originalIndex];
            
            if (confirm(`Tem certeza que deseja excluir o time "${teamToDelete.name}"?`)) {
                // Remover o time do array usando o índice original
                allTeams.splice(originalIndex, 1);
                
                // Salvar de volta no localStorage
                localStorage.setItem('saintSeiyaTeams', JSON.stringify(allTeams));
                
                // Fechar o modal atual
                closeModal();
                
                // Mostrar notificação
                showNotification(`Time "${teamToDelete.name}" excluído com sucesso!`, 'success');
                
                // Reabrir o modal com a lista atualizada
                setTimeout(() => {
                    const targetTeam = document.querySelector('.modal h3')?.textContent.includes('ATAQUE') ? 'attack' : 'defense';
                    showTeamSelectionModal(targetTeam === 'attack');
                }, 300);
            }
        } else {
            showNotification('Índice do time inválido!', 'error');
        }
    } else {
        showNotification('Por favor, selecione um time para excluir!', 'error');
    }
};

// Corrigir showTeamManagementModal também
function showTeamManagementModal() {
    closeModal();
    
    // Buscar todos os times do localStorage
    const allTeams = JSON.parse(localStorage.getItem('saintSeiyaTeams') || []);
    
    if (allTeams.length === 0) {
        showNotification('Nenhum time salvo para gerenciar!', 'warning');
        return;
    }
    
    // Criar lista ordenada por nome mantendo índice original
    const teamsWithOriginalIndex = allTeams.map((team, originalIndex) => ({
        ...team,
        originalIndex
    })).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'pt-BR', { sensitivity: 'base' }));
    
    const teamListHTML = teamsWithOriginalIndex.map((team) => {
        const sourceTeam = team.sourceTeam === 'attack' ? 'Ataque' : 'Defesa';
        const date = new Date(team.timestamp).toLocaleDateString('pt-BR');
        const borderColor = team.sourceTeam === 'attack' ? '#e74c3c' : '#2ecc71';
        
        return `
            <div class="team-management-item" style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8f9fa; border-radius: 6px; margin-bottom: 8px; border-left: 4px solid ${borderColor}">
                <div>
                    <div style="font-weight: bold; color: #2c3e50;">${team.name}</div>
                    <div style="font-size: 0.85rem; color: #7f8c8d;">
                        <span>Salvo do: ${sourceTeam}</span> • 
                        <span>${team.data ? team.data.length + ' cavaleiro(s)' : '0 cavaleiros'}</span> • 
                        <span>${date}</span>
                        ${team.isMyTeam ? ' • <span style="color:#9b59b6;">Meu Time</span>' : ''}
                    </div>
                </div>
                <button onclick="deleteTeamFromManagement(${team.originalIndex})"
                        style="background: #e74c3c; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 0.85rem;">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </div>
        `;
    }).join('');
    
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal">
                <h3><i class="fas fa-cog"></i> Gerenciar Times Salvos</h3>
                <p style="color: #7f8c8d; font-size: 0.9rem; margin-bottom: 15px;">
                    ${allTeams.length} time(s) salvo(s)
                </p>
                
                <div style="max-height: 300px; overflow-y: auto; margin-bottom: 20px;">
                    ${teamListHTML}
                </div>
                
                <div style="text-align: center; margin-top: 20px; font-size: 0.85rem; color: #7f8c8d;">
                    Clique fora desta janela ou pressione ESC para fechar
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('.modal-overlay'));
}

// Corrigir deleteTeamFromManagement também
window.deleteTeamFromManagement = function(originalIndex) {
    // Buscar todos os times do localStorage
    const allTeams = JSON.parse(localStorage.getItem('saintSeiyaTeams') || []);
    
    if (originalIndex < allTeams.length) {
        const teamToDelete = allTeams[originalIndex];
        
        if (confirm(`Tem certeza que deseja excluir o time "${teamToDelete.name}"?`)) {
            // Remover o time do array usando o índice original
            allTeams.splice(originalIndex, 1);
            
            // Salvar de volta no localStorage
            localStorage.setItem('saintSeiyaTeams', JSON.stringify(allTeams));
            
            // Mostrar notificação
            showNotification(`Time "${teamToDelete.name}" excluído com sucesso!`, 'success');
            
            // Fechar e reabrir o modal para atualizar a lista
            setTimeout(() => {
                closeModal();
                showTeamManagementModal();
            }, 300);
        }
    }
};