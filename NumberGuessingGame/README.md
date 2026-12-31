# Number Guessing Game (CLI)

A command-line number guessing game built in Java as part of the [roadmap.sh Number Guessing Game]
- **Number Guessing Game:** https://roadmap.sh/projects/number-guessing-game([https://roadmap.sh/projects/number-guessing-game](https://roadmap.sh/projects/number-guessing-game)) project.



## Features
- Random secret number between 1 and 100
- Three difficulty levels: Easy (10 chances), Medium (5 chances), Hard (3 chances)
- Higher / lower feedback after each guess
- Multiple rounds (`y/n` replay prompt)
- Elapsed time tracking per round
- Hint system (`hint`, up to 2 clues per round without costing an attempt)
- Session high score tracking per difficulty level
- Quit anytime during a round (`quit`) and safe input validation

## How to Run
From inside the `NumberGuessingGame` folder:

```bash
javac -d target/classes src/main/java/com/mycompany/numberguessinggame/NumberGuessingGame.java
java -cp target/classes com.mycompany.numberguessinggame.NumberGuessingGame
