// knights.js - Gerenciamento de cavaleiros

function populateKnightSelect() {
    const select = document.getElementById('myKnightSelect');
    if (!select) return;
    
    select.innerHTML = '<option value="">Selecione um cavaleiro</option>';
    
    // Ordenar cavaleiros por nome antes de adicionar ao select
    const sortedKnights = [...KNIGHTS].sort((a, b) => 
        a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
    );
    
    sortedKnights.forEach(knight => {
        const option = document.createElement('option');
        option.value = knight.id;
        option.textContent = knight.name;
        select.appendChild(option);
    });
}

function loadMyKnightsSelect() {
    const select = document.getElementById('myKnightsSelect');
    if (!select) return;
    
    const currentValue = select.value;
    
    select.innerHTML = '<option value="">Selecione um cavaleiro para editar ou excluir</option>';
    
    if (!window.myKnights || window.myKnights.length === 0) {
        document.getElementById('myKnightsActions').style.display = 'none';
        document.getElementById('cloudControls').style.display = 'none';
        return;
    }
    
    const sortedKnights = [...window.myKnights].sort((a, b) => a.name.localeCompare(b.name));
    
    sortedKnights.forEach(knight => {
        const option = document.createElement('option');
        option.value = knight.id;
        option.textContent = knight.name;
        select.appendChild(option);
    });
    
    if (currentValue) {
        select.value = currentValue;
    }
    
    updateKnightControls();
}

function selectMyKnight() {
    const select = document.getElementById('myKnightsSelect');
    const actions = document.getElementById('myKnightsActions');
    
    if (select.value) {
        actions.style.display = 'flex';
    } else {
        actions.style.display = 'none';
    }
}

async function addMyKnight() {
    const baseKnightId = parseInt(document.getElementById('myKnightSelect').value);
    const stars = parseInt(document.getElementById('myKnightStars').value) || 16;
    const armor = parseInt(document.getElementById('myKnightArmor').value) || 0;
    const constellation = parseInt(document.getElementById('myKnightConstellation').value) || 0;
    const arayas = parseInt(document.getElementById('myKnightArayas').value) || 0;
    
    if (!baseKnightId) {
        showNotification('Selecione um cavaleiro base!', 'error');
        return;
    }
    
    const baseKnight = KNIGHTS.find(k => k.id === baseKnightId);
    if (!baseKnight) {
        showNotification('Cavaleiro base inválido!', 'error');
        return;
    }
    
    const name = baseKnight.name;
    const newId = window.myKnights?.length > 0 ? 
        Math.max(...window.myKnights.map(k => k.id)) + 1 : 1000;
    
    const newKnight = {
        id: newId,
        name: name,
        baseKnightId: baseKnightId,
        baseKnightName: baseKnight.name,
        stars: stars,
        armor: armor,
        constellation: constellation,
        arayas: arayas,
        createdAt: new Date().toISOString()
    };
    
    // Adicionar localmente
    window.myKnights = window.myKnights || [];
    window.myKnights.push(newKnight);
    localStorage.setItem('myKnights', JSON.stringify(window.myKnights));
    
    // Tentar salvar na nuvem
    if (window.databaseSync) {
        try {
            await window.databaseSync.saveKnightToCloud(newKnight);
            showNotification(`✅ Cavaleiro "${name}" salvo localmente e na nuvem!`, 'success');
            updateKnightControls();
        } catch (error) {
            console.warn('⚠️ Cavaleiro salvo apenas localmente:', error);
            showNotification(`📱 Cavaleiro "${name}" salvo localmente (modo offline)`, 'info');
        }
    } else {
        showNotification(`📱 Cavaleiro "${name}" salvo localmente`, 'info');
    }
    
    // Limpar formulário
    document.getElementById('myKnightSelect').value = '';
    document.getElementById('myKnightStars').value = '16';
    document.getElementById('myKnightArmor').value = '0';
    document.getElementById('myKnightConstellation').value = '0';
    document.getElementById('myKnightArayas').value = '0';
    
    // Atualizar interface
    if (typeof loadMyKnightsSelect === 'function') {
        loadMyKnightsSelect();
    }
}

async function editSelectedMyKnight() {
    const select = document.getElementById('myKnightsSelect');
    const knightId = parseInt(select.value);
    
    if (!knightId) {
        showNotification('Selecione um cavaleiro primeiro!', 'warning');
        return;
    }
    
    const knight = window.myKnights?.find(k => k.id === knightId);
    if (!knight) return;
    
    // Preencher formulário
    document.getElementById('myKnightSelect').value = knight.baseKnightId;
    document.getElementById('myKnightStars').value = knight.stars;
    document.getElementById('myKnightArmor').value = knight.armor;
    document.getElementById('myKnightConstellation').value = knight.constellation;
    document.getElementById('myKnightArayas').value = knight.arayas;
    
    // Remover temporariamente para edição
    const index = window.myKnights.findIndex(k => k.id === knightId);
    if (index !== -1) {
        window.myKnights.splice(index, 1);
        localStorage.setItem('myKnights', JSON.stringify(window.myKnights));
        
        showNotification(`✏️ Editando "${knight.name}" - Preencha e clique em "Adicionar Cavaleiro" para salvar`, 'warning');
        
        // Atualizar select
        if (typeof loadMyKnightsSelect === 'function') {
            loadMyKnightsSelect();
        }
    }
}

