// analysis.js - Modelo de análise para sugerir melhor composição Saint Seiya Battle Tracker

// ============================================
// NOVO SISTEMA DE ANÁLISE AVANÇADA
// ============================================

// Função principal para abrir o modal de análise avançada
function analyzeOpponentTeamAdvanced() {
    const modalHTML = `
        <div class="modal-overlay" id="analyzeModal">
            <div class="modal" style="max-width: 900px; max-height: 90vh; overflow-y: auto;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3 style="color: #2c3e50; margin: 0;">
                        <i class="fas fa-robot"></i> Análise Avançada - Recomendação de Comp
                    </h3>
                    <button onclick="closeModal()" style="background: none; border: none; font-size: 1.5rem; color: #7f8c8d; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <!-- Abas -->
                <div style="display: flex; gap: 5px; margin-bottom: 20px; border-bottom: 2px solid #eee; padding-bottom: 10px;">
                    <button class="tab-button active" data-tab="opponent" onclick="switchAnalysisTab('opponent')" 
                        style="flex: 1; padding: 10px; background: #e74c3c; color: white; border: none; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-skull-crossbones"></i> Time Inimigo
                    </button>
                    <button class="tab-button" data-tab="myKnights" onclick="switchAnalysisTab('myKnights')"
                        style="flex: 1; padding: 10px; background: #3498db; color: white; border: none; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-users"></i> Meus Cavaleiros
                    </button>
                    <button class="tab-button" data-tab="results" onclick="switchAnalysisTab('results')"
                        style="flex: 1; padding: 10px; background: #2ecc71; color: white; border: none; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-chart-line"></i> Resultados
                    </button>
                </div>
                
                <!-- Conteúdo das abas -->
                <div id="opponentTab" class="tab-content" style="display: block;">
                    ${getOpponentTabHTML()}
                </div>
                
                <div id="myKnightsTab" class="tab-content" style="display: none;">
                    ${getMyKnightsTabHTML()}
                </div>
                
                <div id="resultsTab" class="tab-content" style="display: none;">
                    <div id="analysisResultsAdvanced" style="text-align: center; padding: 40px;">
                        <i class="fas fa-search" style="font-size: 3rem; color: #bdc3c7; margin-bottom: 20px;"></i>
                        <h4 style="color: #7f8c8d;">Preencha os dados das outras abas para iniciar a análise</h4>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('#analyzeModal'));
    generateOpponentKnightFormsAdvanced();
    generateMyKnightSelection();
}

// Funções para gerar HTML das abas
function getOpponentTabHTML() {
    return `
        <div style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                <i class="fas fa-info-circle" style="color: #3498db;"></i>
                <strong style="color: #2c3e50;">Informe a composição EXATA do time adversário</strong>
            </div>
            <p style="color: #7f8c8d; font-size: 0.9rem; margin: 0;">
                Inclua posições, estrelas, armadura, constelação e arayas para cada cavaleiro.
            </p>
        </div>
        
        <!-- Formulário do Time Adversário -->
        <div id="opponentTeamFormAdvanced">
            <div class="team-name-header" style="background: linear-gradient(to right, #fff5f5, #ffeaea); border-left: 4px solid #e74c3c; margin-bottom: 20px;">
                <div class="team-name-label">
                    <i class="fas fa-skull-crossbones"></i> Time Inimigo:
                </div>
                <input type="text" id="opponentTeamNameAdvanced" class="team-name-input" 
                    placeholder="Nome do Time Inimigo" 
                    maxlength="50" style="border-color: #e74c3c;">
            </div>
            
            <!-- Dados Gerais -->
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px;">
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #2c3e50; font-size: 0.9rem;">
                        Ressonância
                    </label>
                    <input type="number" id="opponentResonanceAdvanced" min="0" max="900" value="350" 
                        style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px; font-size: 1rem;">
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #2c3e50; font-size: 0.9rem;">
                        Poder Total
                    </label>
                    <input type="number" id="opponentPowerAdvanced" min="0" value="10000000" 
                        style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px; font-size: 1rem;">
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #2c3e50; font-size: 0.9rem;">
                        Estigma
                    </label>
                    <select id="opponentStigmaAdvanced" style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px; font-size: 1rem;">
                        <option value="1">Poder de Deslizamento</option>
                        <option value="2">Velocidade Relâmpago</option>
                        <option value="3" selected>Espada da Vitória</option>
                        <option value="4">Sabedoria da Deusa</option>
                        <option value="5">Égide de Asclépio</option>
                        <option value="6">Roubo do Fogo Sagrado</option>
                        <option value="7">Punição por Ganância</option>
                        <option value="8">Presente do Patrono</option>
                        <option value="9">Maldição da Caixa Mágica</option>
                        <option value="10">Controle do Destino</option>
                    </select>
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #2c3e50; font-size: 0.9rem;">
                        Nível Estigma
                    </label>
                    <input type="number" id="opponentStigmaLevelAdvanced" min="0" max="30" value="30" 
                        style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px; font-size: 1rem;">
                </div>
            </div>
            
            <!-- Cavaleiros do Time Inimigo -->
            <h4 style="color: #2c3e50; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #eee;">
                <i class="fas fa-users"></i> Cavaleiros do Time Inimigo (Posições 1-5)
            </h4>
            
            <div id="opponentKnightsContainerAdvanced">
                <!-- Os cavaleiros serão gerados aqui -->
            </div>
            
            <!-- Botões de Ação -->
            <div style="display: flex; gap: 10px; margin-top: 30px; justify-content: space-between;">
                <button onclick="switchAnalysisTab('myKnights')" 
                    style="background: #3498db; color: white; border: none; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-arrow-right"></i> Próximo: Meus Cavaleiros
                </button>
            </div>
        </div>
    `;
}

// Atualize a função getMyKnightsTabHTML() desta forma:
function getMyKnightsTabHTML() {
    // Verificar status do modelo
    const hasModel = powerEstimationModel && powerEstimationModel.weights;
    const modelInfo = hasModel ? `
        <div style="background: #d4edda; border: 1px solid #c3e6cb; border-radius: 8px; padding: 15px; margin-bottom: 20px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                <i class="fas fa-check-circle" style="color: #27ae60; font-size: 1.2rem;"></i>
                <div style="font-weight: bold; color: #155724;">Modelo de Poder Treinado</div>
            </div>
            <p style="color: #155724; font-size: 0.9rem; margin: 0;">
                Baseado em ${powerEstimationModel.trainingSamples} times<br>
                Precisão: ${(powerEstimationModel.rSquared * 100).toFixed(1)}%
            </p>
        </div>
    ` : `
        <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin-bottom: 20px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                <i class="fas fa-exclamation-triangle" style="color: #f39c12; font-size: 1.2rem;"></i>
                <div style="font-weight: bold; color: #856404;">Modelo de Poder Não Treinado</div>
            </div>
            <p style="color: #856404; font-size: 0.9rem; margin: 0 0 10px 0;">
                Para estimativas precisas de poder, treine o modelo primeiro.
            </p>
            <button onclick="trainModelFromAnalysis()" 
                style="background: linear-gradient(to right, #e67e22, #f39c12); color: white; border: none; padding: 10px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 8px; margin: 0 auto;">
                <i class="fas fa-brain"></i> Treinar Modelo Agora
            </button>
        </div>
    `;
    
    return `
        <div style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                <i class="fas fa-info-circle" style="color: #3498db;"></i>
                <strong style="color: #2c3e50;">Selecione de 5 a 8 cavaleiros que você possui</strong>
            </div>
            <p style="color: #7f8c8d; font-size: 0.9rem; margin: 0;">
                Preencha os atributos (estrelas, armadura, constelação e arayas) para cada cavaleiro.
            </p>
        </div>
        
        <!-- Status do Modelo -->
        ${modelInfo}
        
        <!-- Meus Dados -->
        <div style="background: #e8f4fc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <h4 style="color: #2c3e50; margin-bottom: 15px;">
                <i class="fas fa-user-cog"></i> Meus Dados
            </h4>
            
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #2c3e50; font-size: 0.9rem;">
                        Minha Ressonância
                    </label>
                    <input type="number" id="myResonance" min="0" max="900" value="338" 
                        style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px; font-size: 1rem;">
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #2c3e50; font-size: 0.9rem;">
                        Estigma Médio Classe 1
                    </label>
                    <input type="number" id="myStigmaClass1" min="0" max="30" value="27" 
                        style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px; font-size: 1rem;">
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #2c3e50; font-size: 0.9rem;">
                        Estigma Médio Classe 2
                    </label>
                    <input type="number" id="myStigmaClass2" min="0" max="30" value="6" 
                        style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px; font-size: 1rem;">
                </div>
            </div>
        </div>
        
        <!-- Meus Cavaleiros -->
        <h4 style="color: #2c3e50; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #eee;">
            <i class="fas fa-user-friends"></i> Meus Cavaleiros (5 obrigatórios, 8 opcionais)
        </h4>
        
        <div id="myKnightsContainer" style="margin-bottom: 20px;">
            <!-- Os formulários dos cavaleiros serão gerados aqui -->
        </div>
        
        <!-- Contador -->
        <div id="selectedCount" style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 6px; margin-bottom: 20px;">
            <span style="color: #2c3e50; font-weight: bold;">0</span> cavaleiros selecionados (mínimo: 5, máximo: 8)
        </div>
        
        <!-- Botões de Ação -->
        <div style="display: flex; gap: 10px; margin-top: 30px; justify-content: space-between;">
            <button onclick="switchAnalysisTab('opponent')" 
                style="background: #95a5a6; color: white; border: none; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-arrow-left"></i> Voltar
            </button>
            <button onclick="startAdvancedAnalysis()" 
                style="background: linear-gradient(to right, #27ae60, #2ecc71); color: white; border: none; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-calculator"></i> Iniciar Análise
            </button>
        </div>
    `;
}

function calculateFormationScore(formation) {
    if (!formation || !formation.stats) {
        console.log('⚠️  Formação inválida para cálculo de score');
        return 0;
    }
    
    const stats = formation.stats;
    
    // Valores padrão para evitar NaN
    const winRate = stats.winRate || 0;
    const battleCount = formation.battles ? Math.min(formation.battles.length, 30) : 0;
    
    let winRateScore, reliabilityScore, qualityScore, decentScore, totalScore;
    
    // Para condição 2, usar lógica diferente que considera confrontos
    if (formation.condition === 2 && formation.confrontationScore !== undefined) {
        // 1. Pontuação de confrontos (peso maior - 60%)
        const confrontationScore = (formation.confrontationScore / 100) * 60;
        
        // 2. Win Rate (peso reduzido - 20%)
        winRateScore = winRate * 0.2;
        
        // 3. Confiabilidade (número de batalhas, com limite - 10%)
        const maxBattlesForScore = 30;
        reliabilityScore = battleCount > 0 ? 
            (battleCount / maxBattlesForScore) * 100 * 0.10 : 0;
        
        // 4. Qualidade das vitórias (% de 3⭐ - 5%)
        let threeStarRate = 0;
        if (stats.starDistribution && stats.starDistribution[3] && 
            typeof stats.starDistribution[3].pct === 'number') {
            threeStarRate = stats.starDistribution[3].pct;
        }
        qualityScore = threeStarRate * 0.05;
        
        // 5. % de 2⭐ (vitórias decentes - 3%)
        let twoStarRate = 0;
        if (stats.starDistribution && stats.starDistribution[2] && 
            typeof stats.starDistribution[2].pct === 'number') {
            twoStarRate = stats.starDistribution[2].pct;
        }
        decentScore = twoStarRate * 0.03;
        
        // 6. Diferença de poder (preferir poder similar - 2%)
        const powerDiff = Math.abs(formation.powerDifference || 0);
        const powerDiffScore = Math.max(0, (50 - Math.min(powerDiff, 50)) / 10) * 0.02;
        
        totalScore = confrontationScore + winRateScore + reliabilityScore + 
                     qualityScore + decentScore + powerDiffScore;
        
        console.log(`📊 Score Condição 2: ${formation.team?.map(k => k.name).join(', ').substring(0, 50)}...`);
        console.log(`   Confrontos Total: ${formation.confrontationScore.toFixed(1)} → ${confrontationScore.toFixed(2)}`);
        console.log(`   Front: ${formation.frontConfrontationScore?.toFixed(1) || 0}, Back: ${formation.backConfrontationScore?.toFixed(1) || 0}`);
        console.log(`   Win Rate: ${winRate.toFixed(1)}% → ${winRateScore.toFixed(2)}`);
        
    } else {
        // Para condições 1 e 3, usar lógica original
        // 1. Win Rate (peso maior - 50%)
        winRateScore = winRate * 0.5;
        
        // 2. Confiabilidade (número de batalhas, com limite - 25%)
        const maxBattlesForScore = 30;
        reliabilityScore = battleCount > 0 ? 
            (battleCount / maxBattlesForScore) * 100 * 0.25 : 0;
        
        // 3. Qualidade das vitórias (% de 3⭐ - 15%)
        let threeStarRate = 0;
        if (stats.starDistribution && stats.starDistribution[3] && 
            typeof stats.starDistribution[3].pct === 'number') {
            threeStarRate = stats.starDistribution[3].pct;
        }
        qualityScore = threeStarRate * 0.15;
        
        // 4. % de 2⭐ (vitórias decentes - 5%)
        let twoStarRate = 0;
        if (stats.starDistribution && stats.starDistribution[2] && 
            typeof stats.starDistribution[2].pct === 'number') {
            twoStarRate = stats.starDistribution[2].pct;
        }
        decentScore = twoStarRate * 0.05;
        
        // 5. Diferença de poder (preferir poder similar - 5%)
        const powerDiff = Math.abs(formation.powerDifference || 0);
        const powerDiffScore = Math.max(0, (50 - Math.min(powerDiff, 50)) / 10) * 0.05;
        
        // 6. Bônus por condição (Condição 1 mais confiável)
        const conditionBonus = formation.condition ? (4 - formation.condition) * 0.3 : 0;
        
        totalScore = winRateScore + reliabilityScore + qualityScore + 
                    decentScore + powerDiffScore + conditionBonus;
    }
    
    return Math.max(0, Math.min(totalScore, 100)); // Garantir entre 0-100
}

// Função para treinar modelo diretamente da análise
function trainModelFromAnalysis() {
    console.log('Treinando modelo a partir da análise...');
    
    // Mostrar loading
    const resultsDiv = document.getElementById('analysisResultsAdvanced');
    resultsDiv.innerHTML = `
        <div style="text-align: center; padding: 40px;">
            <div class="spinner" style="width: 50px; height: 50px; border: 5px solid #f3f3f3; border-top: 5px solid #f39c12; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
            <h4 style="color: #2c3e50;">Treinando modelo de poder...</h4>
            <p style="color: #7f8c8d;">Analisando ${battlesDB.length} batalhas históricas</p>
        </div>
    `;
    
    // Mudar para aba de resultados para mostrar o progresso
    switchAnalysisTab('results');
    
    // Treinar modelo (usando a mesma função do power-model.js)
    setTimeout(() => {
        try {
            // Chamar a função de treinamento do power-model.js
            if (typeof trainUnifiedPowerModel === 'function') {
                powerEstimationModel = trainUnifiedPowerModel();
                
                if (powerEstimationModel) {
                    // Salvar modelo
                    if (typeof savePowerModel === 'function') {
                        savePowerModel(powerEstimationModel);
                    }
                    
                    // Mostrar resultado
                    resultsDiv.innerHTML = `
                        <div style="text-align: center; padding: 40px;">
                            <div style="width: 80px; height: 80px; background: #27ae60; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; font-size: 2rem;">
                                <i class="fas fa-check"></i>
                            </div>
                            <h4 style="color: #2c3e50;">Modelo Treinado com Sucesso!</h4>
                            <p style="color: #7f8c8d;">
                                Baseado em ${powerEstimationModel.trainingSamples} times únicos<br>
                                Precisão: ${(powerEstimationModel.rSquared * 100).toFixed(1)}%
                            </p>
                            <button onclick="switchAnalysisTab('myKnights')" 
                                style="margin-top: 20px; background: #3498db; color: white; border: none; padding: 12px 30px; border-radius: 6px; font-weight: bold; cursor: pointer;">
                                <i class="fas fa-arrow-left"></i> Voltar e Analisar
                            </button>
                        </div>
                    `;
                    
                    showNotification('Modelo treinado com sucesso!', 'success');
                } else {
                    throw new Error('Falha ao treinar modelo');
                }
            } else {
                throw new Error('Função de treinamento não disponível');
            }
        } catch (error) {
            console.error('Erro ao treinar modelo:', error);
            
            resultsDiv.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <div style="width: 80px; height: 80px; background: #e74c3c; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; font-size: 2rem;">
                        <i class="fas fa-times"></i>
                    </div>
                    <h4 style="color: #2c3e50;">Erro ao Treinar Modelo</h4>
                    <p style="color: #7f8c8d;">
                        ${error.message || 'Verifique se tem dados suficientes.'}
                    </p>
                    <button onclick="switchAnalysisTab('myKnights')" 
                        style="margin-top: 20px; background: #95a5a6; color: white; border: none; padding: 12px 30px; border-radius: 6px; font-weight: bold; cursor: pointer;">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                </div>
            `;
        }
    }, 1500);
}

// Função para trocar abas
function switchAnalysisTab(tabName) {
    // Esconder todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
    });
    
    // Remover classe active de todos os botões
    document.querySelectorAll('.tab-button').forEach(button => {
        button.style.background = button.style.color = '';
        button.classList.remove('active');
    });
    
    // Mostrar aba selecionada
    document.getElementById(tabName + 'Tab').style.display = 'block';
    
    // Atualizar botão da aba
    const activeButton = document.querySelector(`.tab-button[data-tab="${tabName}"]`);
    if (activeButton) {
        activeButton.classList.add('active');
        
        // Atualizar cores baseado na aba
        let color;
        switch(tabName) {
            case 'opponent': color = '#e74c3c'; break;
            case 'myKnights': color = '#3498db'; break;
            case 'results': color = '#2ecc71'; break;
        }
        activeButton.style.background = color;
        activeButton.style.color = 'white';
    }
    
    // Gerar conteúdo se necessário
    if (tabName === 'opponent') {
        generateOpponentKnightFormsAdvanced();
    } else if (tabName === 'myKnights') {
        generateMyKnightSelection();
    }

    // Adicione este log:
    console.log('Aba ativada:', tabName, 'Elemento:', document.getElementById(tabName + 'Tab'));
}

