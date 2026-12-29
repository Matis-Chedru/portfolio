package blackjack;

/**
 * Représente une carte à jouer unique définie par son rang.
 */
public class Card {

    // Le rang de la carte (1 pour As, 11 pour Valet, 12 pour Dame, 13 pour Roi)
    private final int rank;

    // Noms littéraux des rangs pour l'affichage
    private static final String[] stringRankNames = {
        "zéro", "as", "deux", "trois", "quatre", "cinq", "six",
        "sept", "huit", "neuf", "dix", "valet", "dame", "roi"
    };

    public Card(int rank) {
        if (rank < 1 || rank > 13) {
            this.rank = 1;
        } else {
            this.rank = rank;
        }
    }

    public int getRank() {
        return this.rank;
    }

    public String toString() {
        return stringRankNames[this.rank];
    }

    public int minValue() {
        if (this.rank > 10) {
            return 10;
        }
        return this.rank;
    }

    public boolean isAnAce() {
        return this.rank == 1;
    }
}
