import { useEffect, useState } from "react";
import TileRow from "./TileRow";
import Keyboard from "./Keyboard";
import GameWon from "./GameWon";
import GameOver from "./GameOver";

export default function App() {
  /** State variales and their initial values are given: DO NOT MODIFY. */

  // Stores the correct answer for the game.
  const [targetWord, setTargetWord] = useState<string>("");

  // Stores a list of past guesses.
  // Invariant: This list should always remain 6 elements long.
  const [pastGuesses, setPastGuesses] = useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  // Stores the current guess (the guess that is currently being typed).
  const [currentGuess, setCurrentGuess] = useState<string>("");

  // Stores the index of the row that is currently being guessed.
  // Invariant: This variable should always be between 0 and 5.
  const [activeRow, setActiveRow] = useState<number>(0);

  // Stores whether the game has been won.
  const [gameWon, setGameWon] = useState<boolean>(false);

  // Stores whether the game has been lost.
  const [gameOver, setGameOver] = useState<boolean>(false);

  useEffect(() => {
    const fetchWord = async () => {
      try {
        const response = await fetch(
          `https://a04-wordle-api.vercel.app/api/random-word`
        );
        const data = await response.json();
        setTargetWord(data.word);
      } catch (error) {
        console.error("Error fetching the word:", error);
      }
    };

    fetchWord();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (currentGuess.length < 5 && event.key.match(/^[a-zA-Z]$/)) {
        onKeyPress(event.key.toUpperCase());
      } else if (event.key === "Backspace") {
        onBackspace();
      } else if (event.key === "Enter") {
        makeGuess();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentGuess]);

  const onKeyPress = (letter: string) => {
    if (currentGuess.length < 5) {
      setCurrentGuess((prevGuess) => prevGuess + letter);
    }
  };


  const onBackspace = () => {
    if (currentGuess.length != 0) {
      setCurrentGuess((prevGuess) => prevGuess.slice(0, -1));
    } else {
    }
  };

  
  const checkGuessValidity = async (guess: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `https://a04-wordle-api.vercel.app/api/word-valid/${guess}`
      );
      const data = await response.json();
      return data.valid;
    } catch (error) {
      console.error("Error checking word validity:", error);
      return false;
    }
  };

 
  const makeGuess = async () => {
    const isValid = await checkGuessValidity(currentGuess);

    if (currentGuess.length < 5) {
      window.alert("Please enter a 5-letter word");
    } else if (!isValid) {
      window.alert("This is not a valid word");
    } else if (currentGuess == targetWord) {
      setTimeout(() => setGameWon(true), 100);
    } else if (isValid) {
      let newActiveRow = activeRow + 1;
      setActiveRow(newActiveRow);
      setPastGuesses((prevGuesses) => {
        const newGuesses = [...prevGuesses];
        newGuesses[activeRow] = currentGuess;
        return newGuesses;
      });
      setCurrentGuess("");
    }
    if (activeRow >= 5 && isValid) {
      setTimeout(() => setGameOver(true), 100);
    }
  };

  if (gameWon) {
    return <GameWon target={targetWord} />;
  }

  if (gameOver) {
    return <GameOver target={targetWord} />;
  }

  return (
    <div className="w-full h-screen max-h-[-webkit-fill-available] flex flex-col justify-between">
      <p className="w-full flex pl-4 py-2 text-lg font-bold justify-center">
        Not Wordle
      </p>
      <div className="w-full flex flex-col gap-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <TileRow
            key={i}
            target={targetWord}
            guess={activeRow === i ? currentGuess : pastGuesses[i]}
            guessed={activeRow > i}
          />
        ))}
      </div>
      <div className="my-12">
        <Keyboard
          target={targetWord}
          guesses={pastGuesses}
          onKeyPress={onKeyPress}
          onEnter={makeGuess}
          onBackspace={onBackspace}
        />
      </div>
    </div>
  );
}