// Gerar formulários dos cavaleiros inimigos (avançado)
function generateOpponentKnightFormsAdvanced() {
    const container = document.getElementById('opponentKnightsContainerAdvanced');
    if (!container) return;
    
    container.innerHTML = '';
    
    const knightsData = [
        { name: 'Suikyo Taça', stars: 16, armor: 30, const: 9, arayas: 10 },
        { name: 'Ikki DV', stars: 15, armor: 30, const: 9, arayas: 10 },
        { name: 'Hypnos', stars: 11, armor: 30, const: 0, arayas: 0 },
        { name: 'Mu', stars: 16, armor: 30, const: 3, arayas: 10 },
        { name: 'Hades', stars: 13, armor: 30, const: 9, arayas: 5 }
    ];
    
    for (let i = 1; i <= 5; i++) {
        const knightData = knightsData[i-1] || {};
        
        const armorOptions = [0, 10, 20, 30, 40].map(value => 
            `<option value="${value}" ${value === knightData.armor ? 'selected' : ''}>${value}</option>`
        ).join('');
        
        const constellationOptions = [0, 3, 9, 10].map(value => 
            `<option value="${value}" ${value === knightData.const ? 'selected' : ''}>${value}</option>`
        ).join('');
        
        const arayasOptions = [0, 5, 10, 15, 20, 25, 30].map(value => 
            `<option value="${value}" ${value === knightData.arayas ? 'selected' : ''}>${value}</option>`
        ).join('');
        
        const knightHTML = `
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #e74c3c;">
                <h5 style="color: #2c3e50; margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-user"></i> Posição ${i}
                </h5>
                
                <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr; gap: 10px;">
                    <!-- Cavaleiro -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Cavaleiro</label>
                        <select class="opponent-knight-select-advanced" data-position="${i}" 
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                            <option value="">Selecione</option>
                            ${KNIGHTS.map(k => 
                                `<option value="${k.id}" ${k.name === knightData.name ? 'selected' : ''}>${k.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <!-- Estrelas -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Estrelas</label>
                        <input type="number" class="opponent-knight-stars-advanced" data-position="${i}" 
                            min="5" max="16" value="${knightData.stars || 16}"
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                    </div>
                    
                    <!-- Armadura -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Armadura</label>
                        <select class="opponent-knight-armor-advanced" data-position="${i}"
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                            ${armorOptions}
                        </select>
                    </div>
                    
                    <!-- Constelação -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Constelação</label>
                        <select class="opponent-knight-constellation-advanced" data-position="${i}"
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                            ${constellationOptions}
                        </select>
                    </div>
                    
                    <!-- Arayas -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Arayas</label>
                        <select class="opponent-knight-arayas-advanced" data-position="${i}"
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                            ${arayasOptions}
                        </select>
                    </div>
                </div>
            </div>
        `;
        
        container.innerHTML += knightHTML;
    }
}

// Gerar seleção dos meus cavaleiros com formulário completo
function generateMyKnightSelection() {
    const container = document.getElementById('myKnightsContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Cabeçalho explicativo
    container.innerHTML += `
        <div style="grid-column: 1 / -1; padding: 10px; background: #e8f4fc; border-radius: 8px; margin-bottom: 10px;">
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-info-circle" style="color: #3498db;"></i>
                <div style="font-size: 0.9rem; color: #2c3e50;">
                    <strong>Selecione de 5 a 8 cavaleiros:</strong> Preencha os atributos de cada cavaleiro que você possui.
                </div>
            </div>
        </div>
    `;
    
    // Gerar 8 slots para cavaleiros (o usuário preenche de 5 a 8)
    for (let i = 1; i <= 8; i++) {
        // Buscar detalhes se for cavaleiro salvo (para os primeiros 8 por padrão)
        let defaultKnight = null;
        let defaultName = '';
        let defaultStars = 16;
        let defaultArmor = 30;
        let defaultConstellation = 3;
        let defaultArayas = 5;
        
        // Lista de cavaleiros padrão
        const defaultKnights = [
            'Hades', 'Suikyo Taça', 'Ikki DV', 'Shun DV', 
            'Sirius', 'Ox', 'Mu DV', 'Hypnos'
        ];
        
        if (i <= defaultKnights.length) {
            defaultName = defaultKnights[i-1];
            
            // Verificar se já existe nos meus cavaleiros salvos
            if (typeof myKnights !== 'undefined' && Array.isArray(myKnights)) {
                const savedKnight = myKnights.find(k => k.name === defaultName);
                if (savedKnight) {
                    defaultStars = savedKnight.stars || 16;
                    defaultArmor = savedKnight.armor || 30;
                    defaultConstellation = savedKnight.constellation || 3;
                    defaultArayas = savedKnight.arayas || 5;
                }
            }
        }
        
        const armorOptions = [0, 10, 20, 30, 40].map(value => 
            `<option value="${value}" ${value === defaultArmor ? 'selected' : ''}>${value}</option>`
        ).join('');
        
        const constellationOptions = [0, 3, 9, 10].map(value => 
            `<option value="${value}" ${value === defaultConstellation ? 'selected' : ''}>${value}</option>`
        ).join('');
        
        const arayasOptions = [0, 5, 10, 15, 20, 25, 30].map(value => 
            `<option value="${value}" ${value === defaultArayas ? 'selected' : ''}>${value}</option>`
        ).join('');
        
        const knightHTML = `
            <div class="my-knight-slot" data-slot="${i}" 
                style="background: #f8f9fa; padding: 15px; border-radius: 8px; border-left: 4px solid #3498db; margin-bottom: 15px;">
                <h5 style="color: #2c3e50; margin-bottom: 15px; display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-user"></i> 
                        <span>Cavaleiro ${i} ${i <= 5 ? '<span style="color: #e74c3c; font-size: 0.8rem;">(obrigatório)</span>' : '<span style="color: #27ae60; font-size: 0.8rem;">(opcional)</span>'}</span>
                    </div>
                    <button type="button" onclick="clearKnightSlot(${i})" 
                        style="background: #e74c3c; color: white; border: none; padding: 4px 10px; border-radius: 4px; font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 4px;">
                        <i class="fas fa-times"></i> Limpar
                    </button>
                </h5>
                
                <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr; gap: 10px;">
                    <!-- Cavaleiro -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Cavaleiro</label>
                        <select class="my-knight-select" data-slot="${i}" 
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;"
                            onchange="updateKnightSelection(${i})">
                            <option value="">Selecione</option>
                            ${KNIGHTS.map(k => 
                                `<option value="${k.id}" ${k.name === defaultName ? 'selected' : ''}>${k.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <!-- Estrelas -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Estrelas</label>
                        <input type="number" class="my-knight-stars" data-slot="${i}" 
                            min="5" max="16" value="${defaultStars}"
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                    </div>
                    
                    <!-- Armadura -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Armadura</label>
                        <select class="my-knight-armor" data-slot="${i}"
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                            ${armorOptions}
                        </select>
                    </div>
                    
                    <!-- Constelação -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Constelação</label>
                        <select class="my-knight-constellation" data-slot="${i}"
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                            ${constellationOptions}
                        </select>
                    </div>
                    
                    <!-- Arayas -->
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-size: 0.8rem; color: #7f8c8d;">Arayas</label>
                        <select class="my-knight-arayas" data-slot="${i}"
                            style="width: 100%; padding: 8px; border: 2px solid #ddd; border-radius: 4px; font-size: 0.9rem;">
                            ${arayasOptions}
                        </select>
                    </div>
                </div>
                
                <!-- Status do slot -->
                <div id="slotStatus${i}" style="margin-top: 10px; font-size: 0.8rem; color: #7f8c8d;">
                    ${defaultName ? `✅ ${defaultName} selecionado` : '⬜ Aguardando seleção'}
                </div>
            </div>
        `;
        container.innerHTML += knightHTML;
    }
    
    // Atualizar contador
    updateSelectedCountAdvanced();
}

// Atualizar contador de selecionados (versão avançada)
function updateSelectedCountAdvanced() {
    const countElement = document.getElementById('selectedCount');
    if (!countElement) return;
    
    let selectedCount = 0;
    const selectedKnights = [];
    
    // Contar cavaleiros selecionados
    for (let i = 1; i <= 8; i++) {
        const select = document.querySelector(`.my-knight-select[data-slot="${i}"]`);
        if (select && select.value) {
            selectedCount++;
            const knightId = parseInt(select.value);
            const knight = KNIGHTS.find(k => k.id === knightId);
            if (knight) {
                selectedKnights.push(knight.name);
            }
        }
    }
    
    const statusColor = selectedCount >= 5 ? '#27ae60' : '#e74c3c';
    const statusText = selectedCount >= 5 ? '✅' : '⚠️';
    
    countElement.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 8px;">
            <div>
                <span style="color: ${statusColor}; font-weight: bold; font-size: 1.2rem;">${selectedCount}</span> 
                cavaleiros selecionados (mínimo: 5, máximo: 8)
                <span style="margin-left: 10px; color: ${statusColor};">${statusText}</span>
            </div>
            
            ${selectedCount > 0 ? `
                <div style="font-size: 0.9rem; color: #7f8c8d; background: white; padding: 8px; border-radius: 4px;">
                    <strong>Selecionados:</strong> ${selectedKnights.join(', ')}
                </div>
            ` : ''}
            
            ${selectedCount < 5 ? `
                <div style="font-size: 0.8rem; color: #e74c3c; background: #ffeaea; padding: 6px; border-radius: 4px;">
                    <i class="fas fa-exclamation-triangle"></i> Selecione pelo menos ${5 - selectedCount} cavaleiro(s) para continuar
                </div>
            ` : ''}
            
            ${selectedCount > 8 ? `
                <div style="font-size: 0.8rem; color: #e74c3c; background: #ffeaea; padding: 6px; border-radius: 4px;">
                    <i class="fas fa-exclamation-triangle"></i> Máximo de 8 cavaleiros permitido!
                </div>
            ` : ''}
        </div>
    `;
}

// Atualizar status do slot quando cavaleiro é selecionado
function updateKnightSelection(slotNumber) {
    const select = document.querySelector(`.my-knight-select[data-slot="${slotNumber}"]`);
    const statusElement = document.getElementById(`slotStatus${slotNumber}`);
    
    if (select && select.value && statusElement) {
        const knightId = parseInt(select.value);
        const knight = KNIGHTS.find(k => k.id === knightId);
        if (knight) {
            statusElement.innerHTML = `✅ ${knight.name} selecionado`;
            statusElement.style.color = '#27ae60';
        }
    } else if (statusElement) {
        statusElement.innerHTML = '⬜ Aguardando seleção';
        statusElement.style.color = '#7f8c8d';
    }
    
    updateSelectedCountAdvanced();
}

// Limpar slot do cavaleiro
function clearKnightSlot(slotNumber) {
    const select = document.querySelector(`.my-knight-select[data-slot="${slotNumber}"]`);
    const starsInput = document.querySelector(`.my-knight-stars[data-slot="${slotNumber}"]`);
    const armorSelect = document.querySelector(`.my-knight-armor[data-slot="${slotNumber}"]`);
    const constellationSelect = document.querySelector(`.my-knight-constellation[data-slot="${slotNumber}"]`);
    const arayasSelect = document.querySelector(`.my-knight-arayas[data-slot="${slotNumber}"]`);
    const statusElement = document.getElementById(`slotStatus${slotNumber}`);
    
    if (select) select.value = '';
    if (starsInput) starsInput.value = 16;
    if (armorSelect) armorSelect.value = 40;
    if (constellationSelect) constellationSelect.value = 10;
    if (arayasSelect) arayasSelect.value = 30;
    
    if (statusElement) {
        statusElement.innerHTML = '⬜ Aguardando seleção';
        statusElement.style.color = '#7f8c8d';
    }
    
    updateSelectedCountAdvanced();
}

// Função CORRETA para coletar meus cavaleiros selecionados
function collectMyKnights() {
    const myData = {
        resonance: parseInt(document.getElementById('myResonance').value) || 0,
        stigmaClass1: parseInt(document.getElementById('myStigmaClass1').value) || 0,
        stigmaClass2: parseInt(document.getElementById('myStigmaClass2').value) || 0,
        knights: []
    };
    
    // Coletar cavaleiros dos slots preenchidos (slots 1 a 8)
    for (let i = 1; i <= 8; i++) {
        const select = document.querySelector(`.my-knight-select[data-slot="${i}"]`);
        
        if (select && select.value) {
            const knightId = parseInt(select.value);
            const knight = KNIGHTS.find(k => k.id === knightId);
            
            if (knight) {
                // Coletar todos os atributos dos inputs
                const starsInput = document.querySelector(`.my-knight-stars[data-slot="${i}"]`);
                const armorSelect = document.querySelector(`.my-knight-armor[data-slot="${i}"]`);
                const constellationSelect = document.querySelector(`.my-knight-constellation[data-slot="${i}"]`);
                const arayasSelect = document.querySelector(`.my-knight-arayas[data-slot="${i}"]`);
                
                myData.knights.push({
                    id: knightId,
                    name: knight.name,
                    stars: starsInput ? parseInt(starsInput.value) || 16 : 16,
                    armor: armorSelect ? parseInt(armorSelect.value) || 0 : 0,
                    constellation: constellationSelect ? parseInt(constellationSelect.value) || 0 : 0,
                    arayas: arayasSelect ? parseInt(arayasSelect.value) || 0 : 0
                });
            }
        }
    }
    
    console.log('Cavaleiros coletados:', myData.knights.length, myData.knights.map(k => k.name));
    return myData;
}

// Função melhorada para iniciar análise
function startAdvancedAnalysis() {
    console.log('=== INICIANDO ANÁLISE AVANÇADA ===');
    
    // Mostrar loading IMEDIATAMENTE
    showLoading();
    
    // Mudar para aba de resultados IMEDIATAMENTE
    switchAnalysisTab('results');
    
    // Coletar dados
    const opponentTeam = collectOpponentTeamAdvanced();
    const myData = collectMyKnights();
    
    console.log('Dados coletados:', { 
        opponentCount: opponentTeam.knights.length, 
        myCount: myData.knights.length 
    });
    
    // Validar dados
    if (opponentTeam.knights.length < 5) {
        hideLoading();
        showNotification('Preencha todos os 5 cavaleiros do time inimigo!', 'error');
        switchAnalysisTab('opponent');
        return;
    }
    
    if (myData.knights.length < 5) {
        hideLoading();
        showNotification(`Selecione pelo menos 5 cavaleiros! (Selecionados: ${myData.knights.length})`, 'error');
        switchAnalysisTab('myKnights');
        return;
    }
    
    // Executar análise ASSÍNCRONA
    setTimeout(() => {
        try {
            console.log('Iniciando análise...');
            const analysis = performAdvancedAnalysis(opponentTeam, myData);
            console.log('Análise concluída, exibindo resultados...');
            displayAdvancedAnalysisResults(opponentTeam, myData, analysis);
        } catch (error) {
            console.error('Erro na análise:', error);
            showNotification('Erro ao realizar análise. Tente novamente.', 'error');
            
            // Mostrar erro na tela
            const resultsDiv = document.getElementById('analysisResultsAdvanced');
            resultsDiv.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #e74c3c; margin-bottom: 20px;"></i>
                    <h4 style="color: #2c3e50;">Erro na Análise</h4>
                    <p style="color: #7f8c8d;">${error.message}</p>
                </div>
            `;
        } finally {
            hideLoading();
        }
    }, 100); // Pequeno delay para garantir que o loading apareça
}

// ============================================
// FUNÇÕES DE ANÁLISE AVANÇADA - VERSÃO OTIMIZADA
// ============================================

// Coletar dados do time inimigo
function collectOpponentTeamAdvanced() {
    const team = {
        name: document.getElementById('opponentTeamNameAdvanced').value || 'Time Inimigo',
        resonance: parseInt(document.getElementById('opponentResonanceAdvanced').value) || 0,
        power: parseInt(document.getElementById('opponentPowerAdvanced').value) || 0,
        stigma: {
            id: parseInt(document.getElementById('opponentStigmaAdvanced').value) || 1,
            name: document.getElementById('opponentStigmaAdvanced').options[
                document.getElementById('opponentStigmaAdvanced').selectedIndex
            ].text,
            level: parseInt(document.getElementById('opponentStigmaLevelAdvanced').value) || 30
        },
        knights: []
    };
    
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`.opponent-knight-select-advanced[data-position="${i}"]`);
        const knightId = parseInt(select.value);
        
        if (knightId) {
            const knight = KNIGHTS.find(k => k.id === knightId);
            if (knight) {
                team.knights.push({
                    id: knightId,
                    name: knight.name,
                    position: i,
                    stars: parseInt(document.querySelector(`.opponent-knight-stars-advanced[data-position="${i}"]`).value) || 16,
                    armor: parseInt(document.querySelector(`.opponent-knight-armor-advanced[data-position="${i}"]`).value) || 0,
                    constellation: parseInt(document.querySelector(`.opponent-knight-constellation-advanced[data-position="${i}"]`).value) || 0,
                    arayas: parseInt(document.querySelector(`.opponent-knight-arayas-advanced[data-position="${i}"]`).value) || 0
                });
            }
        }
    }
    
    return team;
}

// Função principal atualizada para análise da CONDIÇÃO 1 com estigma
function analyzeCondition1WithStigma(opponentTeam, myData) {
    console.log('🎯 Iniciando análise da Condição 1 (Time Exato + Estigma Exato)...');
    
    const results = [];
    const seenTeamKeys = new Set();
    
    // PRIMEIRO: Tentar com estigma exato
    console.log('🔍 Buscando batalhas com time EXATO e estigma EXATO...');
    const exactEnemyBattlesWithStigma = findExactEnemyBattles(opponentTeam, true);
    console.log(`📊 Encontradas ${exactEnemyBattlesWithStigma.length} batalhas com estigma exato`);
    
    let condition1Results = [];
    let usedExactStigma = false;
    
    // Se encontrar pelo menos 5 batalhas com estigma exato, usar essas
    if (exactEnemyBattlesWithStigma.length >= 5) {
        console.log('✅ Usando batalhas com estigma exato (mínimo de 5 encontrado)');
        usedExactStigma = true;
        
        exactEnemyBattlesWithStigma.forEach((battleData, index) => {
            const { battle, enemyTeam, opponentTeamInBattle } = battleData;
            
            if (!enemyTeam || !opponentTeamInBattle) return;
            
            const opponentUsesMyKnights = checkIfTeamUsesMyKnights(opponentTeamInBattle, myData.knights);
            
            if (opponentUsesMyKnights) {
                const myTeam = extractTeamWithPositions(opponentTeamInBattle, myData.knights);
                
                if (myTeam && myTeam.length === 5) {
                    const teamKey = generateTeamKey(myTeam);
                    
                    if (!seenTeamKeys.has(teamKey)) {
                        seenTeamKeys.add(teamKey);
                        
                        // Encontrar TODAS as batalhas onde este time enfrenta o time inimigo COM ESTIGMA EXATO
                        const allBattlesForThisTeam = findBattlesForExactTeam(myTeam, opponentTeam, true);
                        
                        if (allBattlesForThisTeam.length >= 1) {
                            const stats = analyzeBattleStatsDetailed(allBattlesForThisTeam, myTeam);
                            const reliability = calculateReliability(allBattlesForThisTeam.length, 1);
                            const powerAnalysis = analyzePowerForTeam(myTeam, opponentTeam, myData);
                            
                            condition1Results.push({
                                team: myTeam,
                                battles: allBattlesForThisTeam,
                                stats: stats,
                                condition: 1,
                                reliability: reliability,
                                powerAnalysis: powerAnalysis,
                                estimatedPower: powerAnalysis.bestClass === 1 ? 
                                    powerAnalysis.class1.estimatedPower : powerAnalysis.class2.estimatedPower,
                                powerDifference: powerAnalysis.bestClass === 1 ? 
                                    powerAnalysis.class1.difference : powerAnalysis.class2.difference,
                                recommendedStigmaClass: powerAnalysis.bestClass,
                                bestStigmaId: powerAnalysis.bestStigmaId,
                                bestStigmaName: powerAnalysis.bestStigmaName,
                                hasExactStigma: true  // Marcar que foi encontrado com estigma exato
                            });
                            
                            console.log(`   ✅ Formação ${index + 1} COM estigma exato: ${myTeam.map(k => k.name).join(', ')}`);
                            console.log(`      Batalhas: ${allBattlesForThisTeam.length}, Win Rate: ${stats.winRate.toFixed(1)}%`);
                        }
                    }
                }
            }
        });
        
    } else {
        // SEGUNDO: Se não encontrar 5+ batalhas com estigma exato, usar apenas time exato
        console.log(`⚠️  Apenas ${exactEnemyBattlesWithStigma.length} batalhas com estigma exato. Buscando todas as batalhas com time exato...`);
        usedExactStigma = false;
        
        const allExactEnemyBattles = findExactEnemyBattles(opponentTeam, false);
        console.log(`📊 Encontradas ${allExactEnemyBattles.length} batalhas com time exato (com ou sem estigma exato)`);
        
        allExactEnemyBattles.forEach((battleData, index) => {
            const { battle, enemyTeam, opponentTeamInBattle, hasExactStigma } = battleData;
            
            if (!enemyTeam || !opponentTeamInBattle) return;
            
            const opponentUsesMyKnights = checkIfTeamUsesMyKnights(opponentTeamInBattle, myData.knights);
            
            if (opponentUsesMyKnights) {
                const myTeam = extractTeamWithPositions(opponentTeamInBattle, myData.knights);
                
                if (myTeam && myTeam.length === 5) {
                    const teamKey = generateTeamKey(myTeam);
                    
                    if (!seenTeamKeys.has(teamKey)) {
                        seenTeamKeys.add(teamKey);
                        
                        // Encontrar TODAS as batalhas onde este time enfrenta o time inimigo (sem exigir estigma exato)
                        const allBattlesForThisTeam = findBattlesForExactTeam(myTeam, opponentTeam, false);
                        
                        if (allBattlesForThisTeam.length >= 1) {
                            const stats = analyzeBattleStatsDetailed(allBattlesForThisTeam, myTeam);
                            const reliability = calculateReliability(allBattlesForThisTeam.length, 1);
                            const powerAnalysis = analyzePowerForTeam(myTeam, opponentTeam, myData);
                            
                            condition1Results.push({
                                team: myTeam,
                                battles: allBattlesForThisTeam,
                                stats: stats,
                                condition: 1,
                                reliability: reliability,
                                powerAnalysis: powerAnalysis,
                                estimatedPower: powerAnalysis.bestClass === 1 ? 
                                    powerAnalysis.class1.estimatedPower : powerAnalysis.class2.estimatedPower,
                                powerDifference: powerAnalysis.bestClass === 1 ? 
                                    powerAnalysis.class1.difference : powerAnalysis.class2.difference,
                                recommendedStigmaClass: powerAnalysis.bestClass,
                                bestStigmaId: powerAnalysis.bestStigmaId,
                                bestStigmaName: powerAnalysis.bestStigmaName,
                                hasExactStigma: hasExactStigma || false  // Indicar se essa batalha específica tinha estigma exato
                            });
                            
                            console.log(`   ✅ Formação ${index + 1} ${hasExactStigma ? 'COM' : 'SEM'} estigma exato: ${myTeam.map(k => k.name).join(', ')}`);
                            console.log(`      Batalhas: ${allBattlesForThisTeam.length}, Win Rate: ${stats.winRate.toFixed(1)}%`);
                        }
                    }
                }
            }
        });
    }
    
    console.log(`📈 Condição 1: ${condition1Results.length} formações encontradas (${usedExactStigma ? 'COM estigma exato' : 'SEM filtro de estigma'})`);
    
    // Adicionar flag indicando se usou filtro de estigma exato
    return {
        results: condition1Results,
        usedExactStigma: usedExactStigma,
        exactStigmaCount: exactEnemyBattlesWithStigma.length,
        totalExactTeamCount: condition1Results.reduce((sum, r) => sum + r.battles.length, 0)
    };
}

