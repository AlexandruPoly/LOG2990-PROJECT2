export enum ItemType {
    LightSaber = 'assets/items/LIGHTSABER.png',
    Helmet = 'assets/items/HELMET.png',
    Portal = 'assets/items/PORTAL.png',
    RayGun = 'assets/items/RAY_GUN.png',
    JetPack = 'assets/items/JETPACK.png',
    IceSkates = 'assets/items/ICE_SKATES.png',
    RandomItem = 'assets/items/RANDOM_ITEM.png',
    SpawnPoint = 'assets/items/SPAWN_POINT.png',
}
export enum ItemDescription {
    LightSaber = "Cet objet donne +2 attaque tant qu'il est dans l'inventaire du joueur",
    Helmet = "Cet objet donne +2 défense tant qu'il est dans l'inventaire du joueur",
    IceSkates = "Cet objet permet d'ignorer les effets négatifs des tuiles de glace (chance de glisser en se déplacant et attributs modifiés lors d'un combat sur la glace)",
    RayGun = "Cet objet permet de commencer un combat à distance avec un joueur sur le même axe qui n'est pas obstrué par un obstacle",
    JetPack = "Cet objet permet d'ignorer les murs et les portes lors des déplacements",
    Portal = "Cet objet permet de modifier l'emplacement de son point de départ lorsqu'on se trouve sur ce dernier",
    RandomItem = "Un objet aléatoire sera choisi à la place de celui-ci au début d'une partie",
    SpawnPoint = "Ceci détermine l'emplacement de départ des joueurs",
}

export enum ItemInFrench {
    LightSaber = 'Sabre Laser',
    Helmet = 'Casque',
    Portal = 'Portail',
    RayGun = 'Pistolet Laser',
    JetPack = 'JetPack',
    IceSkates = 'Patins à glace',
}

export const AVAILABLE_ITEMS = [ItemType.LightSaber, ItemType.Helmet, ItemType.Portal, ItemType.RayGun, ItemType.JetPack, ItemType.IceSkates];
