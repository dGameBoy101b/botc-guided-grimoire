import { Bag, filterTeam, SetupPlayerTeam, setupPlayerTeams } from "./character_bag";
import { officialModifications } from "./official_data";
import { Team } from "./script";

export type ModOp = "+" | "-" | "=";

export interface Mod {
	op: ModOp;
	amount: number;
}

export class TeamMod {
	team?: SetupPlayerTeam;
	mod?: Mod;
	arbitrary: boolean = false;

	static readonly regex = /(t|o|m|d|x)(?:(\+|-|=)([0-9]+))?(\?)?/i;

	constructor(str: string) {
		const match = str.match(TeamMod.regex);
		if (!match) {
			throw new Error(`Invalid team modification string: "${str}"`);
		}
		const [all, team, op, amount, arbitrary] = match;
		this.arbitrary = arbitrary == "?";

		if (op) {
			if (!["+", "-", "="].includes(op)) {
				throw new Error(`Invalid team modification operator: ${op}`);
			}
			if (!amount) {
				throw new Error(`Cannot have team modification operator without a number: ${op}`);
			}
			if (op == "=" && this.arbitrary) {
				throw new Error(`Cannot have team modification that both sets the target but also makes it arbitrary: ${str}`);
			}
			this.mod = {
				op: op as ModOp,
				amount: parseInt(amount, 10),
			};
		}

		switch (team) {
			case "t":
				this.team = Team.Townsfolk;
				break;
			case "o":
				this.team = Team.Outsider;
				break;
			case "m":
				this.team = Team.Minion;
				break;
			case "d":
				this.team = Team.Demon;
				break;
			case "x":
				break;
			default:
				throw new Error(`Invalid team modification team "${team}", must be one of "t", "o", "m", "d", "x"`);
		}
	}
	toString(): string {
		let team: string = "x";
		switch (this.team) {
			case Team.Townsfolk:
				team = "t";
				break;
			case Team.Outsider:
				team = "o";
				break;
			case Team.Minion:
				team = "m";
				break;
			case Team.Demon:
				team = "d";
				break;
		}
		return `${team}${this.mod ? this.mod.op + this.mod.amount : ""}${this.arbitrary ? "?" : ""}`;
	}
	private toOrder(): number {
		let order = this.arbitrary ? 2 : 0;
		switch (this.mod?.op) {
			case "+":
			case "-":
				order += 1;
				break;
			case "=":
				order += 4;
				break;
		}
		return order;
	}
	static compare(a: TeamMod, b: TeamMod): number {
		return a.toOrder() - b.toOrder();
	}
}

interface BagComp<T> {
	townsfolk: T;
	outsider: T;
	minion: T;
	demon: T;
}

interface FullBagComp<T> extends BagComp<T> {
	total: T;
}

export class BagMod implements FullBagComp<TeamMod | undefined> {
	townsfolk: TeamMod | undefined;
	outsider: TeamMod | undefined;
	minion: TeamMod | undefined;
	demon: TeamMod | undefined;
	total: TeamMod | undefined;

	static readonly separator = "&";

	constructor(str: string) {
		const mods = str.split(BagMod.separator).map(part => new TeamMod(part));
		for (const mod of mods) {
			const key = mod.team || "total";
			if (key in this) {
				throw new Error(`Cannot have more than one instance of each team in a bag mod: ${str}`);
			}
			this[key] = mod;
		}
	}
	toString(): string {
		return [this.townsfolk, this.outsider, this.minion, this.demon, this.total].filter(value => value).join(BagMod.separator);
	}
}

export class CharacterMod {
	alternatives: BagMod[];
	isOptional: boolean;
	isAlways: boolean;

	static readonly separator = "|";
	static readonly always = "*";

	constructor(str: string) {
		this.isAlways = str.startsWith(CharacterMod.always);
		const body = this.isAlways ? str.substring(CharacterMod.always.length) : str;
		const parts = body.split(CharacterMod.separator);
		this.isOptional = parts.includes("");
		this.alternatives = parts.filter(value => value != "").map(value => new BagMod(value));
		console.debug("Parsed character mod %s: %o", str, this);
	}
	toString(): string {
		return (this.isOptional ? CharacterMod.separator : "") + this.alternatives.join(CharacterMod.separator)
	}
}

export class TeamTarget {
	number: number;
	isArbitrary: boolean = false;

