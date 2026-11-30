// Editable through the local BarMisaki admin. Public pages read this at build time.
import config from './generated/home-settings.json';
export const links = config.settings.links;
export const siteFacts = config.settings.siteFacts as [string, string, string][];
export const houseRules = config.settings.houseRules;
export const joinSteps = config.settings.joinSteps as [string, string, string?, string?][];
export const joinOpen = config.settings.joinOpen;
export const joinNote = config.settings.joinNote;
export const recruitment = config.settings.recruitment;
