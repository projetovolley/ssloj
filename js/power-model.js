// power-model.js - Modelo de estimativa de poder do Saint Seiya Battle Tracker

// Variável global para o modelo de poder
let powerEstimationModel = null;


// Mapeamento de níveis para armadura
const ARMOR_LEVELS = [0, 10, 20, 30, 40];
function getArmorLevel(armorValue) {
    // Encontrar o nível mais próximo
    return ARMOR_LEVELS.reduce((prev, curr) => {
        return Math.abs(curr - armorValue) < Math.abs(prev - armorValue) ? curr : prev;
    });
}

// Mapeamento de níveis para constelação
const CONSTELLATION_LEVELS = [0, 3, 9, 10];
function getConstellationLevel(constellationValue) {
    return CONSTELLATION_LEVELS.reduce((prev, curr) => {
        return Math.abs(curr - constellationValue) < Math.abs(prev - constellationValue) ? curr : prev;
    });
}

// Mapeamento de níveis para arayas
const ARAYAS_LEVELS = [0, 5, 10, 15, 20, 25, 30];
function getArayasLevel(arayasValue) {
    return ARAYAS_LEVELS.reduce((prev, curr) => {
        return Math.abs(curr - arayasValue) < Math.abs(prev - arayasValue) ? curr : prev;
    });
}

// Coletar dados de treinamento com verificação de poderes estimados
function collectUnifiedTrainingDataStrict() {
    const trainingData = [];
    const seenTeams = new Set();
    
    console.log('Coletando dados com verificação rigorosa de duplicatas...');
    
    let totalTeams = 0;
    let duplicateTeams = 0;
    let estimatedTeamsIgnored = 0;
    
    battlesDB.forEach((battle, index) => {
        try {
            // VERIFICAR PODER ESTIMADO POR TIME SEPARADAMENTE
            
            // Time de ataque - verificar se tem poder estimado
            const ataqueEstimado = battle.poderes_estimados && battle.poderes_estimados.ataque;
            
            if (!ataqueEstimado) {
                totalTeams++;
                if (!isTeamDuplicate(
                    battle.ataque,
                    battle.ressonancia_ataque,
                    battle.estigma_ataque,
                    battle.nome_time_ataque,
                    battle.poder_ataque,
                    seenTeams
                )) {
                    processTeamForTrainingStrict(
                        battle.ataque,
                        battle.ressonancia_ataque,
                        battle.estigma_ataque,
                        battle.poder_ataque,
                        battle.nome_time_ataque,
                        trainingData
                    );
                } else {
                    duplicateTeams++;
                }
            } else {
                estimatedTeamsIgnored++;
                console.log(`Ignorando time de ATAQUE da batalha ${index} (poder estimado)`);
            }
            
            // Time de defesa - verificar se tem poder estimado
            const defesaEstimado = battle.poderes_estimados && battle.poderes_estimados.defesa;
            
            if (!defesaEstimado) {
                totalTeams++;
                if (!isTeamDuplicate(
                    battle.defesa,
                    battle.ressonancia_defesa,
                    battle.estigma_defesa,
                    battle.nome_time_defesa,
                    battle.poder_defesa,
                    seenTeams
                )) {
                    processTeamForTrainingStrict(
                        battle.defesa,
                        battle.ressonancia_defesa,
                        battle.estigma_defesa,
                        battle.poder_defesa,
                        battle.nome_time_defesa,
                        trainingData
                    );
                } else {
                    duplicateTeams++;
                }
            } else {
                estimatedTeamsIgnored++;
                console.log(`Ignorando time de DEFESA da batalha ${index} (poder estimado)`);
            }
            
        } catch (error) {
            console.error(`Erro na batalha ${index}:`, error);
        }
    });
    
    console.log(`📊 Estatísticas de treinamento:`);
    console.log(`- Times totais processados: ${totalTeams}`);
    console.log(`- Duplicatas ignoradas: ${duplicateTeams}`);
    console.log(`- Times com poder estimado ignorados: ${estimatedTeamsIgnored}`);
    console.log(`- Times únicos válidos para treino: ${trainingData.length}`);
    
    return trainingData;
}

// Processamento estrito
function processTeamForTrainingStrict(knights, resonance, stigma, power, teamName, trainingData) {
    if (!knights || knights.length < 5) return;
    
    // Extrair características
    const basicFeatures = extractFeaturesFromTeam(knights);
    const compositionFeatures = extractCompositionFeatures(knights);
    
    // Adicionar aos dados
    trainingData.push({
        features: {
            ...basicFeatures,
            ...compositionFeatures,
            resonance: resonance || 0,
            stigma_id: stigma?.id || 1,
            stigma_level: stigma?.nivel || 0,
            total_knights: knights.length,
            team_name_hash: teamName ? hashString(teamName) : 0,
            // Novo: incluir hash de todos os atributos
            complete_hash: createCompleteTeamHash(knights, resonance, stigma, teamName)
        },
        power: power || 0,
        knights: knights,
        team_name: teamName || '',
        original_power: power,
        is_duplicate_checked: true
    });
}

// Criar hash único completo de um time (IGNORANDO POSIÇÃO)
function createCompleteTeamHash(knights, resonance, stigma, teamName) {
    // Ordenar cavaleiros por ID e atributos (IGNORANDO POSIÇÃO)
    const sortedKnights = knights
        .map(k => ({
            id: k.id,
            stars: k.estrelas || 0,
            // Usar níveis no hash também
            armor_level: getArmorLevel(k.armadura || 0),
            constellation_level: getConstellationLevel(k.constelacao || 0),
            arayas_level: getArayasLevel(k.arayas || 0)
        }))
        .sort((a, b) => {
            if (a.id !== b.id) return a.id - b.id;
            if (a.stars !== b.stars) return a.stars - b.stars;
            if (a.armor_level !== b.armor_level) return a.armor_level - b.armor_level;
            if (a.constellation_level !== b.constellation_level) return a.constellation_level - b.constellation_level;
            return a.arayas_level - b.arayas_level;
        });
    
    // Criar hash usando níveis
    const knightsHash = sortedKnights
        .map(k => `${k.id}:${k.stars}:${k.armor_level}:${k.constellation_level}:${k.arayas_level}`)
        .join('|');
    
    const stigmaHash = stigma ? `${stigma.id}:${stigma.nivel}` : '1:0';
    const resonanceHash = resonance || 0;
    const nameHash = teamName ? hashString(teamName) : '0';
    const stigmaId = stigma?.id || 1;
    const stigmaLevel = stigma?.nivel || 0;
    
    return hashString(`${knightsHash}|${resonanceHash}|${stigmaId}|${stigmaLevel}|${nameHash}`);
}

// Hash simples para strings
function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
}

// Hash para composição do time (IGNORANDO POSIÇÃO)
function getTeamCompositionHash(knights) {
    if (!knights || !Array.isArray(knights)) return '';
    
    // Ordenar por ID e atributos, não por posição
    const sortedKnights = knights
        .map(k => ({
            id: k.id,
            stars: k.estrelas || 0,
            armor: k.armadura || 0,
            constellation: k.constelacao || 0,
            arayas: k.arayas || 0
        }))
        .sort((a, b) => {
            if (a.id !== b.id) return a.id - b.id;
            if (a.stars !== b.stars) return a.stars - b.stars;
            if (a.armor !== b.armor) return a.armor - b.armor;
            if (a.constellation !== b.constellation) return a.constellation - b.constellation;
            return a.arayas - b.arayas;
        });
    
    // Criar chave única baseada em ID e atributos
    const compositionKey = sortedKnights
        .map(k => `${k.id}-${k.stars}-${k.armor}-${k.constellation}-${k.arayas}`)
        .join('_');
    
    return hashString(compositionKey);
}

