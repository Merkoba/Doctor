#!/usr/bin/env bash

root="$(dirname "$(readlink -f "$0")")"

exec nix run "$root" -- "$@"

