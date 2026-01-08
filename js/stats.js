// stats.js - Funções de estatísticas do Saint Seiya Battle Tracker

// Função para verificar a categoria de UM TIME específico
function getTeamCategory(poderTime, poderOponente, timeVenceu) {
    if (poderTime === 0 || poderOponente === 0) return null;
    
    const diferencaPercentual = Math.abs(poderTime - poderOponente) / Math.min(poderTime, poderOponente) * 100;
    const temMaisPoder = poderTime > poderOponente;
    
    // CATEGORIA 1: Diferença menor que 10%
    if (diferencaPercentual < 10) {
        return 'categoria1';
    }
    
    // NOVAS CATEGORIAS PARA FAVORITOS (10-25%, 25-40%, 40%+)
    if (temMaisPoder) {
        if (diferencaPercentual >= 10 && diferencaPercentual <= 25) {
            return 'categoria2'; // Favorito 10-25%
        }
        if (diferencaPercentual > 25 && diferencaPercentual <= 40) {
            return 'categoria4'; // Favorito 25-40%
        }
        if (diferencaPercentual > 40) {
            return 'categoria5'; // Favorito 40%+
        }
    }
    
    // NOVAS CATEGORIAS PARA AZARÕES (10-25%, 25-40%, 40%+)
    if (!temMaisPoder) {
        if (diferencaPercentual >= 10 && diferencaPercentual <= 25) {
            return 'categoria3'; // Azarão 10-25%
        }
        if (diferencaPercentual > 25 && diferencaPercentual <= 40) {
            return 'categoria6'; // Azarão 25-40%
        }
        if (diferencaPercentual > 40) {
            return 'categoria7'; // Azarão 40%+
        }
    }
    
    return null;
}

// Função para obter categorias de ambos os times
function getBattleTeamCategories(battle) {
    if (!battle || !battle.poder_ataque || !battle.poder_defesa || !battle.resultado?.vencedor) {
        return { ataqueCategoria: null, defesaCategoria: null };
    }
    
    const ataque = parseFloat(battle.poder_ataque);
    const defesa = parseFloat(battle.poder_defesa);
    const vencedor = battle.resultado.vencedor;
    
    const ataqueVenceu = vencedor === 'attack';
    const defesaVenceu = vencedor === 'defense';
    
    return {
        ataqueCategoria: getTeamCategory(ataque, defesa, ataqueVenceu),
        defesaCategoria: getTeamCategory(defesa, ataque, defesaVenceu)
    };
}

function shouldIncludeBattle(battle) {
    if (!battle || !battle.poder_ataque || !battle.poder_defesa || !battle.resultado?.vencedor) {
        return false;
    }
    
    const ataque = parseFloat(battle.poder_ataque);
    const defesa = parseFloat(battle.poder_defesa);
    
    if (ataque === 0 || defesa === 0) return false;
    
    // REMOVER ou COMENTAR a regra especial:
    // const diferencaPercentual = Math.abs(ataque - defesa) / Math.min(ataque, defesa) * 100;
    // const menorVenceu = (ataque < defesa && battle.resultado.vencedor === 'attack') || 
    //                    (defesa < ataque && battle.resultado.vencedor === 'defense');
    
    // // Apenas incluir se:
    // // 1. Diferença menor que 25% (qualquer resultado)
    // // 2. Diferença maior que 25% mas o time com MENOS poder venceu
    // return diferencaPercentual < 25 || (diferencaPercentual >= 25 && menorVenceu);
    
    // Nova regra: Incluir TODAS as batalhas para análise
    return true;
}

// Função para filtrar batalhas baseado na regra de diferença de poder
function getFilteredBattles() {
    return battlesDB.filter(battle => shouldIncludeBattle(battle));
}

// Função para criar chave única baseada nos atributos do cavaleiro
function getKnightKey(knight) {
    if (!knight || !knight.nome) return null;
    
    // Agrupar estrelas em pares: 15-16, 13-14, 11-12, 9-10, 7-8, 5-6
    let estrelasGrupo = '0-4';
    if (knight.estrelas >= 5 && knight.estrelas <= 6) estrelasGrupo = '5-6';
    else if (knight.estrelas >= 7 && knight.estrelas <= 8) estrelasGrupo = '7-8';
    else if (knight.estrelas >= 9 && knight.estrelas <= 10) estrelasGrupo = '9-10';
    else if (knight.estrelas >= 11 && knight.estrelas <= 12) estrelasGrupo = '11-12';
    else if (knight.estrelas >= 13 && knight.estrelas <= 14) estrelasGrupo = '13-14';
    else if (knight.estrelas >= 15 && knight.estrelas <= 16) estrelasGrupo = '15-16';
    
    // Criar chave com todos os atributos
    return `${knight.nome}|${estrelasGrupo}|${knight.armadura || 0}|${knight.constelacao || 0}|${knight.arayas || 0}`;
}

// Função para formatar a exibição do cavaleiro com atributos
function formatKnightWithAttributes(knightKey) {
    const parts = knightKey.split('|');
    if (parts.length < 5) return knightKey;
    
    const [nome, estrelas, armadura, constelacao, arayas] = parts;
    
    return {
        nome: nome,
        estrelas: estrelas,
        armadura: armadura,
        constelacao: constelacao,
        arayas: arayas,
        displayName: `${nome} (${estrelas}⭐, ${armadura}, ${constelacao}${arayas !== 0 ? `, ${arayas}` : ''})`
    };
}

// Função para mostrar/ocultar estatísticas
function showStatistics() {
    const panel = document.getElementById('statisticsPanel');
    const battlesPanel = document.getElementById('battlesPanel');
    
    // Ocultar painel de batalhas se estiver visível
    if (battlesPanel.style.display !== 'none') {
        battlesPanel.style.display = 'none';
    }
    
    // Aplicar estilos se não estiverem aplicados
    if (!panel.style.position || panel.style.position !== 'fixed') {
        panel.style.position = 'fixed';
        panel.style.top = 0;
        panel.style.right = 0;
        panel.style.width = '90%';
        panel.style.maxWidth = '1000px';
        panel.style.height = '100vh';
        panel.style.backgroundColor = 'white';
        panel.style.boxShadow = '-5px 0 15px rgba(0,0,0,0.1)';
        panel.style.zIndex = '9999';
        panel.style.overflow = 'hidden';
        panel.style.padding = 0;
        panel.style.marginTop = 0;
    }

    if (panel.style.display === 'none' || panel.style.display === '') {
        panel.style.display = 'block';
        loadStatistics();
    } else {
        panel.style.display = 'none';
    }
}

