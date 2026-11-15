#!/usr/bin/env bash
# Build the SPA and publish it to the persistent BodasEdgeStack (S3 + CloudFront).
# Usage: pnpm deploy:prod        (AWS_PROFILE defaults to bodas-dev)
set -euo pipefail
cd "$(dirname "$0")/.."

export AWS_PROFILE="${AWS_PROFILE:-bodas-dev}" AWS_REGION="${AWS_REGION:-us-east-1}"
# Git Bash on Windows rewrites arguments like "/index.html" into Windows paths.
export MSYS_NO_PATHCONV=1

edge_export() {
  aws cloudformation list-exports \
    --query "Exports[?Name=='BodasEdgeStack:$1'].Value" --output text
}

BUCKET="$(edge_export FrontendBucketName)"
DISTRIBUTION_ID="$(edge_export DistributionId)"
if [ -z "$BUCKET" ] || [ -z "$DISTRIBUTION_ID" ]; then
  echo "BodasEdgeStack exports not found. Deploy it first: npm run edge:deploy (bodas-infrastructure-iac)." >&2
  exit 1
fi

pnpm build

# .env.local is also loaded by `vite build`; a dev API URL must never ship.
if grep -rlE "localhost:8080|127\.0\.0\.1:8080" dist >/dev/null; then
  echo "Build contains a localhost API URL. Check .env.production (VITE_BODAS_API_URL=/api)." >&2
  exit 1
fi

# Hashed assets never change: cache them for a year.
aws s3 sync dist/assets "s3://$BUCKET/assets" --delete \
  --cache-control "public,max-age=31536000,immutable"
# index.html and other unhashed files must be revalidated on every load.
aws s3 sync dist "s3://$BUCKET" --delete --exclude "assets/*" \
  --cache-control "no-cache"

aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" \
  --paths "/index.html" "/" --query "Invalidation.Id" --output text

echo "Published to s3://$BUCKET (distribution $DISTRIBUTION_ID)."
