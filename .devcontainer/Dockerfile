# The upstream image is a full TeX Live installation and is rebuilt weekly.
# It avoids Debian stable's older TeX package set, which may not satisfy
# the version of evan.sty and the examples bundled with this project.
FROM texlive/texlive:latest

USER root
RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        curl \
        git \
        python3 \
        python3-venv \
        fontconfig \
        fonts-noto-cjk \
        fonts-noto-color-emoji \
        fonts-inconsolata \
    && fc-cache -f \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# The upstream image provides this non-root account for Codespaces use.
USER texlive