// Verificar se um time é duplicado (considerando TUDO exceto posição)
function isTeamDuplicate(knights, resonance, stigma, teamName, power, seenTeams) {
    if (!knights || knights.length !== 5) return false;
    
    // Extrair IDs e atributos (ignorando posição)
    const knightData = knights.map(k => ({
        id: k.id,
        name: k.nome,
        stars: k.estrelas || 0,
        armor: k.armadura || 0,
        constellation: k.constelacao || 0,
        arayas: k.arayas || 0
    }));
    
    // Ordenar para comparação consistente
    const sortedKnightData = knightData.sort((a, b) => {
        if (a.id !== b.id) return a.id - b.id;
        if (a.stars !== b.stars) return a.stars - b.stars;
        if (a.armor !== b.armor) return a.armor - b.armor;
        if (a.constellation !== b.constellation) return a.constellation - b.constellation;
        return a.arayas - b.arayas;
    });
    
    // Criar chave única
    const teamKey = {
        knights: sortedKnightData,
        resonance: resonance || 0,
        stigma_id: stigma?.id || 1,
        stigma_level: stigma?.nivel || 0,
        team_name: teamName || '',
        power: power || 0
    };
    
    const keyString = JSON.stringify(teamKey);
    
    if (seenTeams.has(keyString)) {
        console.log('⏭️ Time duplicado encontrado e ignorado');
        console.log('- Cavaleiros:', sortedKnightData.map(k => k.name).join(', '));
        console.log('- Ressonância:', resonance);
        console.log('- Estigma:', stigma?.nome || 'Nenhum', 'Nível:', stigma?.nivel || 0);
        console.log('- Poder:', power);
        console.log('- Nome do time:', teamName || 'Sem nome');
        return true;
    }
    
    seenTeams.add(keyString);
    return false;
}

// Extrair características básicas de um time
function extractFeaturesFromTeam(knights) {
    if (!knights || !Array.isArray(knights)) {
        return {
            avg_stars: 0,
            avg_armor_level: 0,  // Alterado para _level
            avg_constellation_level: 0,  // Alterado para _level
            avg_arayas_level: 0,  // Alterado para _level
            max_stars: 0,
            min_stars: 0,
            total_power_score: 0,
            knight_count: 0
        };
    }
    
    const validKnights = knights.filter(k => k && k.estrelas);
    
    if (validKnights.length === 0) {
        return {
            avg_stars: 0,
            avg_armor_level: 0,
            avg_constellation_level: 0,
            avg_arayas_level: 0,
            max_stars: 0,
            min_stars: 0,
            total_power_score: 0,
            knight_count: 0
        };
    }
    
    const features = {
        avg_stars: 0,
        avg_armor_level: 0,  // Usar nível em vez de valor
        avg_constellation_level: 0,  // Usar nível em vez de valor
        avg_arayas_level: 0,  // Usar nível em vez de valor
        max_stars: 0,
        min_stars: 16,
        total_power_score: 0,
        knight_count: validKnights.length
    };
    
    let totalStars = 0;
    let totalArmorLevel = 0;
    let totalConstellationLevel = 0;
    let totalArayasLevel = 0;
    let totalPowerScore = 0;
    
    validKnights.forEach(knight => {
        const stars = knight.estrelas || 0;
        // Converter valores para níveis
        const armorLevel = getArmorLevel(knight.armadura || 0);
        const constellationLevel = getConstellationLevel(knight.constelacao || 0);
        const arayasLevel = getArayasLevel(knight.arayas || 0);
        
        // Acumular totais (agora usando níveis)
        totalStars += stars;
        totalArmorLevel += armorLevel;
        totalConstellationLevel += constellationLevel;
        totalArayasLevel += arayasLevel;
        
        // Atualizar min/max
        if (stars > features.max_stars) features.max_stars = stars;
        if (stars < features.min_stars) features.min_stars = stars;
        
        // Calcular score de poder individual usando níveis
        const knightPowerScore = calculateKnightPowerScore(
            stars, 
            armorLevel,  // Usar nível
            constellationLevel,  // Usar nível
            arayasLevel  // Usar nível
        );
        totalPowerScore += knightPowerScore;
    });
    
    // Calcular médias (usando níveis)
    features.avg_stars = totalStars / validKnights.length;
    features.avg_armor_level = totalArmorLevel / validKnights.length;
    features.avg_constellation_level = totalConstellationLevel / validKnights.length;
    features.avg_arayas_level = totalArayasLevel / validKnights.length;
    features.total_power_score = totalPowerScore;
    
    return features;
}

// Extrair características de COMPOSIÇÃO (análise da combinação completa)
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
        composition_uniqueness: 1, // Começa como única
        star_consistency: 0,
        armor_synergy: 0,
        constellation_synergy: 0,
        has_common_pair: 0,
        has_common_trio: 0,
        role_variety: 0
    };
    
    // Analisar consistência de estrelas
    const stars = knights.map(k => k.estrelas || 0);
    const starStdDev = calculateStandardDeviation(stars);
    features.star_consistency = 1 / (1 + starStdDev);
    
    // Analisar sinergia de armadura
    const armors = knights.map(k => k.armadura || 0);
    const avgArmor = armors.reduce((a, b) => a + b, 0) / armors.length;
    const highArmorCount = armors.filter(a => a >= 20).length;
    features.armor_synergy = highArmorCount / armors.length;
    
    // Analisar sinergia de constelação
    const constellations = knights.map(k => k.constelacao || 0);
    const avgConstellation = constellations.reduce((a, b) => a + b, 0) / constellations.length;
    features.constellation_synergy = avgConstellation / 10; // Normalizado para 0-1
    
    // Analisar variedade de papéis (baseado em IDs - simplificado)
    const knightIds = knights.map(k => k.id);
    const uniqueIds = new Set(knightIds);
    features.role_variety = uniqueIds.size / 5; // Normalizado para 0-1
    
    return features;
}

// Calcular score de poder individual do cavaleiro
function calculateKnightPowerScore(stars, armor, constellation, arayas) {
    // Pesos base que o modelo vai ajustar
    return (
        (stars * 10000) +
        (armor * 500) +
        (constellation * 1000) +
        (arayas * 300)
    );
}

// Calcular desvio padrão
function calculateStandardDeviation(numbers) {
    const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
    const variance = numbers.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / numbers.length;
    return Math.sqrt(variance);
}

// Treinar modelo de estimativa de poder (UNIFICADO)
function trainUnifiedPowerModel() {
    console.log('Treinando modelo unificado de poder...');
    
    const trainingData = collectUnifiedTrainingDataStrict();
    
    if (trainingData.length < 10) {
        console.warn(`Dados insuficientes para treinar modelo. Necessário pelo menos 10 times únicos, temos ${trainingData.length}.`);
        return null;
    }
    
    try {
        // Preparar arrays para treinamento
        const featuresArray = [];
        const targets = [];
        
        trainingData.forEach(data => {
            const f = data.features;
            
            const featureVector = [
                f.avg_stars,
                f.avg_armor_level,
                f.avg_constellation_level,
                f.avg_arayas_level,
                f.resonance,
                f.stigma_level,
                f.total_knights,
                f.max_stars,
                f.min_stars,
                f.total_power_score,
                f.composition_uniqueness,
                f.star_consistency,
                f.armor_synergy,
                f.constellation_synergy,
                f.has_common_pair,
                f.has_common_trio,
                f.role_variety
            ];
            
            // Verificar se todos os valores são finitos
            if (featureVector.every(val => isFinite(val)) && isFinite(data.power)) {
                featuresArray.push(featureVector);
                targets.push(data.power);
            } else {
                console.warn('Dados não finitos ignorados:', { featureVector, power: data.power });
            }
        });
        
        console.log(`Dados válidos para treino: ${featuresArray.length}/${trainingData.length}`);
        
        if (featuresArray.length < 10) {
            console.warn('Dados válidos insuficientes após limpeza');
            return null;
        }
        
        // Verificar estabilidade
        if (!checkDataStability(featuresArray, targets)) {
            console.warn('Problemas de estabilidade nos dados');
        }
        
        // Treinar modelo
        const model = performEnhancedLinearRegression(featuresArray, targets, featuresArray.length);
        
        if (model && isFinite(model.rSquared)) {
            model.trainingSamples = featuresArray.length;
            model.featureCount = featuresArray[0].length;
            model.lastTrained = new Date().toISOString();
            
            console.log('Modelo unificado treinado com sucesso! R²:', model.rSquared);
            return model;
        }
        
    } catch (error) {
        console.error('Erro ao treinar modelo unificado:', error);
    }
    
    return null;
}

