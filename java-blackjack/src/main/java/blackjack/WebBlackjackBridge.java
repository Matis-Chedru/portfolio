package blackjack;

import java.util.Random;
import org.teavm.jso.JSBody;
import org.teavm.jso.JSFunctor;
import org.teavm.jso.JSObject;

/**
 * Pont événementiel entre le moteur Java OOP (Card, CardSequence, Shoe, Hand, IA)
 * et l'interface React du portfolio via TeaVM.
 */
public class WebBlackjackBridge {

    @JSFunctor
    public interface JsCommandHandler extends JSObject {
        String invoke(String action, double value);
    }

    @JSBody(params = { "fn" }, script = "window.__blackjackJavaDispatch = fn;")
    private static native void registerDispatcher(JsCommandHandler fn);

    private static final double COEF_BLACKJACK = 2.5;
    private static final int MAX_HAND_CARDS = 20;

    private final Random suitRng = new Random();
    private Shoe shoe;
    private int[][] suitPools = new int[14][];
    private int[] suitPointers = new int[14];

    private final Hand playerHand = new Hand(MAX_HAND_CARDS);
    private final Hand dealerHand = new Hand(MAX_HAND_CARDS);
    private final int[] playerSuits = new int[MAX_HAND_CARDS];
    private final int[] dealerSuits = new int[MAX_HAND_CARDS];

    private String phase = "WAITING_BET"; // WAITING_BET, INSURANCE, PLAYER_TURN, ROUND_OVER
    private double balance = 100.0;
    private double bet = 0.0;
    private double initialBet = 0.0;
    private double insuranceCost = 0.0;
    private boolean holeCardHidden = true;
    private boolean reshuffledThisRound = false;

    private boolean hasPlayerBlackjack = false;
    private boolean hasDealerBlackjack = false;
    private boolean doubled = false;
    private boolean insuranceTaken = false;
    private boolean surrendered = false;

    private String outcome = "";
    private String message = "Placez votre mise pour lancer une partie.";
    private double lastGain = 0.0;
    private double lastInsurGain = 0.0;
    private double netDelta = 0.0;

    private int roundsPlayed = 0;
    private int roundsWon = 0;
    private int roundsLost = 0;
    private int roundsPush = 0;
    private int blackjacks = 0;
    private long aiComputeMs = 0L;

    public WebBlackjackBridge() {
        this.shoe = new Shoe(6);
        resetSuitPools();
    }

    private void resetSuitPools() {
        int decks = this.shoe.getNumberOfDecks();
        int countPerRank = decks * 4;
        this.suitPools = new int[14][countPerRank];
        this.suitPointers = new int[14];
        for (int rank = 1; rank <= 13; rank++) {
            for (int i = 0; i < countPerRank; i++) {
                this.suitPools[rank][i] = i % 4;
            }
            for (int i = countPerRank - 1; i > 0; i--) {
                int j = this.suitRng.nextInt(i + 1);
                int tmp = this.suitPools[rank][i];
                this.suitPools[rank][i] = this.suitPools[rank][j];
                this.suitPools[rank][j] = tmp;
            }
            this.suitPointers[rank] = 0;
        }
    }

    private int nextSuitForRank(int rank) {
        if (rank < 1 || rank > 13) return 0;
        int idx = this.suitPointers[rank];
        int[] pool = this.suitPools[rank];
        if (idx >= pool.length) {
            return this.suitRng.nextInt(4);
        }
        this.suitPointers[rank] = idx + 1;
        return pool[idx];
    }

    private Card drawPlayerCard() {
        Card c = this.shoe.drawCard();
        if (c == null) {
            this.shoe.reset();
            resetSuitPools();
            c = this.shoe.drawCard();
        }
        int pos = this.playerHand.cardCount();
        this.playerHand.addCard(c);
        if (pos < MAX_HAND_CARDS) {
            this.playerSuits[pos] = nextSuitForRank(c.getRank());
        }
        return c;
    }

    private Card drawDealerCard() {
        Card c = this.shoe.drawCard();
        if (c == null) {
            this.shoe.reset();
            resetSuitPools();
            c = this.shoe.drawCard();
        }
        int pos = this.dealerHand.cardCount();
        this.dealerHand.addCard(c);
        if (pos < MAX_HAND_CARDS) {
            this.dealerSuits[pos] = nextSuitForRank(c.getRank());
        }
        return c;
    }

