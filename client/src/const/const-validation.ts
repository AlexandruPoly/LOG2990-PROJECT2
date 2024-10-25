export enum validationError {
    error = 'Vous devez corriger la/les erreur(s) suivante(s):<br><br>',
    name = '• Un nom de jeu valide est requis.<br>',
    description = '• Une description de jeu valide est requise.<br>',
    spawnPoint = '• Tous les points de départ doivent être placés.<br>',
    door = '• Une porte doit être placé entre 2 murs et 2 tuiles de terrain pour être valide.<br>',
    ground = '• Il doit y avoir 50% de sol.',
    accessible = '• Toutes les cases ne sont pas accessibles.<br>',
}
