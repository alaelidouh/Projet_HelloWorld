
let salutations = [];
let favoris = JSON.parse(localStorage.getItem("favoris") || "[]");
let afficherFavoris = false;

fetch("salutations.json")
    .then(reponse => {
        if (!reponse.ok) {
            throw new Error("Erreur de chargement");
        }
        return reponse.json();
    })
    .then(donnees => {
        salutations = donnees;
        filtrerSalutations();
    })
    .catch(erreur => {
        console.error("Erreur :", erreur);
        document.getElementById("salutations").textContent =
            "Impossible de charger les salutations.";
    });

// Récupération du code du pays
function codePays(drapeau) {
    return [...drapeau].map(caractere =>
        String.fromCharCode(caractere.codePointAt(0) - 127397)
    ).join("").toLowerCase();
}

// Affichage des salutations
function afficherSalutations(liste) {
    const conteneur = document.getElementById("salutations");
    const contexte = document.getElementById("contexte").value;

    conteneur.innerHTML = "";

    if (liste.length === 0) {
        conteneur.innerHTML = "<p>Aucun résultat trouvé.</p>";
        return;
    }

    liste.forEach(salutation => {
        conteneur.innerHTML += `
            <div class="carte">
                <h2>
                    <img
                        src="https://flagcdn.com/w80/${codePays(salutation.drapeau)}.png"
                        alt="Drapeau ${salutation.pays}"
                        width="32"
                        style="vertical-align: middle; margin-right: 6px;"
                    >
                    ${salutation.pays}
                </h2>

                <p><strong>Langue :</strong> ${salutation.langue}</p>
                <p><strong>Région :</strong> ${salutation.region}</p>

                ${contexte !== "informel" ? `
                    <p>
                        <strong>Formel :</strong> ${salutation.formel}
                        <button onclick="prononcer(${salutation.id}, 'formel')">
                            🔊
                        </button>
                        <button onclick="copierSalutation(${salutation.id}, 'formel')">
                            📋 Copier
                        </button>
                    </p>
                ` : ""}

                ${contexte !== "formel" ? `
                    <p>
                        <strong>Informel :</strong> ${salutation.informel}
                        <button onclick="prononcer(${salutation.id}, 'informel')">
                            🔊
                        </button>
                        <button onclick="copierSalutation(${salutation.id}, 'informel')">
                            📋 Copier
                        </button>
                    </p>
                ` : ""}

                ${contexte === "" ? `
                    <p><strong>Prononciation :</strong>
                    ${salutation.prononciation}</p>
                ` : ""}

                <button onclick="modifierFavori(${salutation.id})">
                    ${favoris.includes(salutation.id)
                        ? "❤️ Retirer des favoris"
                        : "🤍 Ajouter aux favoris"}
                </button>
            </div>
        `;
    });
}

// Copier une salutation
function copierSalutation(id, contexte) {
    const salutation = salutations.find(element => element.id === id);

    if (!salutation) return;

    const texte = contexte === "formel"
        ? salutation.formel
        : salutation.informel;

    navigator.clipboard.writeText(texte)
        .then(() => alert("Salutation copiée !"))
        .catch(() => alert("Impossible de copier la salutation."));
}

// Recherche et filtrage
function filtrerSalutations() {
    const recherche = document.getElementById("recherche")
        .value.toLowerCase().trim();

    const region = document.getElementById("region").value;

    const resultats = salutations.filter(salutation => {
        const correspondRecherche =
            salutation.pays.toLowerCase().includes(recherche) ||
            salutation.langue.toLowerCase().includes(recherche);

        const correspondRegion =
            region === "" || salutation.region === region;

        const correspondFavoris =
            !afficherFavoris || favoris.includes(salutation.id);

        return correspondRecherche &&
               correspondRegion &&
               correspondFavoris;
    });

    afficherSalutations(resultats);
}

// Ajouter ou retirer un favori
function modifierFavori(id) {
    if (favoris.includes(id)) {
        favoris = favoris.filter(favori => favori !== id);
    } else {
        favoris.push(id);
    }

    localStorage.setItem("favoris", JSON.stringify(favoris));

    filtrerSalutations();
}

// Afficher uniquement les favoris
document.getElementById("favoris")
    .addEventListener("click", function () {
        afficherFavoris = !afficherFavoris;

        this.textContent = afficherFavoris
            ? "🌍 Toutes les salutations"
            : "❤️ Mes favoris";

        document.getElementById("recherche").value = "";
        document.getElementById("region").value = "";
        document.getElementById("contexte").value = "";

        filtrerSalutations();
    });

// Prononciation audio
function prononcer(id, contexte) {
    const salutation = salutations.find(element => element.id === id);

    if (!salutation) return;

    if (!("speechSynthesis" in window)) {
        alert("La prononciation audio n'est pas disponible.");
        return;
    }

    const texte = contexte === "formel"
        ? salutation.formel
        : salutation.informel;

    const voix = new SpeechSynthesisUtterance(texte.replace(/\//g, ", "));

    voix.lang = salutation.codeLangue;
    voix.rate = 0.8;

    voix.onerror = function(event) {
    if (event.error !== "canceled" && event.error !== "interrupted") {
        alert("La prononciation audio est indisponible pour cette langue sur votre navigateur.");
    }
};

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(voix);
}

// Détection des actions de l'utilisateur
document.getElementById("recherche")
    .addEventListener("input", filtrerSalutations);

document.getElementById("region")
    .addEventListener("change", filtrerSalutations);

document.getElementById("contexte")
    .addEventListener("change", filtrerSalutations);
