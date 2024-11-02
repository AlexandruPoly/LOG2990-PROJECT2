export enum ServerMessage {
    PlayerLeftMessage = ' a quitté la partie',
    AdminLeftMessage = "l'administrateur quitté la partie",
    PlayerKickedMessage = 'Vous avez été exclus de la partie.',
    PlayerNotFound = 'Joueur non-existant dans la salle',
    RoomLocked = 'La salle est verrouillée',
    RoomUnlocked = "La salle a été dévérouillée par l'administrateur.",
    RoomCreationFailed = 'Erreur lors de la création de la salle',
    GameEndedMessage = 'La partie est terminée, il ne reste qu\'un joueur',
}