    private static double round2(double x) {
        return Math.round(x * 100.0) / 100.0;
    }

    // Formules identiques a Player.calculateGain
    private double calculateGain() {
        if (this.surrendered) {
            return round2(this.bet / 2.0);
        }
        if (this.playerHand.bestScore() > 21) {
            return 0.0;
        }
        if (this.hasPlayerBlackjack) {
            if (this.hasDealerBlackjack) {
                return this.bet;
            }
            return round2(this.bet * COEF_BLACKJACK);
        }
        if (this.hasDealerBlackjack) {
            return 0.0;
        }
        if (this.dealerHand.bestScore() > 21) {
            return round2(this.bet * 2.0);
        }
        if (this.playerHand.bestScore() > this.dealerHand.bestScore()) {
            return round2(this.bet * 2.0);
        }
        if (this.playerHand.bestScore() == this.dealerHand.bestScore()) {
            return this.bet;
        }
        return 0.0;
    }

    // Formule identique a Player.calculateGainInsur
    private double calculateGainInsur() {
        if (this.insuranceTaken && this.hasDealerBlackjack) {
            return round2((this.bet / 2.0) * 3.0);
        }
        return 0.0;
    }

    private void finalizeRound(String reasonHint) {
        this.holeCardHidden = false;
        this.hasDealerBlackjack = (this.dealerHand.cardCount() == 2 && this.dealerHand.bestScore() == 21);

        if (!this.surrendered
            && this.playerHand.bestScore() <= 21
            && !this.hasDealerBlackjack
            && !this.hasPlayerBlackjack) {
            while (this.dealerHand.bestScore() < 17 && this.dealerHand.bestScore() != 0) {
                drawDealerCard();
            }
        }

        double totalWager = round2(this.bet + this.insuranceCost);
        this.lastGain = calculateGain();
        this.lastInsurGain = calculateGainInsur();
        double totalReturned = round2(this.lastGain + this.lastInsurGain);
        this.balance = round2(this.balance + totalReturned);
        this.netDelta = round2(totalReturned - totalWager);
        this.roundsPlayed++;

        if (this.surrendered) {
            this.outcome = "SURRENDER";
            this.roundsLost++;
            this.message = "Abandon. La moitié de la mise est remboursée.";
        } else if (this.playerHand.bestScore() > 21) {
            this.outcome = "BUST";
            this.roundsLost++;
            this.message = "Vous dépassez 21 points.";
        } else if (this.hasPlayerBlackjack && this.hasDealerBlackjack) {
            this.outcome = "PUSH";
            this.roundsPush++;
            this.blackjacks++;
            this.message = "Double Blackjack. Égalité, mise rendue.";
        } else if (this.hasPlayerBlackjack) {
            this.outcome = "BLACKJACK";
            this.roundsWon++;
            this.blackjacks++;
            this.message = "Blackjack ! Gain à 2,5x la mise.";
        } else if (this.hasDealerBlackjack) {
            this.outcome = "DEALER_BLACKJACK";
            this.roundsLost++;
            this.message = this.insuranceTaken
                ? "Blackjack du croupier. Votre assurance compense la perte."
                : "Le croupier avait un Blackjack.";
        } else if (this.dealerHand.bestScore() > 21) {
            this.outcome = "DEALER_BUST";
            this.roundsWon++;
            this.message = "Le croupier dépasse 21. Manche gagnée.";
        } else if (this.playerHand.bestScore() > this.dealerHand.bestScore()) {
            this.outcome = "WIN";
            this.roundsWon++;
            this.message = "Manche gagnée aux points.";
        } else if (this.playerHand.bestScore() == this.dealerHand.bestScore()) {
            this.outcome = "PUSH";
            this.roundsPush++;
            this.message = "Égalité. Mise rendue.";
        } else {
            this.outcome = "LOSE";
            this.roundsLost++;
            this.message = "Manche perdue face au croupier.";
        }

        if ("INSURANCE_DEALER_BJ".equals(reasonHint)) {
            this.message = this.insuranceTaken
                ? "Blackjack du croupier. Assurance payée."
                : "Blackjack du croupier.";
        }

        this.phase = "ROUND_OVER";
    }