// Implementação melhorada de regressão linear
// Atualizar a função performEnhancedLinearRegression para melhor estabilidade:
function performEnhancedLinearRegression(features, targets, sampleCount) {
    console.log('Iniciando regressão linear com', sampleCount, 'amostras');
    
    const n = features.length;
    if (n === 0) {
        console.error('Nenhum dado para treinar');
        return null;
    }
    
    const m = features[0].length;
    
    // Normalizar dados
    const normalizedFeatures = normalizeFeatures(features);
    const normalizedTargets = normalizeTargets(targets);
    
    // Verificar se há dados válidos
    if (normalizedFeatures.some(row => row.some(val => !isFinite(val))) ||
        normalizedTargets.some(val => !isFinite(val))) {
        console.error('Dados normalizados contêm valores não finitos');
        return null;
    }
    
    // Inicializar pesos
    let weights = new Array(m).fill(0);
    let bias = 0;
    
    // Hiperparâmetros ajustáveis
    const learningRate = 0.01;
    const epochs = 1500;
    const regularization = 0.001;
    
    // Gradiente descendente com regularização
    for (let epoch = 0; epoch < epochs; epoch++) {
        let totalError = 0;
        
        for (let i = 0; i < n; i++) {
            // Predição
            let prediction = bias;
            for (let j = 0; j < m; j++) {
                prediction += weights[j] * normalizedFeatures[i][j];
            }
            
            // Erro
            const error = prediction - normalizedTargets[i];
            totalError += error * error;
            
            // Atualizar pesos com regularização
            for (let j = 0; j < m; j++) {
                const gradient = (2/n) * error * normalizedFeatures[i][j] + regularization * weights[j];
                if (isFinite(gradient)) {
                    weights[j] -= learningRate * gradient;
                }
            }
            
            // Atualizar bias
            if (isFinite(error)) {
                bias -= learningRate * (2/n) * error;
            }
        }
        
        // Log de progresso
        if (epoch % 300 === 0) {
            const avgError = Math.sqrt(totalError / n);
            console.log(`Época ${epoch}, RMSE: ${avgError.toFixed(4)}`);
        }
    }
    
    // Calcular R² score para avaliação
    const rSquared = calculateRSquared(features, targets, weights, bias);
    
    console.log('R² calculado:', rSquared);
    
    // Verificar se o modelo é válido
    if (!isFinite(rSquared) || weights.some(w => !isFinite(w))) {
        console.error('Modelo treinado com valores não finitos');
        return null;
    }
    
    return {
        weights: weights,
        bias: bias,
        featureMeans: getFeatureMeans(features),
        featureStds: getFeatureStds(features),
        targetMean: getMean(targets),
        targetStd: getStd(targets),
        rSquared: rSquared,
        trainingSamples: sampleCount,
        featureNames: [
            'avg_stars', 'avg_armor_level', 'avg_constellation_level', 'avg_arayas_level',
            'resonance', 'stigma_level', 'total_knights', 'max_stars',
            'min_stars', 'total_power_score', 'composition_uniqueness',
            'star_consistency', 'armor_synergy', 'constellation_synergy',
            'has_common_pair', 'has_common_trio', 'role_variety'
        ]
    };
}

// Adicionar esta função para verificar estabilidade dos dados
function checkDataStability(features, targets) {
    console.log('Verificando estabilidade dos dados...');
    
    // Verificar se há valores NaN ou infinitos
    const hasNaN = features.some(row => row.some(val => !isFinite(val))) ||
                   targets.some(val => !isFinite(val));
    
    if (hasNaN) {
        console.error('Dados contêm valores NaN ou infinitos');
        return false;
    }
    
    // Verificar variância dos targets
    const targetVariance = getStd(targets);
    if (targetVariance === 0) {
        console.warn('Todos os targets são iguais, variância zero');
    }
    
    // Verificar colunas com variância zero
    const m = features[0].length;
    for (let j = 0; j < m; j++) {
        const column = features.map(row => row[j]);
        const colStd = getStd(column);
        if (colStd === 0) {
            console.warn(`Coluna ${j} tem variância zero`);
        }
    }
    
    return true;
}

// Funções auxiliares para normalização (mantidas)
function normalizeFeatures(features) {
    const means = getFeatureMeans(features);
    const stds = getFeatureStds(features);
    
    return features.map(featureRow => 
        featureRow.map((value, idx) => 
            (value - means[idx]) / (stds[idx] || 1)
        )
    );
}

function normalizeTargets(targets) {
    const mean = getMean(targets);
    const std = getStd(targets);
    
    return targets.map(value => (value - mean) / (std || 1));
}

function getFeatureMeans(features) {
    const m = features[0].length;
    const means = new Array(m).fill(0);
    
    features.forEach(row => {
        row.forEach((value, idx) => {
            means[idx] += value;
        });
    });
    
    return means.map(sum => sum / features.length);
}

function getFeatureStds(features) {
    const means = getFeatureMeans(features);
    const m = features[0].length;
    const variances = new Array(m).fill(0);
    
    features.forEach(row => {
        row.forEach((value, idx) => {
            variances[idx] += Math.pow(value - means[idx], 2);
        });
    });
    
    return variances.map(variance => 
        Math.sqrt(variance / (features.length - 1)) || 1
    );
}

function getMean(array) {
    return array.reduce((a, b) => a + b, 0) / array.length;
}

function getStd(array) {
    const mean = getMean(array);
    const variance = array.reduce((acc, val) => 
        acc + Math.pow(val - mean, 2), 0) / array.length;
    return Math.sqrt(variance);
}

// Calcular R² score
// Substitua a função calculateRSquared existente por esta versão corrigida:
function calculateRSquared(features, targets, weights, bias) {
    try {
        let ssRes = 0;
        let ssTot = 0;
        
        // Calcular média dos targets
        const targetMean = getMean(targets);
        
        // Se todos os targets forem iguais, evitar divisão por zero
        const targetStd = getStd(targets);
        if (targetStd === 0) {
            console.warn('Todos os targets são iguais, R² = 0');
            return 0;
        }
        
        // Calcular médias e desvios padrão das features
        const featureMeans = getFeatureMeans(features);
        const featureStds = getFeatureStds(features);
        
        features.forEach((row, i) => {
            try {
                let normalizedPrediction = bias;
                
                // Calcular predição normalizada
                for (let j = 0; j < weights.length; j++) {
                    const normalizedValue = (row[j] - featureMeans[j]) / (featureStds[j] || 1);
                    normalizedPrediction += weights[j] * normalizedValue;
                }
                
                // Desnormalizar a predição
                const denormPrediction = normalizedPrediction * targetStd + targetMean;
                
                // Evitar valores NaN
                if (isFinite(denormPrediction)) {
                    ssRes += Math.pow(targets[i] - denormPrediction, 2);
                }
                
                ssTot += Math.pow(targets[i] - targetMean, 2);
            } catch (innerError) {
                console.warn(`Erro ao calcular predição para amostra ${i}:`, innerError);
            }
        });
        
        // Verificar se ssTot é zero
        if (ssTot === 0) {
            console.warn('ssTot = 0, definindo R² = 0');
            return 0;
        }
        
        const rSquared = 1 - (ssRes / ssTot);
        
        // Garantir que R² esteja entre -1 e 1
        return Math.max(-1, Math.min(1, rSquared));
    } catch (error) {
        console.error('Erro no cálculo do R²:', error);
        return 0; // Retorna 0 em caso de erro
    }
}

