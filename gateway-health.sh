#!/bin/sh
# Base44 environment: gateway health.
#
# PostgREST and GoTrue run on images without a shell, so neither can carry its
# own healthcheck. This probes both upstreams through the gateway and reports
# which one failed.

fail=0

if ! wget -q -T 4 -O /dev/null http://127.0.0.1:54321/auth/v1/health; then
  echo "auth: unreachable"
  fail=1
fi

if ! wget -q -T 4 -O /dev/null http://127.0.0.1:54321/rest/v1/; then
  echo "rest: unreachable"
  fail=1
fi

if [ "$fail" -eq 0 ]; then
  echo "auth: ok, rest: ok"
fi

exit "$fail"
