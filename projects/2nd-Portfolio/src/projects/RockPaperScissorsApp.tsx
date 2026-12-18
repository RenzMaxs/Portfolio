/*
  What this file does:
  Your ROCK PAPER SCISSORS game, rebuilt as a React + TypeScript component.
  It keeps the logic and the look of your first version:
    - you pick rock, paper or scissors, the computer picks at random,
    - the result says "You win.", "You lose." or "Tie.",
    - the score (wins, losses, ties) is saved in localStorage, and "Reset Score" clears it,
    - look: dark gray background and round buttons with a white border.
  Your old page used picture files (rock-emoji.png ...) that were not sent, so this version uses
  emoji characters instead. The rules themselves are in lib/rps.ts.

  Tailwind classes used here:
    size-[120px] rounded-full border-[3px] border-white = a round button, 120px wide, with a 3px white border
    bg-[#191919]            = the dark gray of your old CSS (rgb 25, 25, 25)
    text-[50px]             = emoji size 50px
    grid place-items-center = center the emoji inside the button
    hover:scale-105 active:scale-95 = a little bigger on hover, a little smaller while pressed
*/

import { useState } from "react";
import { EMPTY_SCORE, MOVES, addOutcome, decide, parseScore, pickComputerMove } from "../lib/rps";
import type { Move, Outcome, Score } from "../lib/rps";
import { safeGetJSON, safeRemoveItem, safeSetJSON } from "../lib/safeStorage";

// The name of the box in localStorage. We use our own name so it never clashes with other sites on the same address.
const STORAGE_KEY = "rdm-rps-score";

// Record<Move, string> means: one text for each of the three moves.
const EMOJI: Record<Move, string> = { rock: "✊", paper: "✋", scissors: "✌️" };
const LABEL: Record<Move, string> = { rock: "Rock", paper: "Paper", scissors: "Scissors" };

// What happened in the last round.
interface Round {
  player: Move;
  computer: Move;
  outcome: Outcome;
}

export default function RockPaperScissorsApp() {
  // The score starts from localStorage. parseScore checks the saved data, so wrong data cannot break the game.
  const [score, setScore] = useState<Score>(() => parseScore(safeGetJSON<unknown>(STORAGE_KEY, null)));
  const [round, setRound] = useState<Round | null>(null);

  // Play one round when a button is clicked.
  const play = (player: Move) => {
    const computer = pickComputerMove();
    const outcome = decide(player, computer);
    const nextScore = addOutcome(score, outcome);

    setScore(nextScore);
    safeSetJSON(STORAGE_KEY, nextScore);
    setRound({ player, computer, outcome });
  };

  // Like your first version: the score goes back to 0 and the saved score is removed.
  const resetScore = () => {
    setScore({ ...EMPTY_SCORE });
    safeRemoveItem(STORAGE_KEY);
  };

  return (
    <div className="bg-[#191919] p-6 text-white" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <p className="text-[30px] font-bold">Rock Paper Scissors</p>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {MOVES.map((move) => (
          <button
            key={move}
            type="button"
            onClick={() => play(move)}
            aria-label={LABEL[move]}
            className="grid size-[120px] cursor-pointer place-items-center rounded-full border-[3px] border-white bg-transparent transition-transform hover:scale-105 active:scale-95"
          >
            <span aria-hidden="true" className="text-[50px] leading-none">
              {EMOJI[move]}
            </span>
          </button>
        ))}
      </div>

      {/* aria-live makes screen readers say the result when it changes. */}
      <p aria-live="polite" className="mt-12 min-h-[1.5em] text-[25px] font-bold">
        {round === null ? "" : round.outcome}
      </p>

      <p className="min-h-[1.5em]">
        {round !== null && (
          <>
            <span className="sr-only">
              You chose {LABEL[round.player]}. The computer chose {LABEL[round.computer]}.
            </span>
            <span aria-hidden="true">
              You {EMOJI[round.player]} {EMOJI[round.computer]} Computer
            </span>
          </>
        )}
      </p>

      <p className="mt-14">
        Wins: {score.wins}, Losses: {score.losses}, Ties: {score.ties}
      </p>

      <button
        type="button"
        onClick={resetScore}
        className="mt-4 cursor-pointer bg-white px-4 py-2 text-[15px] text-black transition-opacity hover:opacity-80"
      >
        Reset Score
      </button>
    </div>
  );
}
