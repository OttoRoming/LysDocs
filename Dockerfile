FROM node:24-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS builder

RUN apk add git

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY --exclude=httpd.conf . .
RUN --mount=type=secret,id=NETBOX_TOKEN,env=NETBOX_TOKEN \
    npm run build

FROM busybox:1-musl@sha256:d08c8fa1bd2ff48a2e28bab531d5076edf66eed42730a526557206210ebe529c AS runner

RUN addgroup -g 1001 -S abc && \
    adduser -u 1001 -S abc -G abc && \
    mkdir -p /etc/sv/httpd && \
    printf '#!/bin/sh\nexec /bin/httpd -fvv -p 0.0.0.0:3000\n' > /etc/sv/httpd/run && \
    chmod 0755 /etc/sv/httpd/run && \
    chown -R abc:abc /etc/sv/httpd

COPY httpd.conf /etc/httpd.conf

WORKDIR /app
COPY --from=builder --chown=abc:abc /app/dist .

USER abc

EXPOSE 3000
CMD ["runsv", "/etc/sv/httpd"]
