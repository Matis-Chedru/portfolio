package blackjack;

/**
 * IA probabiliste du projet Blackjack (100 000 simulations Monte-Carlo par carte visible).
 */
public class IA {

    private int dealerCardMinValue; // de 0 a 9
    private static boolean computed = false;

    private static double[][] dealerScoreProba = new double[10][7];
    private static double[][] gainExpectedIfStands = new double[22][10];
    private static double[][][] gainExpectedIfDraws = new double[21][2][10];

    public IA(int aCardMinValue) {
        this.dealerCardMinValue = aCardMinValue - 1;
    }

    public static boolean isReady() {
        return computed;
    }

    public static void ensureComputed() {
        if (!computed) {
            computeIAarrays();
        }
    }

    public static boolean checkSameProba(double[][] m1, double[][] m2, double epsilon) {
        for (int i = 0; i < m1.length; i++) {
            for (int j = 0; j < m1[0].length; j++) {
                if (Math.abs(m1[i][j] - m2[i][j]) > epsilon) {
                    return false;
                }
            }
        }
        return true;
    }

    public static int simulation(int i) {
        int card1Value = i + 1;
        int currentScore = card1Value;
        boolean hasAce = (card1Value == 1);
        int nbCartes = 1;

        int card2Rank = (int) (Math.random() * 13) + 1;
        int card2Value = (card2Rank >= 10) ? 10 : card2Rank;

        currentScore += card2Value;
        if (card2Rank == 1) hasAce = true;
        nbCartes++;

        int bestScore = currentScore;
        if (hasAce && currentScore + 10 <= 21) {
            bestScore += 10;
        }

        if (nbCartes == 2 && bestScore == 21) {
            return 6; // Blackjack (y=6)
        }

        while (bestScore < 17) {
            int nextCardRank = (int) (Math.random() * 13) + 1;
            int nextCardValue = (nextCardRank >= 10) ? 10 : nextCardRank;

            currentScore += nextCardValue;
            if (nextCardRank == 1) hasAce = true;

            int scoreAvecAs = (hasAce) ? currentScore + 10 : currentScore;
            if (scoreAvecAs <= 21) {
                bestScore = scoreAvecAs;
            } else {
                bestScore = currentScore;
            }

            if (bestScore > 21) {
                return 0;
            }
        }

        return bestScore - 16;
    }

    public static double[] computeLineDealerSP(int i, int nbSimul) {
        double[] lineProbas = new double[7];

        for (int k = 0; k < nbSimul; k++) {
            int resultY = simulation(i);
            lineProbas[resultY]++;
        }

        for (int k = 0; k < 7; k++) {
            lineProbas[k] /= nbSimul;
        }
        return lineProbas;
    }

    public static double[][] computeDealerScoreProba(int nbSimul) {
        for (int i = 0; i < 10; i++) {
            dealerScoreProba[i] = computeLineDealerSP(i, nbSimul);
        }
        return dealerScoreProba;
    }

    public static double gain(int bestScore, int y) {
        if (bestScore == 0) return -1.0;
        if (y == 0) return 1.5;
        if (y == 6) return -1.0;

        int dealerScore = 16 + y;

        if (bestScore > dealerScore) return 1.5;
        if (bestScore < dealerScore) return -1.0;
        return 0.0;
    }

    public static void computeGainExpectedIfStands() {
        computeDealerScoreProba(100000);

        for (int scoreJoueur = 0; scoreJoueur <= 21; scoreJoueur++) {
            for (int carteCroupier = 0; carteCroupier < 10; carteCroupier++) {
                double sommeEsperance = 0.0;

                for (int y = 0; y < 7; y++) {
                    double probaCeResultat = dealerScoreProba[carteCroupier][y];
                    double gainCeResultat = gain(scoreJoueur, y);
                    sommeEsperance += (probaCeResultat * gainCeResultat);
                }

                gainExpectedIfStands[scoreJoueur][carteCroupier] = sommeEsperance;
            }
        }
    }

    public static int theBestScore(int minScore, int hasAnAce, int rank) {
        int cardValue = (rank >= 10) ? 10 : rank;
        int newMinScore = minScore + cardValue;
        boolean newHasAnAce = (hasAnAce == 1) || (rank == 1);

        if (newMinScore > 21) return 0;

        if (newHasAnAce && newMinScore + 10 <= 21) {
            return newMinScore + 10;
        }
        return newMinScore;
    }

    public static void computeGainExpectedIfDraws() {
        computeGainExpectedIfStands();

        for (int minScore = 1; minScore <= 20; minScore++) {
            for (int ace = 0; ace <= 1; ace++) {
                for (int dealerCard = 0; dealerCard < 10; dealerCard++) {
                    double sommeEsperanceTirage = 0.0;

                    for (int rank = 1; rank <= 13; rank++) {
                        int nouveauBestScore = theBestScore(minScore, ace, rank);
                        if (nouveauBestScore > 21 || nouveauBestScore == 0) {
                            sommeEsperanceTirage += gainExpectedIfStands[0][dealerCard];
                        } else {
                            sommeEsperanceTirage += gainExpectedIfStands[nouveauBestScore][dealerCard];
                        }
                    }

                    gainExpectedIfDraws[minScore][ace][dealerCard] = sommeEsperanceTirage / 13.0;
                }
            }
        }
    }

    public static void computeIAarrays() {
        computeGainExpectedIfDraws();
        computed = true;
    }

    public static double getExpectedStand(int bestScore, int dealerUpMinVal) {
        if (bestScore < 0 || bestScore > 21 || dealerUpMinVal < 1 || dealerUpMinVal > 10) {
            return -1.0;
        }
        return gainExpectedIfStands[bestScore][dealerUpMinVal - 1];
    }

    public static double getExpectedDraw(int minScore, boolean hasAce, int dealerUpMinVal) {
        if (minScore < 1 || minScore > 20 || dealerUpMinVal < 1 || dealerUpMinVal > 10) {
            return -1.0;
        }
        return gainExpectedIfDraws[minScore][hasAce ? 1 : 0][dealerUpMinVal - 1];
    }

    public static double getDealerProba(int dealerUpMinVal, int outcomeIdx) {
        if (dealerUpMinVal < 1 || dealerUpMinVal > 10 || outcomeIdx < 0 || outcomeIdx >= 7) {
            return 0.0;
        }
        return dealerScoreProba[dealerUpMinVal - 1][outcomeIdx];
    }

    public boolean chooseToDraw(int minScore, boolean hasAnAce, int bestScore) {
        if (bestScore >= 21) return false;
        int aceInt = hasAnAce ? 1 : 0;
        double esperanceSiTire = gainExpectedIfDraws[minScore][aceInt][dealerCardMinValue];
        double esperanceSiArrete = gainExpectedIfStands[bestScore][dealerCardMinValue];
        return esperanceSiTire > esperanceSiArrete;
    }

    public boolean chooseDoubleBet(int minScore, boolean hasAnAce, int bestScore) {
        return false;
    }

    public boolean chooseToSurrender(int minScore, boolean hasAnAce, int bestScore) {
        if (bestScore > 21) return false;
        double esperanceSiArrete = gainExpectedIfStands[bestScore][dealerCardMinValue];
        return esperanceSiArrete < -0.5;
    }

    public boolean chooseInsurance() {
        return false;
    }
}