// Função para verificar condição 2: front exato + back com mesmos cavaleiros
function checkCondition2(enemyTeamInBattle, originalOpponentTeam) {
    console.log('🔍 Verificando Condição 2 (Front Exato + Back Mesmos Cavaleiros)...');
    
    // 1. Verificar front exato (posições 1 e 2)
    const frontPositions = [1, 2];
    for (let pos of frontPositions) {
        const enemyKnight = enemyTeamInBattle.find(k => k.posicao === pos);
        const originalKnight = originalOpponentTeam.knights.find(k => k.position === pos);
        
        console.log(`   Posição ${pos}:`);
        console.log(`     Inimigo na batalha: ${enemyKnight?.nome}`);
        console.log(`     Inimigo original: ${originalKnight?.name}`);
        
        if (!enemyKnight || !originalKnight) {
            console.log(`   ❌ Falta cavaleiro na posição ${pos}`);
            return false;
        }
        
        if (enemyKnight.nome !== originalKnight.name) {
            console.log(`   ❌ Cavaleiro diferente na posição ${pos}: ${enemyKnight.nome} vs ${originalKnight.name}`);
            return false;
        }
        
        console.log(`   ✅ Posição ${pos} OK: ${enemyKnight.nome}`);
    }
    
    // 2. Verificar back: mesmos 3 cavaleiros, podendo estar em posições diferentes (3, 4, 5)
    const enemyBackNames = enemyTeamInBattle
        .filter(k => k.posicao >= 3)
        .map(k => k.nome)
        .sort();
    
    const originalBackNames = originalOpponentTeam.knights
        .filter(k => k.position >= 3)
        .map(k => k.name)
        .sort();
    
    console.log(`   Back inimigo na batalha: ${enemyBackNames.join(', ')}`);
    console.log(`   Back inimigo original: ${originalBackNames.join(', ')}`);
    
    // Comparar se têm os mesmos cavaleiros (independente da ordem)
    const backMatch = JSON.stringify(enemyBackNames) === JSON.stringify(originalBackNames);
    
    if (backMatch) {
        console.log('   ✅ Back OK - Mesmos cavaleiros (ordem pode ser diferente)');
        return true;
    } else {
        console.log('   ❌ Back não corresponde');
        return false;
    }
}

// Função principal para análise da CONDIÇÃO 2 corrigida
function analyzeCondition2(opponentTeam, myData) {
    console.log('🎯 Iniciando análise da Condição 2 (com registro de confrontos front e back)...');
    
    const results = [];
    const seenTeamKeys = new Set();
    
    // Mapas para armazenar confrontos entre cavaleiros
    const frontConfrontations = new Map(); // Para front (posições 1 e 2)
    const backConfrontations = new Map();  // Para back (posições 3, 4, 5)
    
    // Encontrar batalhas que atendem à condição 2
    const condition2Battles = findBattlesForCondition2(opponentTeam);
    
    console.log(`📊 Total de batalhas para Condição 2: ${condition2Battles.length}`);
    
    // Primeiro passagem: coletar todos os confrontos registrados (front e back)
    condition2Battles.forEach((battleData, battleIndex) => {
        const { battle, enemyTeam, opponentTeamInBattle } = battleData;
        
        // Verificar se o time oponente usa apenas cavaleiros dos meus selecionados
        const usesMyKnights = checkIfTeamUsesMyKnights(opponentTeamInBattle, myData.knights);
        
        if (!usesMyKnights) {
            return;
        }
        
        // Extrair o time completo com posições
        const myTeamInBattle = extractTeamWithPositions(opponentTeamInBattle, myData.knights);
        
        if (!myTeamInBattle || myTeamInBattle.length !== 5) {
            return;
        }
        
        // Para cada posição, registrar quem enfrentou
        enemyTeam.forEach(enemyKnight => {
            const myFacingKnight = myTeamInBattle.find(k => k.position === enemyKnight.posicao);
            if (myFacingKnight) {
                // Criar chave específica por posição
                const key = `${enemyKnight.posicao}:${enemyKnight.nome}_vs_${myFacingKnight.name}`;
                
                // Escolher o mapa correto baseado na posição
                const confrontationMap = enemyKnight.posicao <= 2 ? frontConfrontations : backConfrontations;
                
                if (!confrontationMap.has(key)) {
                    confrontationMap.set(key, { 
                        wins: 0, 
                        total: 0,
                        enemyPosition: enemyKnight.posicao,
                        enemyName: enemyKnight.nome,
                        myKnightName: myFacingKnight.name
                    });
                }
                
                // Verificar se meu cavaleiro venceu este confronto
                const isMyTeamWin = determineIfMyTeamWon(battle, myTeamInBattle);
                if (isMyTeamWin) {
                    confrontationMap.get(key).wins++;
                }
                confrontationMap.get(key).total++;
            }
        });
    });
    
    console.log('📊 Confrontos do Front coletados (posições 1 e 2):');
    frontConfrontations.forEach((stats, key) => {
        const winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0;
        console.log(`   Posição ${stats.enemyPosition}: ${stats.enemyName} vs ${stats.myKnightName}: ${stats.wins}/${stats.total} (${winRate.toFixed(1)}%)`);
    });
    
    console.log('📊 Confrontos do Back coletados (posições 3, 4, 5):');
    backConfrontations.forEach((stats, key) => {
        const winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0;
        console.log(`   Posição ${stats.enemyPosition}: ${stats.enemyName} vs ${stats.myKnightName}: ${stats.wins}/${stats.total} (${winRate.toFixed(1)}%)`);
    });
    
    // Segunda passagem: encontrar formações completas
    condition2Battles.forEach((battleData, index) => {
        const { battle, enemyTeam, opponentTeamInBattle } = battleData;
        
        // Verificar se o time oponente usa apenas cavaleiros dos meus selecionados
        const usesMyKnights = checkIfTeamUsesMyKnights(opponentTeamInBattle, myData.knights);
        
        if (!usesMyKnights) {
            return;
        }
        
        // Extrair o time completo com posições
        const myTeam = extractTeamWithPositions(opponentTeamInBattle, myData.knights);
        
        if (!myTeam || myTeam.length !== 5) {
            return;
        }
        
        const teamKey = generateTeamKey(myTeam);
        
        if (seenTeamKeys.has(teamKey)) {
            return;
        }
        
        seenTeamKeys.add(teamKey);
        
        // Encontrar TODAS as batalhas onde este time enfrenta um time que atende à condição 2
        const allBattlesForThisTeam = findBattlesForCondition2Team(myTeam, opponentTeam);
        
        if (allBattlesForThisTeam.length >= 1) {
            const stats = analyzeBattleStatsDetailed(allBattlesForThisTeam, myTeam);
            const reliability = calculateReliability(allBattlesForThisTeam.length, 2);
            const powerAnalysis = analyzePowerForTeam(myTeam, opponentTeam, myData);
            
            // Calcular pontuação baseada nos confrontos individuais
            const frontConfrontationScore = calculateFrontConfrontationScore(myTeam, opponentTeam, frontConfrontations);
            const backConfrontationScore = calculateBackConfrontationScore(myTeam, opponentTeam, backConfrontations);
            const totalConfrontationScore = (frontConfrontationScore * 0.4) + (backConfrontationScore * 0.6);
            
            results.push({
                team: myTeam,
                battles: allBattlesForThisTeam,
                stats: stats,
                condition: 2,
                reliability: reliability,
                powerAnalysis: powerAnalysis,
                estimatedPower: powerAnalysis.bestClass === 1 ? 
                    powerAnalysis.class1.estimatedPower : powerAnalysis.class2.estimatedPower,
                powerDifference: powerAnalysis.bestClass === 1 ? 
                    powerAnalysis.class1.difference : powerAnalysis.class2.difference,
                recommendedStigmaClass: powerAnalysis.bestClass,
                bestStigmaId: powerAnalysis.bestStigmaId,
                bestStigmaName: powerAnalysis.bestStigmaName,
                confrontationScore: totalConfrontationScore,
                frontConfrontationScore: frontConfrontationScore,
                backConfrontationScore: backConfrontationScore,
                frontConfrontations: frontConfrontations,
                backConfrontations: backConfrontations
            });
            
            console.log(`   ✅ Formação ${index + 1}: ${myTeam.map(k => k.name).join(', ')}`);
            console.log(`      Batalhas: ${allBattlesForThisTeam.length}, Win Rate: ${stats.winRate.toFixed(1)}%`);
            console.log(`      Pontuação de confrontos: ${totalConfrontationScore.toFixed(2)} (Front: ${frontConfrontationScore.toFixed(2)}, Back: ${backConfrontationScore.toFixed(2)})`);
        }
    });
    
    console.log(`📈 Condição 2: ${results.length} formações únicas encontradas`);
    
    // Ordenar por pontuação de confrontos
    results.sort((a, b) => b.confrontationScore - a.confrontationScore);
    
    return results;
}

// Função auxiliar para encontrar batalhas onde o time inimigo atende à condição 2
function findBattlesForCondition2(originalOpponentTeam) {
    console.log(`🔍 Buscando batalhas para Condição 2...`);
    
    const condition2Battles = [];
    const opponentFrontNames = originalOpponentTeam.knights
        .filter(k => k.position <= 2)
        .map(k => k.name)
        .sort();
    
    const opponentBackNames = originalOpponentTeam.knights
        .filter(k => k.position >= 3)
        .map(k => k.name)
        .sort();
    
    battlesDB.forEach((battle, index) => {
        try {
            const enemyTeam = battle.ataque;
            const opponentTeam = battle.defesa;
            
            // Verificar ambos os lados (ataque e defesa)
            [enemyTeam, opponentTeam].forEach((team, teamIndex) => {
                const otherTeam = teamIndex === 0 ? opponentTeam : enemyTeam;
                
                if (!team || team.length !== 5) return;
                
                // Verificar front exato
                const teamFrontNames = team
                    .filter(k => k.posicao <= 2)
                    .map(k => k.nome)
                    .sort();
                
                // Verificar back - mesmos cavaleiros (ordem pode ser diferente)
                const teamBackNames = team
                    .filter(k => k.posicao >= 3)
                    .map(k => k.nome)
                    .sort();
                
                const frontMatch = JSON.stringify(teamFrontNames) === JSON.stringify(opponentFrontNames);
                const backMatch = JSON.stringify(teamBackNames) === JSON.stringify(opponentBackNames);
                
                if (frontMatch && backMatch) {
                    // Esta batalha atende à condição 2
                    condition2Battles.push({
                        battle: battle,
                        enemyTeam: team,
                        opponentTeamInBattle: otherTeam,
                        isEnemyAttack: teamIndex === 0
                    });
                }
            });
        } catch (error) {
            console.error(`Erro na batalha ${index}:`, error);
        }
    });
    
    console.log(`✅ Encontradas ${condition2Battles.length} batalhas para Condição 2`);
    return condition2Battles;
}

// Função para encontrar batalhas específicas para um time na condição 2
// Função para encontrar batalhas específicas para um time na condição 2
function findBattlesForCondition2Team(myTeam, opponentTeam) {
    const battles = [];
    const myTeamKey = generateTeamKey(myTeam);
    const opponentFrontNames = opponentTeam.knights
        .filter(k => k.position <= 2)
        .map(k => k.name)
        .sort();
    const opponentBackNames = opponentTeam.knights
        .filter(k => k.position >= 3)
        .map(k => k.name)
        .sort();
    
    battlesDB.forEach(battle => {
        try {
            const enemyTeam = battle.ataque;
            const opponentTeamInBattle = battle.defesa;
            
            if (!enemyTeam || !opponentTeamInBattle) return;
            
            // Verificar se o meu time está nesta batalha
            const opponentKey = generateTeamKey(opponentTeamInBattle);
            const enemyKey = generateTeamKey(enemyTeam);
            
            let enemyTeamToCheck = null;
            let isMyTeamAttack = false;
            
            if (opponentKey === myTeamKey) {
                // Meu time é o defensor
                enemyTeamToCheck = enemyTeam;
                isMyTeamAttack = false;
            } else if (enemyKey === myTeamKey) {
                // Meu time é o atacante
                enemyTeamToCheck = opponentTeamInBattle;
                isMyTeamAttack = true;
            } else {
                return; // Meu time não está nesta batalha
            }
            
            // Verificar se o time inimigo nesta batalha atende à condição 2
            const enemyFrontNames = enemyTeamToCheck
                .filter(k => k.posicao <= 2)
                .map(k => k.nome)
                .sort();
            const enemyBackNames = enemyTeamToCheck
                .filter(k => k.posicao >= 3)
                .map(k => k.nome)
                .sort();
            
            const frontMatch = JSON.stringify(enemyFrontNames) === JSON.stringify(opponentFrontNames);
            const backMatch = JSON.stringify(enemyBackNames) === JSON.stringify(opponentBackNames);
            
            if (frontMatch && backMatch) {
                battles.push(battle);
            }
        } catch (error) {
            console.error('Erro ao processar batalha:', error);
            return;
        }
    });
    
    return battles;
}

// Função para verificar a CONDIÇÃO 3 corrigida:
// Pelo menos 4 cavaleiros do time inimigo nas mesmas posições exatas, o 5º pode ser qualquer um
function checkCondition3(enemyTeamInBattle, originalOpponentTeam) {
    console.log('🔍 Verificando Condição 3 (4 exatos + 1 coringa)...');
    
    let exactMatches = 0;
    let totalPositions = 5;
    
    // Verificar quantas posições têm cavaleiros exatos
    for (let pos = 1; pos <= totalPositions; pos++) {
        const enemyKnight = enemyTeamInBattle.find(k => k.posicao === pos);
        const originalKnight = originalOpponentTeam.knights.find(k => k.position === pos);
        
        if (enemyKnight && originalKnight && enemyKnight.nome === originalKnight.name) {
            exactMatches++;
            console.log(`   ✅ Posição ${pos} exata: ${enemyKnight.nome}`);
        } else if (enemyKnight && originalKnight) {
            console.log(`   ❌ Posição ${pos} diferente: ${enemyKnight.nome} vs ${originalKnight.name}`);
        } else if (!enemyKnight || !originalKnight) {
            console.log(`   ⚠️  Posição ${pos}: um dos cavaleiros não existe`);
        }
    }
    
    const result = exactMatches >= 4;
    console.log(`   Total de posições exatas: ${exactMatches}/5 - ${result ? '✅ Condição 3 atendida' : '❌ Condição 3 não atendida'}`);
    
    return result;
}

// Função principal para análise da CONDIÇÃO 3 corrigida
function analyzeCondition3(opponentTeam, myData) {
    console.log('🎯 Iniciando análise da Condição 3 corrigida...');
    
    const results = [];
    const seenTeamKeys = new Set();
    
    // Encontrar batalhas que atendem à condição 3
    const condition3Battles = findBattlesForCondition3(opponentTeam);
    
    console.log(`📊 Total de batalhas para Condição 3: ${condition3Battles.length}`);
    
    condition3Battles.forEach((battleData, index) => {
        const { battle, enemyTeam, opponentTeamInBattle } = battleData;
        
        // Verificar se o time oponente usa apenas cavaleiros dos meus selecionados
        const usesMyKnights = checkIfTeamUsesMyKnights(opponentTeamInBattle, myData.knights);
        
        if (!usesMyKnights) {
            return;
        }
        
        // Extrair o time completo com posições
        const myTeam = extractTeamWithPositions(opponentTeamInBattle, myData.knights);
        
        if (!myTeam || myTeam.length !== 5) {
            return;
        }
        
        const teamKey = generateTeamKey(myTeam);
        
        if (seenTeamKeys.has(teamKey)) {
            return;
        }
        
        seenTeamKeys.add(teamKey);
        
        // Encontrar TODAS as batalhas onde este time enfrenta um time que atende à condição 3
        const allBattlesForThisTeam = findBattlesForCondition3Team(myTeam, opponentTeam);
        
        if (allBattlesForThisTeam.length >= 1) {
            const stats = analyzeBattleStatsDetailed(allBattlesForThisTeam, myTeam);
            const reliability = calculateReliability(allBattlesForThisTeam.length, 3);
            const powerAnalysis = analyzePowerForTeam(myTeam, opponentTeam, myData);
            
            results.push({
                team: myTeam,
                battles: allBattlesForThisTeam,
                stats: stats,
                condition: 3,
                reliability: reliability,
                powerAnalysis: powerAnalysis,
                estimatedPower: powerAnalysis.bestClass === 1 ? 
                    powerAnalysis.class1.estimatedPower : powerAnalysis.class2.estimatedPower,
                powerDifference: powerAnalysis.bestClass === 1 ? 
                    powerAnalysis.class1.difference : powerAnalysis.class2.difference,
                recommendedStigmaClass: powerAnalysis.bestClass,
                bestStigmaId: powerAnalysis.bestStigmaId,
                bestStigmaName: powerAnalysis.bestStigmaName
            });
            
            console.log(`   ✅ Formação ${index + 1}: ${myTeam.map(k => k.name).join(', ')}`);
            console.log(`      Batalhas: ${allBattlesForThisTeam.length}, Win Rate: ${stats.winRate.toFixed(1)}%`);
        }
    });
    
    console.log(`📈 Condição 3: ${results.length} formações únicas encontradas`);
    return results;
}

// Função auxiliar para encontrar batalhas onde o time inimigo atende à condição 3
function findBattlesForCondition3(originalOpponentTeam) {
    console.log(`🔍 Buscando batalhas para Condição 3 (4 exatos + coringa)...`);
    
    const condition3Battles = [];
    const opponentNamesByPosition = {};
    originalOpponentTeam.knights.forEach(knight => {
        opponentNamesByPosition[knight.position] = knight.name;
    });
    
    battlesDB.forEach((battle, index) => {
        try {
            const enemyTeam = battle.ataque;
            const opponentTeam = battle.defesa;
            
            // Verificar ambos os lados (ataque e defesa)
            [enemyTeam, opponentTeam].forEach((team, teamIndex) => {
                const otherTeam = teamIndex === 0 ? opponentTeam : enemyTeam;
                
                if (!team || team.length !== 5) return;
                
                // Verificar quantas posições têm cavaleiros exatos
                let exactMatches = 0;
                
                for (let pos = 1; pos <= 5; pos++) {
                    const knightInBattle = team.find(k => k.posicao === pos);
                    const originalKnightName = opponentNamesByPosition[pos];
                    
                    if (knightInBattle && originalKnightName && knightInBattle.nome === originalKnightName) {
                        exactMatches++;
                    }
                }
                
                // Pelo menos 4 posições exatas
                if (exactMatches >= 4) {
                    // Esta batalha atende à condição 3
                    condition3Battles.push({
                        battle: battle,
                        enemyTeam: team,
                        opponentTeamInBattle: otherTeam,
                        isEnemyAttack: teamIndex === 0,
                        exactMatches: exactMatches
                    });
                }
            });
        } catch (error) {
            console.error(`Erro na batalha ${index}:`, error);
        }
    });
    
    console.log(`✅ Encontradas ${condition3Battles.length} batalhas para Condição 3`);
    return condition3Battles;
}

