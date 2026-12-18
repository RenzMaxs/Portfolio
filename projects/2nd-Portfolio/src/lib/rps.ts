/*
  What this file does:
  The rules of Rock Paper Scissors, kept apart from the screen so they are easy to read and to test.
  It is the same logic as your first game:
    - the computer picks rock, paper or scissors at random (one chance in three each),
    - the result is "You win.", "You lose." or "Tie.",
    - the score counts wins, losses and ties.
*/

// A "type" with | means the value can only be one of these words.
export type Move = "rock" | "paper" | "scissors";
export type Outcome = "You win." | "You lose." | "Tie.";

export const MOVES: readonly Move[] = ["rock", "paper", "scissors"];

export interface Score {
  wins: number;
  losses: number;
  ties: number;
}

export const EMPTY_SCORE: Score = { wins: 0, losses: 0, ties: 0 };

// The computer's choice. Math.random() gives a number from 0 up to (not including) 1.
// 0 to 1/3 = rock, 1/3 to 2/3 = paper, 2/3 to 1 = scissors.
// "random" can be replaced in tests, so we can force a result.
export function pickComputerMove(random: () => number = Math.random): Move {
  const number = random();
  if (number < 1 / 3) return "rock";
  if (number < 2 / 3) return "paper";
  return "scissors";
}

// Who wins? Every move beats exactly one other move.
export function decide(player: Move, computer: Move): Outcome {
  if (player === computer) return "Tie.";

  const beats: Record<Move, Move> = {
    rock: "scissors",
    paper: "rock",
    scissors: "paper",
  };

  return beats[player] === computer ? "You win." : "You lose.";
}

// Add one result to the score. It gives back a NEW score and leaves the old one unchanged.
export function addOutcome(score: Score, outcome: Outcome): Score {
  if (outcome === "You win.") return { ...score, wins: score.wins + 1 };
  if (outcome === "You lose.") return { ...score, losses: score.losses + 1 };
  return { ...score, ties: score.ties + 1 };
}

// A saved score comes from localStorage, so we cannot trust it.
// This function checks it, and uses 0 for anything that is missing or wrong.
export function parseScore(value: unknown): Score {
  if (typeof value !== "object" || value === null) return { ...EMPTY_SCORE };

  const record = value as Record<string, unknown>;
  const read = (key: string): number => {
    const found = record[key];
    return typeof found === "number" && Number.isInteger(found) && found >= 0 ? found : 0;
  };

  return { wins: read("wins"), losses: read("losses"), ties: read("ties") };
}
