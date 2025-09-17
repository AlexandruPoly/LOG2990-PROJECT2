FROM nginx:alpine

# Copier un fichier de config nginx (optionnel si tu veux une conf perso)
COPY default.conf /etc/nginx/conf.d/default.conf