// Função para encontrar batalhas específicas para um time na condição 3
function findBattlesForCondition3Team(myTeam, opponentTeam) {
    const battles = [];
    const myTeamKey = generateTeamKey(myTeam);
    const opponentNamesByPosition = {};
    opponentTeam.knights.forEach(knight => {
        opponentNamesByPosition[knight.position] = knight.name;
    });
    
    battlesDB.forEach(battle => {
        try {
            const enemyTeam = battle.ataque;
            const opponentTeamInBattle = battle.defesa;
            
            // Verificar se o meu time está nesta batalha
            const opponentKey = generateTeamKey(opponentTeamInBattle);
            
            if (opponentKey === myTeamKey) {
                // Verificar se o time inimigo nesta batalha atende à condição 3
                let exactMatches = 0;
                
                for (let pos = 1; pos <= 5; pos++) {
                    const knightInBattle = enemyTeam.find(k => k.posicao === pos);
                    const originalKnightName = opponentNamesByPosition[pos];
                    
                    if (knightInBattle && originalKnightName && knightInBattle.nome === originalKnightName) {
                        exactMatches++;
                    }
                }
                
                if (exactMatches >= 4) {
                    battles.push(battle);
                }
            }
            
            // Verificar o outro lado também
            const enemyKey = generateTeamKey(enemyTeam);
            if (enemyKey === myTeamKey) {
                let exactMatches = 0;
                
                for (let pos = 1; pos <= 5; pos++) {
                    const knightInBattle = opponentTeamInBattle.find(k => k.posicao === pos);
                    const originalKnightName = opponentNamesByPosition[pos];
                    
                    if (knightInBattle && originalKnightName && knightInBattle.nome === originalKnightName) {
                        exactMatches++;
                    }
                }
                
                if (exactMatches >= 4) {
                    battles.push(battle);
                }
            }
        } catch (error) {
            return;
        }
    });
    
    return battles;
}

// Função para obter a melhor formação de cada condição (com critérios melhorados)
// Função para obter a melhor formação de cada condição (com critérios melhorados)
function getBestFormationForEachCondition(condition1Results, condition2Results, condition3Results, opponentPower) {
    // Função para filtrar e ordenar resultados de qualquer condição
    const filterAndSortResults = (results, conditionNumber) => {
        console.log(`🔍 Filtrando e ordenando ${results.length} formações da Condição ${conditionNumber}...`);
        
        if (results.length === 0) {
            console.log(`   ⚠️  Nenhuma formação para filtrar`);
            return null;
        }
        
        // Primeiro, log todas as formações para debug
        results.forEach((result, idx) => {
            console.log(`   Formação ${idx + 1}: ${result.team.map(k => k.name).join(', ')}`);
            console.log(`     Win Rate: ${result.stats?.winRate?.toFixed(1) || 0}% em ${result.battles?.length || 0} batalhas`);
            if (conditionNumber === 2 && result.confrontationScore) {
                console.log(`     Pontuação de confrontos: ${result.confrontationScore.toFixed(2)}`);
            }
        });
        
        const filtered = results
            .filter(result => {
                // Filtro mais permissivo
                const hasBattles = result.battles && result.battles.length >= 1;
                const hasStats = result.stats && typeof result.stats.winRate === 'number';
                const isValid = hasBattles && hasStats;
                
                if (!isValid) {
                    console.log(`   ❌ Removida: ${result.team?.map(k => k.name).join(', ') || 'Formação desconhecida'}`);
                    console.log(`     Motivo: hasBattles=${hasBattles}, hasStats=${hasStats}`);
                }
                
                return isValid;
            })
            .sort((a, b) => {
                // 1. Usar o score completo para ordenação principal
                const scoreA = calculateFormationScore(a);
                const scoreB = calculateFormationScore(b);
                
                if (Math.abs(scoreB - scoreA) > 0.01) {
                    return scoreB - scoreA;
                }
                
                // 2. Desempate por win rate
                if (Math.abs(b.stats.winRate - a.stats.winRate) > 0.1) {
                    return b.stats.winRate - a.stats.winRate;
                }
                
                // 3. Desempate por número de batalhas
                if (b.battles.length !== a.battles.length) {
                    return b.battles.length - a.battles.length;
                }
                
                // 4. Desempate por % de 3⭐
                const threeStarA = a.stats.starDistribution && a.stats.starDistribution[3] ? 
                    a.stats.starDistribution[3].pct : 0;
                const threeStarB = b.stats.starDistribution && b.stats.starDistribution[3] ? 
                    b.stats.starDistribution[3].pct : 0;
                
                if (Math.abs(threeStarB - threeStarA) > 0.1) {
                    return threeStarB - threeStarA;
                }
                
                // 5. Desempate por diferença de poder
                const diffA = Math.abs(a.powerDifference || 0);
                const diffB = Math.abs(b.powerDifference || 0);
                return diffA - diffB;
            });
        
        console.log(`✅ Condição ${conditionNumber}: ${filtered.length} formações após filtro`);
        
        if (filtered.length > 0) {
            const best = filtered[0];
            console.log(`🏆 Melhor formação: ${best.team.map(k => k.name).join(', ')}`);
            console.log(`   Score: ${calculateFormationScore(best).toFixed(2)}`);
            console.log(`   Win Rate: ${best.stats.winRate.toFixed(1)}% em ${best.battles.length} batalhas`);
            console.log(`   Estrelas: 3⭐ ${(best.stats.starDistribution && best.stats.starDistribution[3] ? best.stats.starDistribution[3].pct : 0).toFixed(1)}%, 2⭐ ${(best.stats.starDistribution && best.stats.starDistribution[2] ? best.stats.starDistribution[2].pct : 0).toFixed(1)}%`);
            if (conditionNumber === 2 && best.confrontationScore) {
                console.log(`   Pontuação de confrontos: ${best.confrontationScore.toFixed(2)}`);
            }
            return best;
        } else {
            console.log(`   ⚠️  Nenhuma formação passou no filtro`);
            return null;
        }
    };
    
    console.log('\n=== 🏆 SELEÇÃO DAS MELHORES FORMAÇÕES ===');
    
    const bestCondition1 = filterAndSortResults(condition1Results, 1);
    const bestCondition2 = filterAndSortResults(condition2Results, 2);
    const bestCondition3 = filterAndSortResults(condition3Results, 3);
    
    console.log(`\n📊 RESUMO FINAL:`);
    console.log(`   Condição 1: ${bestCondition1 ? `${bestCondition1.stats.winRate.toFixed(1)}% win rate (Score: ${calculateFormationScore(bestCondition1).toFixed(2)})` : 'Nenhuma'}`);
    console.log(`   Condição 2: ${bestCondition2 ? `${bestCondition2.stats.winRate.toFixed(1)}% win rate (Score: ${calculateFormationScore(bestCondition2).toFixed(2)})` : 'Nenhuma'}`);
    console.log(`   Condição 3: ${bestCondition3 ? `${bestCondition3.stats.winRate.toFixed(1)}% win rate (Score: ${calculateFormationScore(bestCondition3).toFixed(2)})` : 'Nenhuma'}`);
    
    return {
        condition1: bestCondition1,
        condition2: bestCondition2,
        condition3: bestCondition3
    };
}

// FUNÇÃO PRINCIPAL DE ANÁLISE - VERSÃO COM CONDIÇÕES CORRIGIDAS
function performAdvancedAnalysis(opponentTeam, myData) {
    console.clear();
    console.log('=== 🎯 ANÁLISE AVANÇADA INICIADA (CONDIÇÕES CORRIGIDAS) ===');

    try {
        // 1. Analisar CONDICÃO 1: Time exato COM/SEM estigma exato
        console.log('🎯 Analisando Condição 1 (Time Exato com estigma)...');
        const condition1Analysis = analyzeCondition1WithStigma(opponentTeam, myData);
        const condition1Results = condition1Analysis.results;
        
        console.log(`📊 Condição 1: ${condition1Results.length} formações encontradas`);
        console.log(`   Filtro usado: ${condition1Analysis.usedExactStigma ? 'Estigma Exato' : 'Time Exato (sem filtro de estigma)'}`);
        console.log(`   Batalhas com estigma exato: ${condition1Analysis.exactStigmaCount}`);
        
        // 2. Analisar CONDICÃO 2: Front exato + back mesmos cavaleiros (ordem pode ser diferente)
        console.log('🎯 Analisando Condição 2 (Front Exato + Back Mesmos Cavaleiros)...');
        const condition2Results = analyzeCondition2(opponentTeam, myData);
        
        // 3. Analisar CONDICÃO 3: 4 cavaleiros exatos + 1 coringa
        console.log('🎯 Analisando Condição 3 (4 Exatos + 1 Coringa)...');
        const condition3Results = analyzeCondition3(opponentTeam, myData);
        
        // 4. Obter melhor formação de cada condição
        const bestFormations = getBestFormationForEachCondition(
            condition1Results, 
            condition2Results, 
            condition3Results, 
            opponentTeam.power
        );
        
        // 5. Calcular estatísticas totais
        const totalCondition1Occurrences = condition1Results.reduce((sum, r) => sum + r.battles.length, 0);
        const totalCondition2Occurrences = condition2Results.reduce((sum, r) => sum + r.battles.length, 0);
        const totalCondition3Occurrences = condition3Results.reduce((sum, r) => sum + r.battles.length, 0);
        const totalOccurrences = totalCondition1Occurrences + totalCondition2Occurrences + totalCondition3Occurrences;
        
        console.log(`📈 Estatísticas Totais:`);
        console.log(`   Condição 1: ${totalCondition1Occurrences} ocorrências (${condition1Analysis.usedExactStigma ? 'com estigma exato' : 'time exato apenas'})`);
        console.log(`   Condição 2: ${totalCondition2Occurrences} ocorrências`);
        console.log(`   Condição 3: ${totalCondition3Occurrences} ocorrências`);
        console.log(`   Total: ${totalOccurrences} ocorrências`);
        
        // 6. Determinar qual condição tem a melhor formação (usando o sistema de score)
        let overallBest = null;
        let bestCondition = 0;

        console.log('\n=== 🏁 ESCOLHA DA MELHOR FORMAÇÃO GERAL ===');

        [bestFormations.condition1, bestFormations.condition2, bestFormations.condition3].forEach((formation, index) => {
            if (formation) {
                const condition = index + 1;
                const score = calculateFormationScore(formation);
                
                console.log(`   Condição ${condition}: Score ${score.toFixed(2)} - ${formation.team.map(k => k.name).join(', ')}`);
                if (condition === 1 && formation.hasExactStigma !== undefined) {
                    console.log(`     ${formation.hasExactStigma ? '✅ COM estigma exato' : '⚠️  SEM estigma exato'}`);
                }
                
                if (!overallBest || score > calculateFormationScore(overallBest)) {
                    overallBest = formation;
                    bestCondition = condition;
                    console.log(`     ⭐ NOVA MELHOR FORMAÇÃO!`);
                }
            }
        });
        
        // 8. Preparar resultado final
        const finalResult = {
            // Resultados por condição
            condition1: {
                results: condition1Results,
                bestResult: bestFormations.condition1,
                totalOccurrences: totalCondition1Occurrences,
                usedExactStigma: condition1Analysis.usedExactStigma,
                exactStigmaCount: condition1Analysis.exactStigmaCount
            },
            condition2: {
                results: condition2Results,
                bestResult: bestFormations.condition2,
                totalOccurrences: totalCondition2Occurrences
            },
            condition3: {
                results: condition3Results,
                bestResult: bestFormations.condition3,
                totalOccurrences: totalCondition3Occurrences
            },
            // Melhor formação geral
            bestOverall: overallBest,
            bestCondition: bestCondition,
            
            // Resumo
            summary: {
                totalBattlesAnalyzed: battlesDB.length,
                totalOccurrences: totalOccurrences,
                condition1Formations: condition1Results.length,
                condition2Formations: condition2Results.length,
                condition3Formations: condition3Results.length,
                bestOverallTeam: overallBest?.team || null,
                bestOverallWinRate: overallBest?.stats?.winRate || 0,
                bestOverallCondition: bestCondition,
                condition1StigmaFilter: condition1Analysis.usedExactStigma ? 'Exato' : 'Não',
                note: totalOccurrences >= 3 ? 
                    'Análise concluída com sucesso' : 
                    `Apenas ${totalOccurrences} ocorrências encontradas (mínimo recomendado: 3)`
            }
        };
        
        console.log('✅ Análise concluída');
        console.log(`🏆 Melhor formação geral: Condição ${bestCondition}`);
        if (overallBest) {
            console.log(`📊 Win rate: ${overallBest.stats.winRate.toFixed(1)}%`);
            console.log(`👥 Cavaleiros: ${overallBest.team.map(k => k.name).join(', ')}`);
            console.log(`🛡️ Estigma recomendado: ${overallBest.bestStigmaName || 'Poder de Deslizamento'}`);
            if (bestCondition === 1 && overallBest.hasExactStigma !== undefined) {
                console.log(`🎯 Estigma do inimigo: ${overallBest.hasExactStigma ? 'Correspondente' : 'Diferente'}`);
            }
        } else {
            console.log('⚠️  Nenhuma formação adequada encontrada');
        }

        return finalResult;
        
    } catch (error) {
        console.error('❌ ERRO NA ANÁLISE:', error);
        console.error('Stack trace:', error.stack);
        return createEmptyResult(`Erro na análise: ${error.message}`);
    }
}

// FUNÇÕES AUXILIARES OTIMIZADAS

// Função para encontrar batalhas com time inimigo exato E estigma exato
function findExactEnemyBattlesWithExactStigma(opponentTeam) {
    const exactBattles = [];
    const opponentKey = generateTeamKey(opponentTeam.knights);
    
    for (const battle of battlesDB) {
        try {
            if (!battle.ataque || !battle.defesa || 
                battle.ataque.length !== 5 || battle.defesa.length !== 5) {
                continue;
            }
            
            const attackKey = generateTeamKey(battle.ataque);
            const defenseKey = generateTeamKey(battle.defesa);
            
            if (attackKey === opponentKey) {
                // Verificar se o estigma também é exato (time inimigo está no ataque)
                const enemyStigma = battle.estigma_ataque;
                if (enemyStigma && enemyStigma.id === opponentTeam.stigma.id) {
                    exactBattles.push({
                        battle: battle,
                        enemyTeam: battle.ataque,
                        opponentTeamInBattle: battle.defesa,
                        hasExactStigma: true
                    });
                }
            } else if (defenseKey === opponentKey) {
                // Verificar se o estigma também é exato (time inimigo está na defesa)
                const enemyStigma = battle.estigma_defesa;
                if (enemyStigma && enemyStigma.id === opponentTeam.stigma.id) {
                    exactBattles.push({
                        battle: battle,
                        enemyTeam: battle.defesa,
                        opponentTeamInBattle: battle.ataque,
                        hasExactStigma: true
                    });
                }
            }
        } catch (error) {
            continue;
        }
    }
    
    return exactBattles;
}

function findExactEnemyBattles(opponentTeam, requireExactStigma = false) {
    const exactBattles = [];
    const opponentKey = generateTeamKey(opponentTeam.knights);
    
    for (const battle of battlesDB) {
        try {
            if (!battle.ataque || !battle.defesa || 
                battle.ataque.length !== 5 || battle.defesa.length !== 5) {
                continue;
            }
            
            const attackKey = generateTeamKey(battle.ataque);
            const defenseKey = generateTeamKey(battle.defesa);
            
            if (attackKey === opponentKey) {
                const hasExactStigma = battle.estigma_ataque && 
                    battle.estigma_ataque.id === opponentTeam.stigma.id;
                
                if (!requireExactStigma || hasExactStigma) {
                    exactBattles.push({
                        battle: battle,
                        enemyTeam: battle.ataque,
                        opponentTeamInBattle: battle.defesa,
                        hasExactStigma: hasExactStigma
                    });
                }
            } else if (defenseKey === opponentKey) {
                const hasExactStigma = battle.estigma_defesa && 
                    battle.estigma_defesa.id === opponentTeam.stigma.id;
                
                if (!requireExactStigma || hasExactStigma) {
                    exactBattles.push({
                        battle: battle,
                        enemyTeam: battle.defesa,
                        opponentTeamInBattle: battle.ataque,
                        hasExactStigma: hasExactStigma
                    });
                }
            }
        } catch (error) {
            continue;
        }
    }
    
    return exactBattles;
}

function findBattlesForExactTeam(myTeam, opponentTeam, requireExactStigma = false) {
    const battles = [];
    const myTeamKey = generateTeamKey(myTeam);
    const opponentKey = generateTeamKey(opponentTeam.knights);
    
    battlesDB.forEach(battle => {
        try {
            const attackKey = generateTeamKey(battle.ataque);
            const defenseKey = generateTeamKey(battle.defesa);
            
            // Verificar se há estigma exato quando necessário
            let hasExactStigma = false;
            if (requireExactStigma) {
                if (attackKey === opponentKey) {
                    hasExactStigma = battle.estigma_ataque && 
                        battle.estigma_ataque.id === opponentTeam.stigma.id;
                } else if (defenseKey === opponentKey) {
                    hasExactStigma = battle.estigma_defesa && 
                        battle.estigma_defesa.id === opponentTeam.stigma.id;
                }
            }
            
            // Verificar combinação exata com ou sem estigma
            if ((attackKey === myTeamKey && defenseKey === opponentKey) ||
                (defenseKey === myTeamKey && attackKey === opponentKey)) {
                
                if (!requireExactStigma || hasExactStigma) {
                    battles.push(battle);
                }
            }
        } catch (error) {
            return;
        }
    });
    
    return battles;
}

function findBattlesForTeamCondition2(myTeam, opponentTeam) {
    const battles = [];
    const myTeamKey = generateTeamKey(myTeam);
    
    battlesDB.forEach(battle => {
        try {
            const attackKey = generateTeamKey(battle.ataque);
            const defenseKey = generateTeamKey(battle.defesa);
            const opponentKey = generateTeamKey(opponentTeam.knights);
            
            if (attackKey === opponentKey || defenseKey === opponentKey) {
                const { enemyTeam, opponentTeamInBattle } = identifyTeamsInBattle(battle, opponentTeam);
                
                if (checkCondition2(enemyTeamInBattle, originalOpponentTeam)) {
                    const opponentKeyInBattle = generateTeamKey(opponentTeamInBattle);
                    
                    if (opponentKeyInBattle === myTeamKey) {
                        battles.push(battle);
                    }
                }
            }
        } catch (error) {
            return;
        }
    });
    
    return battles;
}

function identifyTeamsInBattle(battle, opponentTeam) {
    try {
        if (!battle.ataque || !battle.defesa) {
            return { enemyTeam: null, opponentTeamInBattle: null };
        }
        
        const opponentKey = generateTeamKey(opponentTeam.knights);
        const attackKey = generateTeamKey(battle.ataque);
        
        if (attackKey === opponentKey) {
            return {
                enemyTeam: battle.ataque,
                opponentTeamInBattle: battle.defesa
            };
        } else {
            return {
                enemyTeam: battle.defesa,
                opponentTeamInBattle: battle.ataque
            };
        }
    } catch (error) {
        return { enemyTeam: null, opponentTeamInBattle: null };
    }
}

function checkIfTeamUsesMyKnights(teamInBattle, myKnights) {
    const myKnightNames = myKnights.map(k => k.name);
    return teamInBattle.every(knight => myKnightNames.includes(knight.nome));
}

function extractTeamWithPositions(teamInBattle, myKnights) {
    const myTeam = [];
    
    teamInBattle.forEach(knightInBattle => {
        const myKnight = myKnights.find(k => k.name === knightInBattle.nome);
        
        if (myKnight) {
            myTeam.push({
                ...myKnight,
                position: knightInBattle.posicao,
                posicao: knightInBattle.posicao,
                nome: myKnight.name
            });
        }
    });
    
    return myTeam.sort((a, b) => a.position - b.position);
}

function filterAndSortCondition1Results(results, opponentPower) {
    return results
        .filter(result => {
            return result.battles.length >= 1 && result.stats.winRate >= 30;
        })
        .sort((a, b) => {
            if (b.battles.length !== a.battles.length) {
                return b.battles.length - a.battles.length;
            }
            return b.stats.winRate - a.stats.winRate;
        });
}

function createEmptyResult(note) {
    return {
        condition1: {
            results: [],
            bestResult: null,
            totalOccurrences: 0
        },
        condition2: {
            results: [],
            bestResult: null,
            totalOccurrences: 0
        },
        condition3: {
            results: [],
            bestResult: null,
            totalOccurrences: 0
        },
        bestOverall: null,
        bestCondition: 0,
        summary: {
            totalBattlesAnalyzed: 0,
            totalOccurrences: 0,
            condition1Formations: 0,
            condition2Formations: 0,
            condition3Formations: 0,
            bestOverallTeam: null,
            bestOverallWinRate: 0,
            bestOverallCondition: 0,
            note: note
        }
    };
}

// FUNÇÃO generateTeamKey - VERSÃO FINAL SIMPLIFICADA
function generateTeamKey(knights) {
    if (!knights || !Array.isArray(knights)) return '';
    
    try {
        const formattedKnights = knights.map(knight => {
            if (!knight) return null;
            
            // Obter posição
            let position = undefined;
            if (knight.posicao !== undefined) {
                position = parseInt(knight.posicao);
            } else if (knight.position !== undefined) {
                position = parseInt(knight.position);
            }
            
            // Obter nome
            let name = undefined;
            if (knight.nome !== undefined) {
                name = String(knight.nome).trim();
            } else if (knight.name !== undefined) {
                name = String(knight.name).trim();
            }
            
            if (isNaN(position) || !name) return null;
            
            return { position, name };
        }).filter(k => k !== null);
        
        if (formattedKnights.length !== 5) return '';
        
        formattedKnights.sort((a, b) => a.position - b.position);
        
        return formattedKnights.map(k => `${k.position}:${k.name}`).join('|');
        
    } catch (error) {
        return '';
    }
}

function arraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) return false;
    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();
    return sorted1.every((value, index) => value === sorted2[index]);
}

// FUNÇÃO DE ANÁLISE DE PODER COMPLETA
function analyzePowerForTeam(myTeam, opponentTeam, myData) {
    const powerAnalysis = {
        class1: {
            estimatedPower: 0,
            difference: 0,
            category: '',
            stigmaRecommendation: null
        },
        class2: {
            estimatedPower: 0,
            difference: 0,
            category: '',
            stigmaRecommendation: null
        },
        bestClass: null,
        recommendation: '',
        bestStigma: null,
        bestStigmaId: null,
        bestStigmaName: '',
        bestStigmaClass: null  // Adicionar esta linha
    };
    
    // Analisar qual estigma teve melhor desempenho nas batalhas
    const bestStigmaAnalysis = analyzeBestStigmaForTeam(myTeam, opponentTeam);
    
    // Calcular poder para Classe 1 com o nível CORRETO de estigma
    powerAnalysis.class1.estimatedPower = estimateTeamPowerAccurate(myTeam, myData, true);
    powerAnalysis.class1.difference = 
        ((powerAnalysis.class1.estimatedPower - opponentTeam.power) / opponentTeam.power) * 100;
    
    // Calcular poder para Classe 2 com o nível CORRETO de estigma
    powerAnalysis.class2.estimatedPower = estimateTeamPowerAccurate(myTeam, myData, false);
    powerAnalysis.class2.difference = 
        ((powerAnalysis.class2.estimatedPower - opponentTeam.power) / opponentTeam.power) * 100;
    
    // Classificar diferenças
    powerAnalysis.class1.category = classifyPowerDifference(powerAnalysis.class1.difference);
    powerAnalysis.class2.category = classifyPowerDifference(powerAnalysis.class2.difference);
    
    // Determinar melhor classe
    const class1Score = calculatePowerScore(powerAnalysis.class1);
    const class2Score = calculatePowerScore(powerAnalysis.class2);
    
    // VERIFICAR QUAL ESTIGMA FOI RECOMENDADO E SUA CLASSE
    let recommendedStigma = null;
    let recommendedStigmaClass = null;
    
    if (bestStigmaAnalysis.overall) {
        recommendedStigma = bestStigmaAnalysis.overall;
        recommendedStigmaClass = getStigmaClass(recommendedStigma.id);
    } else {
        // Se não houver dados, usar o primeiro estigma da Classe 1
        recommendedStigma = {
            id: 1,
            name: 'Poder de Deslizamento',
            class: 1
        };
        recommendedStigmaClass = 1;
    }
    
    // Ajustar a classe recomendada se necessário
    // Se o melhor estigma geral for da Classe 2, usar Classe 2
    if (recommendedStigmaClass === 2) {
        powerAnalysis.bestClass = 2;
        powerAnalysis.recommendation = `Use Estigma Classe 2 (Nível ${myData.stigmaClass2})`;
    } else {
        // Se o melhor estigma geral for da Classe 1, escolher a melhor classe baseada no score de poder
        if (class1Score > class2Score) {
            powerAnalysis.bestClass = 1;
            powerAnalysis.recommendation = `Use Estigma Classe 1 (Nível ${myData.stigmaClass1})`;
        } else {
            powerAnalysis.bestClass = 2;
            powerAnalysis.recommendation = `Use Estigma Classe 2 (Nível ${myData.stigmaClass2})`;
            // Se escolher Classe 2, usar o melhor estigma da Classe 2 se disponível
            if (bestStigmaAnalysis.class2) {
                recommendedStigma = bestStigmaAnalysis.class2;
                recommendedStigmaClass = 2;
            }
        }
    }
    
    // Determinar estigma específico
    powerAnalysis.bestStigmaId = recommendedStigma.id;
    powerAnalysis.bestStigmaName = recommendedStigma.name;
    powerAnalysis.bestStigmaClass = recommendedStigmaClass;
    powerAnalysis.recommendation += ` - ${recommendedStigma.name}`;
    
    return powerAnalysis;
}

// ESTIMAÇÃO DE PODER PRECISA (usando o mesmo modelo do botão)
function estimateTeamPowerAccurate(myTeam, myData, useClass1) {
    try {
        // Converter para formato do modelo
        const knightsForModel = myTeam.map(knight => ({
            id: knight.id,
            nome: knight.name,
            estrelas: knight.stars || 16,
            armadura: knight.armor || 0,
            constelacao: knight.constellation || 0,
            arayas: knight.arayas || 0,
            posicao: knight.position || 1
        }));
        
        // Extrair características
        const basicFeatures = extractFeaturesFromTeam(knightsForModel);
        const compositionFeatures = extractCompositionFeatures(knightsForModel);
        
        // Usar nível correto de estigma
        const stigmaLevel = useClass1 ? myData.stigmaClass1 : myData.stigmaClass2;
        
        // Vetor de características
        const featureVector = [
            basicFeatures.avg_stars,
            basicFeatures.avg_armor,
            basicFeatures.avg_constellation,
            basicFeatures.avg_arayas,
            myData.resonance,
            stigmaLevel,
            knightsForModel.length,
            basicFeatures.max_stars,
            basicFeatures.min_stars,
            basicFeatures.total_power_score,
            compositionFeatures.composition_uniqueness || 0,
            compositionFeatures.star_consistency || 0,
            compositionFeatures.armor_synergy || 0,
            compositionFeatures.constellation_synergy || 0,
            compositionFeatures.has_common_pair || 0,
            compositionFeatures.has_common_trio || 0,
            compositionFeatures.role_variety || 0
        ];
        
        // Fazer predição com o modelo
        if (powerEstimationModel && powerEstimationModel.weights) {
            const estimatedPower = predictWithModel(powerEstimationModel, featureVector);
            return roundEstimatedPowerSmart(estimatedPower);
        }
        
    } catch (error) {
        console.error('Erro na estimativa de poder:', error);
    }
    
    // Fallback: cálculo simples
    return calculateSimplePowerFallback(myTeam, myData, useClass1);
}

function calculateSimplePowerFallback(myTeam, myData, useClass1) {
    let totalPower = 0;
    
    myTeam.forEach(knight => {
        const knightPower = 
            (knight.stars || 16) * 10000 +
            (knight.armor || 0) * 500 +
            (knight.constellation || 0) * 1000 +
            (knight.arayas || 0) * 300;
        totalPower += knightPower;
    });
    
    totalPower += (myData.resonance || 0) * 1000;
    
    const stigmaLevel = useClass1 ? myData.stigmaClass1 : myData.stigmaClass2;
    totalPower += stigmaLevel * 5000;
    
    return totalPower;
}

function roundEstimatedPowerSmart(power) {
    if (!power || power <= 0) return 0;
    
    if (power >= 1000000) {
        const roundedTo100k = Math.round(power / 100000) * 100000;
        const remainder500k = power % 500000;
        
        if (remainder500k >= 450000) {
            return Math.ceil(power / 500000) * 500000;
        } else if (remainder500k >= 100000) {
            return roundedTo100k;
        } else {
            return Math.floor(power / 500000) * 500000;
        }
    } else {
        return Math.round(power / 10000) * 10000;
    }
}

function getStigmaClass(stigmaId) {
    // Estigmas 1-5 são Classe 1, 6-10 são Classe 2
    return stigmaId >= 1 && stigmaId <= 5 ? 1 : 2;
}

function analyzeBestStigmaForTeam(myTeam, opponentTeam) {
    const stigmaAnalysis = {
        class1: null,
        class2: null,
        overall: null
    };
    
    const battles = findBattlesForExactTeam(myTeam, opponentTeam);
    
    if (battles.length === 0) return stigmaAnalysis;
    
    const stigmaStats = {};
    
    battles.forEach(battle => {
        const isWin = determineIfMyTeamWon(battle, myTeam);
        const stigma = getStigmaForMyTeam(battle, myTeam);
        
        if (stigma && stigma.id) {
            const stigmaId = stigma.id;
            const stigmaClass = getStigmaClass(stigmaId);
            
            if (!stigmaStats[stigmaId]) {
                stigmaStats[stigmaId] = {
                    id: stigmaId,
                    name: stigma.nome || `Estigma ${stigmaId}`,
                    class: stigmaClass, // Adicionar a classe
                    level: stigma.nivel || 0,
                    wins: 0,
                    total: 0,
                    winRate: 0
                };
            }
            
            stigmaStats[stigmaId].total++;
            if (isWin) {
                stigmaStats[stigmaId].wins++;
            }
        }
    });
    
    // Encontrar o melhor estigma para cada classe
    let bestClass1Stigma = null;
    let bestClass1WinRate = 0;
    let bestClass2Stigma = null;
    let bestClass2WinRate = 0;
    let bestOverallStigma = null;
    let bestOverallWinRate = 0;
    
    Object.values(stigmaStats).forEach(stigma => {
        stigma.winRate = stigma.total > 0 ? (stigma.wins / stigma.total) * 100 : 0;
        
        // Melhor por classe
        if (stigma.class === 1 && stigma.winRate > bestClass1WinRate && stigma.total >= 2) {
            bestClass1WinRate = stigma.winRate;
            bestClass1Stigma = stigma;
        } else if (stigma.class === 2 && stigma.winRate > bestClass2WinRate && stigma.total >= 2) {
            bestClass2WinRate = stigma.winRate;
            bestClass2Stigma = stigma;
        }
        
        // Melhor geral
        if (stigma.winRate > bestOverallWinRate && stigma.total >= 2) {
            bestOverallWinRate = stigma.winRate;
            bestOverallStigma = stigma;
        }
    });
    
    stigmaAnalysis.class1 = bestClass1Stigma;
    stigmaAnalysis.class2 = bestClass2Stigma;
    stigmaAnalysis.overall = bestOverallStigma;
    
    return stigmaAnalysis;
}


function classifyPowerDifference(difference) {
    const absDiff = Math.abs(difference);
    
    if (absDiff <= 10) return 'EQUILIBRADO';
    else if (absDiff <= 20) return 'PEQUENA';
    else if (absDiff <= 35) return 'MODERADA';
    else if (absDiff <= 50) return 'GRANDE';
    else return 'EXTREMA';
}

function calculatePowerScore(powerClass) {
    const baseScore = 100 - Math.abs(powerClass.difference);
    const bonus = powerClass.difference > 0 ? 10 : 0;
    return baseScore + bonus;
}

// FUNÇÃO DE ANÁLISE DE ESTATÍSTICAS DETALHADA
function analyzeBattleStatsDetailed(battles, myTeam) {
    console.log(`🔍 Analisando ${battles.length} batalhas para o time:`, myTeam.map(k => k.name));
    
    const stats = {
        total: battles.length,
        wins: 0,
        losses: 0,
        winRate: 0,
        
        // Distribuição de estrelas NAS VITÓRIAS
        winStars: {
            1: { count: 0, pct: 0 },
            2: { count: 0, pct: 0 },
            3: { count: 0, pct: 0 }
        },
        
        // Adicionar starDistribution para derrotas também
        starDistribution: {
            0: { count: 0, pct: 0 },
            1: { count: 0, pct: 0 },
            2: { count: 0, pct: 0 },
            3: { count: 0, pct: 0 }
        },
        
        stigmaAnalysis: {},
        performance: 'RUIM'
    };
    
    // Contadores para debug
    let debugCount = 0;
    
    battles.forEach(battle => {
        debugCount++;
        
        // Verificar se o MEU time venceu
        const isMyTeamWin = determineIfMyTeamWon(battle, myTeam);
        
        if (isMyTeamWin) {
            stats.wins++;
            
            // Quando MEU time vence, verificar quantas estrelas ELE conseguiu
            const myTeamKey = generateTeamKey(myTeam);
            const attackKey = generateTeamKey(battle.ataque);
            
            let winnerStars = 0;
            
            if (myTeamKey === attackKey) {
                // Meu time é o ataque
                if (battle.resultado.vencedor === 'attack') {
                    winnerStars = battle.resultado.estrelas_vencedor || 0;
                }
            } else {
                // Meu time é a defesa
                if (battle.resultado.vencedor === 'defense') {
                    winnerStars = battle.resultado.estrelas_vencedor || 0;
                }
            }
            
            // Contar as estrelas (1, 2 ou 3)
            if (winnerStars >= 1 && winnerStars <= 3) {
                stats.winStars[winnerStars].count++;
                stats.starDistribution[winnerStars].count++;
            }
            
        } else {
            stats.losses++;
            // Contar como derrota (0 estrelas)
            stats.starDistribution[0].count++;
        }
        
        // Análise de estigma
        const stigma = getStigmaForMyTeam(battle, myTeam);
        if (stigma && stigma.id) {
            const stigmaId = stigma.id;
            if (!stats.stigmaAnalysis[stigmaId]) {
                stats.stigmaAnalysis[stigmaId] = {
                    name: stigma.nome || `Estigma ${stigmaId}`,
                    level: stigma.nivel || 0,
                    wins: 0,
                    total: 0,
                    winRate: 0,
                    // Adicionar distribuição de estrelas por estigma
                    starDistribution: {
                        0: { count: 0, pct: 0 },
                        1: { count: 0, pct: 0 },
                        2: { count: 0, pct: 0 },
                        3: { count: 0, pct: 0 }
                    }
                };
            }
            
            stats.stigmaAnalysis[stigmaId].total++;
            if (isMyTeamWin) {
                stats.stigmaAnalysis[stigmaId].wins++;
                
                // Contar estrelas para este estigma específico
                const myTeamKey = generateTeamKey(myTeam);
                const attackKey = generateTeamKey(battle.ataque);
                let winnerStars = 0;
                
                if (myTeamKey === attackKey) {
                    if (battle.resultado.vencedor === 'attack') {
                        winnerStars = battle.resultado.estrelas_vencedor || 0;
                    }
                } else {
                    if (battle.resultado.vencedor === 'defense') {
                        winnerStars = battle.resultado.estrelas_vencedor || 0;
                    }
                }
                
                if (winnerStars >= 1 && winnerStars <= 3) {
                    stats.stigmaAnalysis[stigmaId].starDistribution[winnerStars].count++;
                }
            } else {
                stats.stigmaAnalysis[stigmaId].starDistribution[0].count++;
            }
        }
    });
    
    // Calcular win rate
    stats.winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0;
    
    // Calcular % de estrelas nas vitórias
    Object.keys(stats.winStars).forEach(star => {
        stats.winStars[star].pct = stats.wins > 0 ? 
            (stats.winStars[star].count / stats.wins) * 100 : 0;
    });
    
    // Calcular % para starDistribution (inclui derrotas)
    Object.keys(stats.starDistribution).forEach(star => {
        stats.starDistribution[star].pct = stats.total > 0 ? 
            (stats.starDistribution[star].count / stats.total) * 100 : 0;
    });
    
    // Calcular win rate por estigma e % de estrelas
    Object.keys(stats.stigmaAnalysis).forEach(stigmaId => {
        const stigma = stats.stigmaAnalysis[stigmaId];
        stigma.winRate = stigma.total > 0 ? (stigma.wins / stigma.total) * 100 : 0;
        
        // Calcular % de estrelas para cada estigma
        Object.keys(stigma.starDistribution).forEach(star => {
            stigma.starDistribution[star].pct = stigma.total > 0 ? 
                (stigma.starDistribution[star].count / stigma.total) * 100 : 0;
        });
    });
    
    // Classificar desempenho
    if (stats.winRate >= 60) stats.performance = 'EXCELENTE';
    else if (stats.winRate >= 50) stats.performance = 'BOA';
    else if (stats.winRate >= 40) stats.performance = 'RAZOÁVEL';
    else if (stats.winRate >= 30) stats.performance = 'RUIM';
    else stats.performance = 'MUITO RUIM';
        
    console.log('📊 RESULTADO FINAL:');
    console.log(`   Total: ${stats.total} batalhas`);
    console.log(`   Vitórias: ${stats.wins}`);
    console.log(`   Derrotas: ${stats.losses}`);
    console.log(`   Win Rate: ${stats.winRate.toFixed(1)}%`);
    console.log(`   Estrelas nas vitórias:`);
    console.log(`     1⭐: ${stats.winStars[1].count} vitórias (${stats.winStars[1].pct.toFixed(1)}%)`);
    console.log(`     2⭐: ${stats.winStars[2].count} vitórias (${stats.winStars[2].pct.toFixed(1)}%)`);
    console.log(`     3⭐: ${stats.winStars[3].count} vitórias (${stats.winStars[3].pct.toFixed(1)}%)`);
    
    return stats;
}

function determineIfMyTeamWon(battle, myTeam) {
    try {
        const myTeamKey = generateTeamKey(myTeam);
        const attackKey = generateTeamKey(battle.ataque);
        const defenseKey = generateTeamKey(battle.defesa);
        
        if (myTeamKey === attackKey) {
            return battle.resultado.vencedor === 'attack';
        } else if (myTeamKey === defenseKey) {
            return battle.resultado.vencedor === 'defense';
        }
        
        return false;
    } catch (error) {
        console.error('Erro ao determinar vencedor:', error);
        return false;
    }
}

function getStarsForMyTeam(battle, myTeam) {
    try {
        const myTeamKey = generateTeamKey(myTeam);
        const attackKey = generateTeamKey(battle.ataque);
        const defenseKey = generateTeamKey(battle.defesa);
        
        console.log(`🔍 Buscando estrelas: Meu time: ${myTeamKey}`);
        console.log(`   Ataque: ${attackKey}, Defesa: ${defenseKey}`);
        
        if (myTeamKey === attackKey) {
            const stars = battle.resultado.estrelas_ataque || 0;
            console.log(`   ✅ Encontrado no ataque: ${stars} estrelas`);
            return stars;
        } else if (myTeamKey === defenseKey) {
            const stars = battle.resultado.estrelas_defesa || 0;
            console.log(`   ✅ Encontrado na defesa: ${stars} estrelas`);
            return stars;
        } else {
            console.warn(`   ❌ Time não encontrado na batalha`);
            return 0;
        }
    } catch (error) {
        console.error('Erro ao obter estrelas:', error);
        return 0;
    }
}

function getStigmaForMyTeam(battle, myTeam) {
    try {
        const myTeamKey = generateTeamKey(myTeam);
        const attackKey = generateTeamKey(battle.ataque);
        const defenseKey = generateTeamKey(battle.defesa);
        
        if (myTeamKey === attackKey) {
            return battle.estigma_ataque;
        } else if (myTeamKey === defenseKey) {
            return battle.estigma_defesa;
        }
    } catch (error) {
        return null;
    }
    return null;
}

function calculateReliability(occurrences, condition) {
    let level = 'INSUFICIENTE';
    let color = '#e74c3c';
    
    if (occurrences < 5) {
        level = 'INSUFICIENTE';
    } else if (occurrences <= 10) {
        level = 'MUITO RUIM';
    } else if (occurrences <= 15) {
        level = condition === 1 ? 'RUIM' : 'RUIM';
    } else if (occurrences <= 20) {
        level = condition === 1 ? 'RAZOÁVEL' : 
                condition === 2 ? 'RAZOÁVEL' : 'RUIM';
    } else if (occurrences <= 25) {
        level = condition === 1 ? 'BOA' : 
                condition === 2 ? 'BOA' : 'RAZOÁVEL';
    } else if (occurrences <= 30) {
        level = condition === 1 ? 'MUITO BOA' : 
                condition === 2 ? 'BOA' : 'RAZOÁVEL';
    } else {
        level = condition === 1 ? 'EXCELENTE' : 
                condition === 2 ? 'MUITO BOA' : 'BOA';
    }
    
    switch(condition) {
        case 1: color = '#27ae60'; break;
        case 2: color = '#f39c12'; break;
        case 3: color = '#e74c3c'; break;
    }
    
    return { level, color, occurrences };
}

// ============================================
// FUNÇÕES DO MODELO DE PODER (reutilizadas)
// ============================================

// Fazer predição com o modelo (do power-model.js)
function predictWithModel(model, featureVector) {
    if (!model || !model.weights) {
        console.warn('Modelo de poder não disponível');
        return 0;
    }
    
    // Normalizar features
    const normalizedFeatures = featureVector.map((value, idx) => 
        (value - model.featureMeans[idx]) / (model.featureStds[idx] || 1)
    );
    
    // Calcular predição normalizada
    let normalizedPrediction = model.bias;
    for (let i = 0; i < model.weights.length; i++) {
        normalizedPrediction += model.weights[i] * normalizedFeatures[i];
    }
    
    // Desnormalizar predição
    const prediction = normalizedPrediction * model.targetStd + model.targetMean;
    
    // Arredondar e garantir valor não negativo
    return Math.round(Math.max(0, prediction));
}

