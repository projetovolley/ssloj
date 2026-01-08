// utils.js

// Função para comparar arrays
function arraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) return false;
    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();
    return sorted1.every((value, index) => value === sorted2[index]);
}

// Função para formatar poder
function formatPower(power) {
    if (!power && power !== 0) return '0';
    const num = Number(power);
    if (isNaN(num)) return '0';
    
    if (num > 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num > 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString('pt-BR');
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

// Calcular desvio padrão
function calculateStandardDeviation(numbers) {
    const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
    const variance = numbers.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / numbers.length;
    return Math.sqrt(variance);
}

// Função auxiliar para média
function getMean(array) {
    return array.reduce((a, b) => a + b, 0) / array.length;
}

// Exportar para uso global (importante para seu sistema atual)
window.arraysEqual = arraysEqual;
window.formatPower = formatPower;
window.hashString = hashString;
window.calculateStandardDeviation = calculateStandardDeviation;
window.getMean = getMean;

// Também exportar como módulo ES6 para futuro
export {
    arraysEqual,
    formatPower,
    hashString,
    calculateStandardDeviation,
    getMean
};