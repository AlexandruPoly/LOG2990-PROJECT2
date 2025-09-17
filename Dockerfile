FROM nginx:alpine

# Copier un fichier de config nginx (optionnel si on veux une conf perso)
COPY default.conf /etc/nginx/conf.d/default.conf
