// constants.js - Constantes e configurações globais

// Lista de cavaleiros base
const KNIGHTS = [
    {id: 1, name: "Ikki DV"},
    {id: 2, name: "Hades"},
    {id: 3, name: "Suikyo Taça"},
    {id: 4, name: "Shun DV"},
    {id: 5, name: "Sirius"},
    {id: 6, name: "Mu"},
    {id: 7, name: "Hypnos"},
    {id: 8, name: "Ox"},
    {id: 9, name: "Camus DV"},
    {id: 10, name: "Mu DV"},
    {id: 11, name: "Atheninha"},
    {id: 12, name: "Afrodite"},
    {id: 13, name: "Algheti"},
    {id: 14, name: "Milo DV"},
    {id: 15, name: "Aiolos"},
    {id: 16, name: "Suikyo Garuda"},
    {id: 17, name: "Pandora"},
    {id: 18, name: "Minos"},
    {id: 19, name: "MDM"},
    {id: 20, name: "Asterion"},
    {id: 21, name: "Ancião"},
    {id: 22, name: "Aiolia"},
    {id: 23, name: "Milo"},
    {id: 24, name: "Aldebaran"},
    {id: 25, name: "Podeidon"},
    {id: 26, name: "Shura"},
    {id: 27, name: "Camus"},
    {id: 28, name: "Misty"},
    {id: 29, name: "Myu"},
    {id: 30, name: "Ártemis"},
    {id: 31, name: "Moses"},
    {id: 32, name: "Seiya DV"},
    {id: 33, name: "Marin"},
    {id: 34, name: "Shiryu DV"},
    {id: 35, name: "Aldebaran DV"},
    {id: 36, name: "Kaiser"},
    {id: 37, name: "Algol"},
    {id: 38, name: "Tremy"},
    {id: 39, name: "Shun Virgem"},
    {id: 40, name: "SagiSeiya"},
    {id: 41, name: "Shina"},
    {id: 42, name: "Aiolia DV"},
    {id: 43, name: "Gestalt" },
    {id: 44, name: "Calisto"},
    {id: 45, name: "Dohko DV" },   
    {id: 46, name: "Tohma" },
    {id: 47, name: "Thanatos" },
    {id: 48, name: "Hyoga DV" },
    {id: 49, name: "Deusa da Guerra"},
    {id: 50, name: "Hyoga Astral" },
    {id: 51, name: "Shun Hades" },
    {id: 52, name: "Lascoumoune" },
    {id: 53, name: "Babel" }
];

// Tipos de estigma
const STIGMA_TYPES = [
    {id: 1, name: "Poder de Deslizamento"},
    {id: 2, name: "Velocidade Relâmpago"},
    {id: 3, name: "Espada da Vitória"},
    {id: 4, name: "Sabedoria da Deusa"},
    {id: 5, name: "Égide de Asclépio"},
    {id: 6, name: "Roubo do Fogo Sagrado"},
    {id: 7, name: "Punição por Ganância"},
    {id: 8, name: "Presente do Patrono"},
    {id: 9, name: "Maldição da Caixa Mágica"},
    {id: 10, name: "Controle do Destino"},
    {id: 11, name: "Nenhum"}
];

function getStigmaNameById(stigmaId) {
    const stigma = STIGMA_TYPES.find(s => s.id == stigmaId);
    return stigma ? stigma.name : 'Nenhum';
}

// Chaves do localStorage
const BACKUP_KEY = 'saintSeiyaMonthlyBackup';
const FORM_STATE_KEY = 'saintSeiyaFormState';

// Exportar para uso global
window.KNIGHTS = KNIGHTS;
window.STIGMA_TYPES = STIGMA_TYPES;
window.BACKUP_KEY = BACKUP_KEY;
window.FORM_STATE_KEY = FORM_STATE_KEY;