// Extrair características de um time (do power-model.js)
function extractFeaturesFromTeam(knights) {
    if (!knights || !Array.isArray(knights)) {
        return {
            avg_stars: 0,
            avg_armor: 0,
            avg_constellation: 0,
            avg_arayas: 0,
            max_stars: 0,
            min_stars: 0,
            total_power_score: 0,
            knight_count: 0
        };
    }
    
    const validKnights = knights.filter(k => k && (k.estrelas || k.stars));
    
    if (validKnights.length === 0) {
        return {
            avg_stars: 0,
            avg_armor: 0,
            avg_constellation: 0,
            avg_arayas: 0,
            max_stars: 0,
            min_stars: 0,
            total_power_score: 0,
            knight_count: 0
        };
    }
    
    const features = {
        avg_stars: 0,
        avg_armor: 0,
        avg_constellation: 0,
        avg_arayas: 0,
        max_stars: 0,
        min_stars: 16,
        total_power_score: 0,
        knight_count: validKnights.length
    };
    
    let totalStars = 0;
    let totalArmor = 0;
    let totalConstellation = 0;
    let totalArayas = 0;
    let totalPowerScore = 0;
    
    validKnights.forEach(knight => {
        const stars = knight.estrelas || knight.stars || 0;
        const armor = knight.armadura || knight.armor || 0;
        const constellation = knight.constelacao || knight.constellation || 0;
        const arayas = knight.arayas || 0;
        
        // Acumular totais
        totalStars += stars;
        totalArmor += armor;
        totalConstellation += constellation;
        totalArayas += arayas;
        
        // Atualizar min/max
        if (stars > features.max_stars) features.max_stars = stars;
        if (stars < features.min_stars) features.min_stars = stars;
        
        // Calcular score de poder individual
        const knightPowerScore = calculateKnightPowerScore(stars, armor, constellation, arayas);
        totalPowerScore += knightPowerScore;
    });
    
    // Calcular médias
    features.avg_stars = totalStars / validKnights.length;
    features.avg_armor = totalArmor / validKnights.length;
    features.avg_constellation = totalConstellation / validKnights.length;
    features.avg_arayas = totalArayas / validKnights.length;
    features.total_power_score = totalPowerScore;
    
    return features;
}

// Calcular score de poder individual do cavaleiro
function calculateKnightPowerScore(stars, armor, constellation, arayas) {
    return (
        (stars * 10000) +
        (armor * 500) +
        (constellation * 1000) +
        (arayas * 300)
    );
}

// Extrair características de COMPOSIÇÃO (do power-model.js)
function extractCompositionFeatures(knights) {
    if (!knights || knights.length < 5) {
        return {
            composition_uniqueness: 0,
            star_consistency: 0,
            armor_synergy: 0,
            constellation_synergy: 0,
            has_common_pair: 0,
            has_common_trio: 0,
            role_variety: 0
        };
    }
    
    const features = {
        composition_uniqueness: 1,
        star_consistency: 0,
        armor_synergy: 0,
        constellation_synergy: 0,
        has_common_pair: 0,
        has_common_trio: 0,
        role_variety: 0
    };
    
    // Analisar consistência de estrelas
    const stars = knights.map(k => k.estrelas || k.stars || 0);
    const starStdDev = calculateStandardDeviation(stars);
    features.star_consistency = 1 / (1 + starStdDev);
    
    // Analisar sinergia de armadura
    const armors = knights.map(k => k.armadura || k.armor || 0);
    const highArmorCount = armors.filter(a => a >= 20).length;
    features.armor_synergy = highArmorCount / armors.length;
    
    // Analisar sinergia de constelação
    const constellations = knights.map(k => k.constelacao || k.constellation || 0);
    const avgConstellation = constellations.reduce((a, b) => a + b, 0) / constellations.length;
    features.constellation_synergy = avgConstellation / 10;
    
    // Analisar variedade de papéis
    const knightIds = knights.map(k => k.id);
    const uniqueIds = new Set(knightIds);
    features.role_variety = uniqueIds.size / 5;
    
    return features;
}

// Calcular desvio padrão
function calculateStandardDeviation(numbers) {
    const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
    const variance = numbers.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / numbers.length;
    return Math.sqrt(variance);
}

// Função para calcular pontuação baseada nos confrontos do front (posições 1 e 2)
function calculateFrontConfrontationScore(myTeam, opponentTeam, frontConfrontations) {
    let totalScore = 0;
    let validConfrontations = 0;
    
    // Para cada cavaleiro do front inimigo (posições 1 e 2)
    opponentTeam.knights.forEach(opponentKnight => {
        if (opponentKnight.position <= 2) {
            // Encontrar meu cavaleiro que enfrenta este oponente
            const myFacingKnight = myTeam.find(k => k.position === opponentKnight.position);
            if (myFacingKnight) {
                const key = `${opponentKnight.position}:${opponentKnight.name}_vs_${myFacingKnight.name}`;
                const confrontation = frontConfrontations.get(key);
                
                if (confrontation && confrontation.total > 0) {
                    const winRate = (confrontation.wins / confrontation.total) * 100;
                    totalScore += winRate;
                    validConfrontations++;
                    
                    console.log(`   Front - Posição ${opponentKnight.position}: ${opponentKnight.name} vs ${myFacingKnight.name}: ${winRate.toFixed(1)}%`);
                } else {
                    console.log(`   Front - Posição ${opponentKnight.position}: ${opponentKnight.name} vs ${myFacingKnight.name}: Sem dados`);
                }
            }
        }
    });
    
    // Pontuação média dos confrontos do front
    const avgScore = validConfrontations > 0 ? totalScore / validConfrontations : 50; // 50% como default
    
    // Bônus por ter dados de confronto no front
    const dataBonus = validConfrontations * 10; // Front é mais importante
    
    return Math.min(100, avgScore + dataBonus);
}

// Função para calcular pontuação baseada nos confrontos do back (posições 3, 4, 5)
function calculateBackConfrontationScore(myTeam, opponentTeam, backConfrontations) {
    let totalScore = 0;
    let validConfrontations = 0;
    
    // Para cada cavaleiro do back inimigo (posições 3, 4, 5)
    opponentTeam.knights.forEach(opponentKnight => {
        if (opponentKnight.position >= 3) {
            // Encontrar meu cavaleiro que enfrenta este oponente
            const myFacingKnight = myTeam.find(k => k.position === opponentKnight.position);
            if (myFacingKnight) {
                const key = `${opponentKnight.position}:${opponentKnight.name}_vs_${myFacingKnight.name}`;
                const confrontation = backConfrontations.get(key);
                
                if (confrontation && confrontation.total > 0) {
                    const winRate = (confrontation.wins / confrontation.total) * 100;
                    totalScore += winRate;
                    validConfrontations++;
                    
                    console.log(`   Back - Posição ${opponentKnight.position}: ${opponentKnight.name} vs ${myFacingKnight.name}: ${winRate.toFixed(1)}%`);
                } else {
                    console.log(`   Back - Posição ${opponentKnight.position}: ${opponentKnight.name} vs ${myFacingKnight.name}: Sem dados`);
                }
            }
        }
    });
    
    // Pontuação média dos confrontos do back
    const avgScore = validConfrontations > 0 ? totalScore / validConfrontations : 50; // 50% como default
    
    // Bônus por ter dados de confronto
    const dataBonus = validConfrontations * 5;
    
    return Math.min(100, avgScore + dataBonus);
}

function calculateStatsWithRecommendedStigma(stats, powerAnalysis) {
    // Inicializar estatísticas
    const statsWithStigma = {
        wins: 0,
        losses: 0,
        total: 0,
        winRate: 0,
        starDistribution: {
            0: { count: 0, pct: 0 },
            1: { count: 0, pct: 0 },
            2: { count: 0, pct: 0 },
            3: { count: 0, pct: 0 }
        },
        battleCount: 0
    };
    
    // Verificar se temos análise de estigma
    if (stats.stigmaAnalysis && powerAnalysis.bestStigmaId) {
        const stigmaData = stats.stigmaAnalysis[powerAnalysis.bestStigmaId];
        
        if (stigmaData) {
            // Usar os dados específicos deste estigma
            statsWithStigma.wins = stigmaData.wins;
            statsWithStigma.total = stigmaData.total;
            statsWithStigma.losses = stigmaData.total - stigmaData.wins;
            statsWithStigma.winRate = stigmaData.winRate;
            statsWithStigma.battleCount = stigmaData.total;
            
            // Copiar distribuição de estrelas para este estigma
            if (stigmaData.starDistribution) {
                Object.keys(stigmaData.starDistribution).forEach(star => {
                    statsWithStigma.starDistribution[star] = {
                        count: stigmaData.starDistribution[star].count || 0,
                        pct: stigmaData.starDistribution[star].pct || 0
                    };
                });
            }
        }
    }
    
    // Se não encontrou dados específicos, usar as estatísticas gerais
    if (statsWithStigma.total === 0) {
        statsWithStigma.wins = stats.wins;
        statsWithStigma.losses = stats.losses;
        statsWithStigma.total = stats.total;
        statsWithStigma.winRate = stats.winRate;
        statsWithStigma.battleCount = stats.total;
        
        // Copiar distribuição geral
        if (stats.starDistribution) {
            Object.keys(stats.starDistribution).forEach(star => {
                statsWithStigma.starDistribution[star] = {
                    count: stats.starDistribution[star].count || 0,
                    pct: stats.starDistribution[star].pct || 0
                };
            });
        }
        
        statsWithStigma.battleCount = 0; // Não foram encontradas batalhas com este estigma
    }
    
    return statsWithStigma;
}

// Nova função para calcular estatísticas por faixa de diferença de poder
function calculateStatsWithPowerDiffRange(stats, battles, myTeam, opponentTeam, currentPowerDiff) {
    // Inicializar estatísticas
    const statsWithPowerDiff = {
        wins: 0,
        losses: 0,
        total: 0,
        winRate: 0,
        starDistribution: {
            0: { count: 0, pct: 0 },
            1: { count: 0, pct: 0 },
            2: { count: 0, pct: 0 },
            3: { count: 0, pct: 0 }
        },
        battleCount: 0,
        powerDiffRange: getPowerDiffRangeDescription(currentPowerDiff)
    };
    
    if (!battles || battles.length === 0) {
        return statsWithPowerDiff;
    }
    
    // Determinar faixa de diferença de poder
    const powerDiffRange = getPowerDiffRange(currentPowerDiff);
    
    // Filtrar batalhas pela faixa de diferença de poder
    const filteredBattles = battles.filter(battle => {
        try {
            const myTeamKey = generateTeamKey(myTeam);
            const attackKey = generateTeamKey(battle.ataque);
            const defenseKey = generateTeamKey(battle.defesa);
            
            let myPower = 0;
            let opponentPower = 0;
            
            if (attackKey === myTeamKey) {
                // Meu time é o atacante
                myPower = battle.poder_ataque || 0;
                opponentPower = battle.poder_defesa || 0;
            } else if (defenseKey === myTeamKey) {
                // Meu time é o defensor
                myPower = battle.poder_defesa || 0;
                opponentPower = battle.poder_ataque || 0;
            } else {
                return false;
            }
            
            // Calcular diferença de poder
            if (opponentPower > 0) {
                const diffPercentage = ((myPower - opponentPower) / opponentPower) * 100;
                return isInPowerDiffRange(diffPercentage, powerDiffRange);
            }
            return false;
        } catch (error) {
            console.error('Erro ao filtrar batalha por diferença de poder:', error);
            return false;
        }
    });
    
    statsWithPowerDiff.battleCount = filteredBattles.length;
    
    // Calcular estatísticas das batalhas filtradas
    filteredBattles.forEach(battle => {
        const isMyTeamWin = determineIfMyTeamWon(battle, myTeam);
        
        if (isMyTeamWin) {
            statsWithPowerDiff.wins++;
            
            // Obter estrelas da vitória
            const myTeamKey = generateTeamKey(myTeam);
            const attackKey = generateTeamKey(battle.ataque);
            
            let winnerStars = 0;
            
            if (myTeamKey === attackKey) {
                if (battle.resultado.vencedor === 'attack') {
                    winnerStars = battle.resultado.estrelas_vencedor || 0;
                }
            } else {
                if (battle.resultado.vencedor === 'defense') {
                    winnerStars = battle.resultado.estrelas_vencedor || 0;
                }
            }
            
            // Contar as estrelas
            if (winnerStars >= 1 && winnerStars <= 3) {
                statsWithPowerDiff.starDistribution[winnerStars].count++;
            }
        } else {
            statsWithPowerDiff.losses++;
            statsWithPowerDiff.starDistribution[0].count++;
        }
        
        statsWithPowerDiff.total++;
    });
    
    // Calcular win rate
    statsWithPowerDiff.winRate = statsWithPowerDiff.total > 0 ? 
        (statsWithPowerDiff.wins / statsWithPowerDiff.total) * 100 : 0;
    
    // Calcular % de estrelas
    Object.keys(statsWithPowerDiff.starDistribution).forEach(star => {
        statsWithPowerDiff.starDistribution[star].pct = statsWithPowerDiff.total > 0 ? 
            (statsWithPowerDiff.starDistribution[star].count / statsWithPowerDiff.total) * 100 : 0;
    });
    
    return statsWithPowerDiff;
}

// Função auxiliar para determinar a faixa de diferença de poder
function getPowerDiffRange(powerDiff) {
    const absDiff = Math.abs(powerDiff);
    
    if (absDiff < 10) {
        return 'balanced';
    } else if (powerDiff > 0) {
        if (powerDiff <= 25) return 'advantage_small';
        if (powerDiff <= 40) return 'advantage_medium';
        return 'advantage_large';
    } else {
        if (absDiff <= 25) return 'disadvantage_small';
        if (absDiff <= 40) return 'disadvantage_medium';
        return 'disadvantage_large';
    }
}

// Função auxiliar para verificar se está na faixa
function isInPowerDiffRange(diffPercentage, range) {
    const absDiff = Math.abs(diffPercentage);
    
    switch (range) {
        case 'balanced':
            return absDiff < 10;
        case 'advantage_small':
            return diffPercentage >= 10 && diffPercentage <= 25;
        case 'advantage_medium':
            return diffPercentage > 25 && diffPercentage <= 40;
        case 'advantage_large':
            return diffPercentage > 40;
        case 'disadvantage_small':
            return diffPercentage <= -10 && diffPercentage >= -25;
        case 'disadvantage_medium':
            return diffPercentage < -25 && diffPercentage >= -40;
        case 'disadvantage_large':
            return diffPercentage < -40;
        default:
            return false;
    }
}

// Função auxiliar para obter descrição da faixa
function getPowerDiffRangeDescription(powerDiff) {
    const absDiff = Math.abs(powerDiff);
    
    if (absDiff < 10) {
        return 'Diferença < 10% (Equilíbrio)';
    } else if (powerDiff > 0) {
        if (powerDiff <= 25) return 'Meu time +10% a +25% (Vantagem Leve)';
        if (powerDiff <= 40) return 'Meu time +25% a +40% (Vantagem Moderada)';
        return 'Meu time > +40% (Vantagem Grande)';
    } else {
        if (absDiff <= 25) return 'Meu time -10% a -25% (Desvantagem Leve)';
        if (absDiff <= 40) return 'Meu time -25% a -40% (Desvantagem Moderada)';
        return 'Meu time > -40% (Desvantagem Grande)';
    }
}

// Função auxiliar para obter cor da faixa
function getPowerDiffRangeColor(powerDiff) {
    const absDiff = Math.abs(powerDiff);
    
    if (absDiff < 10) {
        return '#27ae60'; // Verde - equilíbrio
    } else if (powerDiff > 0) {
        if (powerDiff <= 25) return '#2ecc71'; // Verde claro - vantagem leve
        if (powerDiff <= 40) return '#f39c12'; // Laranja - vantagem moderada
        return '#e67e22'; // Laranja escuro - vantagem grande
    } else {
        if (absDiff <= 25) return '#3498db'; // Azul - desvantagem leve
        if (absDiff <= 40) return '#9b59b6'; // Roxo - desvantagem moderada
        return '#e74c3c'; // Vermelho - desvantagem grande
    }
}

// ============================================
// FUNÇÕES DE EXIBIÇÃO DE RESULTADOS
// ============================================

// Exibir resultados da análise avançada (versão com 3 condições)
function displayAdvancedAnalysisResults(opponentTeam, myData, analysis) {
    const resultsDiv = document.getElementById('analysisResultsAdvanced');
    
    // Salvar análise para uso posterior
    window.currentAnalysis = analysis;
    
    // Verificar se pelo menos a condição1 tem resultados
    const hasCondition1Results = analysis.condition1 && analysis.condition1.bestResult;
    const hasCondition2Results = analysis.condition2 && analysis.condition2.bestResult;
    const hasCondition3Results = analysis.condition3 && analysis.condition3.bestResult;
    
    // Determinar qual é a melhor condição geral
    let bestOverall = null;
    let bestCondition = 0;
    
    if (hasCondition1Results) {
        bestOverall = analysis.condition1.bestResult;
        bestCondition = 1;
    }
    if (hasCondition2Results) {
        const score2 = calculateFormationScore(analysis.condition2.bestResult);
        const scoreCurrent = calculateFormationScore(bestOverall);
        if (!bestOverall || score2 > scoreCurrent) {
            bestOverall = analysis.condition2.bestResult;
            bestCondition = 2;
        }
    }
    if (hasCondition3Results) {
        const score3 = calculateFormationScore(analysis.condition3.bestResult);
        const scoreCurrent = calculateFormationScore(bestOverall);
        if (!bestOverall || score3 > scoreCurrent) {
            bestOverall = analysis.condition3.bestResult;
            bestCondition = 3;
        }
    }
    
    // Atualizar o analysis object
    analysis.bestOverall = bestOverall;
    analysis.bestCondition = bestCondition;
    
    // Se não tem nenhum resultado válido, mostrar mensagem
    if (!bestOverall) {
        resultsDiv.innerHTML = createNoResultsHTML(analysis);
        return;
    }
    
    // Gerar HTML com abas para cada condição
    let html = `
        <div style="max-width: 100%;">
            <!-- Cabeçalho -->
            <div style="background: linear-gradient(to right, #2c3e50, #34495e); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                        <h3 style="margin: 0; color: white;">
                            <i class="fas fa-robot"></i> Análise de 3 Condições
                        </h3>
                        <p style="margin: 5px 0 0 0; color: #ecf0f1; font-size: 0.9rem;">
                            Foram analisadas ${analysis.summary.totalBattlesAnalyzed || battlesDB.length} batalhas
                            ${bestCondition > 0 ? `<br>Melhor condição: <span style="color: #f1c40f; font-weight: bold;">
                            Condição ${bestCondition}</span>` : ''}
                        </p>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 2.5rem; font-weight: bold; color: ${bestOverall.stats.winRate >= 50 ? '#2ecc71' : '#e74c3c'}">
                            ${bestOverall.stats.winRate.toFixed(1)}%
                        </div>
                        <div style="font-size: 0.9rem; color: #ecf0f1;">Melhor Win Rate</div>
                        <div style="font-size: 0.8rem; color: #bdc3c7; margin-top: 5px;">
                            ${bestOverall.stats.wins}/${bestOverall.stats.total} vitórias
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Abas para as três condições -->
            <div style="display: flex; gap: 5px; margin-bottom: 20px; border-bottom: 2px solid #eee; padding-bottom: 10px;">
                <button class="condition-tab-button ${hasCondition1Results ? 'active' : 'disabled'}" 
                    data-condition="1" onclick="${hasCondition1Results ? 'switchConditionTab(1)' : ''}" 
                    style="flex: 1; padding: 10px; background: ${hasCondition1Results ? '#27ae60' : '#95a5a6'}; color: white; border: none; border-radius: 6px 6px 0 0; cursor: ${hasCondition1Results ? 'pointer' : 'not-allowed'}; font-weight: 600;">
                    <i class="fas fa-check-circle"></i> Condição 1
                    ${hasCondition1Results ? '' : '<span style="font-size: 0.7rem; display: block;">Nenhuma</span>'}
                </button>
                <button class="condition-tab-button ${!hasCondition1Results && hasCondition2Results ? 'active' : ''}" 
                    data-condition="2" onclick="${hasCondition2Results ? 'switchConditionTab(2)' : ''}"
                    style="flex: 1; padding: 10px; background: ${hasCondition2Results ? '#f39c12' : '#95a5a6'}; color: white; border: none; border-radius: 6px 6px 0 0; cursor: ${hasCondition2Results ? 'pointer' : 'not-allowed'}; font-weight: 600;">
                    <i class="fas fa-exchange-alt"></i> Condição 2
                    ${hasCondition2Results ? '' : '<span style="font-size: 0.7rem; display: block;">Nenhuma</span>'}
                </button>
                <button class="condition-tab-button ${!hasCondition1Results && !hasCondition2Results && hasCondition3Results ? 'active' : ''}" 
                    data-condition="3" onclick="${hasCondition3Results ? 'switchConditionTab(3)' : ''}"
                    style="flex: 1; padding: 10px; background: ${hasCondition3Results ? '#3498db' : '#95a5a6'}; color: white; border: none; border-radius: 6px 6px 0 0; cursor: ${hasCondition3Results ? 'pointer' : 'not-allowed'}; font-weight: 600;">
                    <i class="fas fa-random"></i> Condição 3
                    ${hasCondition3Results ? '' : '<span style="font-size: 0.7rem; display: block;">Nenhuma</span>'}
                </button>
            </div>
            
            <!-- Conteúdo das condições -->
            ${hasCondition1Results ? `
                <div id="condition1Content" class="condition-content" style="display: ${bestCondition === 1 ? 'block' : 'none'};">
                    ${createConditionHTML(analysis.condition1, 1, opponentTeam)}
                </div>
            ` : ''}
            
            ${hasCondition2Results ? `
                <div id="condition2Content" class="condition-content" style="display: ${bestCondition === 2 ? 'block' : 'none'};">
                    ${createConditionHTML(analysis.condition2, 2, opponentTeam)}
                </div>
            ` : ''}
            
            ${hasCondition3Results ? `
                <div id="condition3Content" class="condition-content" style="display: ${bestCondition === 3 ? 'block' : 'none'};">
                    ${createConditionHTML(analysis.condition3, 3, opponentTeam)}
                </div>
            ` : ''}
            
            <!-- Mensagem se apenas uma condição tem resultados -->
            ${(!hasCondition2Results || !hasCondition3Results) ? `
                <div style="margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #f39c12;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <i class="fas fa-info-circle" style="color: #f39c12;"></i>
                        <div>
                            <div style="font-weight: bold; color: #2c3e50;">Apenas Condição ${bestCondition} encontrou formações</div>
                            <div style="font-size: 0.9rem; color: #7f8c8d;">
                                ${!hasCondition2Results ? '• Condição 2: Não foram encontradas batalhas com front exato e mesmo back<br>' : ''}
                                ${!hasCondition3Results ? '• Condição 3: Não foram encontradas batalhas com 4+ cavaleiros exatos' : ''}
                            </div>
                        </div>
                    </div>
                </div>
            ` : ''}
            
            <!-- Resumo comparativo -->
            ${(hasCondition1Results || hasCondition2Results || hasCondition3Results) ? `
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-top: 30px; border: 1px solid #ddd;">
                    <h5 style="color: #2c3e50; margin-bottom: 15px;">
                        <i class="fas fa-chart-bar"></i> Resumo Comparativo das Condições
                    </h5>
                    
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                        ${createConditionSummaryHTML(analysis.condition1, 1, bestCondition === 1)}
                        ${createConditionSummaryHTML(analysis.condition2, 2, bestCondition === 2)}
                        ${createConditionSummaryHTML(analysis.condition3, 3, bestCondition === 3)}
                    </div>               
                </div>
            ` : ''}
        </div>
    `;
    
    resultsDiv.innerHTML = html;
}

