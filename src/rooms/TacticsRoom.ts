import type { Client } from "colyseus";
import { LessonRoom } from "./LessonRoom.js";
import { loadProfile, updateProfile } from "../profiles.js";
import { finishStep } from "../shared/collection.js";
import type { Match } from "../shared/rules.js";
import { TACTICS } from "../shared/tactics.js";

/** The advanced table: one situation after the other, each until it's won. Whoever stops goes on there the next time. */
export class TacticsRoom extends LessonRoom {
  private lesson = 0;

  onJoin(client: Client, options: any) {
    const player = typeof options?.player === "string" ? options.player : "";
    this.lesson = player ? loadProfile(player).tactics % TACTICS.length : 0;
    super.onJoin(client, options);
  }

  /** The next one if this one is won, else the same again. */
  protected deal(): Match {
    if (this.match?.winner === 0) { this.lesson = (this.lesson + 1) % TACTICS.length; }
    this.state.tactic = this.lesson + 1;
    return this.dealt(TACTICS[this.lesson].create(this.match?.nextId));
  }

  protected think() { return TACTICS[this.lesson].bot(this.match) ?? (this.match.showdown ? { type: "pass" as const } : null); }

  protected isMissed() { return this.match.turn === 1 && this.match.round >= TACTICS[this.lesson].turns; }

  protected pay() {
    const [player] = this.players;
    if (!player || this.match.winner !== 0) { return; }
    updateProfile(player, (profile) => {
      profile.tactics = (this.lesson + 1) % TACTICS.length;
      if (profile.tactics === 0) { finishStep(profile, "tactics"); }
    });
  }
}
