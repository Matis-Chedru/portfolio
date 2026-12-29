package blackjack;

/**
 * Représente le sabot (ensemble de cartes) utilisé par le croupier.
 */
public class Shoe {

    private CardSequence cards;
    private int numberOfDecks;

    public Shoe(int n) {
        if (n < 1 || n > 8) {
            n = 6;
        }
        this.numberOfDecks = n;
        this.cards = new CardSequence(n * 52, false);
        this.reset();
    }

    public void reset() {
        this.cards.reset();

        for (int i = 0; i < this.numberOfDecks; i++) {
            for (int k = 0; k < 4; k++) {
                for (int rank = 1; rank <= 13; rank++) {
                    this.cards.addCard(new Card(rank));
                }
            }
        }
        this.cards.shuffleCards();
    }

    public Card drawCard() {
        return this.cards.removeCard();
    }

    public int remainingCards() {
        return this.cards.size();
    }

    public int totalCapacity() {
        return this.numberOfDecks * 52;
    }

    public int getNumberOfDecks() {
        return this.numberOfDecks;
    }
}
