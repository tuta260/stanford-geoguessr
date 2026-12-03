/** True while a popup is open, so game shortcuts (Space, Enter) leave typing alone. */
export const dialogIsOpen = () => document.querySelector('dialog[open]') !== null;
