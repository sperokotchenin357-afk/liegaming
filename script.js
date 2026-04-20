/**
 * QUANTUM SCANNER v5.3 - FINAL VERSION
 * - Disposition : Liste verticale (gauche), Interrogatoire (centre), Analyse (droite)
 * - Logique : Stickers basés sur le % de VÉRITÉ
 * - Modes : Libre, Fun, Troll, Pression, Chrono
 */

const questionsDB = {
    libre: [
        { q: "As-tu déjà menti à tes parents pour sortir en cachette ?", cat: "FAMILLE" },
        { q: "As-tu déjà trahi un secret qu'on t'avait confié ?", cat: "LOYAUTÉ" },
        { q: "As-tu déjà volé quelque chose, même de petite valeur ?", cat: "MORALE" },
        { q: "As-tu déjà accusé quelqu'un d'autre pour une erreur ?", cat: "HONNÊTETÉ" },
        { q: "As-tu déjà fait semblant d'aimer un cadeau détesté ?", cat: "SOCIAL" },
        { q: "As-tu déjà triché lors d'un examen ?", cat: "ACADÉMIQUE" },
        { q: "As-tu déjà fouillé dans le téléphone de quelqu'un ?", cat: "VIE PRIVÉE" },
        { q: "As-tu déjà rompu une promesse importante ?", cat: "AMITIÉ" },
        { q: "As-tu déjà prétendu être malade pour éviter un RDV ?", cat: "EXCUSE" },
        { q: "As-tu déjà dit du mal d'un ami dans son dos ?", cat: "LOYAUTÉ" }
    ],
    fun: [
        { q: "Chantes-tu passionnément quand tu es seul ?", cat: "FUN" },
        { q: "As-tu déjà ri à une blague sans la comprendre ?", cat: "SOCIAL" },
        { q: "As-tu déjà envoyé un SMS à la mauvaise personne ?", cat: "HONTE" },
        { q: "As-tu déjà pratiqué un discours devant ton miroir ?", cat: "EGO" },
        { q: "As-tu déjà mangé un truc tombé par terre ?", cat: "HYGIÈNE" },
        { q: "As-tu déjà simulé un appel pour éviter quelqu'un ?", cat: "SOCIAL" },
        { q: "As-tu déjà cherché ton téléphone alors que tu l'avais en main ?", cat: "DISTRACTION" },
        { q: "As-tu déjà stalké ton ex sur les réseaux ?", cat: "CURIOSITÉ" },
        { q: "As-tu déjà essayé de passer pour quelqu'un de riche ?", cat: "APPARENCE" },
        { q: "As-tu déjà parlé à un animal comme à un humain ?", cat: "FUN" }
    ],
    troll: [
        { q: "Penses-tu être le plus intelligent de ce groupe ?", cat: "NARCISSISME" },
        { q: "As-tu déjà oublié de te laver pendant 2 jours ?", cat: "HYGIÈNE" },
        { q: "Penses-tu que tes amis font semblant de t'aimer ?", cat: "PARANOÏA" },
        { q: "As-tu déjà pété dans un ascenseur avant de sortir ?", cat: "TROLL" },
        { q: "Te trouves-tu plus beau/belle que la moyenne ?", cat: "EGO" },
        { q: "As-tu déjà goûté de la nourriture pour chat ?", cat: "ABSURDE" },
        { q: "As-tu déjà uriné dans une piscine publique ?", cat: "SECRET" },
        { q: "Es-tu jaloux du succès de ton meilleur ami ?", cat: "SENTIMENT" },
        { q: "T'es-tu déjà curé le nez avant de serrer une main ?", cat: "DEGOUT" },
        { q: "Penses-tu que l'IA va te remplacer car tu es lent ?", cat: "FUTUR" }
    ],
    pression: [
        { q: "DIS VITE : Quel est ton plus gros mensonge ?", cat: "URGENCE" },
        { q: "NOMME UNE PERSONNE QUE TU DÉTESTES ICI !", cat: "STRESS" },
        { q: "AS-TU DÉJÀ TRICHÉ AUJOURD'HUI ?", cat: "FLASH" },
        { q: "QUEL EST LE DERNIER SECRET RACONTÉ ?", cat: "VITE" },
        { q: "DIS-MOI TON CODE PIN SANS RÉFLÉCHIR !", cat: "PIÈGE" },
        { q: "ES-TU UN MENTEUR PROFESSIONNEL ?", cat: "PRESSION" },
        { q: "NOMME TON EX LE PLUS DÉTESTABLE !", cat: "RAPIDE" },
        { q: "AS-TU DÉJÀ MENTI À CETTE IA ?", cat: "BOUCLE" },
        { q: "QUELLE EST TA PLUS GRANDE PEUR ?", cat: "INSTANT" },
        { q: "AS-TU DÉJÀ MANGÉ SANS PAYER ?", cat: "FRAUDE" }
    ]
};

let currentMode = 'libre';
let startTime, timerInterval;
let metrics = { keys: 0, back: 0 };

/**
 * Sélection du mode via la barre latérale gauche
 */
function selectMode(mode, el) {
    currentMode = mode;
    // Mise à jour visuelle des boutons à gauche
    document.querySelectorAll('.mode-item').forEach(m => m.classList.remove('active'));
    el.classList.add('active');
    
    resetAnalysisUI();
    launchQuestion();
}