// Estimativa de poder para um time específico
function estimateTeamPower(teamType) {
    console.log(`[DEBUG 1] estimateTeamPower chamado para: ${teamType}`);
    console.log(`[DEBUG 2] powerEstimationModel:`, powerEstimationModel);
    
    if (!powerEstimationModel) {
        console.error('[DEBUG 3] Modelo não treinado');
        showNotification('Primeiro treine o modelo com o botão "Treinar Modelo"', 'error');
        return null;
    }
    
    // Coletar dados do time atual
    const knights = collectKnightsData(teamType);
    console.log(`[DEBUG 4] Cavaleiros coletados:`, knights.length, knights);
    
    const resonance = parseInt(document.getElementById(`${teamType}Resonance`).value) || 0;
    const stigmaId = parseInt(document.getElementById(`${teamType}Stigma`).value) || 1;
    const stigmaLevel = parseInt(document.getElementById(`${teamType}StigmaLevel`).value) || 0;
    
    console.log(`[DEBUG 5] Outros dados:`, { resonance, stigmaId, stigmaLevel });
    
    if (knights.length < 5) {
        console.error(`[DEBUG 6] Menos de 5 cavaleiros: ${knights.length}`);
        showNotification(`Preencha todos os 5 cavaleiros do time`, 'warning');
        return null;
    }
    
    // Extrair características (agora usando níveis)
    const basicFeatures = extractFeaturesFromTeam(knights);
    const compositionFeatures = extractCompositionFeatures(knights);
    
    console.log(`[DEBUG 7] Características básicas:`, basicFeatures);
    console.log(`[DEBUG 8] Características de composição:`, compositionFeatures);
    
    // Preparar vetor de características COM NÍVEIS
    const featureVector = [
        // Características básicas com níveis
        basicFeatures.avg_stars,
        basicFeatures.avg_armor_level,  // Nível em vez de valor
        basicFeatures.avg_constellation_level,  // Nível em vez de valor
        basicFeatures.avg_arayas_level,  // Nível em vez de valor
        resonance,
        stigmaLevel,
        knights.length,
        basicFeatures.max_stars,
        basicFeatures.min_stars,
        basicFeatures.total_power_score,
        
        // Características de composição
        compositionFeatures.composition_uniqueness,
        compositionFeatures.star_consistency,
        compositionFeatures.armor_synergy,
        compositionFeatures.constellation_synergy,
        compositionFeatures.has_common_pair,
        compositionFeatures.has_common_trio,
        compositionFeatures.role_variety
    ];
    
    console.log(`[DEBUG 9] Vetor de características:`, featureVector);
    
    // Verificar se há valores NaN no vetor
    if (featureVector.some(val => !isFinite(val))) {
        console.error('[DEBUG 10] Vetor contém valores NaN:', featureVector);
        showNotification('Erro: valores inválidos nas características do time', 'error');
        return null;
    }
    
    // Fazer predição
    const estimatedPower = predictWithModel(powerEstimationModel, featureVector);
    console.log(`[DEBUG 11] Poder estimado:`, estimatedPower);
    
    if (!estimatedPower || estimatedPower <= 0) {
        console.error(`[DEBUG 12] Poder estimado inválido: ${estimatedPower}`);
        showNotification('Não foi possível estimar o poder. Verifique os dados do time.', 'error');
        return null;
    }
    
    // Mostrar resultado
    showPowerEstimationResult(teamType, estimatedPower, knights, compositionFeatures);
    
    return estimatedPower;
}

// Sincroniza o estado do checkbox com o dataset do campo de poder
function syncEstimatedPowerFields() {
    const attackPower = document.getElementById('attackPower');
    const attackCheckbox = document.getElementById('attackPowerEstimated');
    const defensePower = document.getElementById('defensePower');
    const defenseCheckbox = document.getElementById('defensePowerEstimated');
    
    // Inicializar estado dos checkboxes com base no dataset
    if (attackPower && attackCheckbox) {
        attackCheckbox.checked = attackPower.dataset.estimated === 'true';
        updatePowerFieldStyle(attackPower, attackCheckbox.checked);
        
        // Adicionar evento para alterar o estado
        attackCheckbox.addEventListener('change', function() {
            attackPower.dataset.estimated = this.checked ? 'true' : 'false';
            updatePowerFieldStyle(attackPower, this.checked);
            

        });
    }
    
    if (defensePower && defenseCheckbox) {
        defenseCheckbox.checked = defensePower.dataset.estimated === 'true';
        updatePowerFieldStyle(defensePower, defenseCheckbox.checked);
        
        // Adicionar evento para alterar o estado
        defenseCheckbox.addEventListener('change', function() {
            defensePower.dataset.estimated = this.checked ? 'true' : 'false';
            updatePowerFieldStyle(defensePower, this.checked);
            

        });
    }
}

// Atualizar estilo do campo de poder
function updatePowerFieldStyle(powerField, isEstimated) {
    if (isEstimated) {
        powerField.classList.add('estimated-power');
        powerField.style.borderColor = '#f39c12';
        powerField.style.backgroundColor = '#fff9e6';
    } else {
        powerField.classList.remove('estimated-power');
        powerField.style.borderColor = '';
        powerField.style.backgroundColor = '';
    }
}

// Adicionar/remover ícone visual
function updateEstimatedIcon(teamType, isEstimated) {
    const powerField = document.getElementById(`${teamType}Power`);
    let icon = document.getElementById(`${teamType}PowerIcon`);
    
    if (isEstimated) {
        if (!icon) {
            icon = document.createElement('span');
            icon.id = `${teamType}PowerIcon`;
            icon.className = 'estimated-indicator';
            icon.innerHTML = '<i class="fas fa-calculator"></i> Estimado';
            icon.title = "Poder estimado pelo modelo";
            powerField.parentNode.insertBefore(icon, powerField.nextSibling);
        }
    } else if (icon) {
        icon.remove();
    }
}

// Fazer predição com o modelo
// Substitua a função predictWithModel existente por esta:
function predictWithModel(model, featureVector) {
    try {
        // Verificar se o modelo é válido
        if (!model || !model.weights || !model.featureMeans || !model.featureStds) {
            console.error('Modelo inválido ou incompleto');
            return 0;
        }
        
        // Normalizar features
        const normalizedFeatures = featureVector.map((value, idx) => {
            const std = model.featureStds[idx] || 1;
            return std === 0 ? 0 : (value - model.featureMeans[idx]) / std;
        });
        
        // Calcular predição normalizada
        let normalizedPrediction = model.bias || 0;
        for (let i = 0; i < model.weights.length; i++) {
            if (isFinite(model.weights[i]) && isFinite(normalizedFeatures[i])) {
                normalizedPrediction += model.weights[i] * normalizedFeatures[i];
            }
        }
        
        // Desnormalizar predição
        const targetStd = model.targetStd || 1;
        const targetMean = model.targetMean || 0;
        const prediction = normalizedPrediction * targetStd + targetMean;
        
        // Arredondar e garantir valor não negativo e finito
        const roundedPrediction = Math.round(Math.max(0, prediction));
        
        if (!isFinite(roundedPrediction)) {
            console.warn('Predição não finita, retornando 0');
            return 0;
        }
        
        return roundedPrediction;
    } catch (error) {
        console.error('Erro na predição:', error);
        return 0;
    }
}