function addScoreToDisplay(formation) {
    if (!formation) return '';
    
    const score = calculateFormationScore(formation);
    const starRating = Math.min(5, Math.floor(score / 20)); // 0-5 estrelas baseado no score
    
    return `
        <div style="margin-top: 10px; padding: 8px; background: #e8f4fc; border-radius: 6px; border-left: 4px solid #3498db;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div style="font-weight: bold; color: #2c3e50;">Pontuação da Análise</div>
                    <div style="font-size: 0.9rem; color: #7f8c8d;">
                        Score: <strong>${score.toFixed(1)}/100</strong>
                        <span style="margin-left: 10px;">
                            ${'⭐'.repeat(starRating)}${'☆'.repeat(5 - starRating)}
                        </span>
                    </div>
                </div>
                <div style="text-align: right; font-size: 0.8rem; color: #7f8c8d;">
                    Baseado em ${formation.battles.length} batalhas históricas
                </div>
            </div>
            <div style="margin-top: 5px; font-size: 0.8rem; color: #7f8c8d;">
                <div style="display: flex; justify-content: space-between;">
                    <span>Win Rate: ${formation.stats.winRate.toFixed(1)}%</span>
                    <span>3⭐: ${(formation.stats.starDistribution && formation.stats.starDistribution[3] ? formation.stats.starDistribution[3].pct : 0).toFixed(1)}%</span>
                    <span>2⭐: ${(formation.stats.starDistribution && formation.stats.starDistribution[2] ? formation.stats.starDistribution[2].pct : 0).toFixed(1)}%</span>
                </div>
            </div>
        </div>
    `;
}

