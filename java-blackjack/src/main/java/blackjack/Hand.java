package blackjack;

/**
 * Représente la main d'un joueur ou du croupier durant une partie.
 */
public class Hand {

    private CardSequence cards;
    private int minScore;
    private boolean hasAnAce;
    private int bestScore;

    public Hand(int nbCardsMax) {
        this.cards = new CardSequence(nbCardsMax, true);
        this.reset();
    }

    public void reset() {
        this.cards.reset();
        this.minScore = 0;
        this.hasAnAce = false;
        this.bestScore = 0;
    }

    public String cardsAsString() {
        return this.cards.toString();
    }

    public void addCard(Card c) {
        if (c != null) {
            this.cards.addCard(c);

            this.minScore += c.minValue();
            if (c.isAnAce()) {
                this.hasAnAce = true;
            }

            if (this.hasAnAce && this.minScore + 10 <= 21) {
                this.bestScore = this.minScore + 10;
            } else {
                this.bestScore = this.minScore;
            }
        }
    }

    public int cardCount() {
        return this.cards.size();
    }

    public Card getCard(int index) {
        return this.cards.getCard(index);
    }

    public int minScore() {
        return this.minScore;
    }

    public boolean hasAnAce() {
        return this.hasAnAce;
    }

    public int bestScore() {
        return this.bestScore;
    }
}