function loadStatistics() {
    const content = document.getElementById('statisticsContent');
    
    // Aplicar estilos ao conteúdo
    content.style.maxHeight = 'calc(100vh - 80px)';
    content.style.overflowY = 'auto';
    content.style.overflowX = 'hidden';
    content.style.padding = '20px';
    content.style.paddingRight = '25px';
    content.style.boxSizing = 'border-box';
    
    if (battlesDB.length === 0) {
        content.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #7f8c8d; background: #f8f9fa; border-radius: 8px;">
                <i class="fas fa-chart-bar fa-3x" style="margin-bottom: 15px; opacity: 0.5;"></i>
                <h3 style="margin-bottom: 10px;">Nenhuma estatística disponível</h3>
                <p>Registre algumas batalhas para ver estatísticas!</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <div style="margin-bottom: 20px;">
            <div style="display: flex; flex-wrap: wrap; border-bottom: 2px solid #eee; margin-bottom: 20px; gap: 5px;">
                <button class="statTab active" onclick="switchStatsTab('categoria1')" style="padding: 10px 15px; background: #3498db; color: white; border: none; border-radius: 8px 8px 0 0; cursor: pointer; flex: 1; min-width: 120px; white-space: nowrap;">
                    <i class="fas fa-balance-scale"></i> Similar (<10%)
                </button>
                <button class="statTab" onclick="switchStatsTab('categoria2')" style="padding: 10px 15px; background: #f8f9fa; color: #2c3e50; border: none; border-radius: 8px 8px 0 0; cursor: pointer; flex: 1; min-width: 120px; white-space: nowrap;">
                    <i class="fas fa-crown"></i> Favorito 10-25%
                </button>
                <button class="statTab" onclick="switchStatsTab('categoria4')" style="padding: 10px 15px; background: #f8f9fa; color: #2c3e50; border: none; border-radius: 8px 8px 0 0; cursor: pointer; flex: 1; min-width: 120px; white-space: nowrap;">
                    <i class="fas fa-crown"></i> Favorito 25-40%
                </button>
                <button class="statTab" onclick="switchStatsTab('categoria5')" style="padding: 10px 15px; background: #f8f9fa; color: #2c3e50; border: none; border-radius: 8px 8px 0 0; cursor: pointer; flex: 1; min-width: 120px; white-space: nowrap;">
                    <i class="fas fa-crown"></i> Favorito 40%+
                </button>
                <button class="statTab" onclick="switchStatsTab('categoria3')" style="padding: 10px 15px; background: #f8f9fa; color: #2c3e50; border: none; border-radius: 8px 8px 0 0; cursor: pointer; flex: 1; min-width: 120px; white-space: nowrap;">
                    <i class="fas fa-arrow-up"></i> Azarão 10-25%
                </button>
                <button class="statTab" onclick="switchStatsTab('categoria6')" style="padding: 10px 15px; background: #f8f9fa; color: #2c3e50; border: none; border-radius: 8px 8px 0 0; cursor: pointer; flex: 1; min-width: 120px; white-space: nowrap;">
                    <i class="fas fa-arrow-up"></i> Azarão 25-40%
                </button>
                <button class="statTab" onclick="switchStatsTab('categoria7')" style="padding: 10px 15px; background: #f8f9fa; color: #2c3e50; border: none; border-radius: 8px 8px 0 0; cursor: pointer; flex: 1; min-width: 120px; white-space: nowrap;">
                    <i class="fas fa-arrow-up"></i> Azarão 40%+
                </button>
            </div>
            
            <!-- Conteúdo das abas -->
            <div id="statsCategoria1" class="statsTabContent"></div>
            <div id="statsCategoria2" class="statsTabContent" style="display: none;"></div>
            <div id="statsCategoria3" class="statsTabContent" style="display: none;"></div>
            <div id="statsCategoria4" class="statsTabContent" style="display: none;"></div>
            <div id="statsCategoria5" class="statsTabContent" style="display: none;"></div>
            <div id="statsCategoria6" class="statsTabContent" style="display: none;"></div>
            <div id="statsCategoria7" class="statsTabContent" style="display: none;"></div>
        </div>
    `;
    
    content.innerHTML = html;
    
    // Carregar a primeira categoria automaticamente
    setTimeout(() => {
        switchStatsTab('categoria1');
    }, 100);
}

// Função para trocar entre abas de estatísticas
// Função para trocar entre abas de estatísticas
function switchStatsTab(categoria) {
    console.log('Mudando para categoria:', categoria);
    
    // Remover classe active de todas as abas
    document.querySelectorAll('.statTab').forEach(tab => {
        tab.classList.remove('active');
        tab.style.backgroundColor = '#f8f9fa';
        tab.style.color = '#2c3e50';
        tab.style.fontWeight = 'normal';
    });
    
    // Adicionar classe active na aba selecionada
    const activeTab = document.querySelector(`button[onclick*="${categoria}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
        activeTab.style.fontWeight = 'bold';
        
        // Definir cores específicas para cada categoria
        const categoryColors = {
            'categoria1': '#3498db', // Similar - Azul
            'categoria2': '#e74c3c', // Favorito 10-25% - Vermelho
            'categoria3': '#2ecc71', // Azarão 10-25% - Verde
            'categoria4': '#d35400', // Favorito 25-40% - Laranja escuro
            'categoria5': '#7d3c98', // Favorito 40%+ - Roxo
            'categoria6': '#16a085', // Azarão 25-40% - Verde água
            'categoria7': '#2980b9'  // Azarão 40%+ - Azul escuro
        };
        
        activeTab.style.backgroundColor = categoryColors[categoria] || '#3498db';
        activeTab.style.color = 'white';
    }
    
    // Esconder todos os conteúdos
    document.querySelectorAll('.statsTabContent').forEach(content => {
        content.style.display = 'none';
        content.innerHTML = ''; // Limpar conteúdo anterior
    });
    
    // Mostrar conteúdo da categoria selecionada
    const contentId = `stats${categoria.charAt(0).toUpperCase() + categoria.slice(1)}`;
    const contentDiv = document.getElementById(contentId);
    
    if (contentDiv) {
        contentDiv.style.display = 'block';
        
        // Mostrar indicador de carregamento
        contentDiv.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #7f8c8d;">
                <i class="fas fa-spinner fa-spin fa-2x" style="margin-bottom: 15px;"></i>
                <p>Carregando estatísticas...</p>
            </div>
        `;
        
        // Carregar estatísticas da categoria
        setTimeout(() => {
            loadCategoryStatistics(categoria, contentDiv);
        }, 50);
    }
}

// Função para carregar estatísticas de uma categoria específica
function loadCategoryStatistics(categoria, container) {
    const statistics = calculateStatisticsForCategory(categoria);
    
    if (statistics.totalTeams === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #7f8c8d; background: #f8f9fa; border-radius: 8px;">
                <i class="fas fa-chart-bar fa-3x" style="margin-bottom: 15px; opacity: 0.5;"></i>
                <h3 style="margin-bottom: 10px;">Nenhum time nesta categoria</h3>
                <p>Não há times que atendam aos critérios desta categoria.</p>
            </div>
        `;
        return;
    }
    
    // Descrição para cada categoria
    const categoryDescriptions = {
        'categoria1': 'Times com menos de 10% de diferença de poder',
        'categoria2': 'Times com 10-25% a mais de poder (Favorito leve)',
        'categoria3': 'Times com 10-25% a menos de poder (Azarão leve)',
        'categoria4': 'Times com 25-40% a mais de poder (Favorito moderado)',
        'categoria5': 'Times com mais de 40% a mais de poder (Favorito forte)',
        'categoria6': 'Times com 25-40% a menos de poder (Azarão moderado)',
        'categoria7': 'Times com mais de 40% a menos de poder (Azarão forte)'
    };
    
    let html = `
        <div style="margin-bottom: 15px; padding: 10px; background: #e8f4fc; border-radius: 6px; border-left: 4px solid #3498db; width: 100%;">
            <div style="font-size: 0.85rem; color: #2c3e50; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-info-circle" style="color: #3498db;"></i>
                ${categoryDescriptions[categoria] || 'Times nesta categoria'}
                <span style="margin-left: auto; font-weight: bold; color: #e74c3c;">
                    ${statistics.totalTeams} times nesta categoria
                </span>
            </div>
        </div>
        
        <h3 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 10px; width: 100%;">
            <i class="fas fa-chart-line"></i> Estatísticas Gerais
        </h3>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 20px; width: 100%;">
            <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; text-align: center; min-width: 0;">
                <div style="font-size: 1.6rem; font-weight: bold; color: #3498db;">${statistics.totalTeams}</div>
                <div style="font-size: 0.85rem; color: #7f8c8d;">Total Times</div>
            </div>
            <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; text-align: center; min-width: 0;">
                <div style="font-size: 1.6rem; font-weight: bold; color: #e74c3c;">${statistics.attackWins}</div>
                <div style="font-size: 0.85rem; color: #7f8c8d;">Vitórias Ataque</div>
            </div>
            <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; text-align: center; min-width: 0;">
                <div style="font-size: 1.6rem; font-weight: bold; color: #2ecc71;">${statistics.defenseWins}</div>
                <div style="font-size: 0.85rem; color: #7f8c8d;">Vitórias Defesa</div>
            </div>
            <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; text-align: center; min-width: 0;">
                <div style="font-size: 1.6rem; font-weight: bold; color: #f1c40f;">${statistics.averageStars.toFixed(1)}</div>
                <div style="font-size: 0.85rem; color: #7f8c8d;">Média de Estrelas</div>
            </div>
        </div>
    `;
    
    // ESTATÍSTICAS DE SINERGIA (mantido top 3, ajustado tamanho dos cards)
    if (statistics.synergyStats && Object.keys(statistics.synergyStats).length > 0) {
        html += `
            <div style="margin-bottom: 30px; width: 100%; max-width: 100%; overflow-x: hidden;">
                <h3 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 10px; width: 100%;">
                    <i class="fas fa-users"></i> Estatísticas de Sinergia
                </h3>
                
                <div style="margin-bottom: 20px; background: #f8f9fa; padding: 15px; border-radius: 8px; width: 100%;">
                    <div style="font-size: 0.9rem; color: #2c3e50; margin-bottom: 10px;">
                        <i class="fas fa-lightbulb" style="color: #f39c12;"></i>
                        Mostra a taxa de vitória quando cavaleiros específicos estão juntos no mesmo time.
                        Ignora a posição dos cavaleiros no time.
                    </div>
                    <div style="font-size: 0.85rem; color: #e67e22; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-filter" style="color: #e67e22;"></i>
                        Apenas combinações que estiveram juntas em 5 ou mais batalhas são mostradas
                    </div>
                </div>
        `;
        
        // Agrupar sinergias por número de cavaleiros
        const synergyBySize = {
            3: [],
            4: [],
            5: []
        };
        
        Object.keys(statistics.synergyStats).forEach(key => {
            const synergy = statistics.synergyStats[key];
            if (synergy.size >= 3 && synergy.size <= 5) {
                synergyBySize[synergy.size].push(synergy);
            }
        });
        
        // Ordenar cada grupo por win rate (maior primeiro) e filtrar por mínimo de 5 batalhas
        [3, 4, 5].forEach(size => {
            synergyBySize[size].sort((a, b) => {
                const rateA = a.total > 0 ? (a.wins / a.total) : 0;
                const rateB = b.total > 0 ? (b.wins / b.total) : 0;
                if (Math.abs(rateB - rateA) > 0.001) {
                    return rateB - rateA;
                }
                return b.total - a.total; // Desempate por total de batalhas
            });
        });
        
        // Mostrar sinergias para cada tamanho
        [3, 4, 5].forEach(size => {
            const synergies = synergyBySize[size];
            if (synergies.length === 0) return;
            
            html += `
                <div style="margin-bottom: 25px; width: 100%;">
                    <h4 style="color: #34495e; margin-bottom: 12px; font-size: 1rem; padding-bottom: 8px; border-bottom: 1px dashed #ddd;">
                        <i class="fas fa-user-friends"></i> Sinergia de ${size} Cavaleiros
                    </h4>
                    
                    <div style="display: flex; flex-wrap: nowrap; gap: 15px; width: 100%; overflow-x: auto; padding-bottom: 10px;">
            `;
            
            // Mostrar top 3 sinergias para cada tamanho em HORIZONTAL com tamanho padronizado
            const topSynergies = synergies.slice(0, 3);
            
            topSynergies.forEach((synergy, index) => {
                const winRate = synergy.total > 0 ? ((synergy.wins / synergy.total) * 100).toFixed(1) : 0;
                const avgStars = synergy.wins > 0 ? (synergy.totalStars / synergy.wins).toFixed(1) : 0; // ✅ Calcular média
                const colors = ['#f1c40f', '#95a5a6', '#e67e22', '#3498db', '#9b59b6'];
                const medalIcons = ['🥇', '🥈', '🥉', '🏅', '🏅'];
                
                html += `
                    <div style="flex: 0 0 auto; width: 300px; background: white; padding: 12px; border-radius: 8px; border: 2px solid ${colors[index]}; min-width: 300px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <div style="font-size: 0.85rem; color: #7f8c8d;">
                                ${medalIcons[index]} ${index + 1}º Lugar
                            </div>
                            <div style="font-size: 1.8rem; font-weight: bold; color: ${winRate >= 50 ? '#27ae60' : '#e74c3c'};">
                                ${winRate}%
                            </div>
                        </div>
                        
                        <div style="margin-bottom: 10px;">
                            <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 5px;">
                                <i class="fas fa-user-friends"></i> Cavaleiros:
                            </div>
                            <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px;">
                `;
                
                synergy.knights.forEach(knight => {
                    html += `
                        <span style="background: #e8f4fc; color: #3498db; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; word-break: break-word; margin-bottom: 3px;">
                            ${knight}
                        </span>
                    `;
                });
                
                html += `
                            </div>
                        </div>
                        
                        <div style="font-size: 0.85rem; color: #7f8c8d; line-height: 1.4;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                                <span>Vitórias:</span>
                                <span style="color: #2ecc71; font-weight: bold;">${synergy.wins}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                                <span>Derrotas:</span>
                                <span style="color: #e74c3c;">${synergy.losses}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                                <span>Total Batalhas:</span>
                                <span style="font-weight: bold;">${synergy.total}</span>
                            </div>
                            <!-- ✅ NOVO: Média de Estrelas -->
                            <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                                <span><i class="fas fa-star" style="color: #f39c12;"></i> Média Estrelas:</span>
                                <span style="color: #f39c12; font-weight: bold;">${avgStars}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += `
                    </div>
                    
                    ${synergies.length > 5 ? `
                        <div style="margin-top: 10px; text-align: center; color: #7f8c8d; font-size: 0.85rem;">
                            Mostrando top 3 de ${synergies.length} combinações de ${size} cavaleiros
                        </div>
                    ` : ''}
                </div>
            `;
        });
        
        html += `</div>`; // Fecha o div de sinergia
    }

    // ESTATÍSTICAS DE COMPOSIÇÕES COMPLETAS (5 cavaleiros + estigma)
    if (statistics.compositionStats && statistics.compositionStats.length > 0) {
        html += `
            <div style="margin-bottom: 30px; width: 100%; max-width: 100%; overflow-x: hidden;">
                <h3 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 10px; width: 100%;">
                    <i class="fas fa-chess"></i> Melhores Composições Completas
                </h3>
                
                <div style="margin-bottom: 20px; background: #f8f9fa; padding: 15px; border-radius: 8px; width: 100%;">
                    <div style="font-size: 0.9rem; color: #2c3e50; margin-bottom: 10px;">
                        <i class="fas fa-lightbulb" style="color: #f39c12;"></i>
                        top 3 composições de 5 cavaleiros + estigma com melhor % de vitória (mínimo 10 ocorrências)
                    </div>
                </div>
                
                <div style="display: flex; flex-wrap: nowrap; gap: 15px; width: 100%; overflow-x: auto; padding-bottom: 10px;">
        `;
        
        // Mostrar top 3 composições com tamanho padronizado
        const topCompositions = statistics.compositionStats.slice(0, 3);
        
        topCompositions.forEach((comp, index) => {
            const winRate = comp.total > 0 ? ((comp.wins / comp.total) * 100).toFixed(1) : 0;
            const avgStars = comp.wins > 0 ? (comp.totalStars / comp.wins).toFixed(1) : 0; // ✅ Calcular média
            const colors = ['#f1c40f', '#95a5a6', '#e67e22', '#3498db', '#9b59b6'];
            const medalIcons = ['🥇', '🥈', '🥉', '🏅', '🏅'];
            
            // Encontrar o nome do estigma
            const stigmaName = STIGMA_TYPES.find(stigma => stigma.id === comp.stigmaId)?.name || `Estigma ${comp.stigmaId}`;
            
            html += `
                <div style="flex: 0 0 auto; width: 300px; background: white; padding: 12px; border-radius: 8px; border: 2px solid ${colors[index]}; min-width: 300px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <div style="font-size: 0.85rem; color: #7f8c8d;">
                            ${medalIcons[index]} ${index + 1}º Lugar
                        </div>
                        <div style="font-size: 1.8rem; font-weight: bold; color: ${winRate >= 50 ? '#27ae60' : '#e74c3c'};">
                            ${winRate}%
                        </div>
                    </div>
                    
                    <div style="margin-bottom: 10px;">
                        <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 5px;">
                            <i class="fas fa-shield-alt"></i> Estigma:
                        </div>
                        <div style="background: #e8f4fc; color: #3498db; padding: 6px 10px; border-radius: 4px; font-size: 0.9rem; font-weight: bold; margin-bottom: 10px; text-align: center;">
                            ${stigmaName}
                        </div>
                        
                        <div style="font-size: 0.9rem; color: #7f8c8d; margin-bottom: 5px;">
                            <i class="fas fa-user-friends"></i> Cavaleiros:
                        </div>
                        <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px;">
            `;
            
            comp.knights.forEach(knight => {
                html += `
                    <span style="background: #e8f4fc; color: #3498db; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; word-break: break-word; margin-bottom: 3px;">
                        ${knight}
                    </span>
                `;
            });
            
            html += `
                        </div>
                    </div>
                    
                    <div style="font-size: 0.85rem; color: #7f8c8d; line-height: 1.4;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                            <span>Vitórias:</span>
                            <span style="color: #2ecc71; font-weight: bold;">${comp.wins}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                            <span>Derrotas:</span>
                            <span style="color: #e74c3c;">${comp.losses}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                            <span>Total Batalhas:</span>
                            <span style="font-weight: bold;">${comp.total}</span>
                        </div>
                        <!-- ✅ NOVO: Média de Estrelas -->
                        <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                            <span><i class="fas fa-star" style="color: #f39c12;"></i> Média Estrelas:</span>
                            <span style="color: #f39c12; font-weight: bold;">${avgStars}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
                
                ${statistics.compositionStats.length > 5 ? `
                    <div style="margin-top: 10px; text-align: center; color: #7f8c8d; font-size: 0.85rem;">
                        Mostrando top 3 de ${statistics.compositionStats.length} composições completas
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    // Estatísticas de Estigma (AGORA ordenado por % de vitória ao invés de vitórias totais)
    if (statistics.stigmaStats.length > 0) {
        // Filtrar apenas estigmas que foram usados
        const usedStigmas = statistics.stigmaStats.filter(stigma => stigma.total > 0);
        
        if (usedStigmas.length > 0) {
            html += `
                <div style="margin-bottom: 30px; width: 100%; max-width: 100%; overflow-x: hidden;">
                    <h3 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 10px; width: 100%;">
                        <i class="fas fa-shield-alt"></i> Estatísticas por Estigma
                    </h3>
                    
                    <div style="display: flex; flex-wrap: nowrap; gap: 15px; width: 100%; overflow-x: auto; padding-bottom: 10px;">
            `;
            
            // Top 3 estigmas por % de vitória (alterado de vitórias para %)
            const topStigmas = [...usedStigmas]
                .filter(stigma => stigma.total >= 5) // Mínimo 5 batalhas para ranking
                .sort((a, b) => {
                    const rateA = a.total > 0 ? (a.wins / a.total) : 0;
                    const rateB = b.total > 0 ? (b.wins / b.total) : 0;
                    if (Math.abs(rateB - rateA) > 0.001) {
                        return rateB - rateA;
                    }
                    return b.total - a.total; // Desempate por total de batalhas
                })
                .slice(0, 3);
            
            topStigmas.forEach((stigma, index) => {
                const winRate = stigma.total > 0 ? ((stigma.wins / stigma.total) * 100).toFixed(1) : 0;
                const avgStars = stigma.wins > 0 ? (stigma.totalStars / stigma.wins).toFixed(1) : 0;
                const colors = ['#f1c40f', '#95a5a6', '#e67e22'];
                
                html += `
                    <div style="flex: 0 0 auto; width: 300px; background: white; padding: 12px; border-radius: 8px; border: 2px solid ${colors[index]}; min-width: 300px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <div style="font-size: 0.85rem; color: #7f8c8d;">
                                ${index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'} ${index + 1}º Lugar
                            </div>
                            <div style="font-size: 1.8rem; font-weight: bold; color: #2c3e50;">
                                ${winRate}%
                            </div>
                        </div>
                        
                        <div style="margin-bottom: 10px; text-align: center;">
                            <div style="font-size: 1.1rem; font-weight: bold; color: ${colors[index]}; margin-bottom: 8px; word-break: break-word;">${stigma.name}</div>
                        </div>
                        
                        <div style="font-size: 0.85rem; color: #7f8c8d; line-height: 1.4;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                                <span>Vitórias:</span>
                                <span style="color: #2ecc71; font-weight: bold;">${stigma.wins}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                                <span>Derrotas:</span>
                                <span style="color: #e74c3c;">${stigma.losses}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                                <span>Total Batalhas:</span>
                                <span style="font-weight: bold;">${stigma.total}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span><i class="fas fa-star" style="color: #f39c12;"></i> Média Estrelas:</span>
                                <span style="color: #f39c12; font-weight: bold;">${avgStars}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += `
                    </div>
                    
                    <div style="width: 100%; overflow-x: auto; margin-top: 20px; border: 1px solid #eee; border-radius: 8px;">
                        <table style="min-width: 700px; width: 100%; border-collapse: collapse; font-size: 0.85rem;">
                            <thead>
                                <tr style="background: #2c3e50; color: white;">
                                    <th style="padding: 10px; text-align: left; min-width: 150px;">Estigma</th>
                                    <th style="padding: 10px; text-align: center; min-width: 70px;">Vitórias</th>
                                    <th style="padding: 10px; text-align: center; min-width: 70px;">Derrotas</th>
                                    <th style="padding: 10px; text-align: center; min-width: 60px;">Total</th>
                                    <th style="padding: 10px; text-align: center; min-width: 90px;">% Vitórias</th>
                                    <th style="padding: 10px; text-align: center; min-width: 90px;">Média Estrelas</th>
                                </tr>
                            </thead>
                            <tbody>
            `;
            
            // Ordenar por % de vitória na tabela também
            usedStigmas.sort((a, b) => {
                const rateA = a.total > 0 ? (a.wins / a.total) : 0;
                const rateB = b.total > 0 ? (b.wins / b.total) : 0;
                if (Math.abs(rateB - rateA) > 0.001) {
                    return rateB - rateA;
                }
                return b.total - a.total;
            });
            
            usedStigmas.forEach(stigma => {
                const winRate = stigma.total > 0 ? ((stigma.wins / stigma.total) * 100).toFixed(1) : 0;
                const avgStars = stigma.wins > 0 ? (stigma.totalStars / stigma.wins).toFixed(1) : 0;
                const avgLevel = stigma.total > 0 ? (stigma.stigmaLevel / stigma.total).toFixed(0) : 0;
                
                html += `
                    <tr style="border-bottom: 1px solid #eee;">
                        <td style="padding: 10px; word-break: break-word;">
                            <strong>${stigma.name}</strong>
                        </td>
                        <td style="padding: 10px; text-align: center; color: #2ecc71; font-weight: bold;">${stigma.wins}</td>
                        <td style="padding: 10px; text-align: center; color: #e74c3c;">${stigma.losses}</td>
                        <td style="padding: 10px; text-align: center;">${stigma.total}</td>
                        <td style="padding: 10px; text-align: center;">
                            <div style="display: inline-block; padding: 4px 8px; background: ${winRate >= 50 ? '#d5f4e6' : '#fde8e8'}; border-radius: 4px; font-weight: bold; color: ${winRate >= 50 ? '#27ae60' : '#e74c3c'}">
                                ${winRate}%
                            </div>
                        </td>
                        <td style="padding: 10px; text-align: center; color: #f39c12; font-weight: bold;">${avgStars}</td>
                    </tr>
                `;
            });
            
            html += `
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }
    }
    
    // Estatísticas de Cavaleiros
    if (statistics.knightStats.length > 0) {
        html += `
            <div style="margin-bottom: 30px; width: 100%; max-width: 100%; overflow-x: hidden;">
                <h3 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 10px; width: 100%;">
                    <i class="fas fa-user"></i> Estatísticas por Cavaleiro (Todos)
                </h3>
                <div style="margin-bottom: 15px; padding: 10px; background: #e8f4fc; border-radius: 6px; border-left: 4px solid #3498db; width: 100%;">
                    <div style="font-size: 0.85rem; color: #2c3e50; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-info-circle" style="color: #3498db;"></i>
                        Mostrando estatísticas combinadas de TODOS os cavaleiros (meus e adversários)
                    </div>
                </div>
                <div style="width: 100%; overflow-x: auto; margin-bottom: 15px; border: 1px solid #eee; border-radius: 8px;">
                    <table style="min-width: 800px; width: 100%; border-collapse: collapse; font-size: 0.85rem;">
                        <thead>
                            <tr style="background: #2c3e50; color: white;">
                                <th style="padding: 10px; text-align: left; min-width: 150px;">Cavaleiro</th>
                                <th style="padding: 10px; text-align: center; min-width: 90px;">Total Partidas</th>
                                <th style="padding: 10px; text-align: center; min-width: 70px;">Vitórias</th>
                                <th style="padding: 10px; text-align: center; min-width: 70px;">Derrotas</th>
                                <th style="padding: 10px; text-align: center; min-width: 90px;">% Vitórias</th>
                                <th style="padding: 10px; text-align: center; min-width: 90px;">Média Estrelas</th>
                                <th style="padding: 10px; text-align: center; min-width: 100px;">Melhor Estigma</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        // Ordenar por total de partidas (mais jogados primeiro)
        statistics.knightStats.sort((a, b) => {
            if (b.total !== a.total) return b.total - a.total;
            const rateA = a.total > 0 ? (a.wins / a.total) : 0;
            const rateB = b.total > 0 ? (b.wins / b.total) : 0;
            return rateB - rateA;
        });
        
        // Mostrar apenas os cavaleiros mais relevantes (top 20)
        const topKnights = statistics.knightStats.slice(0, 20);
        
        topKnights.forEach(knight => {
            const winRate = knight.total > 0 ? ((knight.wins / knight.total) * 100).toFixed(1) : 0;
            const avgStars = knight.wins > 0 ? (knight.totalStars / knight.wins).toFixed(1) : 0;
            const knightType = knight.isMyKnight ? 'Meu' : 'Adversário';
            const typeColor = knight.isMyKnight ? '#9b59b6' : '#7f8c8d';
            
            html += `
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 10px; word-break: break-word;">
                        <strong>${knight.name}</strong>
                    </td>
                    <td style="padding: 10px; text-align: center; font-weight: bold;">${knight.total}</td>
                    <td style="padding: 10px; text-align: center; color: #2ecc71; font-weight: bold;">${knight.wins}</td>
                    <td style="padding: 10px; text-align: center; color: #e74c3c;">${knight.losses}</td>
                    <td style="padding: 10px; text-align: center;">
                        <div style="display: inline-block; padding: 4px 8px; background: ${winRate >= 50 ? '#d5f4e6' : '#fde8e8'}; border-radius: 4px; font-weight: bold; color: ${winRate >= 50 ? '#27ae60' : '#e74c3c'}">
                            ${winRate}%
                        </div>
                    </td>
                    <td style="padding: 10px; text-align: center; color: #f39c12; font-weight: bold;">${avgStars}</td>
                    <td style="padding: 10px; text-align: center; font-size: 0.85rem;">
                        ${knight.bestStigma ? `
                            <div style="color: #9b59b6; font-weight: bold;" title="Melhor estigma para este cavaleiro">
                                ${knight.bestStigma}
                            </div>
                        ` : '<span style="color: #7f8c8d;">-</span>'}
                    </td>
                </tr>
            `;
        });
        
        html += `
                        </tbody>
                    </table>
                </div>
                
                ${statistics.knightStats.length > 20 ? `
                    <div style="margin-top: 15px; text-align: center; color: #7f8c8d; font-size: 0.85rem; width: 100%;">
                        Mostrando os 20 cavaleiros mais usados (de ${statistics.knightStats.length} cavaleiros no total)
                    </div>
                ` : ''}
            </div>
        `;
    }

    // Gráfico Top 10 Cavaleiros por Vitórias
    if (statistics.knightStats.length > 0) {
        const top10ByWins = [...statistics.knightStats]
            .sort((a, b) => b.wins - a.wins)
            .slice(0, 10);
        
        if (top10ByWins.length > 0) {
            html += `
                <div style="margin-bottom: 30px; width: 100%; max-width: 100%; overflow-x: hidden;">
                    <h3 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 10px; width: 100%;">
                        <i class="fas fa-trophy"></i> Top 10 Cavaleiros por Vitórias
                    </h3>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 15px; width: 100%;">
                        <div style="background: white; padding: 15px; border-radius: 8px; border: 1px solid #eee; min-width: 0;">
                            <div style="font-size: 1rem; font-weight: bold; color: #2c3e50; margin-bottom: 15px; text-align: center;">
                                Mais Vitórias
                            </div>
                            
                            <div style="max-height: 300px; overflow-y: auto;">
            `;
            
            top10ByWins.forEach((knight, index) => {
                const winRate = knight.total > 0 ? ((knight.wins / knight.total) * 100).toFixed(0) : 0;
                const barWidth = (knight.wins / top10ByWins[0].wins) * 100;
                
                html += `
                    <div style="margin-bottom: 10px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px; gap: 8px;">
                            <div style="font-weight: bold; color: #2c3e50; flex: 1; min-width: 0; word-break: break-word;">
                                ${index + 1}. ${knight.name}
                            </div>
                            <div style="font-weight: bold; color: #2ecc71; flex-shrink: 0;">${knight.wins} vitórias</div>
                        </div>
                        <div style="height: 8px; background: #eee; border-radius: 4px; overflow: hidden;">
                            <div style="height: 100%; width: ${barWidth}%; background: linear-gradient(to right, #2ecc71, #27ae60); border-radius: 4px;"></div>
                        </div>
                        <div style="font-size: 0.75rem; color: #7f8c8d; margin-top: 3px;">
                            ${knight.total} partidas • ${winRate}% de vitórias
                            ${knight.isMyKnight ? ' • <i class="fas fa-user-check" style="color:#9b59b6;"></i>' : ''}
                        </div>
                    </div>
                `;
            });
            
            html += `
                            </div>
                        </div>
                        
                        <div style="background: white; padding: 15px; border-radius: 8px; border: 1px solid #eee; min-width: 0;">
                            <div style="font-size: 1rem; font-weight: bold; color: #2c3e50; margin-bottom: 15px; text-align: center;">
                                Melhor % de Vitórias (mín. 5 partidas)
                            </div>
                            
                            <div style="max-height: 300px; overflow-y: auto;">
            `;
            
            // Top 10 por percentual de vitórias (mínimo 5 partidas)
            const top10ByWinRate = [...statistics.knightStats]
                .filter(k => k.total >= 5)
                .sort((a, b) => {
                    const rateA = a.total > 0 ? (a.wins / a.total) : 0;
                    const rateB = b.total > 0 ? (b.wins / b.total) : 0;
                    return rateB - rateA;
                })
                .slice(0, 10);
            
            top10ByWinRate.forEach((knight, index) => {
                const winRate = knight.total > 0 ? ((knight.wins / knight.total) * 100).toFixed(0) : 0;
                const barWidth = winRate;
                
                html += `
                    <div style="margin-bottom: 10px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px; gap: 8px;">
                            <div style="font-weight: bold; color: #2c3e50; flex: 1; min-width: 0; word-break: break-word;">
                                ${index + 1}. ${knight.name}
                            </div>
                            <div style="font-weight: bold; color: #3498db; flex-shrink: 0;">${winRate}%</div>
                        </div>
                        <div style="height: 8px; background: #eee; border-radius: 4px; overflow: hidden;">
                            <div style="height: 100%; width: ${barWidth}%; background: linear-gradient(to right, #3498db, #2980b9); border-radius: 4px;"></div>
                        </div>
                        <div style="font-size: 0.75rem; color: #7f8c8d; margin-top: 3px;">
                            ${knight.wins} vitórias em ${knight.total} partidas
                            ${knight.isMyKnight ? ' • <i class="fas fa-user-check" style="color:#9b59b6;"></i>' : ''}
                        </div>
                    </div>
                `;
            });
            
            html += `
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }
    
    // Estatísticas Detalhadas por Cavaleiro (com atributos)
    if (statistics.knightDetailedStats && statistics.knightDetailedStats.length > 0) {
        html += `
            <div style="margin-bottom: 30px; width: 100%; max-width: 100%; overflow-x: hidden;">
                <h3 style="color: #2c3e50; margin-bottom: 15px; border-bottom: 2px solid #eee; padding-bottom: 10px; width: 100%;">
                    <i class="fas fa-user-cog"></i> Estatísticas Detalhadas por Cavaleiro
                </h3>
                
                <div style="margin-bottom: 15px; padding: 10px; background: #fef5e7; border-radius: 6px; border-left: 4px solid #f39c12; width: 100%;">
                    <div style="font-size: 0.85rem; color: #2c3e50; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-info-circle" style="color: #f39c12;"></i>
                        Cavaleiros diferenciados por: Nome + Estrelas (agrupadas) + Armadura + Constelação + arayas
                        <span style="margin-left: auto; color: #e74c3c; font-weight: bold;">
                            (mínimo 5 batalhas)
                        </span>
                    </div>
                </div>
                
                <div style="width: 100%; overflow-x: auto; margin-bottom: 15px; border: 1px solid #eee; border-radius: 8px;">
                    <table style="min-width: 900px; width: 100%; border-collapse: collapse; font-size: 0.8rem;">
                        <thead>
                            <tr style="background: #8e44ad; color: white;">
                                <th style="padding: 8px; text-align: left; min-width: 150px;">Cavaleiro</th>
                                <th style="padding: 8px; text-align: center; min-width: 80px;">Estrelas</th>
                                <th style="padding: 8px; text-align: center; min-width: 100px;">Armadura</th>
                                <th style="padding: 8px; text-align: center; min-width: 100px;">Constelação</th>
                                <th style="padding: 8px; text-align: center; min-width: 80px;">Arayas</th>
                                <th style="padding: 8px; text-align: center; min-width: 70px;">Total</th>
                                <th style="padding: 8px; text-align: center; min-width: 60px;">Vitórias</th>
                                <th style="padding: 8px; text-align: center; min-width: 60px;">Derrotas</th>
                                <th style="padding: 8px; text-align: center; min-width: 80px;">% Vitórias</th>
                                <th style="padding: 8px; text-align: center; min-width: 80px;">Média Estrelas</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        // ✅ CORRIGIDO: Filtrar por mínimo 5 batalhas e ordenar por % de vitória
        const detailedKnights = [...statistics.knightDetailedStats]
            .filter(k => k.total >= 5) // ✅ MÍNIMO 5 BATALHAS
            .sort((a, b) => {
                const rateA = a.total > 0 ? (a.wins / a.total) : 0;
                const rateB = b.total > 0 ? (b.wins / b.total) : 0;
                // Ordena pela porcentagem de vitória (maior primeiro)
                if (Math.abs(rateB - rateA) > 0.001) {
                    return rateB - rateA;
                }
                // Em caso de empate, usa o total de partidas como critério de desempate
                return b.total - a.total;
            })
            .slice(0, 50); // Mostrar top 50
        
        detailedKnights.forEach(knight => {
            const winRate = knight.total > 0 ? ((knight.wins / knight.total) * 100).toFixed(1) : 0;
            const avgStars = knight.wins > 0 ? (knight.totalStars / knight.wins).toFixed(1) : 0; // ✅ Baseado apenas nas vitórias
            
            html += `
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 8px; word-break: break-word;">
                        <strong>${knight.nome}</strong>
                    </td>
                    <td style="padding: 8px; text-align: center;">
                        <div style="display: inline-block; padding: 2px 6px; background: #e8f4fc; border-radius: 4px; font-weight: bold; color: #3498db;">
                            ${knight.estrelasGrupo}⭐
                        </div>
                    </td>
                    <td style="padding: 8px; text-align: center; color: #e67e22;">${knight.armadura}</td>
                    <td style="padding: 8px; text-align: center; color: #2ecc71;">${knight.constelacao}</td>
                    <td style="padding: 8px; text-align: center; color: #9b59b6;">
                        ${knight.arayas !== 'N/A' && knight.arayas !== 'undefined' ? knight.arayas : '-'}
                    </td>
                    <td style="padding: 8px; text-align: center; font-weight: bold;">${knight.total}</td>
                    <td style="padding: 8px; text-align: center; color: #2ecc71; font-weight: bold;">${knight.wins}</td>
                    <td style="padding: 8px; text-align: center; color: #e74c3c;">${knight.losses}</td>
                    <td style="padding: 8px; text-align: center;">
                        <div style="display: inline-block; padding: 2px 6px; background: ${winRate >= 50 ? '#d5f4e6' : '#fde8e8'}; border-radius: 4px; font-weight: bold; color: ${winRate >= 50 ? '#27ae60' : '#e74c3c'}">
                            ${winRate}%
                        </div>
                    </td>
                    <td style="padding: 8px; text-align: center; color: #f39c12; font-weight: bold;">${avgStars}</td>
                </tr>
            `;
        });
        
        html += `
                        </tbody>
                    </table>
                </div>
                
                ${statistics.knightDetailedStats.filter(k => k.total >= 5).length > 50 ? `
                    <div style="margin-top: 15px; text-align: center; color: #7f8c8d; font-size: 0.85rem; width: 100%;">
                        Mostrando os 50 cavaleiros com melhor % de vitórias (mínimo 5 partidas)
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    html += `</div>`; // Fecha o div principal
    
    container.innerHTML = html;
    
    // Aplicar correções de overflow após carregar
    setTimeout(() => {
        applyStatisticsOverflowFix();
    }, 100);
}


function calculateStatisticsForCategory(categoria) {
    const statistics = {
        totalTeams: 0, // Total de TIMES nesta categoria (não batalhas)
        attackWins: 0,
        defenseWins: 0,
        totalStars: 0,
        averageStars: 0,
        stigmaStats: {},
        knightStats: {},
        knightDetailedStats: {},
        synergyStats: {},
        compositionStats: {},
        knightBestStigma: {},
        totalPower: 0,
        avgPower: 0
    };
    
    // Inicializar estatísticas de estigma
    STIGMA_TYPES.forEach(stigma => {
        statistics.stigmaStats[stigma.id] = {
            id: stigma.id,
            name: stigma.name,
            wins: 0,
            losses: 0,
            total: 0,
            totalStars: 0,
            stigmaLevel: 0
        };
    });
    
    // Processar TODAS as batalhas, mas classificar TIMES por categoria
    battlesDB.forEach(battle => {
        try {
            if (!battle || !battle.resultado) return;
            
            const categories = getBattleTeamCategories(battle);
            const ataque = parseFloat(battle.poder_ataque);
            const defesa = parseFloat(battle.poder_defesa);
            const vencedor = battle.resultado.vencedor;
            const ataqueVenceu = vencedor === 'attack';
            const defesaVenceu = vencedor === 'defense';
            
            // Processar TIME DE ATAQUE se estiver na categoria desejada
            if (categories.ataqueCategoria === categoria) {
                statistics.totalTeams++;
                statistics.totalPower += ataque;
                
                if (ataqueVenceu) {
                    statistics.attackWins++;
                    statistics.totalStars += battle.resultado.estrelas_vencedor || 0;
                    
                    // Estatísticas do estigma do ataque (vitória)
                    if (battle.estigma_ataque) {
                        const stigmaId = battle.estigma_ataque.id || 1;
                        if (statistics.stigmaStats[stigmaId]) {
                            statistics.stigmaStats[stigmaId].wins++;
                            statistics.stigmaStats[stigmaId].total++;
                            statistics.stigmaStats[stigmaId].totalStars += battle.resultado.estrelas_vencedor || 0;
                            statistics.stigmaStats[stigmaId].stigmaLevel = battle.estigma_ataque.nivel || 0;
                        }
                    }
                } else {
                    statistics.defenseWins++;
                    // Estatísticas do estigma do ataque (derrota)
                    if (battle.estigma_ataque) {
                        const stigmaId = battle.estigma_ataque.id || 1;
                        if (statistics.stigmaStats[stigmaId]) {
                            statistics.stigmaStats[stigmaId].losses++;
                            statistics.stigmaStats[stigmaId].total++;
                            statistics.stigmaStats[stigmaId].stigmaLevel = battle.estigma_ataque.nivel || 0;
                        }
                    }
                }
                
                // Processar cavaleiros do time de ataque
                processTeamForStatistics(battle.ataque, ataqueVenceu, battle, statistics);
                
                // Processar sinergias do time de ataque
                processTeamSinergies(battle.ataque, ataqueVenceu, battle, statistics, true);
                
                // Processar composição completa do time de ataque
                processTeamComposition(battle.ataque, battle.estigma_ataque, ataqueVenceu, battle, statistics);
                
                // Processar melhor estigma por cavaleiro (time de ataque)
                processKnightBestStigma(battle.ataque, battle.estigma_ataque, ataqueVenceu, statistics);
            }
            
            // Processar TIME DE DEFESA se estiver na categoria desejada
            if (categories.defesaCategoria === categoria) {
                statistics.totalTeams++;
                statistics.totalPower += defesa;
                
                if (defesaVenceu) {
                    statistics.defenseWins++;
                    statistics.totalStars += battle.resultado.estrelas_vencedor || 0;
                    
                    // Estatísticas do estigma da defesa (vitória)
                    if (battle.estigma_defesa) {
                        const stigmaId = battle.estigma_defesa.id || 1;
                        if (statistics.stigmaStats[stigmaId]) {
                            statistics.stigmaStats[stigmaId].wins++;
                            statistics.stigmaStats[stigmaId].total++;
                            statistics.stigmaStats[stigmaId].totalStars += battle.resultado.estrelas_vencedor || 0;
                            statistics.stigmaStats[stigmaId].stigmaLevel = battle.estigma_defesa.nivel || 0;
                        }
                    }
                } else {
                    statistics.attackWins++;
                    // Estatísticas do estigma da defesa (derrota)
                    if (battle.estigma_defesa) {
                        const stigmaId = battle.estigma_defesa.id || 1;
                        if (statistics.stigmaStats[stigmaId]) {
                            statistics.stigmaStats[stigmaId].losses++;
                            statistics.stigmaStats[stigmaId].total++;
                            statistics.stigmaStats[stigmaId].stigmaLevel = battle.estigma_defesa.nivel || 0;
                        }
                    }
                }
                
                // Processar cavaleiros do time de defesa
                processTeamForStatistics(battle.defesa, defesaVenceu, battle, statistics, false);
                
                // Processar sinergias do time de defesa
                processTeamSinergies(battle.defesa, defesaVenceu, battle, statistics, false);
                
                // Processar composição completa do time de defesa
                processTeamComposition(battle.defesa, battle.estigma_defesa, defesaVenceu, battle, statistics);
                
                // Processar melhor estigma por cavaleiro (time de defesa)
                processKnightBestStigma(battle.defesa, battle.estigma_defesa, defesaVenceu, statistics);
            }
            
        } catch (error) {
            console.error('Erro ao processar batalha:', error);
        }
    });
    
    // Filtrar sinergias para manter apenas aquelas com pelo menos 10 batalhas
    const filteredSynergyStats = {};
    Object.keys(statistics.synergyStats).forEach(key => {
        const synergy = statistics.synergyStats[key];
        if (synergy.total >= 10) {
            filteredSynergyStats[key] = synergy;
        }
    });
    statistics.synergyStats = filteredSynergyStats;
    
    // Calcular médias
    const totalWins = statistics.attackWins + statistics.defenseWins;
    statistics.averageStars = totalWins > 0 ? statistics.totalStars / totalWins : 0;
    statistics.avgPower = statistics.totalTeams > 0 ? statistics.totalPower / statistics.totalTeams : 0;
    
    // Filtrar e processar composições completas
    const filteredCompositions = Object.values(statistics.compositionStats)
        .filter(comp => comp.total >= 10) // Mínimo 10 ocorrências
        .sort((a, b) => {
            const rateA = a.total > 0 ? (a.wins / a.total) : 0;
            const rateB = b.total > 0 ? (b.wins / b.total) : 0;
            if (Math.abs(rateB - rateA) > 0.001) {
                return rateB - rateA;
            }
            return b.total - a.total; // Desempate por total
        });
    statistics.compositionStats = filteredCompositions;
    
    // Processar melhor estigma por cavaleiro
    Object.keys(statistics.knightStats).forEach(knightName => {
        const knightStats = statistics.knightStats[knightName];
        const stigmaStats = statistics.knightBestStigma[knightName];
        
        if (stigmaStats) {
            // Encontrar o estigma com melhor win rate (mínimo 5 ocorrências)
            let bestStigma = null;
            let bestRate = 0;
            
            Object.values(stigmaStats).forEach(stigma => {
                if (stigma.total >= 5) {
                    const rate = stigma.wins / stigma.total;
                    if (rate > bestRate) {
                        bestRate = rate;
                        bestStigma = stigma;
                    }
                }
            });
            
            // Adicionar informação do melhor estigma ao cavaleiro
            if (bestStigma) {
                const stigmaName = STIGMA_TYPES.find(s => s.id === bestStigma.stigmaId)?.name || `Estigma ${bestStigma.stigmaId}`;
                const winRate = ((bestStigma.wins / bestStigma.total) * 100).toFixed(1);
                knightStats.bestStigma = `${stigmaName} (${winRate}%)`;
                knightStats.bestStigmaId = bestStigma.stigmaId;
                knightStats.bestStigmaRate = bestRate;
            }
        }
    });
    
    // Converter objetos em arrays
    statistics.stigmaStats = Object.values(statistics.stigmaStats).filter(stigma => stigma.total > 0);
    statistics.knightStats = Object.values(statistics.knightStats).filter(knight => knight.total > 0);
    statistics.knightDetailedStats = Object.values(statistics.knightDetailedStats)
        .filter(knight => knight.total > 0);
    
    return statistics;
}

// Função auxiliar para processar um time nas estatísticas
function processTeamForStatistics(team, teamVenceu, battle, statistics) {
    if (!team || !Array.isArray(team)) return;
    
    team.forEach(knight => {
        if (knight && knight.nome) {
            // Estatísticas básicas do cavaleiro
            const knightName = knight.nome;
            if (!statistics.knightStats[knightName]) {
                statistics.knightStats[knightName] = {
                    name: knightName,
                    wins: 0,
                    losses: 0,
                    total: 0,
                    totalStars: 0,
                    isMyKnight: knight.isMyKnight || false
                };
            }
            
            statistics.knightStats[knightName].total++;
            if (teamVenceu) {
                statistics.knightStats[knightName].wins++;
                statistics.knightStats[knightName].totalStars += battle.resultado.estrelas_vencedor || 0;
            } else {
                statistics.knightStats[knightName].losses++;
            }
            
            // Estatísticas detalhadas do cavaleiro
            const knightKey = getKnightKey(knight);
            if (knightKey) {
                const parts = knightKey.split('|');
                const estrelasGrupo = parts[1];
                
                if (!statistics.knightDetailedStats[knightKey]) {
                    statistics.knightDetailedStats[knightKey] = {
                        key: knightKey,
                        nome: knight.nome,
                        estrelas: knight.estrelas || 0,
                        estrelasGrupo: estrelasGrupo,
                        armadura: knight.armadura || 0,
                        constelacao: knight.constelacao || 0,
                        arayas: knight.arayas || 0,
                        wins: 0,
                        losses: 0,
                        total: 0,
                        totalStars: 0,
                        isMyKnight: knight.isMyKnight || false
                    };
                }
                
                statistics.knightDetailedStats[knightKey].total++;
                if (teamVenceu) {
                    statistics.knightDetailedStats[knightKey].wins++;
                    statistics.knightDetailedStats[knightKey].totalStars += battle.resultado.estrelas_vencedor || 0;
                } else {
                    statistics.knightDetailedStats[knightKey].losses++;
                }
            }
        }
    });
}

// Função auxiliar para processar sinergias de um time
function processTeamSinergies(team, teamVenceu, battle, statistics, isAtaque) {
    if (!team || !Array.isArray(team)) return;
    
    const knightNames = team.filter(k => k && k.nome).map(k => k.nome);
    const estrelasVencedor = teamVenceu ? (battle.resultado.estrelas_vencedor || 0) : 0;
    
    // Analisar combinações de 3, 4 e 5 cavaleiros
    [3, 4, 5].forEach(size => {
        if (knightNames.length >= size) {
            const combinations = getCombinations(knightNames, size);
            
            combinations.forEach(combination => {
                const sortedKnights = [...combination].sort();
                const key = `synergy_${size}_${sortedKnights.join('_')}`;
                
                if (!statistics.synergyStats[key]) {
                    statistics.synergyStats[key] = {
                        key: key,
                        knights: sortedKnights,
                        size: size,
                        wins: 0,
                        losses: 0,
                        total: 0,
                        totalStars: 0 // ✅ NOVO: rastrear estrelas
                    };
                }
                
                statistics.synergyStats[key].total++;
                if (teamVenceu) {
                    statistics.synergyStats[key].wins++;
                    statistics.synergyStats[key].totalStars += estrelasVencedor; // ✅ Adicionar estrelas
                } else {
                    statistics.synergyStats[key].losses++;
                }
            });
        }
    });
}

// Função auxiliar para processar composição completa de um time
function processTeamComposition(team, estigma, teamVenceu, battle, statistics) {
    if (!team || !Array.isArray(team) || team.length !== 5) return;
    
    const knightNames = team.filter(k => k && k.nome).map(k => k.nome);
    const sortedKnights = [...knightNames].sort();
    const stigmaId = estigma?.id || 1;
    const key = `comp_${stigmaId}_${sortedKnights.join('_')}`;
    const estrelasVencedor = teamVenceu ? (battle.resultado.estrelas_vencedor || 0) : 0;
    
    if (!statistics.compositionStats[key]) {
        statistics.compositionStats[key] = {
            key: key,
            knights: sortedKnights,
            stigmaId: stigmaId,
            wins: 0,
            losses: 0,
            total: 0,
            totalStars: 0 // ✅ NOVO: rastrear estrelas
        };
    }
    
    statistics.compositionStats[key].total++;
    if (teamVenceu) {
        statistics.compositionStats[key].wins++;
        statistics.compositionStats[key].totalStars += estrelasVencedor; // ✅ Adicionar estrelas
    } else {
        statistics.compositionStats[key].losses++;
    }
}

// Função auxiliar para processar melhor estigma por cavaleiro
function processKnightBestStigma(team, estigma, teamVenceu, statistics) {
    if (!team || !Array.isArray(team)) return;
    
    const stigmaId = estigma?.id || 1;
    
    team.forEach(knight => {
        if (knight && knight.nome) {
            const knightName = knight.nome;
            
            if (!statistics.knightBestStigma[knightName]) {
                statistics.knightBestStigma[knightName] = {};
            }
            
            if (!statistics.knightBestStigma[knightName][stigmaId]) {
                statistics.knightBestStigma[knightName][stigmaId] = {
                    stigmaId: stigmaId,
                    wins: 0,
                    total: 0
                };
            }
            
            statistics.knightBestStigma[knightName][stigmaId].total++;
            if (teamVenceu) {
                statistics.knightBestStigma[knightName][stigmaId].wins++;
            }
        }
    });
}

// Função para gerar combinações (já deve existir no seu código)
function getCombinations(array, size) {
    const result = [];
    
    function combine(start, combo) {
        if (combo.length === size) {
            result.push([...combo]);
            return;
        }
        
        for (let i = start; i < array.length; i++) {
            combo.push(array[i]);
            combine(i + 1, combo);
            combo.pop();
        }
    }
    
    combine(0, []);
    return result;
}

// Função auxiliar para formatar poder
function formatPower(power) {
    if (!power && power !== 0) return 0;
    const num = Number(power);
    if (isNaN(num)) return 0;
    
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString('pt-BR');
}

// Função auxiliar para aplicar correções de overflow
function applyStatisticsOverflowFix() {
    const content = document.getElementById('statisticsContent');
    if (!content) return;
    
    // Forçar que todas as tabelas tenham largura controlada
    const tables = content.querySelectorAll('table');
    tables.forEach(table => {
        table.style.maxWidth = '100%';
        table.style.width = '100%';
        table.style.tableLayout = 'auto';
        
        // Ajustar largura das células
        const cells = table.querySelectorAll('td, th');
        cells.forEach(cell => {
            cell.style.maxWidth = '200px';
            cell.style.wordWrap = 'break-word';
            cell.style.overflowWrap = 'break-word';
        });
    });
    
    // Ajustar largura de divs internas
    const divs = content.querySelectorAll('div');
    divs.forEach(div => {
        div.style.maxWidth = '100%';
        if (div.scrollWidth > content.clientWidth) {
            div.style.overflowX = 'auto';
        }
    });
}

// Garantir que apenas um painel esteja visível por vez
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