/**
 * Prépare une nouvelle question
 */
function launchQuestion() {
    // Affichage des zones
    document.getElementById('InputArea').style.display = 'block';
    document.getElementById('NextStepArea').style.display = 'none';
    
    // Reset des champs
    document.getElementById('UserInput').value = '';
    document.getElementById('VerdictSticker').innerHTML = '';
    
    // Sélection aléatoire
    const pool = questionsDB[currentMode] || questionsDB.libre;
    const randomQ = pool[Math.floor(Math.random() * pool.length)];
    
    document.getElementById('DisplayQuestion').innerText = randomQ.q;
    document.getElementById('CategoryTag').innerText = randomQ.cat;
    
    // Reset métriques et Chrono
    metrics = { keys: 0, back: 0 };
    startTime = Date.now();
    startTimer();
}

/**
 * Gère l'affichage du temps de réflexion
 */
function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        document.getElementById('TimerDisplay').innerText = `RÉFLEXION : ${elapsed}s`;
        
        // Mode Pression : Échec automatique après 10s
        if (currentMode === 'pression' && elapsed >= 10) {
            clearInterval(timerInterval);
            processFailure();
        }
    }, 1000);
}

/**
 * Analyse Biométrique Finale
 */
function processAnalysis() {
    clearInterval(timerInterval);
    const text = document.getElementById('UserInput').value;
    const duration = (Date.now() - startTime) / 1000;
    
    if(text.trim().length < 2) {
        alert("Réponse trop courte ! Développez votre pensée.");
        startTimer();
        return;
    }

    // --- CALCULS DES CRITÈRES ---
    const speed = text.length / (duration || 1);
    const correctionScore = (metrics.back / (text.length || 1)) * 100;
    const hesitation = Math.min(100, (duration / 15) * 100);

    // Formule de mensonge (Base 100)
    let lieScore = (correctionScore * 0.45) + (hesitation * 0.35);
    if (speed < 1.2) lieScore += 20; // Malus lenteur
    if (duration > 20) lieScore += 15; // Malus réflexion suspecte

    // --- CALCUL FINAL BASÉ SUR LA VÉRITÉ ---
    let truth = Math.max(0, Math.min(100, Math.round(100 - lieScore)));
    let lie = 100 - truth;

    updateUI(truth, lie, hesitation, correctionScore);
}

/**
 * Mise à jour des barres à droite et du sticker
 */
function updateUI(truth, lie, hesitation, correction) {
    // Barres de stats
    document.getElementById('BarTruth').style.width = truth + "%";
    document.getElementById('BarLie').style.width = lie + "%";
    document.getElementById('BarHesitation').style.width = Math.min(100, hesitation) + "%";
    document.getElementById('BarCorrection').style.width = Math.min(100, correction * 2) + "%";
    
    // Valeurs texte
    document.getElementById('TruthVal').innerText = truth + "%";
    document.getElementById('LieVal').innerText = lie + "%";

    // --- SÉLECTION STICKER (BASÉ SUR LA VÉRITÉ) ---
    let sticker = "";
    if (truth >= 80) sticker = "🥶";      // Très Sincère
    else if (truth >= 70) sticker = "😈"; // Un peu malicieux
    else if (truth >= 60) sticker = "🤥"; // Hésitant
    else if (truth >= 50) sticker = "😱"; // Suspect
    else if (truth >= 40) sticker = "🫢"; // Mensonge probable
    else if (truth >= 30) sticker = "🙂‍↕️"; // Peu crédible
    else if (truth >= 20) sticker = "😇"; // Ironique
    else sticker = "🥹";                  // Mensonge total

    document.getElementById('VerdictSticker').innerHTML = `<span class="anim-sticker">${sticker}</span>`;
    
    // Transition vers bouton Suivant
    document.getElementById('InputArea').style.display = 'none';
    document.getElementById('NextStepArea').style.display = 'block';
}

/**
 * Gère l'échec (temps écoulé)
 */
function processFailure() {
    const deaths = ["💀", "☠️", "⚰️", "✖️", "💨", "🕳️"];
    const random = deaths[Math.floor(Math.random() * deaths.length)];
    
    document.getElementById('VerdictSticker').innerHTML = `<span class="anim-sticker">${random}</span>`;
    document.getElementById('BarTruth').style.width = "0%";
    document.getElementById('BarLie').style.width = "100%";
    document.getElementById('TruthVal').innerText = "0%";
    document.getElementById('LieVal').innerText = "100%";
    
    document.getElementById('InputArea').style.display = 'none';
    document.getElementById('NextStepArea').style.display = 'block';
}

function resetAnalysisUI() {
    document.getElementById('BarTruth').style.width = "0%";
    document.getElementById('BarLie').style.width = "0%";
    document.getElementById('TruthVal').innerText = "0%";
    document.getElementById('LieVal').innerText = "0%";
}

// Écouteur de touches pour les métriques
document.getElementById('UserInput').addEventListener('keydown', (e) => {
    metrics.keys++;
    if (e.key === 'Backspace') metrics.back++;
});

// Lancement initial
window.onload = launchQuestion;