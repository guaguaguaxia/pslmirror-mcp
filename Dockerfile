FROM node:22-alpine

LABEL org.opencontainers.image.title="PSLMirror MCP Server"
LABEL org.opencontainers.image.description="Official zero-dependency MCP server for PSLMirror (https://pslmirror.com/) — classic 1-8 PSL bell-curve calibration, facial proportion analysis, portrait optical QA, non-surgical Softmaxx planning, and PSL tool comparison."
LABEL org.opencontainers.image.url="https://pslmirror.com/"
LABEL org.opencontainers.image.source="https://github.com/guaguaguaxia/pslmirror-mcp"
LABEL org.opencontainers.image.licenses="MIT"

WORKDIR /app

COPY package.json server.json glama.json LICENSE README.md ./
COPY src ./src

RUN node --check src/stdio.mjs && node --check src/core.mjs

USER node

ENTRYPOINT ["node", "/app/src/stdio.mjs"]
