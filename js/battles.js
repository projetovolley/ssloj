// ============================================
// FUNÇÕES DE BATALHAS
// ============================================

// Carregar batalhas com segurança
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
            if (parsedData.batalhas && Array.isArray(parsedData.batalhas)) {
                battlesDB = parsedData.batalhas;
            } else if (parsedData.battles && Array.isArray(parsedData.battles)) {
                battlesDB = parsedData.battles;
            } else {
                const arrays = Object.values(parsedData).filter(v => Array.isArray(v));
                battlesDB = arrays.length > 0 ? arrays[0] : [];
            }
        } else {
            battlesDB = [];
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

// Salvar batalha
window.saveBattle = async function() {
    if (!selectedWinner) {
        window.databaseSync?.showNotification('Por favor, selecione o vencedor da batalha!', 'error');
        return;
    }
    
    if (selectedStars === null) {
        window.databaseSync?.showNotification('Por favor, selecione quantas estrelas o vencedor conseguiu!', 'error');
        return;
    }
    
    const battle = {
        id: Date.now(), // ID baseado em timestamp para ser único
        data: new Date().toLocaleString('pt-BR'),
        nome_time_ataque: document.getElementById('attackTeamName').value || `Time Ataque ${battlesDB.length + 1}`,
        nome_time_defesa: document.getElementById('defenseTeamName').value || `Time Defesa ${battlesDB.length + 1}`,
        ataque: collectKnightsData('attack'),
        defesa: collectKnightsData('defense'),
        poder_ataque: parseInt(document.getElementById('attackPower').value) || 0,
        poder_defesa: parseInt(document.getElementById('defensePower').value) || 0,
        ressonancia_ataque: parseInt(document.getElementById('attackResonance').value) || 0,
        ressonancia_defesa: parseInt(document.getElementById('defenseResonance').value) || 0,
        estigma_ataque: {
            id: parseInt(document.getElementById('attackStigma').value) || 1,
            nome: document.getElementById('attackStigma').options[document.getElementById('attackStigma').selectedIndex].text,
            nivel: parseInt(document.getElementById('attackStigmaLevel').value) || 0
        },
        estigma_defesa: {
            id: parseInt(document.getElementById('defenseStigma').value) || 1,
            nome: document.getElementById('defenseStigma').options[document.getElementById('defenseStigma').selectedIndex].text,
            nivel: parseInt(document.getElementById('defenseStigmaLevel').value) || 0
        },
        resultado: {
            vencedor: selectedWinner,
            estrelas_vencedor: selectedStars,
            estrelas_perdedor: 0
        },
        is_my_attack_team: document.getElementById('attackIsMyTeam').checked,
        is_my_defense_team: document.getElementById('defenseIsMyTeam').checked,
        poderes_estimados: {
            ataque: document.getElementById('attackPowerEstimated').checked,
            defesa: document.getElementById('defensePowerEstimated').checked
        }
    };
    
    // Usar o sistema de sincronização automática
    if (!window.databaseSync) {
        // Fallback: salvar apenas localmente
        battlesDB.push(battle);
        localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
        showFallbackNotification(`✅ Batalha #${battle.id} salva localmente!`, 'success');
        loadSavedBattles();
        clearEstimatedPowerFields();
        return;
    }
    
    // Usar o sistema automático
    const success = await window.databaseSync.saveBattle(battle);
    
    if (success) {
        // Limpar formulário
        clearEstimatedPowerFields();
        resetStarsSelection();
        resetWinnerSelection();
        
        // Limpar nomes dos times
        document.getElementById('attackTeamName').value = '';
        document.getElementById('defenseTeamName').value = '';
        
        // Opcional: resetar cavaleiros
        // resetTeam('attack');
        // resetTeam('defense');
    }
};

// Função fallback para notificações
function showFallbackNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : type === 'warning' ? '#f39c12' : '#3498db'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        animation: slideInRight 0.3s ease, fadeOut 0.3s ease 4.7s;
        min-width: 300px;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}