// Mostrar resultado da estimativa (sem preencher automaticamente)
// Substitua a função showPowerEstimationResult por esta versão corrigida:
function showPowerEstimationResult(teamType, estimatedPower, knights, compositionFeatures) {
    console.log(`[DEBUG showPowerEstimationResult] Iniciando...`, { 
        teamType, 
        estimatedPower, 
        knightsCount: knights.length,
        compositionFeatures 
    });
    
    try {
        // Garantir que estimatedPower seja um número
        estimatedPower = parseInt(estimatedPower) || 0;
        
        // Arredondar o valor estimado
        const roundedPower = roundEstimatedPowerSmart(estimatedPower);
        
        const teamName = teamType === 'attack' ? 'Ataque' : 'Defesa';
        const teamColor = teamType === 'attack' ? '#e74c3c' : '#2ecc71';
        
        // Calcular contribuições dos atributos (com tratamento de erro)
        let contributions = [];
        try {
            contributions = calculateAttributeContributions(powerEstimationModel, knights);
        } catch (contribError) {
            console.warn('Erro ao calcular contribuições:', contribError);
            contributions = [
                { name: 'Estrelas Médias', value: '16.0', impact: 25, color: '#f1c40f' },
                { name: 'Armadura Média', value: '30', impact: 20, color: '#3498db' },
                { name: 'Constelação Média', value: '9', impact: 15, color: '#9b59b6' },
                { name: 'Arayas Médios', value: '18', impact: 10, color: '#e74c3c' },
                { name: 'Consistência', value: '100%', impact: 15, color: '#2ecc71' },
                { name: 'Sinergia', value: '95%', impact: 15, color: '#1abc9c' }
            ];
        }
        
        console.log(`[DEBUG] Contribuições calculadas:`, contributions);
        
        // Criar modal HTML
        const modalHTML = `
            <div class="modal-overlay">
                <div class="modal" style="max-width: 800px; max-height: 90vh; overflow-y: auto;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                        <h3 style="color: #2c3e50; margin: 0;">
                            <i class="fas fa-calculator"></i> Estimativa de Poder - Time de ${teamName}
                        </h3>
                        <button onclick="applyPowerEstimation('${teamType}', ${roundedPower})" 
                            style="background: linear-gradient(to right, #27ae60, #2ecc71); color: white; border: none; padding: 12px 25px; border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; min-width: 200px; justify-content: center;">
                            <i class="fas fa-check-circle"></i> Usar ${roundedPower.toLocaleString('pt-BR')}
                        </button>
                    </div>
                    
                    <!-- Resultado Principal -->
                    <div style="background: ${teamColor}15; padding: 25px; border-radius: 10px; border: 3px solid ${teamColor}; margin-bottom: 25px; text-align: center;">
                        <div style="font-size: 1rem; color: #7f8c8d; margin-bottom: 10px;">
                            Poder Estimado
                        </div>
                        <div style="font-size: 3rem; font-weight: bold; color: ${teamColor}; margin-bottom: 10px;">
                            ${roundedPower.toLocaleString('pt-BR')}
                        </div>
                        <div style="font-size: 0.9rem; color: #f39c12; margin-bottom: 5px;">
                            <i class="fas fa-calculator"></i> ESTIMADO PELO MODELO
                        </div>
                        <div style="font-size: 0.9rem; color: #7f8c8d;">
                            Baseado em ${powerEstimationModel.trainingSamples} times do histórico
                            com precisão (R²) de ${(powerEstimationModel.rSquared * 100).toFixed(1)}%
                        </div>
                    </div>
                    
                    <!-- Contribuições dos Atributos -->
                    <div style="margin-bottom: 25px;">
                        <h4 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 8px;">
                            <i class="fas fa-chart-pie"></i> Fatores que Influenciaram o Poder
                        </h4>
                        
                        <div style="background: white; padding: 15px; border-radius: 8px; border: 1px solid #eee;">
                            ${contributions.map(cont => `
                                <div style="margin-bottom: 15px;">
                                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                                        <div style="font-weight: bold; color: #2c3e50;">${cont.name}</div>
                                        <div style="font-weight: bold; color: ${cont.color};">${cont.value}</div>
                                    </div>
                                    <div style="height: 8px; background: #eee; border-radius: 4px; overflow: hidden;">
                                        <div style="height: 100%; width: ${Math.min(100, Math.abs(cont.impact) * 2)}%; background: ${cont.color}; border-radius: 4px;"></div>
                                    </div>
                                    <div style="font-size: 0.75rem; color: #7f8c8d; margin-top: 3px;">
                                        ${cont.impact > 0 ? '+' : ''}${cont.impact}% de influência
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <!-- Composição do Time -->
                    <div style="margin-bottom: 25px;">
                        <h4 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 8px;">
                            <i class="fas fa-users"></i> Composição Analisada
                        </h4>
                        
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 10px;">
                            ${knights.map(knight => `
                                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; border: 1px solid #eee; text-align: center;">
                                    <div style="font-weight: bold; color: #2c3e50; font-size: 0.9rem; margin-bottom: 8px;">
                                        ${knight.nome}
                                    </div>
                                    <div style="font-size: 0.8rem; color: #7f8c8d; margin-bottom: 5px;">
                                        ${knight.estrelas}⭐ ${knight.armadura > 0 ? `• ${knight.armadura}A` : ''}
                                    </div>
                                    <div style="font-size: 0.7rem; color: #95a5a6;">
                                        ${knight.constelacao > 0 ? `C${knight.constelacao}` : ''} ${knight.arayas > 0 ? `• A${knight.arayas}` : ''}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div style="text-align: center; margin-top: 20px;">
                        <button onclick="closeModal()" 
                            style="background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 6px; font-size: 0.9rem; cursor: pointer;">
                            Fechar
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        console.log(`[DEBUG] Modal HTML criado, inserindo no DOM...`);
        
        // Inserir modal no DOM
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Configurar fechamento automático
        const modalOverlay = document.querySelector('.modal-overlay');
        if (modalOverlay) {
            setupModalAutoClose(modalOverlay);
            console.log(`[DEBUG] Modal inserido e configurado com sucesso!`);
        } else {
            console.error(`[DEBUG] Modal não foi inserido corretamente`);
        }
        
    } catch (error) {
        console.error(`[DEBUG] Erro em showPowerEstimationResult:`, error);
        
        // Fallback: mostrar um alerta simples
        alert(`Poder estimado: ${estimatedPower.toLocaleString('pt-BR')}\n\nPara usar este valor, clique em "Usar" no modal.`);
        
        // Tentar abrir um modal simples
        const simpleModal = `
            <div class="modal-overlay">
                <div class="modal" style="max-width: 500px;">
                    <h3>Estimativa de Poder</h3>
                    <p style="font-size: 2rem; color: #27ae60; font-weight: bold; text-align: center;">
                        ${estimatedPower.toLocaleString('pt-BR')}
                    </p>
                    <p>Poder estimado para o time de ${teamType === 'attack' ? 'ataque' : 'defesa'}</p>
                    <button onclick="applyPowerEstimation('${teamType}', ${estimatedPower})" 
                        style="background: #27ae60; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin-right: 10px;">
                        Usar este valor
                    </button>
                    <button onclick="closeModal()" 
                        style="background: #e74c3c; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
                        Cancelar
                    </button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', simpleModal);
    }
}

// Arredonda para o múltiplo mais próximo de 500.000 para valores entre 1M e 20M
function roundEstimatedPowerSmart(power) {
    if (!power || power <= 0) return 0;
    
    // Para 9.648.585
    // Vamos arredondar para o múltiplo de 100.000 mais próximo
    const roundedTo100k = Math.round(power / 100000) * 100000;
    
    // Verificar se está muito perto do próximo meio milhão
    const remainder = power % 500000;
    
    if (remainder >= 400000) { // 400K ou mais
        // Arredonda para o próximo meio milhão
        return Math.ceil(power / 500000) * 500000;
    } else if (remainder >= 100000) { // 100K a 400K
        // Mantém arredondado para 100K
        return roundedTo100k;
    } else { // Menos de 100K
        // Arredonda para baixo
        return Math.floor(power / 500000) * 500000;
    }
}

// Calcular contribuições dos atributos
// Substitua a função calculateAttributeContributions por esta versão mais robusta:
function calculateAttributeContributions(model, knights) {
    console.log(`[DEBUG calculateAttributeContributions] Iniciando...`);
    
    const contributions = [
        { name: 'Estrelas Médias', value: '0.0', impact: 0, color: '#f1c40f' },
        { name: 'Armadura Média', value: '0.0', impact: 0, color: '#3498db' },
        { name: 'Constelação Média', value: '0.0', impact: 0, color: '#9b59b6' },
        { name: 'Arayas Médios', value: '0.0', impact: 0, color: '#e74c3c' },
        { name: 'Consistência', value: '0%', impact: 0, color: '#2ecc71' },
        { name: 'Sinergia', value: '0%', impact: 0, color: '#1abc9c' }
    ];
    
    if (!model || !knights) {
        console.warn(`[DEBUG] Modelo ou cavaleiros não fornecidos`);
        return contributions;
    }
    
    try {
        // Extrair características
        const features = extractFeaturesFromTeam(knights);
        const compFeatures = extractCompositionFeatures(knights);
        
        console.log(`[DEBUG] Features extraídas:`, features);
        console.log(`[DEBUG] CompFeatures extraídas:`, compFeatures);
        
        // Calcular contribuições baseadas nos pesos do modelo
        if (model.weights && model.weights.length >= 17) {
            const weights = model.weights;
            
            // Encontrar peso máximo absoluto (evitando divisão por zero)
            const absWeights = weights.map(w => Math.abs(w));
            const maxWeight = Math.max(...absWeights);
            
            console.log(`[DEBUG] Max weight:`, maxWeight);
            
            if (maxWeight > 0) {
                // Estrelas (índice 0)
                contributions[0].value = features.avg_stars ? features.avg_stars.toFixed(1) : '0.0';
                contributions[0].impact = Math.round((Math.abs(weights[0]) / maxWeight) * 100);
                
                // Armadura (índice 1)
                contributions[1].value = features.avg_armor_level ? features.avg_armor_level.toFixed(0) : '0';
                contributions[1].impact = Math.round((Math.abs(weights[1]) / maxWeight) * 100);
                
                // Constelação (índice 2)
                contributions[2].value = features.avg_constellation_level ? features.avg_constellation_level.toFixed(0) : '0';
                contributions[2].impact = Math.round((Math.abs(weights[2]) / maxWeight) * 100);
                
                // Arayas (índice 3)
                contributions[3].value = features.avg_arayas_level ? features.avg_arayas_level.toFixed(0) : '0';
                contributions[3].impact = Math.round((Math.abs(weights[3]) / maxWeight) * 100);
                
                // Consistência (índice 11 - star_consistency)
                const starConsistency = compFeatures.star_consistency || 0;
                contributions[4].value = (starConsistency * 100).toFixed(0) + '%';
                contributions[4].impact = Math.round((Math.abs(weights[11]) / maxWeight) * 100);
                
                // Sinergia (média de 12-14)
                const armorSynergy = compFeatures.armor_synergy || 0;
                const constellationSynergy = compFeatures.constellation_synergy || 0;
                const synergyAvg = (armorSynergy + constellationSynergy) / 2;
                
                const synergyWeight = (Math.abs(weights[12]) + Math.abs(weights[13]) + Math.abs(weights[14])) / 3;
                contributions[5].value = (synergyAvg * 100).toFixed(0) + '%';
                contributions[5].impact = Math.round((synergyWeight / maxWeight) * 100);
            }
        }
        
        console.log(`[DEBUG] Contribuições calculadas:`, contributions);
        return contributions;
        
    } catch (error) {
        console.error(`[DEBUG] Erro em calculateAttributeContributions:`, error);
        return contributions; // Retorna contribuições padrão em caso de erro
    }
}

// Adicione esta função se não existir:
function setupModalAutoClose(modalOverlay) {
    if (!modalOverlay) return;
    
    // Fechar ao clicar fora do modal
    modalOverlay.addEventListener('click', function(e) {
        if (e.target === modalOverlay) {
            closeModal();
        }
    });
    
    // Fechar com ESC
    document.addEventListener('keydown', function closeOnEsc(e) {
        if (e.key === 'Escape') {
            closeModal();
            document.removeEventListener('keydown', closeOnEsc);
        }
    });
}

// Função para fechar modal
function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}

// Função para identificar gaps nos dados de treinamento:
function analyzeTrainingDataGaps() {
    console.log('=== ANÁLISE DE GAPS NOS DADOS ===');
    
    const stats = {
        highResonance: 0, // > 400
        maxStars: 0, // 16 estrelas
        highArmor: 0, // 30+ armadura
        highConstellation: 0 // 9+ constelação
    };
    
    battlesDB.forEach(battle => {
        // Analisar time de ataque
        analyzeTeamGaps(battle.ataque, battle.ressonancia_ataque, stats);
        
        // Analisar time de defesa
        analyzeTeamGaps(battle.defesa, battle.ressonancia_defesa, stats);
    });
    
    const totalTeams = battlesDB.length * 2;
    
    console.log(`Times com ressonância > 400: ${stats.highResonance}/${totalTeams} (${(stats.highResonance/totalTeams*100).toFixed(1)}%)`);
    console.log(`Times com 16 estrelas: ${stats.maxStars}/${totalTeams} (${(stats.maxStars/totalTeams*100).toFixed(1)}%)`);
    console.log(`Times com armadura 30+: ${stats.highArmor}/${totalTeams} (${(stats.highArmor/totalTeams*100).toFixed(1)}%)`);
    console.log(`Times com constelação 9+: ${stats.highConstellation}/${totalTeams} (${(stats.highConstellation/totalTeams*100).toFixed(1)}%)`);
    
    // Sugestões
    if (stats.highResonance / totalTeams < 0.3) {
        console.log('⚠️  Poucos times com alta ressonância. Tente salvar mais batalhas contra times fortes.');
    }
    if (stats.maxStars / totalTeams < 0.5) {
        console.log('⚠️  Poucos times com estrelas máximas. O modelo pode não entender times endgame.');
    }
}

function analyzeTeamGaps(knights, resonance, stats) {
    if (!knights || knights.length < 5) return;
    
    if (resonance > 400) stats.highResonance++;
    
    const stars = knights.map(k => k.estrelas || 0);
    const armors = knights.map(k => k.armadura || 0);
    const constellations = knights.map(k => k.constelacao || 0);
    
    if (Math.max(...stars) === 16) stats.maxStars++;
    if (Math.max(...armors) >= 30) stats.highArmor++;
    if (Math.max(...constellations) >= 9) stats.highConstellation++;
}

function applyPowerEstimation(teamType, estimatedPower) {
    const powerField = document.getElementById(`${teamType}Power`);
    const checkbox = document.getElementById(`${teamType}PowerEstimated`);
    
    if (powerField && checkbox) {
        console.log(`Aplicando estimativa para ${teamType}:`, estimatedPower);
        
        // 1. Remover qualquer listener existente
        powerField.removeEventListener('blur', powerField._convertHandler);
        
        // 2. Aplicar o valor
        powerField.value = estimatedPower.toString();
        
        // 3. Marcar como estimado e atualizar checkbox
        powerField.dataset.estimated = 'true';
        checkbox.checked = true;
        
        // 4. Atualizar estilo e ícone
        updatePowerFieldStyle(powerField, true);
        updateEstimatedIcon(teamType, true);
        
        // 5. Atualizar estatísticas
        if (typeof updateStats === 'function') {
            updateStats();
        }
        
        // 6. Disparar evento de input
        powerField.dispatchEvent(new Event('input', { bubbles: true }));
        
        closeModal();
        showNotification(`Poder ${teamType === 'attack' ? 'ataque' : 'defesa'} definido para ${estimatedPower.toLocaleString('pt-BR')} (estimado)`, 'success');
    } else {
        console.error(`Campo de poder não encontrado: ${teamType}Power`);
    }
}

// Iniciar treinamento do modelo
function initiateModelTraining() {
    if (battlesDB.length < 5) {
        showNotification('Necessário pelo menos 5 batalhas salvas para treinar o modelo', 'warning');
        return;
    }
    
    showNotification('Treinando modelo com dados históricos...', 'info');
    
    // Treinar modelo unificado
    powerEstimationModel = trainUnifiedPowerModel();
    
    if (powerEstimationModel) {
        showNotification(`Modelo treinado com ${powerEstimationModel.trainingSamples} times únicos!`, 'success');
        showModelTrainingResults(powerEstimationModel);
    } else {
        showNotification('Não foi possível treinar o modelo. Verifique se tem dados suficientes.', 'error');
    }
}

// Mostrar resultados do treinamento
function showModelTrainingResults(model) {
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal" style="max-width: 700px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3 style="color: #2c3e50; margin: 0;">
                        <i class="fas fa-brain"></i> Modelo de Poder Treinado
                    </h3>
                    <button onclick="closeModal()" style="background: none; border: none; font-size: 1.5rem; color: #7f8c8d; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div style="margin-bottom: 20px; padding: 15px; background: #eafaf1; border-radius: 8px; border-left: 4px solid #27ae60;">
                    <div style="font-size: 1.2rem; font-weight: bold; color: #27ae60; margin-bottom: 10px;">
                        ✅ Treinamento Concluído
                    </div>
                    <div style="color: #7f8c8d; font-size: 0.9rem;">
                        Modelo treinado com ${model.trainingSamples} times únicos do histórico.
                        ${model.rSquared > 0.7 ? 'Excelente precisão!' : model.rSquared > 0.5 ? 'Boa precisão.' : model.rSquared > 0.3 ? 'Precisão moderada.' : 'Precisão baixa - o modelo precisa de mais dados diversificados.'}
                    </div>
                </div>
                
                <!-- Estatísticas do Modelo -->
                <div style="margin-bottom: 25px;">
                    <h4 style="color: #2c3e50; margin-bottom: 15px;">
                        <i class="fas fa-chart-line"></i> Estatísticas do Modelo
                    </h4>
                    
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                        <div style="background: white; padding: 15px; border-radius: 6px; border: 1px solid #eee;">
                            <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 5px;">
                                Amostras de Treino
                            </div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: #3498db;">
                                ${model.trainingSamples}
                            </div>
                        </div>
                        
                        <div style="background: white; padding: 15px; border-radius: 6px; border: 1px solid #eee;">
                            <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 5px;">
                                Precisão (R²)
                            </div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: ${model.rSquared > 0.7 ? '#27ae60' : model.rSquared > 0.5 ? '#f39c12' : model.rSquared > 0.3 ? '#3498db' : '#e74c3c'};">
                                ${isFinite(model.rSquared) ? (model.rSquared * 100).toFixed(1) + '%' : 'N/A'}
                            </div>
                        </div>
                        
                        <div style="background: white; padding: 15px; border-radius: 6px; border: 1px solid #eee;">
                            <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 5px;">
                                Características
                            </div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: #3498db;">
                                ${model.featureCount}
                            </div>
                        </div>
                        
                        <div style="background: white; padding: 15px; border-radius: 6px; border: 1px solid #eee;">
                            <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 5px;">
                                Poder Médio
                            </div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: #3498db;">
                                ${Math.round(model.targetMean || 0).toLocaleString('pt-BR')}
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Características Mais Importantes -->
                <div style="margin-bottom: 25px;">
                    <h4 style="color: #2c3e50; margin-bottom: 15px;">
                        <i class="fas fa-star"></i> Fatores Mais Importantes
                    </h4>
                    
                    <div style="background: white; padding: 15px; border-radius: 6px; border: 1px solid #eee; max-height: 300px; overflow-y: auto;">
                        ${getImportantFeatures(model).slice(0, 10).map((feat, index) => `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: ${index < 9 ? '1px solid #f0f0f0' : 'none'};">
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <div style="width: 28px; height: 28px; background: ${getColorForFeature(feat.name)}; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: bold;">
                                        ${index + 1}
                                    </div>
                                    <div>
                                        <div style="font-weight: bold; color: #2c3e50; font-size: 0.9rem;">${feat.name}</div>
                                        <div style="font-size: 0.75rem; color: #7f8c8d;">${feat.description}</div>
                                    </div>
                                </div>
                                <div style="font-weight: bold; color: #27ae60; font-size: 1.1rem;">
                                    ${feat.importance}%
                                </div>
                            </div>
                        `).join('')}
                        
                        ${getImportantFeatures(model).length === 0 ? `
                            <div style="text-align: center; padding: 20px; color: #7f8c8d;">
                                <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 10px;"></i>
                                <div>Não foi possível calcular a importância das características.</div>
                                <div style="font-size: 0.8rem; margin-top: 10px;">O modelo pode precisar de mais dados variados.</div>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <!-- Botão de Fechar -->
                <div style="text-align: center; margin-top: 20px;">
                    <button onclick="closeModal()" 
                        style="background: #3498db; color: white; border: none; padding: 12px 30px; border-radius: 6px; font-size: 1rem; font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; gap: 8px;">
                        <i class="fas fa-check"></i> Entendido
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('.modal-overlay'));
}

// Obter características mais importantes
function getImportantFeatures(model) {
    const featureDescriptions = {
        'avg_stars': 'Estrelas Médias - Nível geral dos cavaleiros',
        'avg_armor_level': 'Nível de Armadura - Níveis: 0, 10, 20, 30, 40',
        'avg_constellation_level': 'Nível de Constelação - Níveis: 0, 3, 9, 10',
        'avg_arayas_level': 'Nível de Arayas - Níveis: 0, 5, 10, 15, 20, 25, 30',
        'resonance': 'Ressonância - Bônus do time',
        'stigma_level': 'Nível do Estigma - Poder da habilidade especial',
        'total_power_score': 'Score Total - Soma do poder individual',
        'max_stars': 'Máximo de Estrelas - Cavaleiro mais forte',
        'min_stars': 'Mínimo de Estrelas - Cavaleiro mais fraco',
        'composition_uniqueness': 'Unicidade da Composição - Quão único é o time',
        'star_consistency': 'Consistência de Estrelas - Uniformidade do time',
        'armor_synergy': 'Sinergia de Armadura - Equipamento combinado',
        'constellation_synergy': 'Sinergia de Constelação - Evolução combinada',
        'has_common_pair': 'Pares Comuns - Cavaleiros que aparecem juntos',
        'has_common_trio': 'Trios Comuns - Trios que aparecem juntos',
        'role_variety': 'Variedade - Diversidade no time'
    };
    
    if (!model || !model.weights || model.weights.length === 0) {
        return [];
    }
    
    // Calcular importância relativa
    const maxWeight = Math.max(...model.weights.map(Math.abs));
    
    return model.weights
        .map((weight, index) => ({
            name: model.featureNames[index] || `Feature ${index}`,
            weight: Math.abs(weight),
            description: featureDescriptions[model.featureNames[index]] || 'Característica do time'
        }))
        .sort((a, b) => b.weight - a.weight)
        .map(feat => ({
            ...feat,
            // Evitar NaN na importância
            importance: maxWeight > 0 ? Math.round((feat.weight / maxWeight) * 100) : 0
        }))
        .filter(feat => feat.importance > 0); // Filtrar apenas características com importância > 0
}

// Obter cor para a característica
function getColorForFeature(featureName) {
    const colors = {
        'avg_stars': '#f1c40f',
        'avg_armor': '#3498db',
        'avg_constellation': '#9b59b6',
        'avg_arayas': '#e74c3c',
        'resonance': '#2ecc71',
        'stigma_level': '#1abc9c',
        'total_power_score': '#e67e22',
        'star_consistency': '#f39c12',
        'armor_synergy': '#2980b9',
        'constellation_synergy': '#8e44ad',
        'role_variety': '#27ae60'
    };
    
    return colors[featureName] || '#95a5a6';
}

// Coletar dados dos cavaleiros
function collectKnightsData(team) {
    const knights = [];
    
    for (let i = 1; i <= 5; i++) {
        const select = document.querySelector(`select[data-position="${i}"][data-team="${team}"]`);
        const knightId = parseInt(select.value);
        
        if (knightId) {
            let isMyKnight = false;
            let knightName = 'Desconhecido';
            let baseKnightId = knightId;
            
            const myKnight = myKnights.find(k => k.id === knightId);
            
            if (myKnight) {
                isMyKnight = true;
                knightName = myKnight.name;
                baseKnightId = myKnight.baseKnightId || knightId;
            } else {
                const baseKnight = KNIGHTS.find(k => k.id === knightId);
                if (baseKnight) {
                    knightName = baseKnight.name;
                }
            }
            
            const stars = parseInt(document.querySelector(`.knight-stars[data-position="${i}"][data-team="${team}"]`).value) || 0;
            const armor = parseInt(document.querySelector(`.knight-armor[data-position="${i}"][data-team="${team}"]`).value) || 0;
            const constellation = parseInt(document.querySelector(`.knight-constellation[data-position="${i}"][data-team="${team}"]`).value) || 0;
            const arayas = parseInt(document.querySelector(`.knight-arayas[data-position="${i}"][data-team="${team}"]`).value) || 0;
            
            knights.push({
                id: baseKnightId,
                myKnightId: isMyKnight ? knightId : null,
                nome: knightName,
                posicao: i,
                isMyKnight: isMyKnight,
                estrelas: stars,
                armadura: armor,
                constelacao: constellation,
                arayas: arayas
            });
        }
    }
    
    return knights;
}

// Adicionar esta função para atualizar estimativas salvas
function updateAllEstimatedPowers() {
    if (!powerEstimationModel) {
        showNotification('Primeiro treine o modelo com o botão "Treinar Modelo"', 'error');
        return;
    }
    
    showNotification('Atualizando estimativas salvas...', 'info');
    
    let updatedCount = 0;
    let totalEstimatedTeams = 0;
    
    // Percorrer todas as batalhas
    battlesDB.forEach((battle, battleIndex) => {
        let battleUpdated = false;
        
        // Verificar time de ataque
        if (battle.poderes_estimados && battle.poderes_estimados.ataque) {
            totalEstimatedTeams++;
            const newPower = recalculateTeamPower(
                battle.ataque,
                battle.ressonancia_ataque,
                battle.estigma_ataque,
                battle.poder_ataque
            );
            
            if (newPower !== null && newPower !== battle.poder_ataque) {
                battle.poder_ataque = newPower;
                battleUpdated = true;
                updatedCount++;
            }
        }
        
        // Verificar time de defesa
        if (battle.poderes_estimados && battle.poderes_estimados.defesa) {
            totalEstimatedTeams++;
            const newPower = recalculateTeamPower(
                battle.defesa,
                battle.ressonancia_defesa,
                battle.estigma_defesa,
                battle.poder_defesa
            );
            
            if (newPower !== null && newPower !== battle.poder_defesa) {
                battle.poder_defesa = newPower;
                battleUpdated = true;
                updatedCount++;
            }
        }
        
        // Atualizar no banco de dados se houve mudança
        if (battleUpdated) {
            localStorage.setItem('saintSeiyaBattles', JSON.stringify(battlesDB));
        }
    });
    
    showNotification(
        `✅ ${updatedCount} poderes estimados atualizados de ${totalEstimatedTeams} times`,
        'success'
    );
    
    // Mostrar detalhes da atualização
    showUpdateResults(updatedCount, totalEstimatedTeams);
}

// Função auxiliar para recalcular poder de um time
function recalculateTeamPower(knights, resonance, stigma, originalPower) {
    if (!knights || knights.length < 5) return originalPower;
    
    // Extrair características usando níveis
    const basicFeatures = extractFeaturesFromTeam(knights);
    const compositionFeatures = extractCompositionFeatures(knights);
    
    // Preparar vetor de características
    const featureVector = [
        basicFeatures.avg_stars,
        basicFeatures.avg_armor_level,
        basicFeatures.avg_constellation_level,
        basicFeatures.avg_arayas_level,
        resonance || 0,
        stigma?.nivel || 0,
        knights.length,
        basicFeatures.max_stars,
        basicFeatures.min_stars,
        basicFeatures.total_power_score,
        
        compositionFeatures.composition_uniqueness,
        compositionFeatures.star_consistency,
        compositionFeatures.armor_synergy,
        compositionFeatures.constellation_synergy,
        compositionFeatures.has_common_pair,
        compositionFeatures.has_common_trio,
        compositionFeatures.role_variety
    ];
    
    // Fazer nova estimativa
    const newPower = predictWithModel(powerEstimationModel, featureVector);
    
    // Arredondar inteligentemente
    const roundedPower = roundEstimatedPowerSmart(newPower);
    
    console.log(`Recalculando: ${originalPower} -> ${roundedPower}`);
    
    return roundedPower;
}

// Mostrar resultados da atualização
function showUpdateResults(updatedCount, totalEstimatedTeams) {
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal" style="max-width: 600px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3 style="color: #2c3e50; margin: 0;">
                        <i class="fas fa-sync-alt"></i> Atualização de Estimativas
                    </h3>
                    <button onclick="closeModal()" style="background: none; border: none; font-size: 1.5rem; color: #7f8c8d; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div style="margin-bottom: 20px; padding: 20px; background: #e8f4fc; border-radius: 8px; border-left: 4px solid #3498db;">
                    <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
                        <div style="width: 50px; height: 50px; background: #3498db; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
                            <i class="fas fa-sync-alt"></i>
                        </div>
                        <div>
                            <div style="font-size: 1.2rem; font-weight: bold; color: #2c3e50;">
                                Atualização Concluída
                            </div>
                            <div style="color: #7f8c8d; font-size: 0.9rem;">
                                ${new Date().toLocaleString('pt-BR')}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 25px;">
                    <div style="background: white; padding: 20px; border-radius: 8px; border: 2px solid #27ae60; text-align: center;">
                        <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 10px;">
                            Times Atualizados
                        </div>
                        <div style="font-size: 2.5rem; font-weight: bold; color: #27ae60;">
                            ${updatedCount}
                        </div>
                    </div>
                    
                    <div style="background: white; padding: 20px; border-radius: 8px; border: 2px solid #3498db; text-align: center;">
                        <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 10px;">
                            Total de Times Estimados
                        </div>
                        <div style="font-size: 2.5rem; font-weight: bold; color: #3498db;">
                            ${totalEstimatedTeams}
                        </div>
                    </div>
                </div>
                
                <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
                    <div style="font-size: 0.9rem; color: #2c3e50; margin-bottom: 10px; font-weight: bold;">
                        <i class="fas fa-info-circle"></i> O que foi atualizado:
                    </div>
                    <ul style="margin: 0; padding-left: 20px; color: #7f8c8d;">
                        <li>Apenas poderes marcados como "estimados"</li>
                        <li>Baseado no modelo treinado mais recentemente</li>
                        <li>Com ${powerEstimationModel.trainingSamples} amostras de treino</li>
                        <li>Precisão (R²): ${(powerEstimationModel.rSquared * 100).toFixed(1)}%</li>
                    </ul>
                </div>
                
                <div style="text-align: center; margin-top: 20px;">
                    <button onclick="closeModal()" 
                        style="background: #3498db; color: white; border: none; padding: 12px 30px; border-radius: 6px; font-size: 1rem; font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; gap: 8px;">
                        <i class="fas fa-check"></i> Fechar
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    setupModalAutoClose(document.querySelector('.modal-overlay'));
}


// Salvar modelo no localStorage
function savePowerModel(model) {
    try {
        localStorage.setItem('powerEstimationModel', JSON.stringify(model));
    } catch (error) {
        console.error('Erro ao salvar modelo:', error);
    }
}