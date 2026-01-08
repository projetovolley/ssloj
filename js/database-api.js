// ============================================
// CONFIGURAÇÃO SUPABASE
// ============================================

const SUPABASE_URL = 'https://kxsnivjfregchxqsfjwv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4c25pdmpmcmVnY2h4cXNmand2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3MjYwNTEsImV4cCI6MjA4MzMwMjA1MX0.G8YwbAbBjgWvKx9KXc1nkqf_Naa-nWnU3xuK073sX6I';

// ============================================
// CLASSE DATABASESYNC - VERSÃO FINAL
// ============================================

class DatabaseSync {
    constructor() {
        this.userId = this.getUserId();
        this.isOnline = navigator.onLine;
        this.pendingSync = [];
        this.supabaseClient = null;
        this.init();
    }

    // ========== APENAS UMA FUNÇÃO init() ==========
    init() {
        // Inicializar Supabase
        this.supabaseClient = this.initSupabase();
        
        if (!this.supabaseClient) {
            console.error('❌ Falha ao inicializar Supabase');
            return;
        }
        
        console.log('✅ Supabase inicializado');
        
        // Detectar mudanças na conexão
        window.addEventListener('online', () => this.handleOnline());
        window.addEventListener('offline', () => this.handleOffline());
        
        // Carregar dados iniciais
        this.loadFromLocalStorage();
        
        // Sincronizar automaticamente ao iniciar
        this.autoSyncOnStart();
        
        // Verificar pendências
        this.checkPendingSync();

        // Carregar batalhas da nuvem (em background)
        setTimeout(() => {
            this.autoLoadOnStart();
        }, 3000);
        
        // Carregar cavaleiros da nuvem (em background)
        setTimeout(async () => {
            await this.loadKnightsOnStart();
        }, 2000);
    }

    initSupabase() {
        if (typeof window.supabase === 'undefined') {
            console.error('❌ Biblioteca Supabase não carregada');
            return null;
        }
        
        try {
            return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        } catch (error) {
            console.error('❌ Erro ao criar cliente Supabase:', error);
            return null;
        }
    }

    getUserId() {
        let userId = localStorage.getItem('saintSeiyaUserId');
        if (!userId) {
            userId = 'user_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('saintSeiyaUserId', userId);
        }
        return userId;
    }

    // ========== FUNÇÕES PRINCIPAIS ==========

    async saveBattle(battleData) {
        try {
            // Salvar localmente primeiro
            this.saveBattleToLocal(battleData);
            
            // ATUALIZAR A LISTA IMEDIATAMENTE
            if (typeof loadSavedBattles === 'function') {
                loadSavedBattles();
            }
            
            // Tentar salvar na nuvem
            if (this.isOnline && this.supabaseClient) {
                await this.saveBattleToCloud(battleData);
            } else {
                // Marcar para sincronizar depois
                this.addToPendingSync('battle', battleData);
                showNotification('📱 Batalha salva localmente (modo offline)', 'info');
            }
            
            return true;
        } catch (error) {
            console.error('Erro ao salvar batalha:', error);
            return false;
        }
    }

