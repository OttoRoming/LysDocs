FROM node:24-alpine@sha256:c20202e30389495313c0525dea9595a486ff2b09dda6bdf40bf95706e2498a54 AS builder

RUN apk add git

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY --exclude=httpd.conf . .
RUN --mount=type=secret,id=NETBOX_TOKEN,env=NETBOX_TOKEN \
    npm run build

FROM busybox:1-musl@sha256:80e38f9a1b39188b8bdb28879178edb322a4402b081a9aedda1924609decd6f6 AS runner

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