    private void handleDeal(double rawBet) {
        if (!"WAITING_BET".equals(this.phase) && !"ROUND_OVER".equals(this.phase)) {
            return;
        }
        double cleanBet = round2(rawBet);
        if (cleanBet <= 0.0) {
            this.message = "Choisissez une mise positive.";
            return;
        }
        if (cleanBet > this.balance) {
            this.message = "Mise supérieure au solde disponible.";
            return;
        }

        this.reshuffledThisRound = false;
        int minCards = Math.max(15, this.shoe.totalCapacity() / 5);
        if (this.shoe.remainingCards() < minCards) {
            this.shoe.reset();
            resetSuitPools();
            this.reshuffledThisRound = true;
        }

        this.playerHand.reset();
        this.dealerHand.reset();
        this.bet = cleanBet;
        this.initialBet = cleanBet;
        this.balance = round2(this.balance - cleanBet);
        this.insuranceCost = 0.0;
        this.holeCardHidden = true;
        this.hasPlayerBlackjack = false;
        this.hasDealerBlackjack = false;
        this.doubled = false;
        this.insuranceTaken = false;
        this.surrendered = false;
        this.outcome = "";
        this.lastGain = 0.0;
        this.lastInsurGain = 0.0;
        this.netDelta = 0.0;

        // Ordre identique a BlackjackGame.dealInitialCards
        drawPlayerCard();
        Card upCard = drawDealerCard();
        drawPlayerCard();
        drawDealerCard();

        if (this.playerHand.bestScore() == 21) {
            this.hasPlayerBlackjack = true;
            finalizeRound("");
            return;
        }

        double insCost = round2(this.bet / 2.0);
        if (upCard.isAnAce() && this.balance >= insCost) {
            this.phase = "INSURANCE";
            this.message = "Le croupier montre un As. Voulez-vous prendre l'assurance ?";
            return;
        }

        this.phase = "PLAYER_TURN";
        this.message = this.reshuffledThisRound
            ? "Sabot remélangé. À vous de jouer."
            : "À vous de jouer.";
    }

    private void handleInsurance(boolean take) {
        if (!"INSURANCE".equals(this.phase)) {
            return;
        }
        double insCost = round2(this.bet / 2.0);
        if (take && this.balance >= insCost) {
            this.balance = round2(this.balance - insCost);
            this.insuranceCost = insCost;
            this.insuranceTaken = true;
        }

        if (this.dealerHand.cardCount() == 2 && this.dealerHand.bestScore() == 21) {
            finalizeRound("INSURANCE_DEALER_BJ");
            return;
        }

        this.phase = "PLAYER_TURN";
        this.message = this.insuranceTaken
            ? "Pas de Blackjack chez le croupier. Assurance perdue, à vous de jouer."
            : "Pas de Blackjack chez le croupier. À vous de jouer.";
    }

    private void handleHit() {
        if (!"PLAYER_TURN".equals(this.phase)) {
            return;
        }
        drawPlayerCard();
        if (this.playerHand.bestScore() > 21) {
            finalizeRound("");
            return;
        }
        if (this.playerHand.bestScore() == 21) {
            finalizeRound("");
            return;
        }
        this.message = "Carte tirée.";
    }

    private void handleStand() {
        if (!"PLAYER_TURN".equals(this.phase)) {
            return;
        }
        finalizeRound("");
    }

    private void handleDouble() {
        if (!"PLAYER_TURN".equals(this.phase)) {
            return;
        }
        if (this.playerHand.cardCount() != 2 || this.balance < this.bet) {
            return;
        }
        this.balance = round2(this.balance - this.bet);
        this.bet = round2(this.bet * 2.0);
        this.doubled = true;
        drawPlayerCard();
        finalizeRound("");
    }

    private void handleSurrender() {
        if (!"PLAYER_TURN".equals(this.phase)) {
            return;
        }
        if (this.playerHand.cardCount() != 2 || this.doubled) {
            return;
        }
        this.surrendered = true;
        finalizeRound("");
    }

    private void handleSetDecks(int count) {
        if ("PLAYER_TURN".equals(this.phase) || "INSURANCE".equals(this.phase)) {
            return;
        }
        int valid = (count < 1 || count > 8) ? 6 : count;
        this.shoe = new Shoe(valid);
        resetSuitPools();
        this.message = "Sabot réglé sur " + valid + " paquet" + (valid > 1 ? "s." : ".");
    }

    private void handleShuffle() {
        if ("PLAYER_TURN".equals(this.phase) || "INSURANCE".equals(this.phase)) {
            return;
        }
        this.shoe.reset();
        resetSuitPools();
        this.message = "Sabot remélangé.";
    }

