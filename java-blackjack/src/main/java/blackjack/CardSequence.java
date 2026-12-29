package blackjack;

import java.util.Random;

/**
 * Structure de données de base stockant une suite de cartes.
 * Utilisée à la fois pour les mains (Hand) et pour le sabot (Shoe).
 */
public class CardSequence {

    private Card[] seq;
    private int nbCards;
    private boolean isInAHand;

    public static Random random = new Random();

    public CardSequence(int nbCardsMax, boolean isInAH) {
        this.seq = new Card[nbCardsMax];
        this.nbCards = 0;
        this.isInAHand = isInAH;
    }

    public int size() {
        return this.nbCards;
    }

    public Card getCard(int index) {
        if (index < 0 || index >= this.nbCards) {
            return null;
        }
        return this.seq[index];
    }

    public boolean isInAHand() {
        return this.isInAHand;
    }

    public void reset() {
        for (int i = 0; i < this.nbCards; i++) {
            this.seq[i] = null;
        }
        this.nbCards = 0;
    }

    public String toString() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < this.nbCards; i++) {
            if (this.seq[i] != null) {
                sb.append(this.seq[i].toString()).append(" ");
            }
        }
        return sb.toString();
    }

    public void addCard(Card newCard) {
        if (this.nbCards < this.seq.length) {
            this.seq[this.nbCards] = newCard;
            this.nbCards++;
        }
    }

    public Card removeCard() {
        if (this.nbCards == 0) return null;

        int lastIndex = this.nbCards - 1;
        Card c = this.seq[lastIndex];

        this.seq[lastIndex] = null;
        this.nbCards--;

        return c;
    }

    public void shuffleCards() {
        for (int i = this.nbCards - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            Card temp = this.seq[i];
            this.seq[i] = this.seq[j];
            this.seq[j] = temp;
        }
    }
}
