#!/usr/bin/env bash
cd /home/vitor/blog-aggregator
node tmp-debug.js > tmp-debug-run.log 2>&1
echo DONE > tmp-debug-run.status
