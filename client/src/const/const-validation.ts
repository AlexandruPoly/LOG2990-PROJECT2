export const KEY_ENTER = 'Enter';
export const KEY_D = 'd';

export enum ValidationError {
    Error = 'Vous devez corriger la/les erreur(s) suivante(s):<br><br>',
    Name = '• Un nom de jeu valide est requis.<br>',
    Description = '• Une description de jeu valide est requise.<br>',
    SpawnPoint = '• Tous les points de départ doivent être placés.<br>',
    Door = '• Une porte doit être placé entre 2 murs et 2 tuiles de terrain pour être valide.<br>',
    Ground = '• Il doit y avoir 50% de sol.',
    Accessible = '• Toutes les cases ne sont pas accessibles.<br>',
}

export enum CharacterCreationError {
    Error = 'Vous devez corriger la/les erreur(s) suivante(s):<br><br>',
    Name = '• Veuillez choisir un nom sans caractère vide.<br>',
    Skin = '• Veuillez choisir un avatar.<br>',
    Bonus = '• Veuillez choisir un bonus.<br>',
}