// Função para excluir cavaleiro (com suporte a nuvem)
async function deleteSelectedMyKnight() {
    const select = document.getElementById('myKnightsSelect');
    const knightId = parseInt(select.value);
    
    if (!knightId) {
        showNotification('Selecione um cavaleiro primeiro!', 'warning');
        return;
    }
    
    const knight = window.myKnights?.find(k => k.id === knightId);
    if (!knight) return;
    
    if (confirm(`Tem certeza que deseja excluir "${knight.name}"?`)) {
        const index = window.myKnights.findIndex(k => k.id === knightId);
        if (index !== -1) {
            // Remover localmente
            window.myKnights.splice(index, 1);
            localStorage.setItem('myKnights', JSON.stringify(window.myKnights));
            
            // Tentar excluir da nuvem
            if (window.databaseSync) {
                try {
                    await window.databaseSync.deleteKnightFromCloud(knight.baseKnightId);
                    showNotification(`✅ Cavaleiro "${knight.name}" excluído da nuvem!`, 'success');
                    updateKnightControls();
                } catch (error) {
                    console.warn('⚠️ Cavaleiro excluído apenas localmente:', error);
                    showNotification(`📱 Cavaleiro "${knight.name}" excluído localmente`, 'info');
                }
            } else {
                showNotification(`📱 Cavaleiro "${knight.name}" excluído localmente`, 'info');
            }
            
            // Atualizar interface
            if (typeof loadMyKnightsSelect === 'function') {
                loadMyKnightsSelect();
            }
        }
    }
}

async function syncMyKnightsOnly() {
    if (!window.databaseSync) {
        showNotification('Sistema de sincronização não disponível', 'error');
        return;
    }
    
    await window.databaseSync.syncMyKnights();
}

// Função para mostrar/ocultar botões baseado no estado
function updateKnightControls() {
    const actionsDiv = document.getElementById('myKnightsActions');
    const syncBtn = document.getElementById('syncKnightsBtn');
    const cloudControls = document.getElementById('cloudControls');
    
    if (window.myKnights && window.myKnights.length > 0) {
        actionsDiv.style.display = 'flex';
        syncBtn.style.display = 'flex';
        cloudControls.style.display = 'block';
    }
}

// Função para recarregar da nuvem
async function reloadKnightsFromCloud() {
    if (!window.databaseSync) {
        showNotification('Sistema de sincronização não disponível', 'error');
        return;
    }
    
    if (confirm('Isso substituirá seus cavaleiros locais pelos da nuvem. Continuar?')) {
        showNotification('🔄 Carregando cavaleiros da nuvem...', 'info');
        
        try {
            const cloudKnights = await window.databaseSync.loadKnightsFromCloud();
            
            if (cloudKnights.length > 0) {
                localStorage.setItem('myKnights', JSON.stringify(cloudKnights));
                window.myKnights = cloudKnights;
                
                if (typeof loadMyKnightsSelect === 'function') {
                    loadMyKnightsSelect();
                }
                
                updateKnightControls();
                showNotification(`✅ ${cloudKnights.length} cavaleiros carregados da nuvem!`, 'success');
            } else {
                showNotification('ℹ️ Nenhum cavaleiro encontrado na nuvem', 'info');
            }
        } catch (error) {
            console.error('Erro ao carregar da nuvem:', error);
            showNotification('❌ Erro ao carregar da nuvem', 'error');
        }
    }
}

// Função para limpar cavaleiros locais
function clearLocalKnights() {
    if (confirm('Tem certeza que deseja limpar todos os cavaleiros locais?\nIsso não afeta a nuvem.')) {
        localStorage.removeItem('myKnights');
        window.myKnights = [];
        
        if (typeof loadMyKnightsSelect === 'function') {
            loadMyKnightsSelect();
        }
        
        updateKnightControls();
        showNotification('✅ Cavaleiros locais limpos!', 'success');
    }
}

// Exportar funções
window.populateKnightSelect = populateKnightSelect;
window.loadMyKnightsSelect = loadMyKnightsSelect;
window.selectMyKnight = selectMyKnight;
window.addMyKnight = addMyKnight;
window.editSelectedMyKnight = editSelectedMyKnight;
window.deleteSelectedMyKnight = deleteSelectedMyKnight;