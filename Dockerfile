FROM nginx:1.27-alpine

ARG APP_VERSION=v1.0

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY app/ /usr/share/nginx/html/

RUN sed -i "s/__APP_VERSION__/${APP_VERSION}/g" /usr/share/nginx/html/index.html \
    && chmod 644 /usr/share/nginx/html/*

EXPOSE 80 8080
