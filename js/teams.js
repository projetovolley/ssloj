// teams.js - Gerenciamento de times e posições

// ========== FUNÇÕES DE TIMES SALVADOS ==========

function saveTeam(teamType) {
    const teamPrefix = teamType;
    const teamTypeName = teamType === 'attack' ? 'Ataque' : 'Defesa';
    
    const defaultName = document.getElementById(`${teamPrefix}TeamName`).value || `Time ${new Date().toLocaleDateString()}`;
    const teamName = prompt(`Nome para este time:`, defaultName);
    if (!teamName) return;
    
    // Usar um único array para todos os times
    const savedTeams = JSON.parse(localStorage.getItem('saintSeiyaTeams') || '[]');
    
    // Verificar se já existe um time com o mesmo nome
    const existingIndex = savedTeams.findIndex(team => 
        team.name.toLowerCase() === teamName.toLowerCase()
    );
    
    if (existingIndex >= 0) {
        // Perguntar se quer sobrescrever
        const shouldOverwrite = confirm(`Já existe um time chamado "${teamName}".\nDeseja substituí-lo?`);
        if (!shouldOverwrite) {
            showNotification('Salvamento cancelado. Use um nome diferente.', 'warning');
            return;
        }
    }
    
    const teamData = {
        name: teamName,
        sourceTeam: teamType,
        data: getTeamData(teamType),
        resonance: document.getElementById(`${teamPrefix}Resonance`).value,
        power: document.getElementById(`${teamPrefix}Power`).value,
        stigma: document.getElementById(`${teamPrefix}Stigma`).value,
        stigmaLevel: document.getElementById(`${teamPrefix}StigmaLevel`).value,
        isMyTeam: document.getElementById(`${teamPrefix}IsMyTeam`).checked,
        timestamp: new Date().toISOString()
    };
    
    if (existingIndex >= 0) {
        // Substituir o time existente
        savedTeams[existingIndex] = teamData;
        showNotification(`Time "${teamName}" atualizado com sucesso!`, 'success');
    } else {
        // Adicionar novo time
        savedTeams.push(teamData);
        showNotification(`Time "${teamName}" salvo com sucesso!`, 'success');
    }
    
    localStorage.setItem('saintSeiyaTeams', JSON.stringify(savedTeams));
}

