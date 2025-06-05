"""
Number Guesser Game (Retro Edition)

This script allows a user to play a classic number guessing game.
The computer thinks of a number between 1 and 100, and the user
has a limited number of attempts to guess it. The game features
a retro computer terminal theme with simulated processing delays.
It also includes input validation and a "play again" option.
"""
import random
import time

def play_game():
    """
    Manages a single session of the number guessing game.

    This includes:
    - Generating a secret number.
    - Displaying a retro-themed welcome and status messages.
    - Looping for user guesses up to a maximum number of attempts.
    - Validating user input (numeric and within range 1-100).
    - Providing feedback on guesses (too high, too low, correct).
    - Simulating processing time with `time.sleep()`.
    - Announcing win or loss at the end of the game.
    """
    secret_number = random.randint(1, 100)  # Computer's secret number
    attempts = 0  # Counter for user's attempts
    max_attempts = 7  # Maximum allowed attempts
    guessed_correctly = False

    print("*************************************")
    print("*  WELCOME TO THE NUMBER GUESSER  *")
    print("*      (Retro Edition v1.0)       *")
    print("*************************************")
    time.sleep(1.5)
    print("\nINITIALIZING SYSTEMS...")
    time.sleep(1)
    print("SELECTING SECRET NUMBER (1-100)...")
    time.sleep(1.5)
    print(f"SYSTEM READY. YOU HAVE {max_attempts} ATTEMPTS.\n")
    time.sleep(0.5)

    # Main game loop: continues as long as the user hasn't guessed correctly
    # and they still have attempts remaining.
    while not guessed_correctly and attempts < max_attempts:
        try:
            guess_str = input(f"ATTEMPT #{attempts + 1}. ENTER GUESS: ")
            # Input validation: ensure the input is a number.
            guess = int(guess_str)

            # Input validation: ensure the number is within the allowed range (1-100).
            if guess < 1 or guess > 100:
                print(">>> WARNING: INPUT OUT OF RANGE (1-100). PLEASE TRY AGAIN.")
                time.sleep(0.5)
                continue  # Ask for input again, does not count as an attempt.

            # Increment attempts only for valid (numeric and in-range) guesses.
            attempts += 1
            print("PROCESSING...")
            time.sleep(1) # Simulate computer thinking

            # Compare guess with the secret number and provide feedback.
            if guess < secret_number:
                print(">>> STATUS: GUESS TOO LOW. TRY HIGHER.")
                time.sleep(0.5)
            elif guess > secret_number:
                print(">>> STATUS: GUESS TOO HIGH. TRY LOWER.")
                time.sleep(0.5)
            else:
                print(f"\n!!! SUCCESS !!!")
                time.sleep(0.5)
                print(f"YOU GUESSED THE NUMBER {secret_number} IN {attempts} ATTEMPTS.")
                guessed_correctly = True
        except ValueError: # Catch error if input is not a convertible integer.
            print(">>> ERROR: INVALID INPUT. NUMERIC VALUES ONLY.")
            time.sleep(0.5)
            # This loop iteration does not count as an attempt.

    # Post-loop: Check if the user ran out of attempts and didn't guess correctly.
    if not guessed_correctly:
        print("\n--- GAME OVER ---")
        time.sleep(1)
        print(f"YOU FAILED TO GUESS THE NUMBER. IT WAS {secret_number}.")
    print("-" * 30) # Visual separator after each game session.

if __name__ == "__main__":
    # Main execution block: allows the user to play multiple games.
    while True:
        play_game()  # Start a new game session.
        time.sleep(1) # Brief pause for smoother transition.

        # Ask the user if they want to play again.
        play_again_input = input("PLAY AGAIN? (Y/N): ").lower()

        # If the user does not want to play again, exit the loop and end the script.
        if play_again_input not in ['y', 'yes']:
            print("\nTHANK YOU FOR PLAYING! SHUTTING DOWN...")
            time.sleep(2) # Simulate shutdown sequence.
            break