    private void handleResetBankroll(double amount) {
        double next = amount >= 10.0 ? round2(amount) : 100.0;
        this.balance = next;
        this.bet = 0.0;
        this.initialBet = 0.0;
        this.insuranceCost = 0.0;
        this.playerHand.reset();
        this.dealerHand.reset();
        this.phase = "WAITING_BET";
        this.holeCardHidden = true;
        this.outcome = "";
        this.lastGain = 0.0;
        this.lastInsurGain = 0.0;
        this.netDelta = 0.0;
        this.message = "Solde réinitialisé.";
    }

    private void handleInitAi() {
        if (!IA.isReady()) {
            long start = System.currentTimeMillis();
            IA.ensureComputed();
            this.aiComputeMs = Math.max(1L, System.currentTimeMillis() - start);
        }
    }

    public String dispatch(String action, double value) {
        if ("deal".equals(action)) {
            handleDeal(value);
        } else if ("insurance".equals(action)) {
            handleInsurance(value >= 0.5);
        } else if ("hit".equals(action)) {
            handleHit();
        } else if ("stand".equals(action)) {
            handleStand();
        } else if ("double".equals(action)) {
            handleDouble();
        } else if ("surrender".equals(action)) {
            handleSurrender();
        } else if ("set_decks".equals(action)) {
            handleSetDecks((int) Math.round(value));
        } else if ("shuffle".equals(action)) {
            handleShuffle();
        } else if ("reset_bankroll".equals(action)) {
            handleResetBankroll(value);
        } else if ("init_ai".equals(action)) {
            handleInitAi();
        }
        return toJson();
    }

    private static void appendEscaped(StringBuilder sb, String text) {
        sb.append('"');
        if (text != null) {
            for (int i = 0; i < text.length(); i++) {
                char c = text.charAt(i);
                if (c == '\\' || c == '"') {
                    sb.append('\\').append(c);
                } else if (c == '\n') {
                    sb.append("\\n");
                } else {
                    sb.append(c);
                }
            }
        }
        sb.append('"');
    }

    private static String roundStr(double val, int decimals) {
        double factor = 1.0;
        for (int i = 0; i < decimals; i++) factor *= 10.0;
        double rounded = Math.round(val * factor) / factor;
        return Double.toString(rounded);
    }

    private void appendCards(StringBuilder sb, Hand hand, int[] suits, boolean hideSecond) {
        sb.append('[');
        int count = hand.cardCount();
        for (int i = 0; i < count; i++) {
            if (i > 0) sb.append(',');
            if (hideSecond && i == 1) {
                sb.append("{\"hidden\":true}");
            } else {
                Card c = hand.getCard(i);
                sb.append("{\"hidden\":false,\"rank\":").append(c.getRank())
                    .append(",\"suit\":").append(suits[i])
                    .append(",\"minValue\":").append(c.minValue())
                    .append(",\"label\":");
                appendEscaped(sb, c.toString());
                sb.append('}');
            }
        }
        sb.append(']');
    }