function loadTeamTo(targetTeamType) {
    const savedTeams = JSON.parse(localStorage.getItem('saintSeiyaTeams') || '[]');
    
    if (savedTeams.length === 0) {
        showNotification('Nenhum time salvo encontrado!', 'warning');
        return;
    }
    
    // Criar modal de seleção
    let modalHTML = `
        <div class="modal-overlay">
            <div class="modal" style="max-width: 700px;">
                <h3><i class="fas fa-folder-open"></i> Carregar Time Salvo</h3>
                <p style="color: #7f8c8d; margin-bottom: 15px; font-size: 0.9rem;">
                    Selecione um time para carregar no time de ${targetTeamType === 'attack' ? 'ataque' : 'defesa'}:
                </p>
                
                <div class="teams-list" style="max-height: 400px; overflow-y: auto; margin-bottom: 20px;">
    `;
    
    if (savedTeams.length === 0) {
        modalHTML += `
            <div style="text-align: center; padding: 40px; color: #7f8c8d;">
                <i class="fas fa-folder-open fa-2x" style="margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Nenhum time salvo encontrado.</p>
            </div>
        `;
    } else {
        savedTeams.forEach((team, index) => {
            const date = new Date(team.timestamp).toLocaleDateString('pt-BR');
            const originalFrom = team.sourceTeam === 'attack' ? 'Ataque' : 'Defesa';
            const knightCount = team.data ? team.data.length : 0;
            
            modalHTML += `
                <div class="team-item" onclick="selectTeamToLoad(${index}, '${targetTeamType}')">
                    <div class="team-item-header">
                        <strong>${team.name}</strong>
                        <span class="team-item-date">${date}</span>
                    </div>
                    <div class="team-item-info">
                        <span class="team-item-meta">
                            <i class="fas fa-users"></i> ${knightCount} cavaleiros
                        </span>
                        <span class="team-item-meta">
                            <i class="fas fa-history"></i> Salvo do: ${originalFrom}
                        </span>
                        <span class="team-item-meta">
                            <i class="fas fa-bolt"></i> ${team.power.toLocaleString()} poder
                        </span>
                    </div>
                </div>
            `;
        });
    }
    
    modalHTML += `
                </div>
                
                <div style="margin-top: 20px; padding: 10px; background: #f8f9fa; border-radius: 6px;">
                    <div style="font-size: 0.85rem; color: #7f8c8d; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-info-circle" style="color: #3498db;"></i>
                        Clique em um time para carregar ou fora desta janela para cancelar
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('.modal-overlay:last-child'));
}

function selectTeamToLoad(teamIndex, targetTeamType) {
    const savedTeams = JSON.parse(localStorage.getItem('saintSeiyaTeams') || '[]');
    
    if (teamIndex >= 0 && teamIndex < savedTeams.length) {
        const team = savedTeams[teamIndex];
        
        // Desativar auto-save temporariamente para evitar conflito
        const wasAutoSaveEnabled = window.autoSaveEnabled;
        window.autoSaveEnabled = false;
        
        // Carregar no time especificado
        setTeamData(targetTeamType, team.data, team.name, team.isMyTeam);
        
        // Carregar os outros dados do time
        const teamPrefix = targetTeamType;
        
        // Função para definir valores preservando 0
        const setInputValue = (elementId, value, defaultValue) => {
            const element = document.getElementById(elementId);
            if (element) {
                element.value = (value !== undefined && value !== null) ? value : defaultValue;
            }
        };
        
        setInputValue(`${teamPrefix}Resonance`, team.resonance, 0);
        setInputValue(`${teamPrefix}Power`, team.power, 0);
        setInputValue(`${teamPrefix}Stigma`, team.stigma, 1);
        setInputValue(`${teamPrefix}StigmaLevel`, team.stigmaLevel, 30);
        
        // Forçar saveFormState para garantir que os valores 0 sejam salvos
        if (typeof saveFormState === 'function') {
            saveFormState();
        }
        
        // Restaurar auto-save
        window.autoSaveEnabled = wasAutoSaveEnabled;
        
        closeModal();
        showNotification(`Time "${team.name}" carregado com sucesso!`, 'success');
    }
}

function getTeamData(team) {
    const data = [];
    
    // Acessar myKnights globalmente
    const myKnights = window.myKnights || [];
    
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`select[data-position="${i}"][data-team="${team}"]`);
        const knightId = select.value ? parseInt(select.value) : null;
        
        if (knightId) {
            const isMyKnight = myKnights.find(k => k.id === knightId);
            const baseKnightId = isMyKnight ? isMyKnight.baseKnightId : knightId;
            
            // VERIFICAR se os elementos existem antes de acessar
            const starsInput = document.querySelector(`.knight-stars[data-position="${i}"][data-team="${team}"]`);
            const armorSelect = document.querySelector(`.knight-armor[data-position="${i}"][data-team="${team}"]`);
            const constellationSelect = document.querySelector(`.knight-constellation[data-position="${i}"][data-team="${team}"]`);
            const arayasSelect = document.querySelector(`.knight-arayas[data-position="${i}"][data-team="${team}"]`);
            
            if (starsInput && armorSelect && constellationSelect && arayasSelect) {
                // Função auxiliar para converter e preservar 0
                const parseValue = (inputElement) => {
                    const value = inputElement.value;
                    // Se estiver vazio, retornar 0
                    if (value === '' || value === null || value === undefined) {
                        return 0;
                    }
                    const parsed = parseInt(value);
                    // Se for NaN, retornar 0, senão retornar o valor
                    return isNaN(parsed) ? 0 : parsed;
                };
                
                data.push({
                    position: i,
                    knightId: baseKnightId,
                    isMyKnight: !!isMyKnight,
                    myKnightId: isMyKnight ? knightId : null,
                    stars: parseValue(starsInput),
                    armor: parseValue(armorSelect),
                    constellation: parseValue(constellationSelect),
                    arayas: parseValue(arayasSelect)
                });
            }
        }
    }
    
    return data;
}

function setTeamData(targetTeam, teamData, teamName = '', isMyTeam = false) {
    const teamPrefix = targetTeam;
    
    const teamNameInput = document.getElementById(`${teamPrefix}TeamName`);
    if (teamNameInput && teamName) {
        teamNameInput.value = teamName;
    }
    
    // Corrigir: verificar se a função existe
    const myTeamCheckbox = document.getElementById(`${teamPrefix}IsMyTeam`);
    if (myTeamCheckbox) {
        myTeamCheckbox.checked = isMyTeam;
        // Verificar se toggleMyTeam está disponível
        if (typeof window.toggleMyTeam === 'function') {
            window.toggleMyTeam(teamPrefix);
        } else {
            console.warn('toggleMyTeam não disponível');
        }
    }
    
    // Primeiro, limpar todas as posições
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`select[data-position="${i}"][data-team="${teamPrefix}"]`);
        if (select) select.value = '';
        
        const starsInput = document.querySelector(`.knight-stars[data-position="${i}"][data-team="${teamPrefix}"]`);
        if (starsInput) starsInput.value = document.getElementById('defaultStars').value;
        
        const armorSelect = document.querySelector(`.knight-armor[data-position="${i}"][data-team="${teamPrefix}"]`);
        if (armorSelect) armorSelect.value = document.getElementById('defaultArmor').value;
        
        const constellationSelect = document.querySelector(`.knight-constellation[data-position="${i}"][data-team="${teamPrefix}"]`);
        if (constellationSelect) constellationSelect.value = document.getElementById('defaultConstellation').value;
        
        const arayasSelect = document.querySelector(`.knight-arayas[data-position="${i}"][data-team="${teamPrefix}"]`);
        if (arayasSelect) arayasSelect.value = document.getElementById('defaultArayas').value;
    }
    
    // Preencher com os dados do time
    if (teamData && teamData.length > 0) {
        teamData.forEach(knight => {
            const position = knight.position || knight.posicao || 1;
            
            if (knight.isMyKnight && knight.myKnightId) {
                const myKnight = myKnights.find(k => k.id === knight.myKnightId);
                if (myKnight) {
                    const select = document.querySelector(`select[data-position="${position}"][data-team="${teamPrefix}"]`);
                    if (select) {
                        select.value = myKnight.id;
                    }
                }
            } else if (knight.knightId) {
                const select = document.querySelector(`select[data-position="${position}"][data-team="${teamPrefix}"]`);
                if (select) {
                    select.value = knight.knightId;
                }
            }
            
            // Função auxiliar para definir valores, preservando 0
            const setElementValue = (selector, value, defaultValue) => {
                const element = document.querySelector(`${selector}[data-position="${position}"][data-team="${teamPrefix}"]`);
                if (element) {
                    // Se o valor for undefined ou null, usar defaultValue
                    // Mas se for 0, manter 0
                    element.value = (value !== undefined && value !== null) ? value : defaultValue;
                }
            };
            
            // Usar valores específicos primeiro, depois alternativas
            const starsValue = knight.stars !== undefined ? knight.stars : knight.estrelas;
            const armorValue = knight.armor !== undefined ? knight.armor : knight.armadura;
            const constellationValue = knight.constellation !== undefined ? knight.constellation : knight.constelacao;
            
            setElementValue('.knight-stars', starsValue, document.getElementById('defaultStars').value);
            setElementValue('.knight-armor', armorValue, document.getElementById('defaultArmor').value);
            setElementValue('.knight-constellation', constellationValue, document.getElementById('defaultConstellation').value);
            setElementValue('.knight-arayas', knight.arayas, document.getElementById('defaultArayas').value);
        });
    }
    
    saveFormState();
}

// ========== FUNÇÕES DE TROCA DE POSIÇÃO ==========

function initiateSwap(position, team) {
    currentSwapPosition = position;
    currentSwapTeam = team;
    
    showSwapModal(position, team);
}

function showSwapModal(position, team) {
    const teamName = 'Time';
    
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

function swapKnights(pos1, team1, pos2, team2) {
    // Coletar dados da primeira posição
    const select1 = document.querySelector(`select[data-position="${pos1}"][data-team="${team1}"]`);
    const stars1 = document.querySelector(`.knight-stars[data-position="${pos1}"][data-team="${team1}"]`);
    const armor1 = document.querySelector(`.knight-armor[data-position="${pos1}"][data-team="${team1}"]`);
    const constellation1 = document.querySelector(`.knight-constellation[data-position="${pos1}"][data-team="${team1}"]`);
    const arayas1 = document.querySelector(`.knight-arayas[data-position="${pos1}"][data-team="${team1}"]`);
    
    // Coletar dados da segunda posição
    const select2 = document.querySelector(`select[data-position="${pos2}"][data-team="${team2}"]`);
    const stars2 = document.querySelector(`.knight-stars[data-position="${pos2}"][data-team="${team2}"]`);
    const armor2 = document.querySelector(`.knight-armor[data-position="${pos2}"][data-team="${team2}"]`);
    const constellation2 = document.querySelector(`.knight-constellation[data-position="${pos2}"][data-team="${team2}"]`);
    const arayas2 = document.querySelector(`.knight-arayas[data-position="${pos2}"][data-team="${team2}"]`);
    
    // Guardar valores temporariamente
    const temp = {
        select: select1.value,
        stars: stars1.value,
        armor: armor1.value,
        constellation: constellation1.value,
        arayas: arayas1.value
    };
    
    // Mover valores da posição 2 para a posição 1
    select1.value = select2.value;
    stars1.value = stars2.value;
    armor1.value = armor2.value;
    constellation1.value = constellation2.value;
    arayas1.value = arayas2.value;
    
    // Mover valores temporários para a posição 2
    select2.value = temp.select;
    stars2.value = temp.stars;
    armor2.value = temp.armor;
    constellation2.value = temp.constellation;
    arayas2.value = temp.arayas;
    
    currentSwapPosition = null;
    currentSwapTeam = null;
}

// ========== EXPORTAR FUNÇÕES ==========

window.saveAttackTeam = () => saveTeam('attack');
window.saveDefenseTeam = () => saveTeam('defense');
window.loadAttackTeam = () => loadTeamTo('attack');
window.loadDefenseTeam = () => loadTeamTo('defense');
window.saveTeam = saveTeam;
window.loadTeamTo = loadTeamTo;
window.selectTeamToLoad = selectTeamToLoad;
window.getTeamData = getTeamData;
window.setTeamData = setTeamData;
window.initiateSwap = initiateSwap;
window.showSwapModal = showSwapModal;
window.selectSwapOption = selectSwapOption;
window.swapKnights = swapKnights;