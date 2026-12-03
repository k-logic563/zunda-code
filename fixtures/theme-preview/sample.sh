#!/usr/bin/env bash
# Shell Script: inspect variables, functions, strings, numbers, and operators.
theme_name='Zunda Dark'
sample_count=3

describe_theme() {
  local label="$1"
  printf '%s: %s\n' "$theme_name" "$label"
}

if (( sample_count > 0 )); then
  describe_theme 'preview only'
fi