	constructor(value: string | number) {
		switch (typeof value) {
			case "number": {
				this.number = value;
				break;
			}
			case "string": {
				const match = value.match(/([0-9]+)(\?)?/);
				if (!match) {
					throw new Error(`Given target string is not valid: ${value}`);
				}
				this.number = parseInt(match[0], 10);
				this.isArbitrary = match[1] == "?";
				break;
			}
		}
	}
	toString(): string {
		return this.number.toString().concat(this.isArbitrary ? "?" : "");
	}
	private addMod(mod: TeamMod): void {
		this.isArbitrary = (this.isArbitrary || mod.arbitrary) && !(mod.mod && mod.mod.op == "=");

		if (mod.mod) {
			switch (mod.mod.op) {
				case "+":
					this.number += mod.mod.amount;
					break;
				case "-":
					this.number -= mod.mod.amount;
					break;
				case "=":
					this.number = mod.mod.amount;
					break;
			}
		}
	}
	addMods(mods: TeamMod[]): void {
		console.log("Adding team mods %o: %o", this, mods);
		if (mods.length == 0) {
			return;
		}
		const team = mods[0].team;
		mods.sort(TeamMod.compare);
		let lastSet: number | undefined;
		for (const mod of mods) {
			if (mod.team != team) {
				throw new Error(`Cannot add mods of different teams to the same team mod: expected ${team} but got ${mod.team}`);
			}
			if (mod.mod && mod.mod.op == "=") {
				if (lastSet && lastSet != mod.mod.amount) {
					throw new Error(`Cannot set ${team} target to different values: ${lastSet} vs ${mod.mod.amount}`)
				}
				lastSet = mod.mod.amount;
			}
			this.addMod(mod);
		}
	}

	isValid(bag: Bag, team?: SetupPlayerTeam): boolean {
		return this.isArbitrary || (this.number >= 0 && this.number <= filterTeam(bag.script, team || setupPlayerTeams).length);
	}
	doesPass(count: number): boolean {
		return this.isArbitrary || this.number == count;
	}
}

export type BagCounts = BagComp<number>;

export class BagTarget implements FullBagComp<TeamTarget> {
	townsfolk: TeamTarget;
	outsider: TeamTarget;
	minion: TeamTarget;
	demon: TeamTarget;
	total: TeamTarget;

	constructor(playerCount: number) {
		this.total = new TeamTarget(playerCount);
		this.demon = new TeamTarget(1);
		this.minion = new TeamTarget(Math.min(3, playerCount > 6 ? Math.floor((playerCount - 4) / 3) : 1));
		this.outsider = new TeamTarget(playerCount > 6 ? (playerCount - 7) % 3 : playerCount - 5);
		this.townsfolk = new TeamTarget(Math.min(9, Math.floor((playerCount - 4) / 3) * 2 + 3));
	}

	addMods(mods: BagMod[]): void {
		console.log("Adding bag mods %o: %o", this, mods);
		for (const key of ["townsfolk", "outsider", "minion", "demon", "total"]) {
			const key_mods = mods.map(value => value[key as keyof BagMod]).filter(value => value) as TeamMod[];
			console.log("Extracted %s team mods: %o", key, key_mods);
			(this[key as keyof BagTarget] as TeamTarget).addMods(key_mods);
		}
	}

	isValid(bag: Bag): boolean {
		return this.townsfolk.isValid(bag, Team.Townsfolk)
			&& this.outsider.isValid(bag, Team.Outsider)
			&& this.minion.isValid(bag, Team.Minion)
			&& this.demon.isValid(bag, Team.Demon)
			&& this.total.isValid(bag);
	}

	doesPass({ townsfolk, outsider, minion, demon }: BagCounts): boolean {
		return this.townsfolk.doesPass(townsfolk)
			&& this.outsider.doesPass(outsider)
			&& this.minion.doesPass(minion)
			&& this.demon.doesPass(demon)
			&& this.total.doesPass(townsfolk + outsider + minion + demon);
	}

	equal(target: BagTarget): boolean {
		return this.townsfolk == target.townsfolk
			&& this.outsider == target.outsider
			&& this.minion == target.minion
			&& this.demon == target.demon
			&& this.total == target.total;
	}
}

function getActiveMods(bag: Bag): CharacterMod[] {
	return Object.entries(officialModifications).filter(([id, mod]) => id in bag.characters && (mod.isAlways || bag.characters[id] > 0)).map(([id, mod]) => mod);
}
function calcAlternatives(bag: Bag): BagMod[][] {
	const mods = getActiveMods(bag);
	console.log("Active mods: %o", mods);
	if (mods.length == 0) {
		return [[]];
	}
	let scenarios: BagMod[][] = [...mods[0].alternatives.map(mod => [mod])];
	if (mods[0].isOptional) {
		scenarios.splice(0, 0, []);
	}

	for (const char_mod of mods.slice(1)) {
		const old_scenarios = scenarios;
		if (!char_mod.isOptional) {
			scenarios = [];
		}
		for (const alt of char_mod.alternatives) {
			scenarios = [...scenarios, ...old_scenarios.map((scenario) => [...scenario, alt])];
		}
	}

	return scenarios;
}
export function calcTargets(bag: Bag): BagTarget[] {
	const alternatives = calcAlternatives(bag);
	console.debug("Target mod alternatives: %o", alternatives);
	const targets = alternatives.map(scenario => {
		const target = new BagTarget(bag.playerCount);
		target.addMods(scenario);
		return target;
	});
	const valid_targets = targets.filter(target => target.isValid(bag));
	const dedup_targets = valid_targets.reduce((targets: BagTarget[], target) => targets.some(value => value.equal(target)) ? targets : [...targets, target], []);
	console.debug("Final targets: %o", dedup_targets);
	return dedup_targets;
}