    async saveBattleToCloud(battleData) {
        if (!this.supabaseClient) throw new Error('Supabase não inicializado');
        
        // Inserir batalha principal
        const { data: battle, error } = await this.supabaseClient
            .from('battles')
            .insert([{
                user_id: this.userId,
                data: new Date().toISOString(),
                nome_time_ataque: battleData.nome_time_ataque,
                nome_time_defesa: battleData.nome_time_defesa,
                poder_ataque: battleData.poder_ataque,
                poder_defesa: battleData.poder_defesa,
                ressonancia_ataque: battleData.ressonancia_ataque,
                ressonancia_defesa: battleData.ressonancia_defesa,
                estigma_ataque_id: battleData.estigma_ataque?.id,
                estigma_defesa_id: battleData.estigma_defesa?.id,
                estigma_ataque_nivel: battleData.estigma_ataque?.nivel,
                estigma_defesa_nivel: battleData.estigma_defesa?.nivel,
                vencedor: battleData.resultado?.vencedor,
                estrelas_vencedor: battleData.resultado?.estrelas_vencedor,
                is_my_attack_team: battleData.is_my_attack_team,
                is_my_defense_team: battleData.is_my_defense_team,
                poderes_estimados_ataque: battleData.poderes_estimados?.ataque,
                poderes_estimados_defesa: battleData.poderes_estimados?.defesa
            }])
            .select();

        if (error) throw error;

        // Inserir cavaleiros
        const battleId = battle[0].id;
        const knightsToInsert = [];

        // Cavaleiros do ataque
        if (battleData.ataque && Array.isArray(battleData.ataque)) {
            battleData.ataque.forEach(knight => {
                knightsToInsert.push({
                    battle_id: battleId,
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
        if (battleData.defesa && Array.isArray(battleData.defesa)) {
            battleData.defesa.forEach(knight => {
                knightsToInsert.push({
                    battle_id: battleId,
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
            const { error: knightsError } = await this.supabaseClient
                .from('battle_knights')
                .insert(knightsToInsert);

            if (knightsError) throw knightsError;
        }

        return battleId;
    }

    saveBattleToLocal(battleData) {
        // Verificar se já existe batalha com este ID
        const existingIndex = battlesDB.findIndex(b => b.id === battleData.id);
        
        if (existingIndex >= 0) {
            // Atualizar batalha existente
            battlesDB[existingIndex] = battleData;
        } else {
            // Adicionar nova batalha
            battlesDB.push(battleData);
        }
        
        localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
        
        // Atualizar a lista imediatamente
        refreshBattlesList();
    }

    // ========== SINCRONIZAÇÃO AUTOMÁTICA ==========

    async autoSyncOnStart() {
        if (!this.isOnline || !this.supabaseClient) return;
        
        try {
            // Sincronizar pendências
            await this.syncPendingData();
            
            // Baixar batalhas da nuvem
            await this.downloadBattlesFromCloud();
            
            // NOVO: Sincronizar cavaleiros
            await this.syncMyKnights();
            
            console.log('✅ Sincronização automática concluída');
        } catch (error) {
            console.warn('⚠️ Sincronização automática falhou:', error);
        }
    }

    async downloadBattlesFromCloud() {
        if (!this.supabaseClient || !this.isOnline) return;
        
        try {
            // Baixar batalhas
            const { data: cloudBattles, error: battlesError } = await this.supabaseClient
                .from('battles')
                .select('*')
                .eq('user_id', this.userId)
                .order('created_at', { ascending: false });

            if (battlesError) throw battlesError;

            if (!cloudBattles || cloudBattles.length === 0) return;

            // Para cada batalha, baixar cavaleiros
            for (const battle of cloudBattles) {
                // Verificar se já existe localmente
                const exists = battlesDB.find(b => b.id === battle.id);
                if (exists) continue;
                
                const { data: knights } = await this.supabaseClient
                    .from('battle_knights')
                    .select('*')
                    .eq('battle_id', battle.id);

                // Reconstruir batalha
                const reconstructedBattle = this.reconstructBattle(battle, knights || []);
                
                // Adicionar localmente
                battlesDB.push(reconstructedBattle);
            }
            
            // Salvar localmente
            localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
            
            console.log(`✅ ${cloudBattles.length} batalhas carregadas da nuvem`);
            
        } catch (error) {
            console.error('Erro ao baixar batalhas:', error);
        }
    }

    async autoLoadOnStart() {
        if (!this.supabaseClient || !this.isOnline) return;
        
        // Verificar se já carregou hoje
        const lastLoad = localStorage.getItem('lastCloudLoad');
        const today = new Date().toDateString();
        
        if (lastLoad === today && battlesDB.length > 100) {
            console.log('✅ Já carregou da nuvem hoje');
            return;
        }
        
        try {
            console.log('🌅 Carregando da nuvem ao iniciar...');
            
            // Carregar apenas se tiver poucas batalhas locais
            if (battlesDB.length < 50) {
                await loadBattlesFromCloudFast();
                localStorage.setItem('lastCloudLoad', today);
            }
            
        } catch (error) {
            console.warn('⚠️ Carregamento automático falhou:', error);
        }
    }

    async syncAllData() {
        if (!this.isOnline) {
            showNotification('Sem conexão com a internet', 'warning');
            return;
        }

        showNotification('🔄 Sincronizando dados...', 'info');

        try {
            // Enviar dados pendentes
            await this.syncPendingData();
            
            // Baixar dados da nuvem
            await this.downloadBattlesFromCloud();
            
            showNotification('✅ Sincronização completa!', 'success');
        } catch (error) {
            console.error('Erro na sincronização:', error);
            showNotification('❌ Erro na sincronização', 'error');
        }
    }

    async syncPendingData() {
        const pending = this.getPendingSync();
        
        for (const item of pending) {
            try {
                if (item.type === 'battle') {
                    await this.saveBattleToCloud(item.data);
                }
                
                // Remover do pendente após sucesso
                this.removeFromPendingSync(item.id);
            } catch (error) {
                console.error(`Erro ao sincronizar item ${item.id}:`, error);
            }
        }
    }

// ========== FUNÇÕES AUXILIARES ==========

reconstructBattle(battleData, knightsData) {
    const ataque = knightsData
        .filter(k => k.team_type === 'attack')
        .map(k => ({
            id: k.knight_name,
            nome: k.knight_name,
            posicao: k.position,
            isMyKnight: k.is_my_knight,
            estrelas: k.stars,
            armadura: k.armor,
            constelacao: k.constellation,
            arayas: k.arayas
        }));

    const defesa = knightsData
        .filter(k => k.team_type === 'defense')
        .map(k => ({
            id: k.knight_name,
            nome: k.knight_name,
            posicao: k.position,
            isMyKnight: k.is_my_knight,
            estrelas: k.stars,
            armadura: k.armor,
            constelacao: k.constellation,
            arayas: k.arayas
        }));

    // ADICIONE ESTAS LINHAS - Buscar nome do estigma
    const stigmaAtaqueNome = getStigmaNameById(battleData.estigma_ataque_id);
    const stigmaDefesaNome = getStigmaNameById(battleData.estigma_defesa_id);

    return {
        id: battleData.id,
        data: new Date(battleData.data).toLocaleString('pt-BR'),
        nome_time_ataque: battleData.nome_time_ataque,
        nome_time_defesa: battleData.nome_time_defesa,
        ataque,
        defesa,
        poder_ataque: battleData.poder_ataque,
        poder_defesa: battleData.poder_defesa,
        ressonancia_ataque: battleData.ressonancia_ataque,
        ressonancia_defesa: battleData.ressonancia_defesa,
        estigma_ataque: {
            id: battleData.estigma_ataque_id,
            nome: stigmaAtaqueNome, // ADICIONADO
            nivel: battleData.estigma_ataque_nivel
        },
        estigma_defesa: {
            id: battleData.estigma_defesa_id,
            nome: stigmaDefesaNome, // ADICIONADO
            nivel: battleData.estigma_defesa_nivel
        },
        resultado: {
            vencedor: battleData.vencedor,
            estrelas_vencedor: battleData.estrelas_vencedor
        },
        is_my_attack_team: battleData.is_my_attack_team,
        is_my_defense_team: battleData.is_my_defense_team,
        poderes_estimados: {
            ataque: battleData.poderes_estimados_ataque,
            defesa: battleData.poderes_estimados_defesa
        }
    };
}

    addToPendingSync(type, data) {
        const pendingItem = {
            id: Date.now(),
            type,
            data,
            timestamp: new Date().toISOString()
        };

        this.pendingSync.push(pendingItem);
        localStorage.setItem('pendingSync', JSON.stringify(this.pendingSync));
    }

    getPendingSync() {
        const stored = localStorage.getItem('pendingSync');
        return stored ? JSON.parse(stored) : [];
    }

    removeFromPendingSync(itemId) {
        this.pendingSync = this.pendingSync.filter(item => item.id !== itemId);
        localStorage.setItem('pendingSync', JSON.stringify(this.pendingSync));
    }

    checkPendingSync() {
        const pending = this.getPendingSync();
        if (pending.length > 0 && this.isOnline) {
            this.syncPendingData();
        }
    }

    handleOnline() {
        this.isOnline = true;
        showNotification('🌐 Conexão restaurada. Sincronizando...', 'success');
        this.checkPendingSync();
    }

    handleOffline() {
        this.isOnline = false;
        showNotification('📴 Modo offline. Dados serão salvos localmente.', 'warning');
    }

    loadFromLocalStorage() {
        if (typeof loadBattlesDB === 'function') loadBattlesDB();
        if (typeof loadAllData === 'function') loadAllData();
    }

// ============================================
// GERENCIAMENTO DE CAVALEIROS
// ============================================

async saveKnightToCloud(knightData) {
    if (!this.supabaseClient) throw new Error('Supabase não inicializado');
    
    console.log('💾 Salvando cavaleiro na nuvem...');
    console.log('👤 User ID:', this.userId);
    console.log('📋 Dados:', knightData);
    
    try {
        // Verificar se já existe
        const { data: existing, error: checkError } = await this.supabaseClient
            .from('my_knights')
            .select('id')
            .eq('user_id', this.userId)
            .eq('base_knight_id', knightData.baseKnightId)
            .maybeSingle();
        
        if (checkError) {
            console.warn('⚠️ Erro ao verificar existência:', checkError);
        }
        
        console.log('🔍 Cavaleiro já existe?', existing ? '✅ Sim' : '❌ Não');
        
        const dataToInsert = {
            user_id: this.userId,
            name: knightData.name,
            base_knight_id: knightData.baseKnightId,
            stars: knightData.stars,
            armor: knightData.armor,
            constellation: knightData.constellation,
            arayas: knightData.arayas,
            created_at: new Date().toISOString()
        };
        
        let result;
        
        if (existing) {
            // Atualizar existente
            console.log('✏️ Atualizando cavaleiro existente...');
            result = await this.supabaseClient
                .from('my_knights')
                .update(dataToInsert)
                .eq('id', existing.id)
                .select();
        } else {
            // Inserir novo
            console.log('➕ Inserindo novo cavaleiro...');
            result = await this.supabaseClient
                .from('my_knights')
                .insert([dataToInsert])
                .select();
        }
        
        const { data, error } = result;
        
        if (error) {
            console.error('❌ ERRO DO SUPABASE:', error);
            console.error('❌ Código:', error.code);
            console.error('❌ Mensagem:', error.message);
            console.error('❌ Detalhes:', error.details);
            console.error('❌ Hint:', error.hint);
            
            // Tentar método alternativo se falhar
            if (error.code === '23505') { // Violação de unique constraint
                console.log('🔄 Tentando método alternativo (update)...');
                // Tenta fazer update
                const updateResult = await this.supabaseClient
                    .from('my_knights')
                    .update(dataToInsert)
                    .eq('user_id', this.userId)
                    .eq('base_knight_id', knightData.baseKnightId)
                    .select();
                
                if (updateResult.error) {
                    throw updateResult.error;
                }
                return updateResult.data[0];
            }
            
            throw error;
        }
        
        console.log('✅ Cavaleiro salvo com sucesso!');
        console.log('📦 Dados retornados:', data);
        
        if (data && data.length > 0) {
            console.log('🎉 ID na nuvem:', data[0].id);
            
            // Verificação imediata
            setTimeout(async () => {
                const verify = await this.supabaseClient
                    .from('my_knights')
                    .select('*')
                    .eq('user_id', this.userId);
                
                console.log('🔍 Verificação pós-salvamento:');
                console.log('   Total de cavaleiros:', verify.data?.length || 0);
                console.log('   Erro:', verify.error);
            }, 500);
        }
        
        return data ? data[0] : null;
        
    } catch (error) {
        console.error('💥 Erro fatal ao salvar cavaleiro:', error);
        
        // Adicionar aos pendentes
        this.addToPendingSync('knight', knightData);
        
        // Mostrar erro amigável
        showNotification(`❌ Erro ao salvar na nuvem: ${error.message}`, 'error');
        
        throw error;
    }
}



async deleteKnightFromCloud(baseKnightId) {
    if (!this.supabaseClient) throw new Error('Supabase não inicializado');
    
    console.log('🗑️ Excluindo cavaleiro da nuvem:', baseKnightId);
    
    try {
        const { error } = await this.supabaseClient
            .from('my_knights')  // ✅ Usando a tabela correta
            .delete()
            .eq('user_id', this.userId)
            .eq('base_knight_id', baseKnightId);

        if (error) {
            console.error('❌ Erro ao excluir cavaleiro:', error);
            throw error;
        }
        
        console.log('✅ Cavaleiro excluído da nuvem');
        return true;
    } catch (error) {
        console.error('❌ Erro ao excluir cavaleiro da nuvem:', error);
        throw error;
    }
}

async loadKnightsFromCloud() {
    if (!this.supabaseClient || !this.isOnline) return [];
    
    try {
        console.log('📥 Carregando cavaleiros da nuvem...');
        
        const { data, error } = await this.supabaseClient
            .from('my_knights')  // ✅ Usando a tabela correta
            .select('*')
            .eq('user_id', this.userId)
            .order('name', { ascending: true });

        if (error) {
            console.error('❌ Erro ao carregar cavaleiros:', error);
            throw error;
        }

        console.log(`✅ ${data?.length || 0} cavaleiros encontrados na nuvem`);
        
        // Converter para o formato local
        return (data || []).map(knight => ({
            id: this.generateLocalKnightId(knight.base_knight_id),
            name: knight.name,
            baseKnightId: knight.base_knight_id,
            baseKnightName: knight.name, // Usando o mesmo nome
            stars: knight.stars,
            armor: knight.armor,
            constellation: knight.constellation,
            arayas: knight.arayas,
            cloudId: knight.id,
            createdAt: knight.created_at
        }));
    } catch (error) {
        console.error('❌ Erro ao carregar cavaleiros da nuvem:', error);
        return [];
    }
}

async syncMyKnights() {
    if (!this.isOnline) {
        showNotification('Sem conexão com a internet', 'warning');
        return false;
    }

    try {
        showNotification('🔄 Sincronizando cavaleiros...', 'info');
        
        // 1. Carregar cavaleiros locais
        const localKnights = JSON.parse(localStorage.getItem('myKnights') || '[]');
        console.log(`📱 ${localKnights.length} cavaleiros locais`);
        
        // 2. Carregar cavaleiros da nuvem
        const cloudKnights = await this.loadKnightsFromCloud();
        console.log(`☁️ ${cloudKnights.length} cavaleiros na nuvem`);
        
        // 3. Enviar cavaleiros locais para a nuvem
        let savedCount = 0;
        for (const knight of localKnights) {
            try {
                await this.saveKnightToCloud(knight);
                savedCount++;
            } catch (error) {
                console.error(`⚠️ Erro ao sincronizar "${knight.name}":`, error.message);
            }
        }
        
        // 4. Fazer merge inteligente
        const mergedKnights = this.mergeKnights(localKnights, cloudKnights);
        console.log(`🔄 ${mergedKnights.length} cavaleiros após merge`);
        
        // 5. Salvar localmente
        localStorage.setItem('myKnights', JSON.stringify(mergedKnights));
        
        // 6. Atualizar interface
        window.myKnights = mergedKnights;
        if (typeof loadMyKnightsSelect === 'function') {
            loadMyKnightsSelect();
        }
        
        showNotification(`✅ ${savedCount} cavaleiros sincronizados! Total: ${mergedKnights.length}`, 'success');
        return true;
        
    } catch (error) {
        console.error('❌ Erro na sincronização de cavaleiros:', error);
        showNotification('❌ Erro na sincronização', 'error');
        return false;
    }
}

mergeKnights(localKnights, cloudKnights) {
    const merged = [];
    const usedIds = new Set();
    
    // Primeiro, adicionar todos da nuvem
    cloudKnights.forEach(knight => {
        merged.push(knight);
        usedIds.add(knight.baseKnightId);
    });
    
    // Adicionar locais que não estão na nuvem
    localKnights.forEach(knight => {
        if (!usedIds.has(knight.baseKnightId)) {
            merged.push(knight);
            usedIds.add(knight.baseKnightId);
        }
    });
    
    // Ordenar por nome
    return merged.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
}

generateLocalKnightId(baseKnightId) {
    // Gerar ID único baseado no baseKnightId
    return 1000 + baseKnightId;
}

async loadKnightsOnStart() {
    if (!this.isOnline || !this.supabaseClient) return;
    
    try {
        // Verificar se já carregou hoje
        const lastKnightLoad = localStorage.getItem('lastKnightCloudLoad');
        const today = new Date().toDateString();
        
        if (lastKnightLoad === today && window.myKnights?.length > 0) {
            console.log('✅ Cavaleiros já carregados hoje');
            return;
        }
        
        console.log('🌅 Carregando cavaleiros da nuvem...');
        const cloudKnights = await this.loadKnightsFromCloud();
        
        if (cloudKnights.length > 0) {
            const localKnights = JSON.parse(localStorage.getItem('myKnights') || '[]');
            const merged = this.mergeKnights(localKnights, cloudKnights);
            
            localStorage.setItem('myKnights', JSON.stringify(merged));
            window.myKnights = merged;
            
            if (typeof loadMyKnightsSelect === 'function') {
                loadMyKnightsSelect();
            }
            
            localStorage.setItem('lastKnightCloudLoad', today);
            console.log(`✅ ${merged.length} cavaleiros carregados da nuvem`);
        }
        
    } catch (error) {
        console.warn('⚠️ Falha ao carregar cavaleiros:', error);
    }
}


}

// ============================================
// INTEGRAÇÃO COM SISTEMA EXISTENTE
// ============================================

// Substituir a função saveBattle original
window.saveBattle = async function() {
    if (!selectedWinner) {
        showNotification('Por favor, selecione o vencedor da batalha!', 'error');
        return;
    }
    
    if (selectedStars === null) {
        showNotification('Por favor, selecione quantas estrelas o vencedor conseguiu!', 'error');
        return;
    }
    
    const battle = {
        id: Date.now(), // Usar timestamp para ID único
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
    
    // Usar o sistema de sincronização
    if (!window.databaseSync) {
        showNotification('❌ Sistema de banco não inicializado', 'error');
        return;
    }
    
    const success = await window.databaseSync.saveBattle(battle);
    
    if (success) {
        showNotification(`✅ Batalha registrada!`, 'success');
        
        // LIMPAR FORMULÁRIO APÓS SALVAR
        clearEstimatedPowerFields();
        resetStarsSelection();
        resetWinnerSelection();
        
        // Limpar nomes dos times
        document.getElementById('attackTeamName').value = '';
        document.getElementById('defenseTeamName').value = '';
        
        // A LISTA JÁ FOI ATUALIZADA PELA FUNÇÃO saveBattle DO DatabaseSync
    }
};

// Função para atualizar rapidamente a lista de batalhas
function refreshBattlesList() {
    const list = document.getElementById('battlesList');
    if (!list) return;
    
    // Verificar se o painel de batalhas está visível
    const panel = document.getElementById('battlesPanel');
    if (panel && panel.style.display === 'block') {
        // Se estiver visível, recarregar completamente
        loadSavedBattles();
    } else {
        // Se não estiver visível, apenas atualizar contagem
        const battlesCount = battlesDB.length;
        console.log(`📊 Batalhas atualizadas: ${battlesCount} no total`);
    }
}

// ============================================
// INICIALIZAÇÃO SIMPLIFICADA
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        try {
            // Inicializar o DatabaseSync
            window.databaseSync = new DatabaseSync();
            console.log('✅ Sistema de banco de dados inicializado');
            
           
        } catch (error) {
            console.error('❌ Erro ao inicializar sistema de banco:', error);
        }
    }, 1000);
});