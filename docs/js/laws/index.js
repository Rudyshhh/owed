// The laws this site knows. Each one is a plain object with covers(claim) and assess(claim), and can be read, tested and reused on its own.
import { eu261, uk261 } from "./europe.js";
import { india } from "./india.js";
import { us } from "./us.js";
import { canada } from "./canada.js";
export const LAWS = [eu261, uk261, india, us, canada];
