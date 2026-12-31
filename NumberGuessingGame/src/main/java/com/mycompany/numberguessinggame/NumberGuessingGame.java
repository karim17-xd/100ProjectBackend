package com.mycompany.numberguessinggame;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.Scanner;

public class NumberGuessingGame {

    private static final int MIN_NUMBER = 1;
    private static final int MAX_NUMBER = 100;
    private static final int MAX_HINTS = 2;

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Random random = new Random();
        Map<String, Integer> highScores = new HashMap<>();

        System.out.println("Welcome to the Number Guessing Game!");
        System.out.println("I'm thinking of a number between " + MIN_NUMBER + " and " + MAX_NUMBER + ".");
        System.out.println("Type 'hint' during a round for a clue (max " + MAX_HINTS + " per round), or 'quit' to give up.");

        boolean playAgain = true;
        while (playAgain) {
            playRound(scanner, random, highScores);
            printHighScores(highScores);

            System.out.print("\nDo you want to play again? (y/n): ");
            String answer = scanner.nextLine().trim().toLowerCase();
            playAgain = answer.equals("y") || answer.equals("yes");
        }

        System.out.println("Thanks for playing! Goodbye.");
        scanner.close();
    }

    private static void playRound(Scanner scanner, Random random, Map<String, Integer> highScores) {
        System.out.println("\nPlease select the difficulty level:");
        System.out.println("1. Easy (10 chances)");
        System.out.println("2. Medium (5 chances)");
        System.out.println("3. Hard (3 chances)");

        String difficultyName = "";
        int maxAttempts = 0;

        while (maxAttempts == 0) {
            System.out.print("\nEnter your choice (1-3): ");
            String choice = scanner.nextLine().trim();

            switch (choice) {
                case "1":
                    difficultyName = "Easy";
                    maxAttempts = 10;
                    break;
                case "2":
                    difficultyName = "Medium";
                    maxAttempts = 5;
                    break;
                case "3":
                    difficultyName = "Hard";
                    maxAttempts = 3;
                    break;
                default:
                    System.out.println("Invalid choice. Please enter 1, 2, or 3.");
            }
        }

        System.out.println("\nGreat! You have selected the " + difficultyName + " difficulty level.");
        System.out.println("You have " + maxAttempts + " chances to guess the correct number.");
        System.out.println("Let's start the game!");

        int secret = random.nextInt(MAX_NUMBER - MIN_NUMBER + 1) + MIN_NUMBER;
        int attempts = 0;
        int hintsUsed = 0;
        boolean won = false;

        long startTime = System.currentTimeMillis();

        while (attempts < maxAttempts) {
            System.out.print("\nEnter your guess (Attempt " + (attempts + 1) + "/" + maxAttempts + "): ");
            String input = scanner.nextLine().trim().toLowerCase();

            if (input.equals("quit")) {
                System.out.println("You gave up! The number was " + secret + ".");
                return;
            }

            if (input.equals("hint")) {
                if (hintsUsed >= MAX_HINTS) {
                    System.out.println("No hints remaining for this round.");
                } else {
                    hintsUsed++;
                    System.out.println("Hint " + hintsUsed + ": " + getHint(secret, hintsUsed));
                }
                continue; // Hints do not cost an attempt
            }

            int userGuess;
            try {
                userGuess = Integer.parseInt(input);
            } catch (NumberFormatException e) {
                System.out.println("Please enter a valid number between " + MIN_NUMBER + " and " + MAX_NUMBER + ", 'hint', or 'quit'.");
                continue;
            }

            if (userGuess < MIN_NUMBER || userGuess > MAX_NUMBER) {
                System.out.println("Out of range! Enter a number between " + MIN_NUMBER + " and " + MAX_NUMBER + ".");
                continue;
            }

            attempts++;

            if (userGuess == secret) {
                won = true;
                break;
            } else if (userGuess < secret) {
                System.out.println("Incorrect! The number is greater than " + userGuess + ".");
            } else {
                System.out.println("Incorrect! The number is less than " + userGuess + ".");
            }
        }

        double elapsedSeconds = (System.currentTimeMillis() - startTime) / 1000.0;

        if (won) {
            System.out.printf("%nCongratulations! You guessed the correct number in %d attempt%s.%n",
                    attempts, attempts == 1 ? "" : "s");
            System.out.printf("Time taken: %.2f seconds.%n", elapsedSeconds);

            Integer bestScore = highScores.get(difficultyName);
            if (bestScore == null || attempts < bestScore) {
                highScores.put(difficultyName, attempts);
                System.out.println("New high score for " + difficultyName + " difficulty!");
            }
        } else {
            System.out.println("\nOut of chances! The number was " + secret + ".");
            System.out.printf("Time elapsed: %.2f seconds.%n", elapsedSeconds);
        }
    }

    private static String getHint(int secret, int hintNumber) {
        if (hintNumber == 1) {
            return "The number is " + (secret % 2 == 0 ? "even." : "odd.");
        } else {
            int low = Math.max(MIN_NUMBER, secret - 10);
            int high = Math.min(MAX_NUMBER, secret + 10);
            return "The number is between " + low + " and " + high + ".";
        }
    }

    private static void printHighScores(Map<String, Integer> highScores) {
        if (highScores.isEmpty()) {
            return;
        }
        System.out.println("\n--- High Scores (Fewest Attempts) ---");
        for (String level : new String[]{"Easy", "Medium", "Hard"}) {
            if (highScores.containsKey(level)) {
                System.out.println(level + ": " + highScores.get(level));
            }
        }
    }
}