// Funções auxiliares para resetar seleções
function resetStarsSelection() {
    selectedStars = null;
    document.querySelectorAll('.star-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
}

function resetWinnerSelection() {
    selectedWinner = null;
    document.querySelectorAll('.winner-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
}

// Função auxiliar para salvar apenas localmente (fallback)
function saveBattleLocally(battle) {
    // Garantir ID único
    if (!battle.id) {
        battle.id = Date.now();
    }
    
    // Verificar se já existe batalha com este ID
    const existingIndex = battlesDB.findIndex(b => b.id === battle.id);
    if (existingIndex >= 0) {
        // Atualizar batalha existente
        battlesDB[existingIndex] = battle;
    } else {
        // Adicionar nova batalha
        battlesDB.push(battle);
    }
    
    localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
    
    showNotification(`✅ Batalha #${battle.id} registrada localmente!`, 'success');
    clearEstimatedPowerFields();
    loadSavedBattles();
}

// Função para carregar estado de poderes estimados ao editar
function loadEstimatedPowerState(teamType, isEstimated) {
    const powerField = document.getElementById(`${teamType}Power`);
    const checkbox = document.getElementById(`${teamType}PowerEstimated`);
    
    if (powerField && checkbox) {
        powerField.dataset.estimated = isEstimated ? 'true' : 'false';
        checkbox.checked = isEstimated;
        updatePowerFieldStyle(powerField, isEstimated);
        updateEstimatedIcon(teamType, isEstimated);
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    // Sincronizar campos de poder estimado
    syncEstimatedPowerFields();
        

});

// Limpar campos estimados após salvar
function clearEstimatedPowerFields() {
    const attackPower = document.getElementById('attackPower');
    const attackCheckbox = document.getElementById('attackPowerEstimated');
    const defensePower = document.getElementById('defensePower');
    const defenseCheckbox = document.getElementById('defensePowerEstimated');
    
    if (attackPower && attackCheckbox) {
        attackPower.dataset.estimated = 'false';
        attackCheckbox.checked = false;
        updatePowerFieldStyle(attackPower, false);
        updateEstimatedIcon('attack', false);
    }
    
    if (defensePower && defenseCheckbox) {
        defensePower.dataset.estimated = 'false';
        defenseCheckbox.checked = false;
        updatePowerFieldStyle(defensePower, false);
        updateEstimatedIcon('defense', false);
    }
}

// Carregar batalhas salvas
// ============================================
// FUNÇÃO ORIGINAL RESTAURADA + CARREGAMENTO COMPLETO
// ============================================

async function loadSavedBattles() {
    const list = document.getElementById('battlesList');
    
    if (!list) return;
    
    // Aplicar estilos de rolagem (ORIGINAL)
    list.style.maxHeight = '600px';
    list.style.overflowY = 'auto';
    list.style.overflowX = 'auto';
    list.style.paddingRight = '15px';
    list.style.marginTop = '15px';
    
    // Mostrar carregando (ORIGINAL)
    list.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #7f8c8d; background: #f8f9fa; border-radius: 8px; margin: 20px 0;">
            <i class="fas fa-database fa-3x" style="margin-bottom: 15px; opacity: 0.5;"></i>
            <h3 style="margin-bottom: 10px;">Carregando batalhas...</h3>
            <p>Aguarde enquanto carregamos todas as batalhas da nuvem.</p>
            <div id="loadingProgress" style="margin-top: 20px;">
                <div style="background: #eee; height: 20px; border-radius: 10px; overflow: hidden; width: 300px; margin: 0 auto;">
                    <div id="progressBar" style="background: #3498db; height: 100%; width: 0%; transition: width 0.3s;"></div>
                </div>
                <div id="progressText" style="margin-top: 10px; font-size: 0.9rem;">
                    Verificando nuvem...
                </div>
            </div>
        </div>
    `;
    
    try {
        // 1. VERIFICAR SE TEM CONEXÃO COM NUVEM
        if (window.databaseSync && window.databaseSync.supabaseClient && window.databaseSync.isOnline) {
            console.log('☁️ Conectado à nuvem, verificando batalhas...');
            
            // Atualizar status
            updateProgress('Buscando batalhas na nuvem...', 10);
            
            // Verificar quantas batalhas existem na nuvem
            const { count: cloudCount, error: countError } = await window.databaseSync.supabaseClient
                .from('battles')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', window.databaseSync.userId);
                
            if (!countError && cloudCount > 0) {
                updateProgress(`Encontradas ${cloudCount} batalhas na nuvem`, 30);
                
                // Se tiver mais batalhas na nuvem do que localmente
                if (cloudCount > battlesDB.length) {
                    updateProgress(`Baixando ${cloudCount - battlesDB.length} batalhas...`, 50);
                    
                    // Baixar TODAS as batalhas da nuvem
                    await downloadAllBattlesFromCloud();
                    
                    updateProgress('Organizando batalhas...', 80);
                } else {
                    updateProgress('Todas as batalhas já estão locais', 100);
                }
            }
        }
        
        // 2. RENDERIZAR LISTA COMPLETA (visualização ORIGINAL)
        renderCompleteBattlesList();
        
    } catch (error) {
        console.error('❌ Erro ao carregar batalhas:', error);
        // Fallback para visualização original mesmo com erro
        renderCompleteBattlesList();
    }
}

// ============================================
// FUNÇÃO PARA BAIXAR TODAS AS BATALHAS DA NUVEM
// ============================================

async function downloadAllBattlesFromCloud() {
    if (!window.databaseSync || !window.databaseSync.supabaseClient) {
        throw new Error('Sistema de banco não inicializado');
    }
    
    try {
        console.log('⬇️ Iniciando download COMPLETO da nuvem...');
        
        // 1. PRIMEIRO, CONTAR QUANTAS BATALHAS EXISTEM
        updateProgress('Contando batalhas na nuvem...', 5);
        
        const { count: totalBattles, error: countError } = await window.databaseSync.supabaseClient
            .from('battles')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', window.databaseSync.userId);
            
        if (countError) throw countError;
        
        console.log(`📊 Total de batalhas na nuvem: ${totalBattles}`);
        updateProgress(`Encontradas ${totalBattles} batalhas na nuvem`, 10);
        
        if (!totalBattles || totalBattles === 0) {
            console.log('📭 Nenhuma batalha na nuvem');
            return 0;
        }
        
        // 2. BUSCAR BATALHAS COM PAGINAÇÃO (para pegar TODAS)
        const batchSize = 500; // Tamanho seguro para cada lote
        const allBattles = [];
        
        for (let page = 0; page < Math.ceil(totalBattles / batchSize); page++) {
            const from = page * batchSize;
            const to = Math.min(from + batchSize - 1, totalBattles - 1);
            
            updateProgress(`Baixando batalhas ${from + 1}-${to + 1} de ${totalBattles}...`, 
                10 + Math.floor((page / Math.ceil(totalBattles / batchSize)) * 40));
            
            const { data: batchBattles, error: batchError } = await window.databaseSync.supabaseClient
                .from('battles')
                .select('*')
                .eq('user_id', window.databaseSync.userId)
                .order('id', { ascending: false })
                .range(from, to);
                
            if (batchError) throw batchError;
            
            if (batchBattles && batchBattles.length > 0) {
                allBattles.push(...batchBattles);
                console.log(`📥 Lote ${page + 1}: ${batchBattles.length} batalhas`);
            }
        }
        
        console.log(`📥 Total baixado: ${allBattles.length} batalhas`);
        updateProgress(`Processando ${allBattles.length} batalhas...`, 50);
        
        // 3. BUSCAR TODOS OS CAVALEIROS COM PAGINAÇÃO TAMBÉM
        // Primeiro, pegar todos os IDs das batalhas
        const allBattleIds = allBattles.map(b => b.id);
        
        // Buscar cavaleiros em lotes menores (pode ter muitos)
        const knightsBatchSize = 100;
        let allKnights = [];
        
        for (let i = 0; i < allBattleIds.length; i += knightsBatchSize) {
            const batchIds = allBattleIds.slice(i, i + knightsBatchSize);
            
            const progress = 50 + Math.floor((i / allBattleIds.length) * 30);
            updateProgress(`Baixando cavaleiros... (${Math.min(i + knightsBatchSize, allBattleIds.length)}/${allBattleIds.length})`, progress);
            
            const { data: batchKnights, error: knightsError } = await window.databaseSync.supabaseClient
                .from('battle_knights')
                .select('*')
                .in('battle_id', batchIds);
                
            if (knightsError) throw knightsError;
            
            if (batchKnights && batchKnights.length > 0) {
                allKnights = [...allKnights, ...batchKnights];
            }
        }
        
        console.log(`⚔️ ${allKnights.length} cavaleiros baixados`);
        
        // 4. AGRUPAR CAVALEIROS POR BATALHA
        updateProgress('Organizando dados...', 80);
        
        const knightsByBattleId = {};
        allKnights.forEach(knight => {
            if (!knightsByBattleId[knight.battle_id]) {
                knightsByBattleId[knight.battle_id] = [];
            }
            knightsByBattleId[knight.battle_id].push(knight);
        });
        
        // 5. RECONSTRUIR TODAS AS BATALHAS
        updateProgress('Reconstruindo batalhas...', 90);
        
        const reconstructedBattles = [];
        
        for (const battle of allBattles) {
            try {
                const knights = knightsByBattleId[battle.id] || [];
                const reconstructed = window.databaseSync.reconstructBattle(battle, knights);
                reconstructedBattles.push(reconstructed);
            } catch (error) {
                console.warn(`⚠️ Erro ao reconstruir batalha ${battle.id}:`, error);
            }
        }
        
        // 6. SUBSTITUIR BATALHAS LOCAIS PELAS DA NUVEM
        battlesDB = reconstructedBattles;
        
        // 7. SALVAR LOCALMENTE
        localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
        
        console.log(`✅ ${reconstructedBattles.length}/${totalBattles} batalhas baixadas e salvas`);
        updateProgress('Batalhas carregadas com sucesso!', 100);
        
        return reconstructedBattles.length;
        
    } catch (error) {
        console.error('❌ Erro no download completo:', error);
        throw error;
    }
}

// ============================================
// FUNÇÃO DE VERIFICAÇÃO (adicione para debug)
// ============================================

async function checkCloudBattlesCount() {
    if (!window.databaseSync || !window.databaseSync.supabaseClient) {
        console.error('❌ Sistema não inicializado');
        return;
    }
    
    try {
        console.log('🔍 Verificando quantidade exata de batalhas na nuvem...');
        
        // Usar count exato
        const { count, error } = await window.databaseSync.supabaseClient
            .from('battles')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', window.databaseSync.userId);
            
        if (error) {
            console.error('❌ Erro ao contar:', error);
            return;
        }
        
        console.log(`📊 Total de batalhas na nuvem: ${count}`);
        
        // Verificar também na tabela battle_knights
        const { count: knightsCount, error: knightsError } = await window.databaseSync.supabaseClient
            .from('battle_knights')
            .select('*', { count: 'exact', head: true });
            
        if (!knightsError) {
            console.log(`⚔️ Total de cavaleiros na nuvem: ${knightsCount}`);
        }
        
        // Mostrar em alerta
        alert(`📊 Nuvem:\n- Batalhas: ${count}\n- Cavaleiros: ${knightsCount || 'N/A'}\n\n💻 Local:\n- Batalhas: ${battlesDB.length}`);
        
        return count;
        
    } catch (error) {
        console.error('❌ Erro na verificação:', error);
    }
}

// ============================================
// FUNÇÃO DE PROGRESSO
// ============================================

function updateProgress(message, percent) {
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    if (progressBar) {
        progressBar.style.width = `${percent}%`;
    }
    
    if (progressText) {
        progressText.textContent = message;
    }
}

// ============================================
// FUNÇÃO DE RENDERIZAÇÃO COMPLETA (ORIGINAL)
// ============================================

function renderCompleteBattlesList() {
    const list = document.getElementById('battlesList');
    if (!list) return;
    
    if (!Array.isArray(battlesDB)) {
        battlesDB = [];
    }
    
    const sortedBattles = [...battlesDB].sort((a, b) => b.id - a.id);
    
    let html = '';
    
    // Botões de ação (ORIGINAL)
    html += `
        <div style="margin-bottom: 20px; text-align: center;">
            <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-bottom: 20px;">
                <button onclick="exportBattles()" style="background: #27ae60; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-size: 0.9rem; display: flex; align-items: center; gap: 5px;">
                    <i class="fas fa-download"></i> Exportar JSON
                </button>
                <button onclick="importBattles()" style="background: #9b59b6; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-size: 0.9rem; display: flex; align-items: center; gap: 5px;">
                    <i class="fas fa-upload"></i> Importar JSON
                </button>
                <button onclick="forceDownloadAllBattles()" style="background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-size: 0.9rem; display: flex; align-items: center; gap: 5px;">
                    <i class="fas fa-cloud-download-alt"></i> Recarregar Tudo da Nuvem
                </button>
            </div>
        </div>
    `;
    
    if (sortedBattles.length === 0) {
        html += `
            <div style="text-align: center; padding: 40px; color: #7f8c8d; background: #f8f9fa; border-radius: 8px; margin: 20px 0;">
                <i class="fas fa-database fa-3x" style="margin-bottom: 15px; opacity: 0.5;"></i>
                <h3 style="margin-bottom: 10px;">Nenhuma batalha registrada</h3>
                <p>Use o formulário acima para registrar sua primeira batalha,<br>ou importe um arquivo JSON usando o botão acima.</p>
            </div>
        `;
        
        list.innerHTML = html;
        return;
    }
    
    // Estatísticas (ORIGINAL)
    const totalBattles = sortedBattles.length;
    const attackWins = sortedBattles.filter(b => b && b.resultado && b.resultado.vencedor === 'attack').length;
    const defenseWins = totalBattles - attackWins;
    const perfectWins = sortedBattles.filter(b => b && b.resultado && b.resultado.estrelas_vencedor === 3).length;
    
    html += `
        <div style="margin-bottom: 20px; background: #f8f9fa; padding: 15px; border-radius: 8px;">
            <h3 style="color: #2c3e50; margin-bottom: 10px;">📊 Estatísticas Gerais</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px;">
                <div style="text-align: center; padding: 10px; background: white; border-radius: 5px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #3498db;">${totalBattles}</div>
                    <div style="font-size: 0.9rem; color: #7f8c8d;">Total Batalhas</div>
                </div>
                <div style="text-align: center; padding: 10px; background: white; border-radius: 5px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">${attackWins}</div>
                    <div style="font-size: 0.9rem; color: #7f8c8d;">Vitórias Ataque</div>
                </div>
                <div style="text-align: center; padding: 10px; background: white; border-radius: 5px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #2ecc71;">${defenseWins}</div>
                    <div style="font-size: 0.9rem; color: #7f8c8d;">Vitórias Defesa</div>
                </div>
                <div style="text-align: center; padding: 10px; background: white; border-radius: 5px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #f1c40f;">${perfectWins}</div>
                    <div style="font-size: 0.9rem; color: #7f8c8d;">Vitórias Perfeitas</div>
                </div>
            </div>
        </div>
        <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.85rem;">
                <thead>
                    <tr style="background: #2c3e50; color: white;">
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">ID</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Data</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Time Ataque</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">AP1</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">AP2</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Time Defesa</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">DP1</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">DP2</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Estigma Ataque</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Resultado</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Estrelas</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Poder A</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Poder D</th>
                        <th style="padding: 10px; text-align: left; font-size: 0.8rem;">Ações</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    sortedBattles.forEach(battle => {
        try {
            if (!battle || typeof battle !== 'object') return;
            
            const winner = (battle.resultado && battle.resultado.vencedor === 'attack') ? 'ATAQUE' : 'DEFESA';
            const winnerColor = (battle.resultado && battle.resultado.vencedor === 'attack') ? '#e74c3c' : '#2ecc71';
            
            const getKnightName = (knight, position) => {
                if (!knight || !knight.nome) return '-';
                return knight.nome.length > 8 
                    ? knight.nome.substring(0, 8) + '...' 
                    : knight.nome;
            };
            
            const knightAP1 = (battle.ataque && Array.isArray(battle.ataque)) 
                ? battle.ataque.find(k => k && k.posicao === 1) 
                : null;
            const knightAP2 = (battle.ataque && Array.isArray(battle.ataque)) 
                ? battle.ataque.find(k => k && k.posicao === 2) 
                : null;
            const knightDP1 = (battle.defesa && Array.isArray(battle.defesa)) 
                ? battle.defesa.find(k => k && k.posicao === 1) 
                : null;
            const knightDP2 = (battle.defesa && Array.isArray(battle.defesa)) 
                ? battle.defesa.find(k => k && k.posicao === 2) 
                : null;
            
            const ap1Name = getKnightName(knightAP1, 1);
            const ap2Name = getKnightName(knightAP2, 2);
            const dp1Name = getKnightName(knightDP1, 1);
            const dp2Name = getKnightName(knightDP2, 2);
            
            const getTeamName = (name) => {
                if (!name) return 'Sem nome';
                return name.length > 10 
                    ? name.substring(0, 10) + '...' 
                    : name;
            };
            
            const attackTeamName = getTeamName(battle.nome_time_ataque);
            const defenseTeamName = getTeamName(battle.nome_time_defesa);
            
            const getStigmaName = (stigma) => {
                if (!stigma || !stigma.nome) {
                    // Se não tiver nome, tenta buscar pelo ID
                    if (stigma && stigma.id) {
                        return getStigmaNameById(stigma.id);
                    }
                    return 'Nenhum';
                }
                const name = stigma.nome;
                if (name.length > 12) {
                    return name.substring(0, 12) + '...';
                }
                return name;
            };
            
            const attackStigma = getStigmaName(battle.estigma_ataque);
            
            const formatPower = (power) => {
                if (!power && power !== 0) return '0';
                const num = Number(power);
                if (isNaN(num)) return '0';
                
                if (num > 1000000) return (num / 1000000).toFixed(1) + 'M';
                if (num > 1000) return (num / 1000).toFixed(1) + 'K';
                return num.toLocaleString('pt-BR');
            };
            
            const attackPower = formatPower(battle.poder_ataque);
            const defensePower = formatPower(battle.poder_defesa);
            
            const battleDate = (battle.data && typeof battle.data === 'string') 
                ? battle.data.split(' ')[0] 
                : 'Sem data';
            
            const starsCount = (battle.resultado && battle.resultado.estrelas_vencedor) 
                ? Math.min(Math.max(Number(battle.resultado.estrelas_vencedor) || 0, 0), 3)
                : 0;
            const stars = '⭐'.repeat(starsCount);
            
            html += `
                <tr style="border-bottom: 1px solid #eee; background: white;">
                    <td style="padding: 8px; font-weight: bold;">${battle.id || 'N/A'}</td>
                    <td style="padding: 8px;">${battleDate}</td>
                    <td style="padding: 8px;" title="${battle.nome_time_ataque || 'Sem nome'}">
                        ${attackTeamName}
                        ${battle.is_my_attack_team ? ' <i class="fas fa-user-check" style="color:#9b59b6;" title="Meu Time"></i>' : ''}
                    </td>
                    <td style="padding: 8px;" title="${(knightAP1 && knightAP1.nome) || '-'}">${ap1Name}</td>
                    <td style="padding: 8px;" title="${(knightAP2 && knightAP2.nome) || '-'}">${ap2Name}</td>
                    <td style="padding: 8px;" title="${battle.nome_time_defesa || 'Sem nome'}">
                        ${defenseTeamName}
                        ${battle.is_my_defense_team ? ' <i class="fas fa-user-check" style="color:#9b59b6;" title="Meu Time"></i>' : ''}
                    </td>
                    <td style="padding: 8px;" title="${(knightDP1 && knightDP1.nome) || '-'}">${dp1Name}</td>
                    <td style="padding: 8px;" title="${(knightDP2 && knightDP2.nome) || '-'}">${dp2Name}</td>
                    <td style="padding: 8px;" title="${(battle.estigma_ataque && battle.estigma_ataque.nome) || 'Nenhum'}">${attackStigma}</td>
                    <td style="padding: 8px;">
                        <span style="color: ${winnerColor}; font-weight: bold; font-size: 0.8rem;">${winner}</span>
                    </td>
                    <td style="padding: 8px;">${stars}</td>
                    <td style="padding: 8px;">${attackPower}</td>
                    <td style="padding: 8px;">${defensePower}</td>
                    <td style="padding: 8px;">
                        <div style="display: flex; flex-wrap: nowrap; gap: 4px;">
                            <button onclick="viewBattleDetails(${battle.id || 0})" style="background: #3498db; color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-size: 0.75rem; white-space: nowrap;">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button onclick="deleteBattle(${battle.id || 0})" style="background: #e74c3c; color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-size: 0.75rem; white-space: nowrap;">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            
        } catch (error) {
            console.error('Erro ao processar batalha:', battle, error);
        }
    });
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    list.innerHTML = html;
}

// ============================================
// FUNÇÃO PARA FORÇAR DOWNLOAD DE TODAS BATALHAS
// ============================================

window.forceDownloadAllBattles = async function() {
    if (!window.databaseSync || !window.databaseSync.supabaseClient) {
        showNotification('❌ Sistema de banco não inicializado', 'error');
        return;
    }
    
    if (!window.databaseSync.isOnline) {
        showNotification('❌ Sem conexão com a internet', 'error');
        return;
    }
    
    if (!confirm('Deseja recarregar TODAS as batalhas da nuvem?\n\nIsso substituirá as batalhas locais.')) {
        return;
    }
    
    showNotification('☁️ Baixando TODAS as batalhas da nuvem...', 'info');
    
    try {
        // Mostrar loading
        const list = document.getElementById('battlesList');
        if (list) {
            list.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #7f8c8d;">
                    <i class="fas fa-cloud-download-alt fa-3x" style="margin-bottom: 15px;"></i>
                    <h3 style="margin-bottom: 10px;">Baixando todas as batalhas da nuvem</h3>
                    <p>Isso pode levar alguns segundos...</p>
                    <div style="background: #eee; height: 20px; border-radius: 10px; overflow: hidden; width: 300px; margin: 20px auto;">
                        <div id="forceProgressBar" style="background: #3498db; height: 100%; width: 0%; transition: width 0.3s;"></div>
                    </div>
                    <div id="forceProgressText" style="margin-top: 10px; font-size: 0.9rem;">
                        Iniciando...
                    </div>
                </div>
            `;
        }
        
        // Função para atualizar progresso
        const updateForceProgress = (message, percent) => {
            const bar = document.getElementById('forceProgressBar');
            const text = document.getElementById('forceProgressText');
            if (bar) bar.style.width = `${percent}%`;
            if (text) text.textContent = message;
        };
        
        updateForceProgress('Verificando nuvem...', 10);
        
        // Baixar TUDO
        const downloaded = await downloadAllBattlesFromCloud();
        
        updateForceProgress('Renderizando lista...', 95);
        
        // Recarregar lista
        renderCompleteBattlesList();
        
        showNotification(`✅ ${downloaded || battlesDB.length} batalhas carregadas da nuvem!`, 'success');
        
    } catch (error) {
        console.error('❌ Erro ao forçar download:', error);
        showNotification('❌ Falha ao carregar da nuvem', 'error');
        
        // Tentar mostrar o que temos
        renderCompleteBattlesList();
    }
};

// Visualizar detalhes da batalha
function viewBattleDetails(id) {
    const battle = battlesDB.find(b => b.id === id);
    if (!battle) return;
    
    const winner = battle.resultado.vencedor === 'attack' ? 'ATAQUE' : 'DEFESA';
    const winnerClass = battle.resultado.vencedor === 'attack' ? 'attack' : 'defense';
    const stars = '⭐'.repeat(battle.resultado.estrelas_vencedor);
    
    const attackKnightsHTML = [];
    for (let i = 1; i <= 5; i++) {
        const knight = battle.ataque.find(k => k.posicao === i);
        
        if (knight) {
            attackKnightsHTML.push(`
                <div class="knight-item">
                    <div class="knight-position">${knight.posicao}</div>
                    <div class="knight-info">
                        <div class="knight-name">
                            ${knight.nome}
                            ${knight.isMyKnight ? ' <i class="fas fa-user-check" style="color:#9b59b6;" title="Meu Cavaleiro"></i>' : ''}
                        </div>
                        <div class="knight-stats">
                            <div class="knight-stat">
                                <i class="fas fa-star"></i>
                                <span>${knight.estrelas}</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-shield-alt"></i>
                                <span>${knight.armadura}</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-star-and-crescent"></i>
                                <span>${knight.constelacao}</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-bolt"></i>
                                <span>${knight.arayas}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        } else {
            attackKnightsHTML.push(`
                <div class="knight-item" style="opacity: 0.6;">
                    <div class="knight-position">${i}</div>
                    <div class="knight-info">
                        <div class="knight-name" style="color: #95a5a6;">Vazio</div>
                        <div class="knight-stats">
                            <div class="knight-stat">
                                <i class="fas fa-star"></i>
                                <span>0</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-shield-alt"></i>
                                <span>0</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-star-and-crescent"></i>
                                <span>0</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-bolt"></i>
                                <span>0</span>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        }
    }
    
    const defenseKnightsHTML = [];
    for (let i = 1; i <= 5; i++) {
        const knight = battle.defesa.find(k => k.posicao === i);
        
        if (knight) {
            defenseKnightsHTML.push(`
                <div class="knight-item">
                    <div class="knight-position">${knight.posicao}</div>
                    <div class="knight-info">
                        <div class="knight-name">
                            ${knight.nome}
                            ${knight.isMyKnight ? ' <i class="fas fa-user-check" style="color:#9b59b6;" title="Meu Cavaleiro"></i>' : ''}
                        </div>
                        <div class="knight-stats">
                            <div class="knight-stat">
                                <i class="fas fa-star"></i>
                                <span>${knight.estrelas}</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-shield-alt"></i>
                                <span>${knight.armadura}</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-star-and-crescent"></i>
                                <span>${knight.constelacao}</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-bolt"></i>
                                <span>${knight.arayas}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        } else {
            defenseKnightsHTML.push(`
                <div class="knight-item" style="opacity: 0.6;">
                    <div class="knight-position">${i}</div>
                    <div class="knight-info">
                        <div class="knight-name" style="color: #95a5a6;">Vazio</div>
                        <div class="knight-stats">
                            <div class="knight-stat">
                                <i class="fas fa-star"></i>
                                <span>0</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-shield-alt"></i>
                                <span>0</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-star-and-crescent"></i>
                                <span>0</span>
                            </div>
                            <div class="knight-stat">
                                <i class="fas fa-bolt"></i>
                                <span>0</span>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        }
    }
    
    const modalHTML = `
        <div class="modal-overlay battle-details-modal" id="battleModal-${id}">
            <div class="modal">
                <div class="battle-details">
                    <div class="battle-header">
                        <h2>Batalha #${battle.id} - ${battle.data}</h2>
                        <div style="display: flex; gap: 10px; margin-top: 15px; justify-content: center;">
                            <button onclick="enableEditMode(${id})" style="background: #f39c12; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-size: 0.95rem; font-weight: 600; display: flex; align-items: center; gap: 8px; min-width: 150px; justify-content: center;">
                                <i class="fas fa-edit"></i> Editar Batalha
                            </button>
                        </div>
                        <div style="font-size: 0.85rem; color: #7f8c8d; margin-top: 10px;">
                            Clique fora desta janela ou pressione ESC para fechar
                        </div>
                    </div>
                    
                    <div class="battle-teams">
                        <div class="team-section attack-team">
                            <div class="team-title">
                                <i class="fas fa-crosshairs"></i>
                                <span>${battle.nome_time_ataque || 'Time de Ataque'}</span>
                                ${battle.is_my_attack_team ? ' <i class="fas fa-user-check" style="color:#9b59b6;" title="Meu Time"></i>' : ''}
                            </div>
                            
                            <div class="team-stats">
                                <div class="stat-item-detail">
                                    <div class="stat-value-detail">${battle.poder_ataque.toLocaleString('pt-BR')}</div>
                                    <div class="stat-label-detail">Poder</div>
                                </div>
                                <div class="stat-item-detail">
                                    <div class="stat-value-detail">${battle.ressonancia_ataque}</div>
                                    <div class="stat-label-detail">Ressonância</div>
                                </div>
                                <div class="stat-item-detail">
                                    <div class="stat-value-detail">${battle.estigma_ataque.nome}</div>
                                    <div class="stat-label-detail">Estigma</div>
                                </div>
                                <div class="stat-item-detail">
                                    <div class="stat-value-detail">Nível ${battle.estigma_ataque.nivel}</div>
                                    <div class="stat-label-detail">Nível Estigma</div>
                                </div>
                            </div>
                            
                            <div class="knights-list">
                                ${attackKnightsHTML.join('')}
                            </div>
                        </div>
                        
                        <div class="team-section defense-team">
                            <div class="team-title">
                                <i class="fas fa-shield-alt"></i>
                                <span>${battle.nome_time_defesa || 'Time de Defesa'}</span>
                                ${battle.is_my_defense_team ? ' <i class="fas fa-user-check" style="color:#9b59b6;" title="Meu Time"></i>' : ''}
                            </div>
                            
                            <div class="team-stats">
                                <div class="stat-item-detail">
                                    <div class="stat-value-detail">${battle.poder_defesa.toLocaleString('pt-BR')}</div>
                                    <div class="stat-label-detail">Poder</div>
                                </div>
                                <div class="stat-item-detail">
                                    <div class="stat-value-detail">${battle.ressonancia_defesa}</div>
                                    <div class="stat-label-detail">Ressonância</div>
                                </div>
                                <div class="stat-item-detail">
                                    <div class="stat-value-detail">${battle.estigma_defesa.nome}</div>
                                    <div class="stat-label-detail">Estigma</div>
                                </div>
                                <div class="stat-item-detail">
                                    <div class="stat-value-detail">Nível ${battle.estigma_defesa.nivel}</div>
                                    <div class="stat-label-detail">Nível Estigma</div>
                                </div>
                            </div>
                            
                            <div class="knights-list">
                                ${defenseKnightsHTML.join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div class="result-section">
                        <div class="result-title">
                            <i class="fas fa-trophy"></i>
                            <span>Resultado da Batalha</span>
                        </div>
                        
                        <div class="result-winner ${winnerClass}">
                            ${winner} VENCEU!
                        </div>
                        
                        <div class="result-stars">
                            ${stars}
                        </div>
                        
                        <div style="margin-top: 15px; color: #7f8c8d; font-size: 0.9rem;">
                            Vitória com ${battle.resultado.estrelas_vencedor} estrela${battle.resultado.estrelas_vencedor !== 1 ? 's' : ''}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector(`#battleModal-${id}`));
}

// Habilitar modo de edição na janela de detalhes
function enableEditMode(id) {
    const battle = battlesDB.find(b => b.id === id);
    if (!battle) return;
    
    const modal = document.querySelector(`#battleModal-${id} .modal`);
    if (!modal) return;
    
    // Criar HTML de edição
    const editHTML = createEditForm(battle);
    modal.querySelector('.battle-details').innerHTML = editHTML;
    
    // Inicializar controles de edição após um pequeno delay
    setTimeout(() => {
        initializeEditControls(battle);
        
        // Configurar o valor selecionado nos selects após tudo estar carregado
        setTimeout(() => {
            setSelectedKnightsInEditForm(battle);
        }, 100);
    }, 50);
}

// Configurar os cavaleiros selecionados no formulário de edição
function setSelectedKnightsInEditForm(battle) {
    // Configurar time de ataque
    if (battle.ataque && Array.isArray(battle.ataque)) {
        battle.ataque.forEach(knight => {
            if (knight) {
                const select = document.querySelector(`.knight-select-edit[data-team="attack"][data-position="${knight.posicao}"]`);
                if (select) {
                    if (knight.isMyKnight) {
                        // Procurar nos meus cavaleiros
                        const myKnight = myKnights.find(k => k.name === knight.nome);
                        if (myKnight) {
                            select.value = myKnight.id;
                        }
                    } else {
                        // Procurar nos cavaleiros normais
                        const normalKnight = KNIGHTS.find(k => k.name === knight.nome);
                        if (normalKnight) {
                            select.value = normalKnight.id;
                        }
                    }
                    
                    // Carregar atributos
                    if (select.value) {
                        loadKnightAttributesInEdit('attack', knight.posicao, select.value, knight);
                    }
                }
            }
        });
    }
    
    // Configurar time de defesa
    if (battle.defesa && Array.isArray(battle.defesa)) {
        battle.defesa.forEach(knight => {
            if (knight) {
                const select = document.querySelector(`.knight-select-edit[data-team="defense"][data-position="${knight.posicao}"]`);
                if (select) {
                    if (knight.isMyKnight) {
                        // Procurar nos meus cavaleiros
                        const myKnight = myKnights.find(k => k.name === knight.nome);
                        if (myKnight) {
                            select.value = myKnight.id;
                        }
                    } else {
                        // Procurar nos cavaleiros normais
                        const normalKnight = KNIGHTS.find(k => k.name === knight.nome);
                        if (normalKnight) {
                            select.value = normalKnight.id;
                        }
                    }
                    
                    // Carregar atributos
                    if (select.value) {
                        loadKnightAttributesInEdit('defense', knight.posicao, select.value, knight);
                    }
                }
            }
        });
    }
}

// Inicializar controles de edição
function initializeEditControls(battle) {
    // Função para atualizar selects imediatamente
    const updateSelects = () => {
        const isAttackMyTeam = document.getElementById('editAttackIsMyTeam').checked;
        const isDefenseMyTeam = document.getElementById('editDefenseIsMyTeam').checked;
        
        // Atualizar selects de ataque
        updateKnightSelectsForTeamWithData('attack', isAttackMyTeam, battle.ataque);
        
        // Atualizar selects de defesa
        updateKnightSelectsForTeamWithData('defense', isDefenseMyTeam, battle.defesa);
    };
    
    // Atualizar imediatamente ao carregar
    updateSelects();
    
    // Adicionar eventos para atualizar quando "Meu Time" for alterado
    document.getElementById('editAttackIsMyTeam').addEventListener('change', function() {
        updateKnightSelectsForTeamWithData('attack', this.checked, battle.ataque);
    });
    
    document.getElementById('editDefenseIsMyTeam').addEventListener('change', function() {
        updateKnightSelectsForTeamWithData('defense', this.checked, battle.defesa);
    });
}

// Atualizar selects de cavaleiros para um time
function updateKnightSelectsForTeamWithData(team, isMyTeam, knightsData) {
    const selects = document.querySelectorAll(`.knight-select-edit[data-team="${team}"]`);
    selects.forEach(select => {
        const position = select.dataset.position;
        
        // Encontrar o cavaleiro nesta posição nos dados da batalha
        const existingKnight = knightsData ? knightsData.find(k => k.posicao === parseInt(position)) : null;
        
        // Guardar o ID atual se existir
        const currentKnightId = existingKnight ? existingKnight.id : null;
        const currentKnightName = existingKnight ? existingKnight.nome : null;
        const isExistingKnightMyKnight = existingKnight ? existingKnight.isMyKnight : false;
        
        select.innerHTML = '<option value="">Selecione um cavaleiro</option>';
        
        if (isMyTeam) {
            // Adicionar meus cavaleiros
            if (myKnights.length > 0) {
                // Ordenar por nome
                const sortedKnights = [...myKnights].sort((a, b) => a.name.localeCompare(b.name));
                
                sortedKnights.forEach(knight => {
                    const option = document.createElement('option');
                    option.value = knight.id;
                    option.textContent = knight.name;
                    option.dataset.isMyKnight = 'true';
                    select.appendChild(option);
                    
                    // Selecionar automaticamente se for o mesmo cavaleiro
                    if (isExistingKnightMyKnight && currentKnightName === knight.name) {
                        select.value = knight.id;
                    }
                });
            } else {
                const option = document.createElement('option');
                option.value = '';
                option.textContent = 'Nenhum cavaleiro cadastrado';
                option.disabled = true;
                select.appendChild(option);
            }
        } else {
            // Adicionar cavaleiros normais
            KNIGHTS.forEach(knight => {
                const option = document.createElement('option');
                option.value = knight.id;
                option.textContent = knight.name;
                select.appendChild(option);
                
                // Selecionar automaticamente se for o mesmo cavaleiro e não for meu cavaleiro
                if (!isExistingKnightMyKnight && currentKnightName === knight.name) {
                    select.value = knight.id;
                }
            });
        }
        
        // Se não encontrou correspondência pelo nome, tentar pelo ID
        if (currentKnightId && !select.value) {
            const optionExists = Array.from(select.options).some(opt => opt.value == currentKnightId);
            if (optionExists) {
                select.value = currentKnightId;
            }
        }
        
        // Carregar atributos se houver um cavaleiro selecionado
        if (select.value && existingKnight) {
            setTimeout(() => {
                loadKnightAttributesInEdit(team, position, select.value, existingKnight);
            }, 50);
        }
    });
}

// Carregar atributos do cavaleiro no modo de edição
function loadKnightAttributesInEdit(team, position, knightId, existingKnight) {
    const starsInput = document.querySelector(`.knight-stars-edit[data-team="${team}"][data-position="${position}"]`);
    const armorSelect = document.querySelector(`.knight-armor-edit[data-team="${team}"][data-position="${position}"]`);
    const constellationSelect = document.querySelector(`.knight-constellation-edit[data-team="${team}"][data-position="${position}"]`);
    const arayasSelect = document.querySelector(`.knight-arayas-edit[data-team="${team}"][data-position="${position}"]`);
    
    // Se temos atributos do cavaleiro existente, usar eles
    if (existingKnight) {
        if (starsInput) starsInput.value = existingKnight.estrelas || 0;
        if (armorSelect) armorSelect.value = existingKnight.armadura || 0;
        if (constellationSelect) constellationSelect.value = existingKnight.constelacao || 0;
        if (arayasSelect) arayasSelect.value = existingKnight.arayas || 0;
    } else {
        // Verificar se é um dos meus cavaleiros
        const isMyTeam = team === 'attack' ? 
            document.getElementById('editAttackIsMyTeam').checked : 
            document.getElementById('editDefenseIsMyTeam').checked;
        
        if (isMyTeam) {
            const myKnight = myKnights.find(k => k.id == knightId);
            if (myKnight) {
                if (starsInput) starsInput.value = myKnight.stars || 0;
                if (armorSelect) armorSelect.value = myKnight.armor || 0;
                if (constellationSelect) constellationSelect.value = myKnight.constellation || 0;
                if (arayasSelect) arayasSelect.value = myKnight.arayas || 0;
            }
        } else {
            // Aplicar valores padrão para cavaleiros normais
            if (starsInput) starsInput.value = document.getElementById('defaultStars').value;
            if (armorSelect) armorSelect.value = document.getElementById('defaultArmor').value;
            if (constellationSelect) constellationSelect.value = document.getElementById('defaultConstellation').value;
            if (arayasSelect) arayasSelect.value = document.getElementById('defaultArayas').value;
        }
    }
}

// Salvar batalha editada
async function saveEditedBattle(id) {
    console.log(`💾 Salvando edição da batalha #${id}...`);
    
    const battleIndex = battlesDB.findIndex(b => b.id === id);
    if (battleIndex === -1) {
        showNotification('Batalha não encontrada!', 'error');
        return;
    }
    
    try {
        // Coletar dados editados
        const editedBattle = {
            id: parseInt(id),
            data: new Date().toLocaleString('pt-BR'),
            nome_time_ataque: document.getElementById('editAttackTeamName')?.value || `Time Ataque ${id}`,
            nome_time_defesa: document.getElementById('editDefenseTeamName')?.value || `Time Defesa ${id}`,
            ataque: collectEditedKnightsData('attack'),
            defesa: collectEditedKnightsData('defense'),
            poder_ataque: parseInt(document.getElementById('editAttackPower')?.value) || 0,
            poder_defesa: parseInt(document.getElementById('editDefensePower')?.value) || 0,
            ressonancia_ataque: parseInt(document.getElementById('editAttackResonance')?.value) || 0,
            ressonancia_defesa: parseInt(document.getElementById('editDefenseResonance')?.value) || 0,
            estigma_ataque: {
                id: parseInt(document.getElementById('editAttackStigma')?.value) || 1,
                nome: document.getElementById('editAttackStigma')?.options[document.getElementById('editAttackStigma')?.selectedIndex]?.text || 'Poder de Deslizamento',
                nivel: parseInt(document.getElementById('editAttackStigmaLevel')?.value) || 0
            },
            estigma_defesa: {
                id: parseInt(document.getElementById('editDefenseStigma')?.value) || 1,
                nome: document.getElementById('editDefenseStigma')?.options[document.getElementById('editDefenseStigma')?.selectedIndex]?.text || 'Poder de Deslizamento',
                nivel: parseInt(document.getElementById('editDefenseStigmaLevel')?.value) || 0
            },
            resultado: {
                vencedor: document.querySelector('input[name="editWinner"]:checked')?.value || 'attack',
                estrelas_vencedor: parseInt(document.querySelector('input[name="editStars"]:checked')?.value) || 1,
                estrelas_perdedor: 0
            },
            is_my_attack_team: document.getElementById('editAttackIsMyTeam')?.checked || false,
            is_my_defense_team: document.getElementById('editDefenseIsMyTeam')?.checked || false,
            poderes_estimados: {
                ataque: document.getElementById('editAttackPowerEstimated')?.checked || false,
                defesa: document.getElementById('editDefensePowerEstimated')?.checked || false
            }
        };
        
        console.log('📝 Batalha editada:', editedBattle);
        
        // 1. ATUALIZAR LOCALMENTE PRIMEIRO
        battlesDB[battleIndex] = editedBattle;
        localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
        console.log('✅ Atualizada localmente');
        
        // 2. TENTAR ATUALIZAR NA NUVEM
        let cloudUpdated = false;
        if (window.databaseSync && window.databaseSync.supabaseClient && window.databaseSync.isOnline) {
            try {
                console.log('☁️ Tentando atualizar na nuvem...');
                
                // Primeiro, deletar a batalha existente na nuvem
                const { error: deleteError } = await window.databaseSync.supabaseClient
                    .from('battles')
                    .delete()
                    .eq('user_id', window.databaseSync.userId)
                    .eq('id', id);
                    
                if (deleteError) {
                    console.warn('⚠️ Não conseguiu deletar da nuvem, tentando inserir como nova:', deleteError);
                }
                
                // Agora inserir como nova batalha
                const { data: newBattle, error: insertError } = await window.databaseSync.supabaseClient
                    .from('battles')
                    .insert([{
                        id: editedBattle.id, // Manter o mesmo ID
                        user_id: window.databaseSync.userId,
                        data: new Date().toISOString(),
                        nome_time_ataque: editedBattle.nome_time_ataque,
                        nome_time_defesa: editedBattle.nome_time_defesa,
                        poder_ataque: editedBattle.poder_ataque,
                        poder_defesa: editedBattle.poder_defesa,
                        ressonancia_ataque: editedBattle.ressonancia_ataque,
                        ressonancia_defesa: editedBattle.ressonancia_defesa,
                        estigma_ataque_id: editedBattle.estigma_ataque.id,
                        estigma_defesa_id: editedBattle.estigma_defesa.id,
                        estigma_ataque_nivel: editedBattle.estigma_ataque.nivel,
                        estigma_defesa_nivel: editedBattle.estigma_defesa.nivel,
                        vencedor: editedBattle.resultado.vencedor,
                        estrelas_vencedor: editedBattle.resultado.estrelas_vencedor,
                        is_my_attack_team: editedBattle.is_my_attack_team,
                        is_my_defense_team: editedBattle.is_my_defense_team,
                        poderes_estimados_ataque: editedBattle.poderes_estimados.ataque,
                        poderes_estimados_defesa: editedBattle.poderes_estimados.defesa
                    }])
                    .select();
                    
                if (insertError) {
                    console.error('❌ Erro ao inserir na nuvem:', insertError);
                    throw insertError;
                }
                
                console.log('✅ Inserida nova versão na nuvem:', newBattle);
                
                // Deletar cavaleiros antigos
                const { error: deleteKnightsError } = await window.databaseSync.supabaseClient
                    .from('battle_knights')
                    .delete()
                    .eq('battle_id', id);
                    
                if (deleteKnightsError) {
                    console.warn('⚠️ Erro ao deletar cavaleiros antigos:', deleteKnightsError);
                }
                
                // Inserir cavaleiros atualizados
                const knightsToInsert = [];
                
                // Cavaleiros do ataque
                if (editedBattle.ataque && Array.isArray(editedBattle.ataque)) {
                    editedBattle.ataque.forEach(knight => {
                        knightsToInsert.push({
                            battle_id: id,
                            team_type: 'attack',
                            position: knight.posicao,
                            knight_name: knight.nome,
                            is_my_knight: knight.isMyKnight,
                            stars: knight.estrelas,
                            armor: knight.armadura,
                            constellation: knight.constelacao,
                            arayas: knight.arayas
                        });
                    });
                }
                
                // Cavaleiros da defesa
                if (editedBattle.defesa && Array.isArray(editedBattle.defesa)) {
                    editedBattle.defesa.forEach(knight => {
                        knightsToInsert.push({
                            battle_id: id,
                            team_type: 'defense',
                            position: knight.posicao,
                            knight_name: knight.nome,
                            is_my_knight: knight.isMyKnight,
                            stars: knight.estrelas,
                            armor: knight.armadura,
                            constellation: knight.constelacao,
                            arayas: knight.arayas
                        });
                    });
                }
                
                if (knightsToInsert.length > 0) {
                    const { error: knightsError } = await window.databaseSync.supabaseClient
                        .from('battle_knights')
                        .insert(knightsToInsert);
                        
                    if (knightsError) {
                        console.error('❌ Erro ao inserir cavaleiros:', knightsError);
                    } else {
                        console.log(`✅ ${knightsToInsert.length} cavaleiros inseridos na nuvem`);
                    }
                }
                
                cloudUpdated = true;
                
            } catch (cloudError) {
                console.error('❌ Erro na nuvem, salvando apenas localmente:', cloudError);
                // Marcar para sincronizar depois
                window.databaseSync.addToPendingSync('battle', editedBattle);
            }
        }
        
        // 3. FECHAR MODAL E ATUALIZAR
        closeModal();
        
        // 4. RECARREGAR A LISTA
        if (typeof loadSavedBattles === 'function') {
            loadSavedBattles();
        }
        
        // 5. MOSTRAR NOTIFICAÇÃO
        if (cloudUpdated) {
            showNotification(`✅ Batalha #${id} atualizada localmente e na nuvem!`, 'success');
        } else {
            showNotification(`✅ Batalha #${id} atualizada localmente!`, 'warning');
        }
        
    } catch (error) {
        console.error('❌ Erro ao salvar edição:', error);
        showNotification(`❌ Erro ao salvar edição: ${error.message}`, 'error');
    }
}

// Coletar dados dos cavaleiros editados
function collectEditedKnightsData(team) {
    const knights = [];
    
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`.knight-select-edit[data-team="${team}"][data-position="${i}"]`);
        if (!select) continue;
        
        const knightId = select.value ? parseInt(select.value) : null;
        
        if (knightId) {
            const selectedOption = select.options[select.selectedIndex];
            const isMyKnight = selectedOption.dataset.isMyKnight === 'true';
            
            let knightName = 'Desconhecido';
            let baseKnightId = knightId;
            
            if (isMyKnight) {
                // É um dos meus cavaleiros
                const myKnight = window.myKnights?.find(k => k.id === knightId);
                if (myKnight) {
                    knightName = myKnight.name;
                    baseKnightId = myKnight.baseKnightId || knightId;
                }
            } else {
                // É um cavaleiro normal
                const knight = KNIGHTS.find(k => k.id === knightId);
                if (knight) {
                    knightName = knight.name;
                }
            }
            
            // Obter atributos
            const starsInput = document.querySelector(`.knight-stars-edit[data-team="${team}"][data-position="${i}"]`);
            const armorSelect = document.querySelector(`.knight-armor-edit[data-team="${team}"][data-position="${i}"]`);
            const constellationSelect = document.querySelector(`.knight-constellation-edit[data-team="${team}"][data-position="${i}"]`);
            const arayasSelect = document.querySelector(`.knight-arayas-edit[data-team="${team}"][data-position="${i}"]`);
            
            knights.push({
                id: baseKnightId,
                myKnightId: isMyKnight ? knightId : null,
                nome: knightName,
                posicao: i,
                isMyKnight: isMyKnight,
                estrelas: starsInput ? parseInt(starsInput.value) || 0 : 0,
                armadura: armorSelect ? parseInt(armorSelect.value) || 0 : 0,
                constelacao: constellationSelect ? parseInt(constellationSelect.value) || 0 : 0,
                arayas: arayasSelect ? parseInt(arayasSelect.value) || 0 : 0
            });
        }
    }
    
    console.log(`⚔️ Cavaleiros ${team} coletados:`, knights);
    return knights;
}

// Criar formulário de edição
function createEditForm(battle) {
    const winner = battle.resultado.vencedor === 'attack' ? 'ATAQUE' : 'DEFESA';
    const winnerClass = battle.resultado.vencedor === 'attack' ? 'attack' : 'defense';
    const stars = '⭐'.repeat(battle.resultado.estrelas_vencedor);
    
    // Criar opções de estigma
    const stigmaOptions = STIGMA_TYPES.map(stigma => 
        `<option value="${stigma.id}" ${battle.estigma_ataque && battle.estigma_ataque.id === stigma.id ? 'selected' : ''}>${stigma.name}</option>`
    ).join('');
    
    const stigmaDefenseOptions = STIGMA_TYPES.map(stigma => 
        `<option value="${stigma.id}" ${battle.estigma_defesa && battle.estigma_defesa.id === stigma.id ? 'selected' : ''}>${stigma.name}</option>`
    ).join('');
    
    // Criar cavaleiros para edição
    const attackKnightsHTML = [];
    for (let i = 1; i <= 5; i++) {
        const knight = battle.ataque.find(k => k.posicao === i);
        attackKnightsHTML.push(createKnightEditRow('attack', i, knight));
    }
    
    const defenseKnightsHTML = [];
    for (let i = 1; i <= 5; i++) {
        const knight = battle.defesa.find(k => k.posicao === i);
        defenseKnightsHTML.push(createKnightEditRow('defense', i, knight));
    }
    
    return `
        <div class="battle-details-edit">
            <div class="battle-header">
                <h2>Editando Batalha #${battle.id}</h2>
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <button onclick="saveEditedBattle(${battle.id})" style="background: #27ae60; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 0.9rem; display: flex; align-items: center; gap: 5px;">
                        <i class="fas fa-save"></i> Salvar Alterações
                    </button>
                    <button onclick="closeModal()" style="background: #95a5a6; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 0.9rem; display: flex; align-items: center; gap: 5px;">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            </div>
            
            <div class="battle-teams">
                <!-- Time de Ataque -->
                <div class="team-section attack-team">
                    <div class="team-title">
                        <i class="fas fa-crosshairs"></i>
                        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                            <input type="text" id="editAttackTeamName" value="${battle.nome_time_ataque || ''}" 
                                style="padding: 5px 10px; border: 2px solid #ddd; border-radius: 4px; font-size: 1rem; flex: 1; min-width: 200px;"
                                placeholder="Nome do Time de Ataque">
                            <label style="display: flex; align-items: center; gap: 5px; font-size: 0.9rem;">
                                <input type="checkbox" id="editAttackIsMyTeam" ${battle.is_my_attack_team ? 'checked' : ''}>
                                Meu Time
                            </label>
                        </div>
                    </div>
                    
                    <div class="team-stats" style="grid-template-columns: repeat(4, 1fr);">
                        <div class="stat-item-detail">
                            <div class="stat-label-detail">Poder</div>
                            <div style="display: flex; align-items: center; gap: 5px;">
                                <input type="number" id="editAttackPower" value="${battle.poder_ataque || 0}" 
                                    style="flex: 1; padding: 5px; border: 1px solid #ddd; border-radius: 3px; text-align: center; font-size: 1rem;">
                                <label style="display: flex; align-items: center; gap: 3px; font-size: 0.8rem; white-space: nowrap;">
                                    <input type="checkbox" id="editAttackPowerEstimated" ${battle.poderes_estimados && battle.poderes_estimados.ataque ? 'checked' : ''}>
                                </label>
                            </div>
                        </div>
                        <div class="stat-item-detail">
                            <div class="stat-label-detail">Ressonância</div>
                            <input type="number" id="editAttackResonance" value="${battle.ressonancia_ataque || 0}" 
                                style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 3px; text-align: center; font-size: 1rem;">
                        </div>
                        <div class="stat-item-detail">
                            <div class="stat-label-detail">Estigma</div>
                            <select id="editAttackStigma" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 3px; font-size: 0.9rem;">
                                ${stigmaOptions}
                            </select>
                        </div>
                        <div class="stat-item-detail">
                            <div class="stat-label-detail">Nível Estigma</div>
                            <input type="number" id="editAttackStigmaLevel" value="${battle.estigma_ataque ? battle.estigma_ataque.nivel : 30}" min="0" max="30"
                                style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 3px; text-align: center; font-size: 1rem;">
                        </div>
                    </div>
                    
                    <h4 style="margin: 15px 0 10px 0; color: #2c3e50;">Cavaleiros do Ataque</h4>
                    <div class="knights-list">
                        ${attackKnightsHTML.join('')}
                    </div>
                </div>
                
                <!-- Time de Defesa -->
                <div class="team-section defense-team">
                    <div class="team-title">
                        <i class="fas fa-shield-alt"></i>
                        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                            <input type="text" id="editDefenseTeamName" value="${battle.nome_time_defesa || ''}" 
                                style="padding: 5px 10px; border: 2px solid #ddd; border-radius: 4px; font-size: 1rem; flex: 1; min-width: 200px;"
                                placeholder="Nome do Time de Defesa">
                            <label style="display: flex; align-items: center; gap: 5px; font-size: 0.9rem;">
                                <input type="checkbox" id="editDefenseIsMyTeam" ${battle.is_my_defense_team ? 'checked' : ''}>
                                Meu Time
                            </label>
                        </div>
                    </div>
                    
                    <div class="team-stats" style="grid-template-columns: repeat(4, 1fr);">
                        <div class="stat-item-detail">
                            <div class="stat-label-detail">Poder</div>
                            <div style="display: flex; align-items: center; gap: 5px;">
                                <input type="number" id="editDefensePower" value="${battle.poder_defesa || 0}" 
                                    style="flex: 1; padding: 5px; border: 1px solid #ddd; border-radius: 3px; text-align: center; font-size: 1rem;">
                                <label style="display: flex; align-items: center; gap: 3px; font-size: 0.8rem; white-space: nowrap;">
                                    <input type="checkbox" id="editDefensePowerEstimated" ${battle.poderes_estimados && battle.poderes_estimados.defesa ? 'checked' : ''}>
                                </label>
                            </div>
                        </div>
                        <div class="stat-item-detail">
                            <div class="stat-label-detail">Ressonância</div>
                            <input type="number" id="editDefenseResonance" value="${battle.ressonancia_defesa || 0}" 
                                style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 3px; text-align: center; font-size: 1rem;">
                        </div>
                        <div class="stat-item-detail">
                            <div class="stat-label-detail">Estigma</div>
                            <select id="editDefenseStigma" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 3px; font-size: 0.9rem;">
                                ${stigmaDefenseOptions}
                            </select>
                        </div>
                        <div class="stat-item-detail">
                            <div class="stat-label-detail">Nível Estigma</div>
                            <input type="number" id="editDefenseStigmaLevel" value="${battle.estigma_defesa ? battle.estigma_defesa.nivel : 30}" min="0" max="30"
                                style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 3px; text-align: center; font-size: 1rem;">
                        </div>
                    </div>
                    
                    <h4 style="margin: 15px 0 10px 0; color: #2c3e50;">Cavaleiros da Defesa</h4>
                    <div class="knights-list">
                        ${defenseKnightsHTML.join('')}
                    </div>
                </div>
            </div>
            
            <!-- Resultado -->
            <div class="result-section" style="margin-top: 20px;">
                <div class="result-title">
                    <i class="fas fa-trophy"></i>
                    <span>Resultado da Batalha</span>
                </div>
                
                <div style="display: flex; gap: 20px; justify-content: center; margin: 15px 0; flex-wrap: wrap;">
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-weight: bold; color: #2c3e50;">Vencedor</label>
                        <div style="display: flex; gap: 10px;">
                            <label style="display: flex; align-items: center; gap: 5px;">
                                <input type="radio" name="editWinner" value="attack" ${battle.resultado.vencedor === 'attack' ? 'checked' : ''}>
                                <span style="color: #e74c3c;">Ataque</span>
                            </label>
                            <label style="display: flex; align-items: center; gap: 5px;">
                                <input type="radio" name="editWinner" value="defense" ${battle.resultado.vencedor === 'defense' ? 'checked' : ''}>
                                <span style="color: #2ecc71;">Defesa</span>
                            </label>
                        </div>
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-weight: bold; color: #2c3e50;">Estrelas</label>
                        <div style="display: flex; gap: 10px;">
                            ${[1, 2, 3].map(star => `
                                <label style="display: flex; align-items: center; gap: 5px;">
                                    <input type="radio" name="editStars" value="${star}" ${battle.resultado.estrelas_vencedor === star ? 'checked' : ''}>
                                    <span>${'⭐'.repeat(star)}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 25px; padding-top: 15px; border-top: 1px solid #eee;">
                <button onclick="saveEditedBattle(${battle.id})" style="background: #27ae60; color: white; border: none; padding: 10px 25px; border-radius: 5px; cursor: pointer; font-size: 1rem; font-weight: bold; display: inline-flex; align-items: center; gap: 8px; margin-right: 10px;">
                    <i class="fas fa-save"></i> Salvar Alterações
                </button>
                <button onclick="closeModal()" style="background: #95a5a6; color: white; border: none; padding: 10px 25px; border-radius: 5px; cursor: pointer; font-size: 1rem; font-weight: bold; display: inline-flex; align-items: center; gap: 8px;">
                    <i class="fas fa-times"></i> Cancelar
                </button>
            </div>
        </div>
    `;
}

// Criar linha de edição para cavaleiro
function createKnightEditRow(team, position, knight) {
    const isMyTeam = team === 'attack' ? 
        (knight ? knight.isMyKnight : false) : 
        (knight ? knight.isMyKnight : false);
    
    // Opções de cavaleiros base
    const knightOptions = KNIGHTS.map(k => 
        `<option value="${k.id}">${k.name}</option>`
    ).join('');
    
    // Opções de meus cavaleiros
    const myKnightOptions = myKnights.map(k => 
        `<option value="${k.id}">${k.name}</option>`
    ).join('');
    
    const defaultKnightOptions = '<option value="">Selecione um cavaleiro</option>';
    
    // Determinar o valor selecionado inicial
    let selectedValue = '';
    if (knight) {
        if (knight.isMyKnight) {
            // Procurar nos meus cavaleiros pelo nome
            const myKnight = myKnights.find(k => k.name === knight.nome);
            selectedValue = myKnight ? myKnight.id : '';
        } else {
            // Procurar nos cavaleiros normais pelo nome
            const normalKnight = KNIGHTS.find(k => k.name === knight.nome);
            selectedValue = normalKnight ? normalKnight.id : '';
        }
    }
    
    return `
        <div class="knight-item-edit" data-team="${team}" data-position="${position}">
            <div style="display: flex; align-items: center; gap: 10px; padding: 10px; background: white; border-radius: 6px; margin-bottom: 8px; border: 1px solid #eee;">
                <div class="knight-position">${position}</div>
                <div style="flex: 1;">
                    <div style="margin-bottom: 8px;">
                        <select class="knight-select-edit" data-team="${team}" data-position="${position}" 
                            style="width: 100%; padding: 6px 10px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                            ${defaultKnightOptions}
                            ${isMyTeam ? myKnightOptions : knightOptions}
                        </select>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
                        <div>
                            <label style="font-size: 0.7rem; color: #7f8c8d; display: block; margin-bottom: 2px;">Estrelas</label>
                            <input type="number" class="knight-stars-edit" data-team="${team}" data-position="${position}" 
                                value="${knight ? knight.estrelas : 16}" min="5" max="16"
                                style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 3px; font-size: 0.85rem;">
                        </div>
                        <div>
                            <label style="font-size: 0.7rem; color: #7f8c8d; display: block; margin-bottom: 2px;">Armadura</label>
                            <select class="knight-armor-edit" data-team="${team}" data-position="${position}" 
                                style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 3px; font-size: 0.85rem;">
                                ${[0, 10, 20, 30, 40].map(value => 
                                    `<option value="${value}" ${knight && knight.armadura === value ? 'selected' : ''}>${value}</option>`
                                ).join('')}
                            </select>
                        </div>
                        <div>
                            <label style="font-size: 0.7rem; color: #7f8c8d; display: block; margin-bottom: 2px;">Constelação</label>
                            <select class="knight-constellation-edit" data-team="${team}" data-position="${position}" 
                                style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 3px; font-size: 0.85rem;">
                                ${[0, 3, 9, 10].map(value => 
                                    `<option value="${value}" ${knight && knight.constelacao === value ? 'selected' : ''}>${value}</option>`
                                ).join('')}
                            </select>
                        </div>
                        <div>
                            <label style="font-size: 0.7rem; color: #7f8c8d; display: block; margin-bottom: 2px;">Arayas</label>
                            <select class="knight-arayas-edit" data-team="${team}" data-position="${position}" 
                                style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 3px; font-size: 0.85rem;">
                                ${[0, 5, 10, 15, 20, 25, 30].map(value => 
                                    `<option value="${value}" ${knight && knight.arayas === value ? 'selected' : ''}>${value}</option>`
                                ).join('')}
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Funções auxiliares para batalhas
async function deleteBattle(id) {
    if (!confirm(`Tem certeza que deseja deletar a batalha #${id}?`)) {
        return;
    }
    
    // Usar o sistema de sincronização automática
    if (window.databaseSync && typeof window.databaseSync.deleteBattle === 'function') {
        await window.databaseSync.deleteBattle(id);
        
        // Atualizar a lista de batalhas completamente
        if (typeof loadSavedBattles === 'function') {
            loadSavedBattles();
        }
    } else {
        // Fallback: deletar apenas localmente
        battlesDB = battlesDB.filter(battle => battle.id !== id);
        localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
        loadSavedBattles();
        showFallbackNotification('Batalha deletada localmente!', 'success');
    }
}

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
            total_batalhas: battlesDB.length,
            // Adicionar metadados da nuvem
            metadados_nuvem: {
                user_id: window.databaseSync ? window.databaseSync.userId : null,
                ultima_sincronizacao: localStorage.getItem('lastCloudLoad') || null,
                pendentes_sincronizacao: window.databaseSync ? window.databaseSync.getPendingSync().length : 0
            },
            versao_sistema: '3.1-cloud'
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
                        loadMyKnightsSelect();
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

async function clearAllBattles() {
    if (!confirm('ATENÇÃO: Esta ação irá deletar TODAS as batalhas registradas. Tem certeza?')) {
        return;
    }
    
    try {
        // Limpar da nuvem se estiver conectado
        if (window.databaseSync && window.databaseSync.isOnline && window.databaseSync.supabaseClient) {
            showNotification('🔄 Limpando dados da nuvem...', 'info');
            
            // Primeiro, deletar todas as batalhas da nuvem
            const { error } = await window.databaseSync.supabaseClient
                .from('battles')
                .delete()
                .eq('user_id', window.databaseSync.userId);
            
            if (error) throw error;
        }
        
        // Limpar localmente
        battlesDB = [];
        localStorage.removeItem('saintSeiyaBattles');
        
        // Limpar pendências
        localStorage.removeItem('pendingSync');
        if (window.databaseSync) {
            window.databaseSync.pendingSync = [];
        }
        
        loadSavedBattles();
        showNotification('Todas as batalhas foram deletadas!', 'success');
        
    } catch (error) {
        console.error('Erro ao limpar batalhas:', error);
        showNotification('Erro ao limpar da nuvem. Apenas dados locais foram limpos.', 'warning');
        
        // Fallback: limpar apenas localmente
        battlesDB = [];
        localStorage.removeItem('saintSeiyaBattles');
        loadSavedBattles();
    }
}

function createSampleBattle() {
    const sampleBattle = {
        id: battlesDB.length + 1,
        data: new Date().toLocaleString('pt-BR'),
        nome_time_ataque: "Meu Time de Ataque",
        nome_time_defesa: "Time Inimigo",
        ataque: [
            {
                id: 1,
                nome: "Ikki DV",
                posicao: 1,
                isMyKnight: true,
                estrelas: 16,
                armadura: 30,
                constelacao: 9,
                arayas: 0
            },
            {
                id: 4,
                nome: "Shun DV",
                posicao: 2,
                isMyKnight: true,
                estrelas: 16,
                armadura: 30,
                constelacao: 9,
                arayas: 5
            }
        ],
        defesa: [
            {
                id: 6,
                nome: "Mu",
                posicao: 1,
                isMyKnight: false,
                estrelas: 16,
                armadura: 30,
                constelacao: 10,
                arayas: 10
            },
            {
                id: 7,
                nome: "Hypnos",
                posicao: 2,
                isMyKnight: false,
                estrelas: 16,
                armadura: 40,
                constelacao: 10,
                arayas: 15
            }
        ],
        poder_ataque: 2500000,
        poder_defesa: 2300000,
        ressonancia_ataque: 450,
        ressonancia_defesa: 380,
        estigma_ataque: {
            id: 1,
            nome: "Poder de Deslizamento",
            nivel: 30
        },
        estigma_defesa: {
            id: 3,
            nome: "Espada da Vitória",
            nivel: 25
        },
        resultado: {
            vencedor: "attack",
            estrelas_vencedor: 2,
            estrelas_perdedor: 0
        },
        is_my_attack_team: true,
        is_my_defense_team: false
    };
    
    battlesDB.push(sampleBattle);
    localStorage.setItem('saintSeiyaBattles', JSON.stringify(sampleBattle));
    loadSavedBattles();
    showNotification('Batalha de exemplo criada com sucesso!', 'success');
}

// Ver batalhas
function viewBattles() {
    const panel = document.getElementById('battlesPanel');
    const list = document.getElementById('battlesList');
    const statsPanel = document.getElementById('statisticsPanel');
    
    // Ocultar painel de estatísticas se estiver visível
    if (statsPanel.style.display !== 'none') {
        statsPanel.style.display = 'none';
    }

    if (panel.style.display === 'none') {
        panel.style.display = 'block';
        // FORÇAR RECARREGAMENTO DA LISTA
        loadSavedBattles();
    } else {
        panel.style.display = 'none';
    }
}

async function resolveConflicts() {
    if (!window.databaseSync || !window.databaseSync.supabaseClient) {
        showNotification('Sistema de nuvem não disponível', 'error');
        return;
    }
    
    try {
        // Buscar todas as batalhas da nuvem
        const { data: cloudBattles, error } = await window.databaseSync.supabaseClient
            .from('battles')
            .select('*')
            .eq('user_id', window.databaseSync.userId);
        
        if (error) throw error;
        
        const conflicts = [];
        
        // Verificar conflitos
        cloudBattles.forEach(cloudBattle => {
            const localBattle = battlesDB.find(b => b.id === cloudBattle.id);
            
            if (localBattle) {
                // Verificar se são diferentes
                const cloudDate = new Date(cloudBattle.data || cloudBattle.created_at);
                const localDate = new Date(localBattle.data);
                
                if (cloudDate.getTime() !== localDate.getTime()) {
                    conflicts.push({
                        id: cloudBattle.id,
                        cloud: cloudBattle,
                        local: localBattle
                    });
                }
            }
        });
        
        if (conflicts.length === 0) {
            showNotification('✅ Nenhum conflito encontrado!', 'success');
            return;
        }
        
        // Mostrar interface para resolver conflitos
        showConflictResolution(conflicts);
        
    } catch (error) {
        console.error('Erro ao verificar conflitos:', error);
        showNotification('Erro ao verificar conflitos', 'error');
    }
}

function showConflictResolution(conflicts) {
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal" style="max-width: 800px; max-height: 80vh; overflow-y: auto;">
                <h3><i class="fas fa-exclamation-triangle"></i> Resolver Conflitos</h3>
                <p style="color: #7f8c8d; margin-bottom: 15px;">
                    Encontrados ${conflicts.length} conflito(s) entre dados locais e da nuvem.
                </p>
                
                <div id="conflictsList" style="margin-bottom: 20px;">
                    ${conflicts.map((conflict, index) => `
                        <div class="conflict-item" style="border: 1px solid #ddd; border-radius: 8px; padding: 15px; margin-bottom: 10px; background: #f9f9f9;">
                            <h4 style="margin-top: 0; color: #e74c3c;">Conflito #${index + 1} - Batalha ID: ${conflict.id}</h4>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                <div>
                                    <h5 style="color: #3498db;">Versão Local</h5>
                                    <p><strong>Data:</strong> ${conflict.local.data}</p>
                                    <p><strong>Times:</strong> ${conflict.local.nome_time_ataque} vs ${conflict.local.nome_time_defesa}</p>
                                </div>
                                <div>
                                    <h5 style="color: #2ecc71;">Versão Nuvem</h5>
                                    <p><strong>Data:</strong> ${new Date(conflict.cloud.data || conflict.cloud.created_at).toLocaleString('pt-BR')}</p>
                                    <p><strong>Times:</strong> ${conflict.cloud.nome_time_ataque} vs ${conflict.cloud.nome_time_defesa}</p>
                                </div>
                            </div>
                            <div style="margin-top: 10px; display: flex; gap: 10px;">
                                <button onclick="resolveConflict(${conflict.id}, 'local')" 
                                        style="background: #3498db; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 0.9rem;">
                                    <i class="fas fa-desktop"></i> Manter Local
                                </button>
                                <button onclick="resolveConflict(${conflict.id}, 'cloud')" 
                                        style="background: #2ecc71; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 0.9rem;">
                                    <i class="fas fa-cloud"></i> Usar Nuvem
                                </button>
                                <button onclick="resolveConflict(${conflict.id}, 'newest')" 
                                        style="background: #f39c12; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 0.9rem;">
                                    <i class="fas fa-clock"></i> Usar Mais Recente
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button onclick="resolveAllConflicts('local')" 
                            style="background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
                        <i class="fas fa-desktop"></i> Manter Todas Locais
                    </button>
                    <button onclick="resolveAllConflicts('cloud')" 
                            style="background: #2ecc71; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
                        <i class="fas fa-cloud"></i> Usar Todas da Nuvem
                    </button>
                    <button onclick="closeModal()" 
                            style="background: #95a5a6; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('.modal-overlay:last-child'));
}

async function resolveConflict(battleId, resolution) {
    // Implementar lógica de resolução de conflitos
    // Esta função precisa ser completada com sua lógica específica
    showNotification(`Conflito ${battleId} resolvido usando opção: ${resolution}`, 'info');
}

function showBattlesUpdatedNotification(count) {
    const notification = document.createElement('div');
    notification.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: #27ae60;
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s;
        ">
            <i class="fas fa-history" style="font-size: 1.2rem;"></i>
            <div>
                <strong>${count} batalhas carregadas</strong>
                <div style="font-size: 0.9rem; opacity: 0.9;">
                    Clique em "Ver Batalhas" para ver o histórico
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remover automaticamente após 3 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}