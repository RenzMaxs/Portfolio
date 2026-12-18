/*
  What this file does:
  Shows the icon for a skill. In content.ts each skill has an "icon" word
  ("message", "code", "users" or "gamepad"). This file turns that word into the picture.
*/

import { CodeIcon, GamepadIcon, MessageIcon, UsersIcon } from "./icons";
import type { SkillIcon as SkillIconName } from "../data/types";

interface SkillIconProps {
  icon: SkillIconName; // the icon word from content.ts
  className?: string; // size and color, for example "size-8"
}

export default function SkillIcon({ icon, className }: SkillIconProps) {
  // A "switch" checks the word and runs the matching "case". Each case returns one picture.
  switch (icon) {
    case "message":
      return <MessageIcon className={className} />;
    case "code":
      return <CodeIcon className={className} />;
    case "users":
      return <UsersIcon className={className} />;
    case "gamepad":
      return <GamepadIcon className={className} />;
  }
}
