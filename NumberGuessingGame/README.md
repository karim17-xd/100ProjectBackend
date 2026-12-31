# Number Guessing Game CLI (Java)

An interactive command-line number guessing game built in pure Java (JDK 21 / Maven) with multiple difficulty levels, limited hints, round timing, and per-difficulty high-score tracking.

Built as a solution to the [Number Guessing Game](https://roadmap.sh/projects/number-guessing-game) project on roadmap.sh.

## Features

- **Difficulty Levels:** Easy (10 chances), Medium (5 chances), and Hard (3 chances).
- **Interactive Hints:** Type `hint` during a round (up to 2 hints per round, without spending an attempt) for parity and range clues.
- **Quit Anytime:** Type `quit` to end the current round and reveal the secret number.
- **Input Validation:** Handles non-numeric input, out-of-range guesses (outside `1–100`), and invalid menu choices gracefully.
- **Timer & High Scores:** Measures round duration in seconds and tracks fewest attempts per difficulty across multiple rounds.

## Prerequisites

- Java Development Kit (JDK 21 or higher)
- Apache Maven *(optional — can also compile directly with `javac`)*

## Project Structure

```text
NumberGuessingGame/
├── pom.xml
├── README.md
└── src/main/java/com/mycompany/numberguessinggame/
    └── NumberGuessingGame.java
```

## Getting Started

Clone the monorepo and move into the project directory:

```bash
git clone https://github.com/karim17-xd/100ProjectBackend.git
cd 100ProjectBackend/NumberGuessingGame
```

### Compile & Run with Maven

```bash
mvn compile
java -cp target/classes com.mycompany.numberguessinggame.NumberGuessingGame
```

### Compile & Run with `javac`

```bash
javac -d target/classes src/main/java/com/mycompany/numberguessinggame/NumberGuessingGame.java
java -cp target/classes com.mycompany.numberguessinggame.NumberGuessingGame
```

## Sample Output

```text
Welcome to the Number Guessing Game!
I'm thinking of a number between 1 and 100.
Type 'hint' during a round for a clue (max 2 per round), or 'quit' to give up.

Please select the difficulty level:
1. Easy (10 chances)
2. Medium (5 chances)
3. Hard (3 chances)

Enter your choice (1-3): 2

Great! You have selected the Medium difficulty level.
You have 5 chances to guess the correct number.
Let's start the game!

Enter your guess (Attempt 1/5): 50
Incorrect! The number is less than 50.

Enter your guess (Attempt 2/5): hint
Hint 1: The number is even.

Enter your guess (Attempt 2/5): 24
Congratulations! You guessed the correct number in 2 attempts.
Time taken: 9.42 seconds.
New high score for Medium difficulty!
```

## Roadmap.sh Project URL

[https://roadmap.sh/projects/number-guessing-game](https://roadmap.sh/projects/number-guessing-game)