    private String toJson() {
        StringBuilder sb = new StringBuilder(640);
        boolean isPlayerTurn = "PLAYER_TURN".equals(this.phase);
        boolean displayBoth = (this.playerHand.minScore() != this.playerHand.bestScore())
            && isPlayerTurn
            && !this.doubled
            && this.playerHand.bestScore() < 21;

        int visibleDealerScore = 0;
        if (this.dealerHand.cardCount() > 0) {
            if (this.holeCardHidden) {
                Card up = this.dealerHand.getCard(0);
                visibleDealerScore = up.isAnAce() ? 11 : up.minValue();
            } else {
                visibleDealerScore = this.dealerHand.bestScore();
            }
        }

        sb.append("{\"phase\":");
        appendEscaped(sb, this.phase);
        sb.append(",\"balance\":").append(roundStr(this.balance, 2));
        sb.append(",\"bet\":").append(roundStr(this.bet, 2));
        sb.append(",\"initialBet\":").append(roundStr(this.initialBet, 2));
        sb.append(",\"decks\":").append(this.shoe.getNumberOfDecks());
        sb.append(",\"remainingCards\":").append(this.shoe.remainingCards());
        sb.append(",\"totalCards\":").append(this.shoe.totalCapacity());
        sb.append(",\"reshuffledThisRound\":").append(this.reshuffledThisRound);
        sb.append(",\"holeCardHidden\":").append(this.holeCardHidden);

        sb.append(",\"playerCards\":");
        appendCards(sb, this.playerHand, this.playerSuits, false);
        sb.append(",\"dealerCards\":");
        appendCards(sb, this.dealerHand, this.dealerSuits, this.holeCardHidden);

        sb.append(",\"playerMinScore\":").append(this.playerHand.minScore());
        sb.append(",\"playerBestScore\":").append(this.playerHand.bestScore());
        sb.append(",\"playerHasAce\":").append(this.playerHand.hasAnAce());
        sb.append(",\"displayBothScores\":").append(displayBoth);
        sb.append(",\"dealerScore\":").append(visibleDealerScore);

        sb.append(",\"canHit\":").append(isPlayerTurn);
        sb.append(",\"canStand\":").append(isPlayerTurn);
        sb.append(",\"canDouble\":").append(isPlayerTurn && this.playerHand.cardCount() == 2 && this.balance >= this.bet);
        sb.append(",\"canSurrender\":").append(isPlayerTurn && this.playerHand.cardCount() == 2 && !this.doubled);
        sb.append(",\"insurancePromptCost\":").append(roundStr(round2(this.bet / 2.0), 2));
        sb.append(",\"insuranceCost\":").append(roundStr(this.insuranceCost, 2));
        sb.append(",\"insuranceTaken\":").append(this.insuranceTaken);
        sb.append(",\"doubled\":").append(this.doubled);
        sb.append(",\"surrendered\":").append(this.surrendered);

        sb.append(",\"hasPlayerBlackjack\":").append(this.hasPlayerBlackjack);
        sb.append(",\"hasDealerBlackjack\":").append(this.hasDealerBlackjack);
        sb.append(",\"outcome\":");
        appendEscaped(sb, this.outcome);
        sb.append(",\"message\":");
        appendEscaped(sb, this.message);
        sb.append(",\"lastGain\":").append(roundStr(this.lastGain, 2));
        sb.append(",\"lastInsurGain\":").append(roundStr(this.lastInsurGain, 2));
        sb.append(",\"netDelta\":").append(roundStr(this.netDelta, 2));

        sb.append(",\"stats\":{\"roundsPlayed\":").append(this.roundsPlayed)
            .append(",\"roundsWon\":").append(this.roundsWon)
            .append(",\"roundsLost\":").append(this.roundsLost)
            .append(",\"roundsPush\":").append(this.roundsPush)
            .append(",\"blackjacks\":").append(this.blackjacks)
            .append('}');

        sb.append(",\"aiReady\":").append(IA.isReady());
        sb.append(",\"aiComputeMs\":").append(this.aiComputeMs);

        if (IA.isReady() && this.dealerHand.cardCount() > 0 && this.playerHand.cardCount() >= 2) {
            int upVal = this.dealerHand.getCard(0).minValue();
            int pMin = this.playerHand.minScore();
            int pBest = this.playerHand.bestScore();
            boolean pAce = this.playerHand.hasAnAce();

            double expStand = IA.getExpectedStand(Math.min(21, pBest), upVal);
            double expDraw = (pBest >= 21 || pMin > 20) ? -1.0 : IA.getExpectedDraw(pMin, pAce, upVal);

            IA advisor = new IA(upVal);
            String rec;
            if (pBest > 21) {
                rec = "bust";
            } else if (pBest == 21) {
                rec = "stand";
            } else if (this.playerHand.cardCount() == 2 && !this.doubled && advisor.chooseToSurrender(pMin, pAce, pBest)) {
                rec = "surrender";
            } else if (advisor.chooseToDraw(pMin, pAce, pBest)) {
                rec = "hit";
            } else {
                rec = "stand";
            }

            sb.append(",\"aiAdvice\":{\"expectedStand\":").append(roundStr(expStand, 4))
                .append(",\"expectedDraw\":").append(roundStr(expDraw, 4))
                .append(",\"recommendation\":");
            appendEscaped(sb, rec);
            sb.append(",\"dealerProbas\":[");
            for (int y = 0; y < 7; y++) {
                if (y > 0) sb.append(',');
                sb.append(roundStr(IA.getDealerProba(upVal, y), 4));
            }
            sb.append("]}");
        } else {
            sb.append(",\"aiAdvice\":null");
        }

        sb.append('}');
        return sb.toString();
    }

    public static void main(String[] args) {
        final WebBlackjackBridge bridge = new WebBlackjackBridge();
        registerDispatcher(bridge::dispatch);
    }
}