// Função para criar HTML de uma condição específica
function createConditionHTML(conditionData, conditionNumber, opponentTeam) {
    const bestResult = conditionData.bestResult;
    
    if (!bestResult) {
        return `
            <div style="text-align: center; padding: 40px;">
                <i class="fas fa-search" style="font-size: 3rem; color: #bdc3c7; margin-bottom: 20px;"></i>
                <h4 style="color: #2c3e50;">Nenhuma formação encontrada</h4>
                <p style="color: #7f8c8d;">
                    Não foram encontradas formações para a Condição ${conditionNumber}<br>
                    com os cavaleiros selecionados.
                </p>
            </div>
        `;
    }
    
    const stats = bestResult.stats;
    const powerAnalysis = bestResult.powerAnalysis;
    const conditionColor = conditionNumber === 1 ? '#27ae60' : 
                         conditionNumber === 2 ? '#f39c12' : '#3498db';
    
    // Seção de Análise de Confrontos Individuais (apenas para condição 2)
    let individualConfrontationsHTML = '';
    if (conditionNumber === 2 && bestResult.frontConfrontations && bestResult.backConfrontations) {
        individualConfrontationsHTML = createConfrontationsAnalysisHTML(bestResult, opponentTeam);
    }
    
    return `
        <div style="max-width: 100%;">
            <!-- Cabeçalho da condição -->
            <div style="background: ${conditionColor}15; padding: 15px; border-radius: 8px; border-left: 4px solid ${conditionColor}; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h4 style="color: #2c3e50; margin: 0; display: flex; align-items: center; gap: 10px;">
                            <div style="width: 30px; height: 30px; background: ${conditionColor}; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                                ${conditionNumber}
                            </div>
                            ${getConditionDescription(conditionNumber)}
                        </h4>
                        <p style="color: #7f8c8d; margin: 5px 0 0 0; font-size: 0.9rem;">
                            ${conditionData.results.length} formações encontradas • 
                            ${conditionData.totalOccurrences} ocorrências
                        </p>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 1.8rem; font-weight: bold; color: ${stats.winRate >= 50 ? '#27ae60' : '#e74c3c'}">
                            ${stats.winRate.toFixed(1)}%
                        </div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">
                            Win Rate
                        </div>
                        ${conditionNumber === 2 && bestResult.confrontationScore ? `
                            <div style="margin-top: 5px; font-size: 0.9rem; color: #f39c12; font-weight: bold;">
                                Pontuação: ${bestResult.confrontationScore.toFixed(1)}/100
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            
            <!-- Comparação de Times -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
                <!-- Time Inimigo -->
                ${createOpponentTeamHTML(opponentTeam)}
                
                <!-- Meu Time Recomendado -->
                ${createMyTeamHTML(bestResult, conditionColor)}
            </div>
            
            <!-- Estatísticas -->
            ${createStatsHTML(stats, powerAnalysis, bestResult.battles, bestResult.team, opponentTeam, bestResult.powerDifference)}

            <!-- Score Formação -->
            ${addScoreToDisplay(bestResult)}
            
            <!-- Análise de Confrontos Individuais (apenas para condição 2) -->
            ${individualConfrontationsHTML}
            
            <!-- Análise de Poder -->
            ${createPowerAnalysisHTML(powerAnalysis, bestResult.recommendedStigmaClass)}
            
            <!-- Botão de Ação -->
            <div style="text-align: center; margin-top: 30px;">
                <button onclick="useFormationFromCondition(${conditionNumber})" 
                    style="background: ${conditionColor}; color: white; border: none; padding: 12px 30px; 
                           border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; 
                           display: inline-flex; align-items: center; gap: 8px;">
                    <i class="fas fa-check-circle"></i> Usar Esta Formação (Condição ${conditionNumber})
                </button>
            </div>
        </div>
    `;
}

// Função para criar HTML de análise de confrontos
function createConfrontationsAnalysisHTML(bestResult, opponentTeam) {
    // Criar tabelas de confrontos
    let frontConfrontationRows = '';
    let backConfrontationRows = '';
    
    // Front confrontations (posições 1 e 2)
    let frontCount = 0;
    bestResult.frontConfrontations.forEach((stats, key) => {
        const winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0;
        const winRateColor = winRate >= 60 ? '#27ae60' : winRate >= 50 ? '#f39c12' : '#e74c3c';
        
        frontConfrontationRows += `
            <tr style="${frontCount % 2 === 0 ? 'background: #f8f9fa;' : 'background: white;'}">
                <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600; color: #2c3e50; text-align: center;">
                    ${stats.enemyPosition}
                </td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600; color: #e74c3c;">${stats.enemyName}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">
                    <i class="fas fa-swords" style="color: #95a5a6;"></i>
                </td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600; color: #3498db;">${stats.myKnightName}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center; font-weight: bold; color: ${winRateColor}">
                    ${winRate.toFixed(1)}%
                </td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center; color: #7f8c8d;">
                    ${stats.wins}/${stats.total}
                </td>
            </tr>
        `;
        frontCount++;
    });
    
    // Back confrontations (posições 3, 4, 5)
    let backCount = 0;
    bestResult.backConfrontations.forEach((stats, key) => {
        const winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0;
        const winRateColor = winRate >= 60 ? '#27ae60' : winRate >= 50 ? '#f39c12' : '#e74c3c';
        
        backConfrontationRows += `
            <tr style="${backCount % 2 === 0 ? 'background: #f8f9fa;' : 'background: white;'}">
                <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600; color: #2c3e50; text-align: center;">
                    ${stats.enemyPosition}
                </td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600; color: #e74c3c;">${stats.enemyName}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">
                    <i class="fas fa-swords" style="color: #95a5a6;"></i>
                </td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 600; color: #3498db;">${stats.myKnightName}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center; font-weight: bold; color: ${winRateColor}">
                    ${winRate.toFixed(1)}%
                </td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center; color: #7f8c8d;">
                    ${stats.wins}/${stats.total}
                </td>
            </tr>
        `;
        backCount++;
    });
    
    const frontHasData = frontCount > 0;
    const backHasData = backCount > 0;
    
    return `
        <div style="margin-top: 25px;">
            <!-- Análise do Front -->
            <div style="margin-bottom: 25px; padding: 20px; background: #fff8e1; border-radius: 8px; border-left: 4px solid #e67e22;">
                <h6 style="color: #2c3e50; margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-chess-board" style="color: #e67e22;"></i> 
                    Análise do Front (Posições 1 e 2)
                    <span style="margin-left: auto; font-size: 0.9rem; color: #e67e22; font-weight: bold;">
                        Pontuação: ${bestResult.frontConfrontationScore?.toFixed(1) || 0}/100
                    </span>
                </h6>
                
                ${frontHasData ? `
                    <div style="margin-bottom: 15px; padding: 10px; background: #fff3cd; border-radius: 6px; font-size: 0.9rem; color: #856404;">
                        <i class="fas fa-info-circle"></i> 
                        Análise baseada nos confrontos diretos por posição exata no front
                    </div>
                    
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
                            <thead>
                                <tr style="background: #f8f9fa;">
                                    <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd; color: #2c3e50;">Posição</th>
                                    <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd; color: #e74c3c;">Inimigo</th>
                                    <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd; color: #95a5a6;">vs</th>
                                    <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd; color: #3498db;">Meu Cavaleiro</th>
                                    <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd; color: #2c3e50;">% Vitória</th>
                                    <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd; color: #2c3e50;">Estatística</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${frontConfrontationRows}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div style="text-align: center; padding: 20px; color: #7f8c8d;">
                        <i class="fas fa-chart-line" style="font-size: 2rem; margin-bottom: 10px;"></i>
                        <div>Não foram encontrados dados específicos de confrontos no front</div>
                    </div>
                `}
                
                <div style="margin-top: 15px; padding: 10px; background: #fef9e7; border-radius: 6px; font-size: 0.8rem; color: #2c3e50;">
                    <div style="display: flex; align-items: flex-start; gap: 10px;">
                        <i class="fas fa-lightbulb" style="color: #e67e22; font-size: 1.2rem;"></i>
                        <div>
                            <strong>Como funciona o Front:</strong> Analisa encontros históricos específicos por posição exata. 
                            Exemplo: "Posição 1: Suikyo Taça (inimigo) vs Ikki DV (meu)" mostra quantas vezes seu Ikki DV venceu 
                            quando enfrentou o Suikyo Taça inimigo na posição 1.
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Análise do Back -->
            <div style="padding: 20px; background: #e8f4fc; border-radius: 8px; border-left: 4px solid #3498db;">
                <h6 style="color: #2c3e50; margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-layer-group" style="color: #3498db;"></i> 
                    Análise do Back (Posições 3, 4, 5)
                    <span style="margin-left: auto; font-size: 0.9rem; color: #3498db; font-weight: bold;">
                        Pontuação: ${bestResult.backConfrontationScore?.toFixed(1) || 0}/100
                    </span>
                </h6>
                
                ${backHasData ? `
                    <div style="margin-bottom: 15px; padding: 10px; background: #d4e6f1; border-radius: 6px; font-size: 0.9rem; color: #2c3e50;">
                        <i class="fas fa-info-circle"></i> 
                        Análise baseada nos confrontos diretos por posição no back (cavaleiros podem estar em posições diferentes)
                    </div>
                    
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
                            <thead>
                                <tr style="background: #f8f9fa;">
                                    <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd; color: #2c3e50;">Posição</th>
                                    <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd; color: #e74c3c;">Inimigo</th>
                                    <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd; color: #95a5a6;">vs</th>
                                    <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd; color: #3498db;">Meu Cavaleiro</th>
                                    <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd; color: #2c3e50;">% Vitória</th>
                                    <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd; color: #2c3e50;">Estatística</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${backConfrontationRows}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div style="text-align: center; padding: 20px; color: #7f8c8d;">
                        <i class="fas fa-chart-line" style="font-size: 2rem; margin-bottom: 10px;"></i>
                        <div>Não foram encontrados dados específicos de confrontos no back</div>
                    </div>
                `}
                
                <div style="margin-top: 15px; padding: 10px; background: #d4e6f1; border-radius: 6px; font-size: 0.8rem; color: #2c3e50;">
                    <div style="display: flex; align-items: flex-start; gap: 10px;">
                        <i class="fas fa-lightbulb" style="color: #3498db; font-size: 1.2rem;"></i>
                        <div>
                            <strong>Como funciona o Back:</strong> Analisa encontros históricos onde os mesmos 3 cavaleiros do back 
                            inimigo enfrentaram seus cavaleiros, independente da posição específica. O sistema otimiza as posições 
                            baseado nos históricos de vitória de cada confronto.
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Resumo Geral -->
            <div style="margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px; border: 1px solid #ddd;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div style="text-align: center; padding: 15px; background: white; border-radius: 6px; border: 1px solid #eee;">
                        <div style="font-size: 2rem; font-weight: bold; color: #f39c12;">${bestResult.confrontationScore?.toFixed(1) || 0}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Pontuação Total</div>
                        <div style="font-size: 0.7rem; color: #bdc3c7; margin-top: 5px;">(Média ponderada: Front 40%, Back 60%)</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: white; border-radius: 6px; border: 1px solid #eee;">
                        <div style="font-size: 2rem; font-weight: bold; color: #3498db;">${frontCount + backCount}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Confrontos Analisados</div>
                        <div style="font-size: 0.7rem; color: #bdc3c7; margin-top: 5px;">${frontCount} front + ${backCount} back</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Funções auxiliares para criar HTML
function getConditionDescription(conditionNumber) {
    switch(conditionNumber) {
        case 1: return 'Time Inimigo Exato (mesmas posições)';
        case 2: return 'Front Exato + Mesmo Back (Análise por Posição)';
        case 3: return 'Mesmos Cavaleiros (qualquer ordem)';
        default: return '';
    }
}

function createOpponentTeamHTML(opponentTeam) {
    return `
        <div style="background: #fff5f5; padding: 15px; border-radius: 8px; border-left: 4px solid #e74c3c;">
            <h4 style="color: #2c3e50; margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-skull-crossbones"></i> Time Inimigo
                <span style="margin-left: auto; font-size: 0.9rem; color: #e74c3c;">
                    ${formatNumber(opponentTeam.power)}
                </span>
            </h4>
            ${opponentTeam.knights.map(knight => `
                <div style="display: flex; align-items: center; padding: 8px; background: white; border-radius: 4px; margin-bottom: 5px;">
                    <div style="width: 30px; font-weight: bold; color: #e74c3c;">${knight.position}</div>
                    <div style="flex: 1; font-weight: 600; color: #2c3e50;">${knight.name}</div>
                    <div style="font-size: 0.8rem; color: #7f8c8d;">
                        ${knight.stars}⭐ ${knight.armor > 0 ? `${knight.armor}A` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function createMyTeamHTML(bestResult, conditionColor) {
    return `
        <div style="background: ${conditionColor}15; padding: 15px; border-radius: 8px; border-left: 4px solid ${conditionColor};">
            <h4 style="color: #2c3e50; margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-crown"></i> Meu Time Recomendado
                <span style="margin-left: auto; font-size: 0.9rem; color: ${conditionColor};">
                    ${formatNumber(bestResult.estimatedPower)}
                </span>
            </h4>
            ${bestResult.team.sort((a, b) => a.position - b.position).map(knight => `
                <div style="display: flex; align-items: center; padding: 8px; background: white; border-radius: 4px; margin-bottom: 5px;">
                    <div style="width: 30px; font-weight: bold; color: ${conditionColor};">${knight.position}</div>
                    <div style="flex: 1; font-weight: 600; color: #2c3e50;">${knight.name}</div>
                    <div style="font-size: 0.8rem; color: #7f8c8d;">
                        ${knight.stars}⭐ ${knight.armor > 0 ? `${knight.armor}A` : ''}
                    </div>
                </div>
            `).join('')}
            <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid ${conditionColor}30; font-size: 0.8rem; color: #7f8c8d;">
                <i class="fas fa-shield-alt" style="color: ${bestResult.recommendedStigmaClass === 1 ? '#3498db' : '#9b59b6'};"></i>
                Estigma: ${bestResult.bestStigmaName} (Classe ${bestResult.recommendedStigmaClass})
            </div>
        </div>
    `;
}

function createStatsHTML(stats, powerAnalysis, battles, myTeam, opponentTeam, currentPowerDiff) {
    // Calcular estatísticas com o estigma recomendado
    const statsWithStigma = calculateStatsWithRecommendedStigma(stats, powerAnalysis);
    
    // Calcular estatísticas com a faixa de diferença de poder
    const statsWithPowerDiff = calculateStatsWithPowerDiffRange(stats, battles, myTeam, opponentTeam, currentPowerDiff);
    
    const powerDiffColor = getPowerDiffRangeColor(currentPowerDiff);
    
    return `
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #eee;">
            <h5 style="color: #2c3e50; margin-bottom: 15px;">
                <i class="fas fa-chart-pie"></i> Estatísticas de Batalha
            </h5>
            
            <!-- Seção: Estatísticas Gerais -->
            <div style="margin-bottom: 25px; padding-bottom: 20px; border-bottom: 1px solid #eee;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 15px;">
                    <i class="fas fa-chart-bar" style="color: #7f8c8d;"></i>
                    <h6 style="margin: 0; color: #2c3e50;">Estatísticas Gerais</h6>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px;">
                    ${[3, 2, 1, 0].map(star => {
                        const starData = stats.starDistribution && stats.starDistribution[star] ? 
                            stats.starDistribution[star] : { pct: 0, count: 0 };
                        
                        let displayText, color;
                        if (star === 0) {
                            displayText = 'Derrotas';
                            color = '#e74c3c';
                        } else {
                            displayText = `${star}⭐`;
                            color = star === 3 ? '#f1c40f' : star === 2 ? '#95a5a6' : '#e67e22';
                        }
                        
                        return `
                            <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 6px; border: 2px solid ${color};">
                                <div style="font-size: 1.8rem; color: ${color}; margin-bottom: 5px;">
                                    ${star === 0 ? '❌' : '⭐'.repeat(star)}
                                </div>
                                <div style="font-size: 1.5rem; font-weight: bold; color: #2c3e50;">
                                    ${starData.pct.toFixed(1)}%
                                </div>
                                <div style="font-size: 0.9rem; color: #7f8c8d;">
                                    ${displayText}
                                </div>
                                <div style="font-size: 0.8rem; color: #bdc3c7; margin-top: 5px;">
                                    ${starData.count} batalhas
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                
                <div style="display: flex; justify-content: space-between; padding: 10px; background: #f8f9fa; border-radius: 6px;">
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #27ae60;">${stats.wins}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Vitórias</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #e74c3c;">${stats.losses}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Derrotas</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #3498db;">${stats.total}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Total</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #9b59b6;">${stats.winRate.toFixed(1)}%</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Win Rate</div>
                    </div>
                </div>
            </div>
            
            <!-- Seção: Estatísticas com Estigma Recomendado -->
            <div style="margin-bottom: 25px; padding-bottom: 20px; border-bottom: 1px solid #eee;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 15px;">
                    <i class="fas fa-shield-alt" style="color: ${powerAnalysis.bestStigmaClass === 1 ? '#3498db' : '#9b59b6'};"></i>
                    <h6 style="margin: 0; color: #2c3e50;">
                        Estatísticas com Estigma Recomendado
                        <span style="font-size: 0.8rem; font-weight: normal; color: ${powerAnalysis.bestStigmaClass === 1 ? '#3498db' : '#9b59b6'};">
                            (${powerAnalysis.bestStigmaName})
                        </span>
                    </h6>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px;">
                    ${[3, 2, 1, 0].map(star => {
                        const starData = statsWithStigma.starDistribution && statsWithStigma.starDistribution[star] ? 
                            statsWithStigma.starDistribution[star] : { pct: 0, count: 0 };
                        
                        let displayText, color;
                        if (star === 0) {
                            displayText = 'Derrotas';
                            color = '#e74c3c';
                        } else {
                            displayText = `${star}⭐`;
                            color = star === 3 ? '#f1c40f' : star === 2 ? '#95a5a6' : '#e67e22';
                        }
                        
                        return `
                            <div style="text-align: center; padding: 15px; background: ${powerAnalysis.bestStigmaClass === 1 ? '#e8f4fc' : '#f5e8fc'}; border-radius: 6px; border: 2px solid ${color};">
                                <div style="font-size: 1.8rem; color: ${color}; margin-bottom: 5px;">
                                    ${star === 0 ? '❌' : '⭐'.repeat(star)}
                                </div>
                                <div style="font-size: 1.5rem; font-weight: bold; color: #2c3e50;">
                                    ${starData.pct.toFixed(1)}%
                                </div>
                                <div style="font-size: 0.9rem; color: #7f8c8d;">
                                    ${displayText}
                                </div>
                                <div style="font-size: 0.8rem; color: ${powerAnalysis.bestStigmaClass === 1 ? '#3498db' : '#9b59b6'}; margin-top: 5px;">
                                    ${starData.count} batalhas
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                
                <div style="display: flex; justify-content: space-between; padding: 10px; background: ${powerAnalysis.bestStigmaClass === 1 ? '#e8f4fc' : '#f5e8fc'}; border-radius: 6px; border-left: 4px solid ${powerAnalysis.bestStigmaClass === 1 ? '#3498db' : '#9b59b6'};">
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #27ae60;">${statsWithStigma.wins}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Vitórias</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #e74c3c;">${statsWithStigma.losses}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Derrotas</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #3498db;">${statsWithStigma.total}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Total</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #9b59b6;">${statsWithStigma.winRate.toFixed(1)}%</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Win Rate</div>
                    </div>
                </div>
                
                <div style="margin-top: 10px; font-size: 0.8rem; color: #7f8c8d; padding: 8px; background: ${powerAnalysis.bestStigmaClass === 1 ? '#d4edda' : '#d4e6f1'}; border-radius: 4px; text-align: center;">
                    <i class="fas fa-info-circle"></i> 
                    Filtrado apenas para batalhas onde foi usado o estigma recomendado
                    ${statsWithStigma.battleCount > 0 ? 
                        `(${statsWithStigma.battleCount} batalhas)` : 
                        '(nenhuma batalha com este estigma)'}
                </div>
            </div>
            
            <!-- Seção: Estatísticas com Diferença de Poder Atual -->
            <div>
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 15px;">
                    <i class="fas fa-balance-scale" style="color: ${powerDiffColor};"></i>
                    <h6 style="margin: 0; color: #2c3e50;">
                        Estatísticas com Diferença de Poder Atual
                        <span style="font-size: 0.8rem; font-weight: normal; color: ${powerDiffColor};">
                            (${statsWithPowerDiff.powerDiffRange})
                        </span>
                    </h6>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px;">
                    ${[3, 2, 1, 0].map(star => {
                        const starData = statsWithPowerDiff.starDistribution && statsWithPowerDiff.starDistribution[star] ? 
                            statsWithPowerDiff.starDistribution[star] : { pct: 0, count: 0 };
                        
                        let displayText, color;
                        if (star === 0) {
                            displayText = 'Derrotas';
                            color = '#e74c3c';
                        } else {
                            displayText = `${star}⭐`;
                            color = star === 3 ? '#f1c40f' : star === 2 ? '#95a5a6' : '#e67e22';
                        }
                        
                        return `
                            <div style="text-align: center; padding: 15px; background: ${powerDiffColor}15; border-radius: 6px; border: 2px solid ${color};">
                                <div style="font-size: 1.8rem; color: ${color}; margin-bottom: 5px;">
                                    ${star === 0 ? '❌' : '⭐'.repeat(star)}
                                </div>
                                <div style="font-size: 1.5rem; font-weight: bold; color: #2c3e50;">
                                    ${starData.pct.toFixed(1)}%
                                </div>
                                <div style="font-size: 0.9rem; color: #7f8c8d;">
                                    ${displayText}
                                </div>
                                <div style="font-size: 0.8rem; color: ${powerDiffColor}; margin-top: 5px;">
                                    ${starData.count} batalhas
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                
                <div style="display: flex; justify-content: space-between; padding: 10px; background: ${powerDiffColor}15; border-radius: 6px; border-left: 4px solid ${powerDiffColor};">
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #27ae60;">${statsWithPowerDiff.wins}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Vitórias</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #e74c3c;">${statsWithPowerDiff.losses}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Derrotas</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #3498db;">${statsWithPowerDiff.total}</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Total</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 1.2rem; font-weight: bold; color: #9b59b6;">${statsWithPowerDiff.winRate.toFixed(1)}%</div>
                        <div style="font-size: 0.8rem; color: #7f8c8d;">Win Rate</div>
                    </div>
                </div>
                
                <div style="margin-top: 10px; font-size: 0.8rem; color: #7f8c8d; padding: 8px; background: ${powerDiffColor}20; border-radius: 4px; text-align: center;">
                    <i class="fas fa-info-circle"></i> 
                    Filtrado apenas para batalhas com diferença de poder de ${currentPowerDiff.toFixed(1)}%
                    ${statsWithPowerDiff.battleCount > 0 ? 
                        `(${statsWithPowerDiff.battleCount} batalhas)` : 
                        '(nenhuma batalha nesta faixa)'}
                </div>
            </div>
        </div>
    `;
}

function createPowerAnalysisHTML(powerAnalysis, recommendedClass) {
    return `
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #ddd;">
            <h5 style="color: #2c3e50; margin-bottom: 10px;">
                <i class="fas fa-calculator"></i> Análise de Poder
            </h5>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                <div>
                    <div style="font-size: 0.8rem; color: #7f8c8d; margin-bottom: 5px;">Poder Estimado</div>
                    <div style="font-size: 1.2rem; font-weight: bold; color: #2c3e50;">
                        ${formatNumber(powerAnalysis.bestStigmaClass === 1 ? 
                            powerAnalysis.class1.estimatedPower : 
                            powerAnalysis.class2.estimatedPower)}
                    </div>
                </div>
                <div>
                    <div style="font-size: 0.8rem; color: #7f8c8d; margin-bottom: 5px;">Diferença</div>
                    <div style="font-size: 1.2rem; font-weight: bold; color: ${powerAnalysis.bestStigmaClass === 1 ? 
                        (powerAnalysis.class1.difference >= 0 ? '#27ae60' : '#e74c3c') : 
                        (powerAnalysis.class2.difference >= 0 ? '#27ae60' : '#e74c3c')}">
                        ${(powerAnalysis.bestStigmaClass === 1 ? 
                            powerAnalysis.class1.difference : 
                            powerAnalysis.class2.difference).toFixed(1)}%
                    </div>
                </div>
            </div>
            
            <div style="background: white; padding: 10px; border-radius: 6px; border-left: 4px solid ${powerAnalysis.bestStigmaClass === 1 ? '#3498db' : '#9b59b6'};">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-lightbulb" style="color: ${powerAnalysis.bestStigmaClass === 1 ? '#3498db' : '#9b59b6'};"></i>
                    <div>
                        <div style="font-weight: bold; color: #2c3e50;">Recomendação de Estigma</div>
                        <div style="font-size: 0.9rem; color: #7f8c8d;">
                            Classe ${powerAnalysis.bestStigmaClass} - ${powerAnalysis.bestStigmaName}
                            ${powerAnalysis.bestStigmaClass === 1 ? 
                                `(Usando nível: ${document.getElementById('myStigmaClass1').value})` : 
                                `(Usando nível: ${document.getElementById('myStigmaClass2').value})`}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function createConditionSummaryHTML(conditionData, conditionNumber, isBest) {
    const bestResult = conditionData.bestResult;
    const conditionColor = conditionNumber === 1 ? '#27ae60' : 
                         conditionNumber === 2 ? '#f39c12' : '#3498db';
    
    if (!bestResult) {
        return `
            <div style="text-align: center; padding: 15px; background: white; border-radius: 8px; border: 2px solid ${isBest ? conditionColor : '#ddd'};">
                <div style="font-size: 2rem; color: #bdc3c7; margin-bottom: 10px;">
                    <i class="fas fa-times-circle"></i>
                </div>
                <div style="font-weight: bold; color: #7f8c8d;">Condição ${conditionNumber}</div>
                <div style="font-size: 0.8rem; color: #bdc3c7;">Nenhuma formação</div>
            </div>
        `;
    }
    
    return `
        <div style="text-align: center; padding: 15px; background: white; border-radius: 8px; border: 2px solid ${isBest ? conditionColor : '#ddd'}; ${isBest ? 'box-shadow: 0 0 10px ' + conditionColor + '40;' : ''}">
            <div style="font-size: 2rem; color: ${conditionColor}; margin-bottom: 10px;">
                <i class="fas fa-${isBest ? 'crown' : 'check-circle'}"></i>
            </div>
            <div style="font-weight: bold; color: #2c3e50;">Condição ${conditionNumber}</div>
            <div style="font-size: 1.5rem; font-weight: bold; color: ${bestResult.stats.winRate >= 50 ? '#27ae60' : '#e74c3c'}; margin: 5px 0;">
                ${bestResult.stats.winRate.toFixed(1)}%
            </div>
            <div style="font-size: 0.8rem; color: #7f8c8d;">
                ${bestResult.stats.wins}/${bestResult.stats.total} vitórias<br>
                ${conditionData.totalOccurrences} ocorrências
            </div>
            ${isBest ? `
                <div style="margin-top: 10px; padding: 3px 10px; background: ${conditionColor}; color: white; border-radius: 20px; font-size: 0.7rem; display: inline-block;">
                    <i class="fas fa-star"></i> MELHOR
                </div>
            ` : ''}
        </div>
    `;
}

function createNoResultsHTML(analysis) {
    const condition1Count = analysis.condition1?.results?.length || 0;
    const condition2Count = analysis.condition2?.results?.length || 0;
    const condition3Count = analysis.condition3?.results?.length || 0;
    
    // Verificar se realmente não tem resultados ou se é erro na condição2
    const totalResults = condition1Count + condition2Count + condition3Count;
    
    // Se a condição1 tem resultados mas não aparecem, há um erro
    if (condition1Count > 0) {
        return `
            <div style="text-align: center; padding: 40px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #e67e22; margin-bottom: 20px;"></i>
                <h4 style="color: #2c3e50;">Erro na Exibição dos Resultados</h4>
                <p style="color: #7f8c8d;">
                    A Condição 1 encontrou ${condition1Count} formações, mas houve um erro ao processar.<br>
                    Por favor, tente novamente ou verifique os dados.
                </p>
                
                <div style="margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; display: inline-block; text-align: left;">
                    <div style="font-weight: bold; color: #2c3e50; margin-bottom: 10px;">
                        <i class="fas fa-chart-bar"></i> Formações Encontradas:
                    </div>
                    <div style="color: #7f8c8d; font-size: 0.9rem;">
                        • Condição 1: ${condition1Count} formações ${condition1Count > 0 ? '✅' : '❌'}<br>
                        • Condição 2: ${condition2Count} formações ${condition2Count > 0 ? '✅' : '❌'}<br>
                        • Condição 3: ${condition3Count} formações ${condition3Count > 0 ? '✅' : '❌'}
                    </div>
                </div>
                
                <div style="margin-top: 20px; color: #7f8c8d; font-size: 0.9rem;">
                    <i class="fas fa-lightbulb"></i> Sugestão:<br>
                    - Tente reiniciar a análise<br>
                    - Verifique se os dados dos cavaleiros estão corretos<br>
                    - Se o problema persistir, reporte o erro
                </div>
            </div>
        `;
    }
    
    return `
        <div style="text-align: center; padding: 40px;">
            <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #e67e22; margin-bottom: 20px;"></i>
            <h4 style="color: #2c3e50;">Nenhuma formação adequada encontrada</h4>
            <p style="color: #7f8c8d;">
                Foram analisadas ${analysis.summary?.totalBattlesAnalyzed || battlesDB.length} batalhas históricas,<br>
                mas nenhuma formação atendeu aos critérios mínimos.
            </p>
            
            <div style="margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; display: inline-block; text-align: left;">
                <div style="font-weight: bold; color: #2c3e50; margin-bottom: 10px;">
                    <i class="fas fa-chart-bar"></i> Resumo das Condições:
                </div>
                <div style="color: #7f8c8d; font-size: 0.9rem;">
                    • Condição 1: ${condition1Count} formações ${condition1Count > 0 ? '✅' : '❌'}<br>
                    • Condição 2: ${condition2Count} formações ${condition2Count > 0 ? '✅' : '❌'}<br>
                    • Condição 3: ${condition3Count} formações ${condition3Count > 0 ? '✅' : '❌'}
                </div>
            </div>
            
            <div style="margin-top: 20px; color: #7f8c8d; font-size: 0.9rem;">
                <i class="fas fa-lightbulb"></i> Sugestão:<br>
                - Verifique se os cavaleiros selecionados correspondem aos usados nas batalhas<br>
                - Tente incluir mais cavaleiros opcionais<br>
                - Considere treinar o modelo com mais dados
            </div>
        </div>
    `;
}

// Função para trocar entre as abas das condições
function switchConditionTab(conditionNumber) {
    // Esconder todos os conteúdos das condições
    document.querySelectorAll('.condition-content').forEach(content => {
        content.style.display = 'none';
    });
    
    // Remover classe active de todos os botões
    document.querySelectorAll('.condition-tab-button').forEach(button => {
        button.style.background = button.style.color = '';
        button.classList.remove('active');
    });
    
    // Mostrar conteúdo da condição selecionada
    document.getElementById(`condition${conditionNumber}Content`).style.display = 'block';
    
    // Atualizar botão da condição
    const activeButton = document.querySelector(`.condition-tab-button[data-condition="${conditionNumber}"]`);
    if (activeButton) {
        activeButton.classList.add('active');
        
        // Atualizar cores baseado na condição
        let color;
        switch(conditionNumber) {
            case 1: color = '#27ae60'; break;
            case 2: color = '#f39c12'; break;
            case 3: color = '#3498db'; break;
        }
        activeButton.style.background = color;
        activeButton.style.color = 'white';
    }
}

// Função para usar formação de uma condição específica
function useFormationFromCondition(conditionNumber) {
    const analysisData = window.currentAnalysis;
    
    if (analysisData) {
        let formation = null;
        
        switch(conditionNumber) {
            case 1:
                formation = analysisData.condition1.bestResult;
                break;
            case 2:
                formation = analysisData.condition2.bestResult;
                break;
            case 3:
                formation = analysisData.condition3.bestResult;
                break;
        }
        
        if (formation) {
            fillFormWithTeam(formation.team);
            
            // Preencher estigma recomendado
            if (formation.recommendedStigmaClass === 1) {
                document.getElementById('myStigmaClass1').value = formation.bestStigmaId || 1;
            } else {
                document.getElementById('myStigmaClass2').value = formation.bestStigmaId || 1;
            }
            
            showNotification(`Formação da Condição ${conditionNumber} aplicada!`, 'success');
            switchAnalysisTab('myKnights');
        }
    }
}

// Função auxiliar para formatar números
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1).replace('.', ',') + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(0) + 'K';
    }
    return num.toString();
}

// Função para usar formação alternativa
function useAlternativeTeam(alternativeIndex) {
    const analysisData = window.currentAnalysis;
    
    if (analysisData && analysisData.alternativeTeams && 
        analysisData.alternativeTeams[alternativeIndex]) {
        
        const alternative = analysisData.alternativeTeams[alternativeIndex];
        
        // Preencher o formulário com a formação alternativa
        fillFormWithTeam(alternative.team);
        
        // Preencher estigma recomendado
        if (alternative.powerAnalysis && alternative.powerAnalysis.bestStigmaId) {
            fillStigmaInForm(alternative.powerAnalysis.bestStigmaId, 
                           alternative.powerAnalysis.bestClass);
        }
        
        showNotification(`Formação alternativa aplicada!`, 'success');
    }
}

// Preencher formulário com time
function fillFormWithTeam(team) {
    console.log('Preenchendo formulário com time:', team);
    
    team.forEach((knight, index) => {
        const slot = index + 1;
        const select = document.querySelector(`.my-knight-select[data-slot="${slot}"]`);
        if (select) {
            const knightOption = Array.from(select.options).find(
                opt => opt.text === knight.name
            );
            if (knightOption) {
                select.value = knightOption.value;
                updateKnightSelection(slot);
                
                // Preencher atributos
                const starsInput = document.querySelector(`.my-knight-stars[data-slot="${slot}"]`);
                const armorSelect = document.querySelector(`.my-knight-armor[data-slot="${slot}"]`);
                const constellationSelect = document.querySelector(`.my-knight-constellation[data-slot="${slot}"]`);
                const arayasSelect = document.querySelector(`.my-knight-arayas[data-slot="${slot}"]`);
                
                if (starsInput) starsInput.value = knight.stars || 16;
                if (armorSelect) armorSelect.value = knight.armor || 0;
                if (constellationSelect) constellationSelect.value = knight.constellation || 0;
                if (arayasSelect) arayasSelect.value = knight.arayas || 0;
            }
        }
    });
    
    updateSelectedCountAdvanced();
}

// Preencher estigma no formulário
function fillStigmaInForm(stigmaId, stigmaClass) {
    if (stigmaClass === 1) {
        document.getElementById('myStigmaClass1').value = stigmaId;
    } else {
        document.getElementById('myStigmaClass2').value = stigmaId;
    }
}

// Salvar análise atual
window.currentAnalysis = null;

// Mostrar loading
function showLoading() {
    const resultsDiv = document.getElementById('analysisResultsAdvanced');
    resultsDiv.innerHTML = `
        <div style="text-align: center; padding: 40px;">
            <div class="spinner" style="width: 50px; height: 50px; border: 5px solid #f3f3f3; border-top: 5px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
            <h4 style="color: #2c3e50;">Analisando dados...</h4>
            <p style="color: #7f8c8d;">Processando combinações e históricos de batalha</p>
        </div>
    `;
    
    // Mudar para aba de resultados
    switchAnalysisTab('results');
}

// Esconder loading
function hideLoading() {
    // Já está na aba de resultados
}

// Aplicar time recomendado
function applyRecommendedTeamAdvanced() {
    showNotification('Formação aplicada com sucesso!', 'success');
    closeModal();
}

// Mostrar análise detalhada
function showDetailedBattleAnalysis(battles) {
    console.log('Batalhas detalhadas:', battles);
    showNotification(`Mostrando ${battles.length} batalhas detalhadas`, 'info');
}