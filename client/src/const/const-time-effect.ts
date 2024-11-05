export enum TileEffect {
    GroundEffect = "Coût de déplacement: 1\nN'a aucun effet",
    WaterEffect = "Coût de déplacement: 2\nN'a aucun effet",
    IceEffect = 'Coût de déplacement: 0\nÀ chaque déplacement a 10% de chances de trébucher',
    WallEffect = 'Mur:\nNe peut être traversé',
    DoorEffect = "Coût de déplacement: 1\nPeut s'ouvrir et se fermer",
    DefaultEffect = "Faites un clic droit sur\nune tuile pour plus d'informations",
}
